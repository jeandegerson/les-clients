"""Take the original location tracks through the alternate cuts. Add the glitch cues."""
from glitch_cuts import cuts,frames

def alternate(source,add,sr,resample_poly,np):
    old=source.copy()
    source.fill(0)
    cursor=0
    for a,b,k in cuts:
        n=len(range(a,b,k))*sr//30
        clip=old[a*sr//30:b*sr//30]
        if k!=1:clip=resample_poly(clip,1,k,axis=0)
        ramp=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(.012*sr))
        source[cursor:cursor+n]+=clip[:n]*ramp[:,None]
        cursor+=n
    assert cursor==32*sr
    # The cigarette still gets a serious score. Let the first clank interrupt it.
    add(0,'waltz',.97,dur=3.28,fade=.115)
    add(3.12,'chair',.14,dur=.46,rate=1.8)
    add(3.15,'metal',.19,rate=1.52)
    add(4.20,'ceramic2',.42,rate=.74)
    add(4.24,'thud',.31,rate=.81)
    add(4.42,'voice_scream1',.273,rate=1.29)
    add(5.39,'wood1',.3,rate=.75)
    # Slapstick piano starts precisely on the cut to the laughing man.
    add(5.84,'jaunty',.29,fade=.51)
    for i in range(6):
        add(9.51+i*.192,'wood2',.195,rate=1.05+.147*i,pan=(-1)**i*.5)
    add(9.85,'wings',.42,rate=1.61)
    add(12.34,'wings',.63,rate=1.41)
    add(12.665,'coo',.36,dur=.9,fade=.11,rate=1.43)
    # Broken footstep loop under the glide.
    source[round(13.7*sr):round(16.7*sr)]*=.55
    for i in range(6):add(13.832+i*.2,'step1',.28,dur=.164,rate=.91)
    add(15.12,'scrape2',.19,rate=.68)
    for i in range(6):
        add(18.46+i/3,'ceramic',.048,rate=1.42+i*.125,pan=.48*(-1)**i)
    add(20.66,'topple1',.18,rate=1.35)
    for i in range(4):
        add(21.98+i*.505,'wings',.49,rate=.94+i*.22,pan=(-1)**i*.47)
    add(22.51,'voice_gasp2',.32,rate=1.45)
    add(23.05,'coo',.47,rate=1.56)
    # Leave only the table setting under the resurrection.
    add(27.24,'wood2',.37,rate=.77)
    add(27.31,'coo',.52,dur=1.04,rate=1.07,fade=.17)
    source[round(28.49*sr):31*sr]*=.18
    add(28.36,'wings',.83,rate=.87)
    add(28.5,'voice_scream1',.382,rate=.82,pan=.22)
    add(28.75,'drag1',.26,rate=1.21)
    add(30.744,'topple2',.38,rate=1.27,dur=.29,fade=.035)
    source[round(30.95*sr):]=0
    add(31.055,'coo',.75,rate=.71,dur=2.42,fade=.33)
    return source[:34*sr]
