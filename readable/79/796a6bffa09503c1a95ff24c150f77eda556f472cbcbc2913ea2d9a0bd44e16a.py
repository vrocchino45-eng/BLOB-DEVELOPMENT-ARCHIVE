from PIL import Image, ImageChops
from pathlib import Path
import json,sys
e=Path(sys.argv[1])
views=['normal-facing','oblique','along-normal','ordinary-distance']
out={}
for v in views:
 a=Image.open(e/'mp09'/f'equal-accepted-{v}-A.png').convert('RGB')
 out[v]={}
 for variant in ('B','C'):
  b=Image.open(e/'mp09'/f'equal-accepted-{v}-{variant}.png').convert('RGB')
  diff=ImageChops.difference(a,b)
  pixels=list(diff.getdata())
  out[v][variant]={'changedPixels':sum(x!=(0,0,0) for x in pixels),'over16Pixels':sum(max(x)>16 for x in pixels),'maxChannelDifference':max(map(max,pixels)),'bounds':diff.getbbox()}
print(json.dumps(out))