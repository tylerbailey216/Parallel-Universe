"""Create small browser audio copies; supplied WAV originals remain untouched."""
from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets'/'audio';OUT.mkdir(exist_ok=True)
for source,target in [
 ('mixkit-industrial-hum-loop-2139.wav','gallery-hum'),
 ('mixkit-low-drone-engine-hum-2745.wav','still-drone'),
 ('mixkit-wall-clock-tick-tock-1060.wav','still-clock'),
 ('mixkit-industrial-machine-hum-2504.wav','garden-hum'),
 ('mixkit-mystwrious-bass-pulse-2298.wav','nursery-pulse')]:
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(ROOT/source),'-vn','-ac','1','-ar','32000','-c:a','aac','-b:a','64k','-movflags','+faststart',str(OUT/(target+'.m4a'))],check=True)
 print(target,(OUT/(target+'.m4a')).stat().st_size,'bytes')
