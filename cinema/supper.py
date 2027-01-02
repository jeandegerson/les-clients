"""Render a scripted offline special using the café engine. Run from the repository root."""
from render import HERE, ROOT, Path, patch, serve, sync_playwright, urlparse
import base64, os
import sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
width,step=map(int,sys.argv[2:4])
def route(r):
 if Path(urlparse(r.request.url).path).name!='game.js':return serve(r)
 src=patch((ROOT/'game.js').read_text(),'\nrequestAnimationFrame(frame);','')
 # Replace one static door with a hinged door in the film set.
 src=patch(src,'for(const x of [-3.42,-2.53])','for(const x of [-2.53])')
 src=patch(src,"'commercial gas range chassis',-2.97,.63,11.66,1.80,.84,.95","'commercial gas range chassis',-2.97,.63,12.045,1.80,.84,.18")
 if os.getenv('MALFUNCTION')=='1':src+='\n'+(HERE/'malfunction.js').read_text()
 r.fulfill(body=src+'\n'+(HERE/'supper.js').read_text(),content_type='text/javascript')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':width,'height':width*16//9})
 p.on('pageerror',lambda e:print(e));p.route('**/*',route)
 p.goto('http://localhost/index.html')
 p.evaluate('()=>supper()')
 frames=range(int(sys.argv[4]) if len(sys.argv)>4 else 0,int(sys.argv[5]) if len(sys.argv)>5 else 1320,step)
 if os.getenv("MALFUNCTION")=="1" and step==1:
  from glitch_cuts import changes,frames as edit
  frames=[i for i in edit if changes(i) and i in frames]
 for i in frames:
  raw=p.evaluate('n=>take(n/30)',i)
  (out/f'{i:05}.jpg').write_bytes(base64.b64decode(raw))
  if i%30==0:print(i//30,flush=True)
 b.close()
