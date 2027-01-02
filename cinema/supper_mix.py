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
    if name in ('rain','chop','kitchen','wings','waltz','street'):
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
add(0,'waltz',.94,fade=.43)
add(0,'street',6,0,20.6,fade=.9)
add(29,'street',7,5,15,fade=.8,attack=.3)
add(0,'rain',2.2,0,14.5,fade=1)
add(13.5,'rain',1.65,4.6,7.3,fade=1.6,attack=1)
add(29,'rain',1.64,6,3.45,fade=1.7,attack=.27)
add(21.47,'kitchen',4,0,7.9,fade=.37,attack=.9)
add(32.87,'kitchen',2.6,1,3.36,fade=.6,attack=.15)
for t,k,g,r in [
 (.53,'metal',.23,1.52),(.68,'wood1',.28,1.78),(1.72,'metal',.12,1.33),
 (5.08,'splash1',.42,1.15),(5.52,'ceramic',.14,1.7),(5.88,'paper',.27,1.24),
 (6.16,'voice_irritation1',.38,.92),(8.02,'voice_laugh2',.49,.97),
 (11.05,'wings',.82,1.03),(13.38,'wood2',.15,1.24),(13.57,'paper',.4,1.23),
 (14.24,'voice_gasp2',.34,.9),(15.49,'paper',.37,.83),(16.32,'paper',.36,1.23),
 (17.08,'paper',.3,1.09),(18.58,'paper',.24,1.31),(20.94,'drag1',.16,1.45),
 (22.08,'metal',.27,.77),(22.67,'thud',.32,.85),(23.53,'paper',.26,.78),
 (24.62,'scrape2',.14,1.47),(24.87,'thud',.41,.87),(24.93,'metal',.19,.65),
 (32.69,'metal',.26,1.42),(33.07,'drag2',.18,1.4),(33.67,'thud',.24,.94),
 (34.36,'scrape2',.19,1.03),(35.92,'metal',.25,.63),(38.53,'ceramic2',.38,1.07),
 (39.47,'voice_gasp1',.51,1.02),(41.17,'voice_laugh1',.4,1.06),(41.89,'voice_laugh2',.37,.93)]:
    add(t,k,g,rate=r,pan=.26 if 'voice' in k and t<8 or t>39 and t<41.8 else -.18)
for i in range(12):
    peak=[.28,.84,1.31,1.76,2.21,2.67,3.10,3.55][i%8]
    add(25.28+i/3,'chop',1.3 if i%8==5 else 1.94,peak-.05,.26,pan=.16)
for start,n,gap,level in [(3.23,3,.42,.14),(10,4,.25,.044),(19,10,.28,.31),(29.2,15,.22,.13),(36,5,.39,.21)]:
    for i in range(n):add(start+gap*i,'step'+str(i%3+1),level,rate=1.74 if start in (29.2,10) else 1+.05*(i%3))
for i in range(6):add(41.04+i*.393,'thud',.18,rate=1.78,pan=.32)
wavfile.write(sys.argv[2],sr,(np.tanh(mix*1.76)*31700).astype(np.int16))
