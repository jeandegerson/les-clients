"""Original short score for The Hour of Rain, rendered with a local GM instrument.
Requires libfluidsynth and TimGM6mb (or set CAFE_SOUNDFONT). No external music.
Piano, distant strings, worn-tape modulation and room decay, film only.
"""
import ctypes as C, os, wave, math
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
S=48000
lib=C.CDLL('libfluidsynth.so.3')
def fn(name,restype,args):
 f=getattr(lib,name);f.restype=restype;f.argtypes=args;return f
P=C.c_void_p;I=C.c_int;D=C.c_double;F=C.c_float;CS=C.c_char_p
settings=fn('new_fluid_settings',P,[])()
fn('fluid_settings_setnum',I,[P,CS,D])(settings,b'synth.sample-rate',S)
fn('fluid_settings_setnum',I,[P,CS,D])(settings,b'synth.gain',.20)
fn('fluid_settings_setint',I,[P,CS,I])(settings,b'synth.reverb.active',0)
fn('fluid_settings_setint',I,[P,CS,I])(settings,b'synth.chorus.active',0)
syn=fn('new_fluid_synth',P,[P])(settings)
sf=fn('fluid_synth_sfload',I,[P,CS,I])(syn,os.environ.get('CAFE_SOUNDFONT','/usr/share/sounds/sf2/TimGM6mb.sf2').encode(),1)
if sf<0:raise RuntimeError('Soundfont unavailable')
select=fn('fluid_synth_program_select',I,[P,I,I,I,I]);select(syn,0,sf,0,0);select(syn,1,sf,0,49)
cc=fn('fluid_synth_cc',I,[P,I,I,I]);cc(syn,0,7,90);cc(syn,1,7,35);cc(syn,1,10,72)
on=fn('fluid_synth_noteon',I,[P,I,I,I]);off=fn('fluid_synth_noteoff',I,[P,I,I])
write=fn('fluid_synth_write_float',I,[P,I,P,I,I,P,I,I])
ev=[]
def note(ch,n,t,length,vel):
 ev.append((round(t*S),1,ch,n,vel));ev.append((round((t+length)*S),0,ch,n,0))
def chord(t,notes,length,velocities):
 for i,(n,v) in enumerate(zip(notes,velocities)):note(0,n,t+i*.125,length-i*.11,v)
# Sparse, asymmetrical phrases. An unresolved second hovers over the bass.
chord(.75,[50,57,64],3.8,[44,39,36])
note(0,65,3.64,2.0,33)
chord(6.38,[46,53,60,62],4.1,[38,34,32,38])
note(0,64,10.35,2.15,29)
chord(13.05,[43,50,58,69],4.7,[39,35,31,30])
note(0,65,16.80,2.12,30)
chord(19.55,[45,52,55,59],3.2,[37,32,30,31])
chord(23.02,[50,57,64],3.4,[39,33,30])
# Feeble distant strings, long attack, only a few sustained tones.
for n,t,d,v in [(50,.85,5.6,25),(57,1.4,5.0,24),(46,6.5,5.3,24),(53,6.7,5.0,24),(43,13.3,5.4,24),(58,13.9,4.8,21),(45,19.6,3.8,21),(50,23.1,3.0,23),(64,23.4,2.4,18)]:
 note(1,n,t,d,v)
N=28*S
buf=np.zeros((N,2),np.float32)
def render(a,b):
 if b<=a:return
 dest=buf[a:b]
 write(syn,b-a,dest.ctypes.data,0,2,dest.ctypes.data,1,2)
last=0
for n,active,ch,key,vel in sorted(ev):
 if n>N:break
 render(last,n);last=n
 if active:on(syn,ch,key,vel)
 else:off(syn,ch,key)
render(last,N)
fn('delete_fluid_synth',None,[P])(syn);fn('delete_fluid_settings',None,[P])(settings)
rng=np.random.default_rng(447)
# Distant room, uneven tape speed, narrow-band worn sound. The waveform is
# generated from this score only, not sampled from a commercial recording.
t=np.arange(N)/S
# Natural early reflections and low-passed exponentially decaying stereo tail
for c in [0,1]:
 ir=rng.normal(0,1,round(S*2.8));tr=np.arange(len(ir))/S
 ir*=np.exp(-tr*3.2);ir=sosfilt(butter(2,2100,fs=S,output='sos'),ir)
 ir[:round(.042*S)]=0
 ir/=np.sqrt(np.sum(ir**2))+1e-9
 dry=buf[:,c].copy();buf[:,c]=.84*dry+.40*fftconvolve(dry,ir)[:N]
time=t + .0036*np.sin(2*np.pi*.39*t)+.0012*np.sin(2*np.pi*2.8*t+.4)
for c in [0,1]:buf[:,c]=np.interp(time,t,buf[:,c],left=0,right=0)
buf=sosfilt(butter(2,[62,2450],btype='bandpass',fs=S,output='sos'),buf,axis=0)
mono=buf.mean(1);buf=.72*buf+.28*mono[:,None]
buf=np.tanh(buf*2.8)/2.8
# Faint filtered tape hiss, no recognizable external material.
h=sosfilt(butter(2,[550,2400],btype='bandpass',fs=S,output='sos'),rng.normal(size=N))
buf+=h[:,None]*.00075
env=np.clip(t/.8,0,1)*np.clip((27.7-t)/3.8,0,1)
buf*=env[:,None]
peak=float(np.max(np.abs(buf)));buf*=.42/max(peak,1e-6)
out=Path(os.environ.get('CAFE_SCORE_OUT','/tmp/rain-score.wav'))
with wave.open(str(out),'wb') as w:
 w.setparams((2,2,S,0,'NONE',''));w.writeframes((np.clip(buf,-1,1)*32767).astype('<i2').tobytes())
print(out,peak,20*math.log10(np.sqrt(np.mean(buf**2))))
