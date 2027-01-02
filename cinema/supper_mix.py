"""Mix the supper shoot. Pass a folder of 48 kHz stereo production WAVs and an output WAV."""
from pathlib import Path
import subprocess,sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from functools import lru_cache
folder=Path(sys.argv[1])
sr=48000
mix=np.zeros((46*sr,2))
@lru_cache(None)
def load(name):
    if name in ('rain','chop','kitchen','wings','waltz','street','jaunty','coo','ignite','hiss','folding','hinge'):
        rate,y=wavfile.read(folder/(name+'.wav'))
        assert rate==sr and y.shape[1]==2
        return y.astype(float)/32768
    raw=subprocess.check_output(['ffmpeg','-v','error','-i','audio/'+name+'.mp3','-ar','48000','-ac','2','-f','f32le','-'])
    return np.frombuffer(raw,np.float32).reshape(-1,2)
def add(t,key,gain,offset=0,dur=60,pan=0,rate=1,fade=.012,attack=.003):
    y=load(key)[round(offset*sr):round((offset+dur)*sr)].copy()
    if rate!=1:y=resample_poly(y,100,round(rate*100),axis=0)
    idx=round(sr*t);y=y[:len(mix)-idx];n=len(y)
    env=np.minimum(1,np.minimum(np.arange(n)/(attack*sr),np.arange(n)[::-1]/(fade*sr)))
    mix[idx:idx+n]+=gain*y*env[:,None]*np.sqrt([1-pan,1+pan])
variant='--malfunction' in sys.argv
if not variant:add(0,'waltz',.91,fade=.56)
# Keep the room distinct on the inside of the kitchen door.
add(.343,'ignite',1.29,0,.935,pan=.14)
add(1.452,'ignite',.39,1.61,.76,pan=.14)
add(5.105,'hiss',4.36,0,.918,fade=.29)
add(5.086,'splash2',.26,0,.41,pan=.07,rate=1.52,fade=.118)
add(13.43,'folding',.86,0,1.10,pan=.16)
add(15.36,'folding',.69,1.37,2.97,pan=-.19,rate=1.13)
add(17.99,'folding',.26,.27,.8,rate=.82)
for t in [22.056,32.98]:
    add(t,'hinge',1.55,0,.758,pan=.22,rate=.94)
add(23.53,'hinge',1.26,.75,.32,pan=.19,rate=.78)
add(24.56,'hinge',.85,.845,1.66,pan=.17,rate=.805,fade=.4)
add(33.81,'hinge',1.3,.71,.38,pan=.14,rate=.71)
add(34.08,'metal',.123,rate=.88)
add(34.23,'scrape2',.116,dur=.53,rate=1.3,fade=.16)
add(36.18,'street',3,6,7.89,fade=.93)
add(38.57,'ceramic',.18,0,.48,rate=.79,fade=.17)
add(0,'street',6,0,20.6,fade=.9)
add(29,'street',7,5,15,fade=.8,attack=.3)
add(0,'rain',1.87,0,14.5,fade=1)
add(13.5,'rain',1.46,4.6,7.3,fade=1.6,attack=1)
add(29,'rain',1.64,6,3.45,fade=1.7,attack=.27)
add(21.47,'kitchen',5.1,0,7.9,fade=.37,attack=.9)
add(32.87,'kitchen',2.6,1,3.36,fade=.6,attack=.15)
for t,k,g,r in [
 (5.91,'paper',.19,1.19),(6.12,'voice_irritation1',.35,.9),(8.00,'voice_laugh2',.41,.97),
 (11.024,'wings',.76,1.11),(12.24,'wings',.43,1.46),(13.402,'wood2',.165,1.33),
 (14.22,'voice_gasp2',.26,.9),(18.58,'paper',.16,1.31),(20.94,'drag1',.103,1.45),
 (23.57,'paper',.245,.84),(23.83,'thud',.23,.985),
 (38.44,'ceramic2',.31,1.02),(39.48,'voice_gasp1',.434,.99),
 (40.964,'voice_laugh1',.345,1.056),(41.89,'voice_laugh2',.34,.93)]:
    add(t,k,g,rate=r,pan=.26 if 'voice' in k and t<8 or t>39 and t<41.8 else -.18)
for i in range(12):
    peak=[.28,.84,1.31,1.76,2.21,2.67,3.10,3.55][i%8]
    add(25.282+i/3,'chop',.88 if i%8==5 else 1.44,peak-.05,.26,pan=.16)
for start,n,gap,level in [(3.23,3,.42,.14),(10,4,.25,.044),(19.03,10,.311,.26),(29.24,15,.224,.092),(36,5,.39,.21)]:
    for i in range(n):add(start+gap*i,'step'+str(i%3+1),level,rate=1.74 if start in (29.2,10) else 1+.05*(i%3))
for i in range(6):add(41.04+i*.393,'thud',.125,rate=1.93,pan=.32)
# Short, low-level kitchen reflections. Let the final piano cadence ring alone.
room=mix[round(20.45*sr):29*sr].copy()
for delay,level in [(.032,.094),(.06,.059),(.137,.034)]:
    i=round((20.45+delay)*sr)
    mix[i:i+len(room)]+=room[:,::-1]*level
if variant:
    from malfunction_mix import alternate
    mix=alternate(mix,add,sr,resample_poly,np)
wavfile.write(sys.argv[2],sr,(np.tanh(mix*1.76)*31700).astype(np.int16))
