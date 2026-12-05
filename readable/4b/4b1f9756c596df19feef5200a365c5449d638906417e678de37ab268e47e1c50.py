from io import BytesIO
from pathlib import Path
from PIL import Image
import subprocess
root = Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/evidence/mounted-browser')
ffmpeg = Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache/ffmpeg-1011/ffmpeg-win64.exe')
for mode in ['equal', 'one-to-three']:
    frames = sorted(root.glob(f'{mode}-motion-*.png'))
    assert len(frames) == 36
    stream = BytesIO()
    for frame in frames:
        with Image.open(frame) as image:
            image.convert('RGB').save(stream, 'JPEG', quality=94)
    target = root / f'{mode}.webm'
    subprocess.run(
        [ffmpeg, '-hide_banner', '-loglevel', 'warning', '-nostdin', '-n',
         '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '12', '-i', 'pipe:0',
         '-frames:v', '36', '-c:v', 'libvpx', '-pix_fmt', 'yuv420p', '-b:v', '600k', target],
        input=stream.getvalue(), check=True)
    print(target.name, target.stat().st_size)
