"""Inspect the supplied clips without changing the originals."""
import wave,array,math
from pathlib import Path
for path in sorted(Path('.').glob('*.wav')):
 with wave.open(str(path),'rb') as sound:
  duration=sound.getnframes()/sound.getframerate()
  if sound.getsampwidth()!=2:print(path.name,'duration',round(duration,2),'seconds');continue
  samples=array.array('h',sound.readframes(sound.getnframes()));peak=max(abs(v) for v in samples)/32768;rms=math.sqrt(sum((v/32768)**2 for v in samples)/len(samples))
  print(f'{path.name}: {duration:.2f}s, peak={peak:.3f}, RMS={rms:.3f}')
