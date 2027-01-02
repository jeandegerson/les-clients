"""Encode the 44-second take, then hold the house closing card for two seconds."""
from pathlib import Path
import argparse,subprocess
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('frames',type=Path)
parser.add_argument('sound',type=Path)
parser.add_argument('out',type=Path)
args=parser.parse_args()
for i in range(1320):
    if not (args.frames/f'{i:05}.jpg').is_file():
        raise ValueError(f'Missing frame {i}')
vf=("eq=gamma=1.05:saturation=0.99:contrast=1.025,unsharp=5:5:0.23,scale=1080:1920:flags=lanczos,setsar=1,fps=30,"
    "tpad=stop_mode=add:stop=60:color=0x25241f,"
    "drawtext=font=Serif:text='casual coffee game':fontsize=80:fontcolor=0xeee3c9:"
    "x=(w-tw)/2:y=(h-th)/2:enable='gte(t,44)',format=yuv420p")
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',str(args.frames/'%05d.jpg'),
    '-i',str(args.sound),'-vf',vf,'-af','volume=9.6dB,alimiter=limit=0.76:level=false:latency=1',
    '-t','46','-c:v','libx264','-crf','17','-preset','veryfast','-threads','5','-c:a','aac',
    '-ar','44100','-disposition:a:0','default','-b:a','192k','-movflags','+faststart',str(args.out)],check=True)
