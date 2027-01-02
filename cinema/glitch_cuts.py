"""Edit decisions in original 30 Hz frame coordinates, exclusive out points."""
cuts=[(0,55,1),(120,240,1),(244,277,1),(333,405,1),(405,464,1),(464,532,2),(532,570,1),(570,660,1),(660,750,2),(792,870,1),(870,990,4),(990,1080,1),(1104,1164,1),(1164,1212,1),(1212,1320,1)]
def changes(i):
    return any(a<=i<b for a,b in [(153,240),(405,465),(532,660),(792,870),(990,1080),(1164,1320)])
frames=[i for a,b,k in cuts for i in range(a,b,k)]

# A short network-style correction repeats the same stride three times.
start=frames.index(570)
frames[start:start+42]=list(range(570,586))+list(range(586,592))*3+list(range(596,612,2))
assert len(frames)==960
