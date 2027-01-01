"""Exercise the full export on a small take and rehearse both actors."""
from render import HERE, Path, capture, export, tempfile, json, subprocess

with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    for name in ('chair','regular'):
        plan=json.loads((HERE/(name+'.json')).read_text())
        report=capture(plan,270,root,30,13)
        assert len(report['shots'])>=5
        assert report['events']
        assert any(h['holding'] for h in report['history']) if name=='chair' else len({
            h['seated'] for h in report['history'] if h['seated']>=0})>=2
    short=json.loads((HERE/'chair.json').read_text())
    short['duration']=1
    short['shots']=short['shots'][:1]
    frames=root/'short'
    frames.mkdir()
    report=capture(short,270,frames,1,13,decide=lambda state: {'action':['wait']} if state['time']==.5 else None)
    assert report['actions'][-1]==[.5,'wait']
    out=root/'check.mp4'
    export(report,frames,out)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(out)]))
    v,a=info['streams']
    assert (v['codec_name'],v['width'],v['height'],v['nb_frames'],a['codec_name'])==('h264',1080,1920,'90','aac')
    assert out.with_suffix('.txt').read_text().strip()==short['caption']
    print('Offline actors, camera cuts, audio and MP4 passed.')
