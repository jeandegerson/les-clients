"""Offline, fixed-clock café shoot. Run from any directory."""
import os, argparse, base64, json, shutil, subprocess, tempfile, wave
from pathlib import Path
from urllib.parse import urlparse
from array import array
from functools import lru_cache
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
HAVOK = ROOT/'node_modules/@babylonjs/havok/lib/umd'

def patch(source, old, new):
    if source.count(old) != 1:
        raise RuntimeError('Game hook changed: '+old)
    return source.replace(old, new)

def serve(route):
    url = urlparse(route.request.url)
    name = Path(url.path).name
    if name in ('babylon.js','HavokPhysics_umd.js','HavokPhysics.wasm'):
        file = Path(os.environ.get('CAFE_BABYLON',str(ROOT/'node_modules/babylonjs/babylon.js'))) if name=='babylon.js' else HAVOK/name
        return route.fulfill(path=file, headers={'Access-Control-Allow-Origin':'*'},
                             content_type='application/wasm' if name.endswith('wasm') else 'text/javascript')
    if url.netloc!='localhost' or '..' in url.path.split('/'):
        return route.abort()
    if name in ('config.js','supabase.js','viewport.js'):
        return route.fulfill(body='', content_type='text/javascript')
    file=ROOT/url.path.lstrip('/')
    if not file.is_file(): return route.fulfill(status=404,body='')
    if name=='game.js':
        src=patch(file.read_text(),'\nrequestAnimationFrame(frame);','')
        src=patch(src,'orbit(lastView?Math.min(.14,(now-lastView)/1000):dt);','')
        src=patch(src,'\ncontextualActions()\n','\n')
        return route.fulfill(body=src+'\n'+(HERE/'director.js').read_text(),content_type='text/javascript')
    if name=='sound.js':
        src=patch(file.read_text(),'src.start();return true;',
                  'studio.record(key,volume,pan?.pan.value||0,src.playbackRate.value);src.onended();return true;')
        return route.fulfill(body=src,content_type='text/javascript')
    return route.fulfill(path=file)

def capture(plan,width,frames,interval,seed,decide=None):
    """Optional decide(state) returns an action and/or a camera cut every half second."""
    duration=plan['duration']
    if type(duration) is not int or not 1<=duration<=90:
        raise ValueError('Use a 1–90 second take')
    if not plan.get('autoCamera') and not (plan['shots'] and plan['shots'][0]['at']==0):
        raise ValueError('Start the first shot at 0')
    if plan.get('autoCamera') and plan['shots']:
        raise ValueError('Start automatic camera with empty shots')
    if plan.get('actor')=='indecisive' and plan.get('pause',0)<=0:
        raise ValueError('Provide a positive seated pause')
    if decide and (plan.get('actor') or plan.get('autoCamera')):
        raise ValueError('For external direction use a scripted plan')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
            args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        page=browser.new_page(viewport={'width':width,'height':width*16//9})
        page.on('pageerror',lambda e:print('Browser error:',e,flush=True))
        page.route('**/*',serve)
        page.add_init_script(f"""let filmSeed={seed}>>>0;
          Math.random=()=>((filmSeed=Math.imul(1664525,filmSeed)+1013904223>>>0)/4294967296);
          crypto.randomUUID=()=>'{seed%4096:03x}00000-0000-4000-8000-000000000000';""")
        page.goto('http://localhost/index.html')
        page.evaluate('args=>studio.startFilm(...args)',[plan,width,width*16//9])
        page.wait_for_function('LC_DEBUG.cafeAudio.status.loaded===30',timeout=15000)
        history=[]
        for n in range(plan['duration']*30):
            if decide and n%15==0:
                state=page.evaluate('studio.observe()')
                instruction=decide(dict(state,time=n/30))
                if instruction:
                    page.evaluate('args=>studio.direct(...args)',[n/30,instruction])
            image=page.evaluate('([n,draw])=>studio.step(n,draw)',[n,n%interval==0])
            if image:(frames/f'{n:05}.jpg').write_bytes(base64.b64decode(image))
            if n%30==0:
                state=page.evaluate('studio.observe()')
                history.append(state)
                print(n//30,[round(v,2) for v in state['position']],state['holding'],state['seated'],flush=True)
        report=page.evaluate('studio.report()')
        browser.close()
        return dict(report,history=history,plan=plan,seed=seed)

@lru_cache(maxsize=64)
def sample(key,rate):
    source = ROOT/'audio'/(key+'.mp3')
    pcm=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(source),
        '-af',f'aresample=48000,asetrate={round(48000*rate)},aresample=48000',
        '-ac','1','-f','s16le','-'])
    return array('h',pcm)

def soundtrack(report,path):
    size=48000*report['plan']['duration']
    mix=array('f',[0])*(2*size)
    for when,key,gain,pan,rate in report['events']:
        offset=round(48000*when)
        left,right=[gain*((1+s*pan)/2)**.5 for s in (-1,1)]
        for i,value in enumerate(sample(key,round(rate,3)),offset):
            if i>=size:break
            mix[2*i]+=value*left
            mix[2*i+1]+=value*right
    peak=max(map(abs,mix))
    volume=min(4,28500/max(1,peak))
    with wave.open(str(path),'wb') as wav:
        wav.setparams((2,2,48000,0,'NONE',''))
        wav.writeframes(array('h',(int(s*volume) for s in mix)).tobytes())

def export(report,frames,out,score=None):
    plan=report['plan']
    soundtrack(report,frames/'room.wav')
    audio=frames/'room.wav'
    fade=f"afade=t=out:st={plan['duration']-.2}:d=0.2,apad=pad_dur=2"
    if score is not None:
        # Optional local original/user-provided film score. Never shipped in
        # the game or downloaded by its browser; the room remains quiet.
        total=plan['duration']+2
        audio=frames/'film-mix.wav'
        mix=(f"[0:a]volume=0.24,apad,atrim=duration={total}[room];"
             f"[1:a]loudnorm=I=-20:TP=-2:LRA=9,aresample=48000,apad,atrim=duration={total}[music];"
             f"[room][music]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.90:level=0,atrim=duration={total}")
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(frames/'room.wav'),'-i',str(score),
                        '-filter_complex',mix,'-ac','2','-ar','48000',str(audio)],check=True)
        fade=f"afade=t=out:st={total-.65}:d=0.65"

    # Two seconds of quiet after the punchline.
    vf=("scale=1080:1920:flags=lanczos,setsar=1,tpad=stop_mode=add:stop_duration=2:color=0x25241f,"
        "drawtext=font=Serif:text='casual coffee game':fontsize=76:fontcolor=0xeee3c9:"
        "x=(w-tw)/2:y=(h-th)/2:enable='gte(t,%d)',format=yuv420p"%plan['duration'])
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','30','-i',str(frames/'%05d.jpg'),
        '-i',str(audio),'-vf',vf,'-af',fade,
        '-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-c:a','aac','-b:a','192k',
        '-movflags','+faststart',str(out)],check=True)
    caption=plan['caption']
    if any(e[1]=='voice_scream2' for e in report['events']):
        caption+='\nSound excerpt “ahhh” by UncleSigmund (trimmed, mixed), https://freesound.org/people/UncleSigmund/sounds/30988/ · https://creativecommons.org/licenses/by/4.0/'
    out.with_suffix('.txt').write_text(caption+'\n')
    out.with_suffix('.json').write_text(json.dumps(report,indent=2))

def verify(plan,report):
    """Reject a missed beat even when the actor attempted the right command."""
    failures=[]
    for requirement in plan.get('requires',[]):
        key=requirement['signal']
        start,end=requirement['during']
        values=[row[key] for row in report['evidence'] if start<=row['time']<end and key in row]
        matches=sum(requirement.get('min',1)<=v<=requirement.get('max',float('inf')) for v in values)
        if matches<requirement.get('frames',1):
            failures.append(f"{key} at {start}–{end}s ({matches} matching frames)")
    if failures:
        raise RuntimeError("Gameplay rehearsal failed. Review the action or develop the missing capability before filming: "+', '.join(failures))

def editorial_cut(report, frames):
    """Trim only after verifying the continuous simulation; remap sound cues."""
    plan=report['plan']
    edits=plan.get('edit')
    if not edits:
        return report,frames
    target=frames/'edited';target.mkdir()
    at=0;previous=0;events=[]
    for begin,end in edits:
        lo,hi=round(begin*30),round(end*30)
        if lo<previous or lo>=hi or hi>plan['duration']*30 or abs(lo/30-begin)>1e-8 or abs(hi/30-end)>1e-8:
            raise ValueError('Edit intervals must be ordered, disjoint frame boundaries.')
        events.extend([[(t-begin)+at/30,k,g,p,r] for t,k,g,p,r in report['events'] if begin<=t<end])
        for n in range(lo,hi):
            os.link(frames/f'{n:05d}.jpg',target/f'{at:05d}.jpg')
            at+=1
        previous=hi
    if at%30:raise ValueError('Choose an integral final scene duration.')
    return dict(report,raw_plan=plan,edit=edits,plan=dict(plan,duration=at//30),events=events),target

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('scene',type=Path,nargs='?',default=HERE/'chair.json')
    parser.add_argument('--out',type=Path,default=Path('reel.mp4'))
    parser.add_argument('--seed',type=int)
    parser.add_argument('--score',type=Path,help='Optional local original or authorised music file, film only')
    parser.add_argument('--rehearse',action='store_true')
    parser.add_argument('--width',type=int,choices=[270,540,720,1080],default=1080)
    args=parser.parse_args()
    plan=json.loads(args.scene.read_text())
    if args.out.suffix!='.mp4' or args.out.with_suffix('.json').resolve()==args.scene.resolve():
        parser.error('Choose an MP4 output with a different basename from the scene')
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as directory:
        frames=Path(directory)
        seed=args.seed if args.seed is not None else plan.get('seed',13)
        if args.rehearse or plan.get('requires'):
            trial=frames/'trial'
            trial.mkdir()
            rehearsal=capture(plan,270,trial,30,seed)
            verify(plan,rehearsal)
            print('Rehearsal passed')
            if args.rehearse:return
        report=capture(plan,args.width,frames,1,seed)
        verify(plan,report)
        report,frames=editorial_cut(report,frames)
        export(report,frames,args.out,score=args.score)

if __name__=='__main__':
    main()
