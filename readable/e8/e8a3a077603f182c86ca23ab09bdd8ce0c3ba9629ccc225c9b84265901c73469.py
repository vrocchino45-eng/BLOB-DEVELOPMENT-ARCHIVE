from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw
import json, subprocess, hashlib
root = Path("E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence/mp06")
data = json.loads((root/"summary.json").read_text(encoding="utf-8"))
assert data["commit"] == "18491dcdd608d5e06868a7da573de106ba25647d" and data["status"] == "PASS"
case = data["cases"][0]
assert len(case["captures"]) == 27 and len(case["events"]) == 1
geo = case["geometry"]
assert abs(geo["proxyDistance"] - 0.12) <= 1e-10
assert abs(geo["inferredAtContactVisualClearance"] + 0.213476512579039) <= 1e-10
assert case["inventoryQ"] == 8 and case["receiptParityAtContact"]
shots = {row["label"]:row for row in case["captures"]}
frames=[]
for phase in ["approach","accepted","after"]:
    canvas = Image.new("RGB", (1440, 880), "#101418")
    draw = ImageDraw.Draw(canvas)
    actual = shots[f"{phase}-oblique-A"]
    draw.text((16, 12), f"MP06 | {phase.upper()} | simulation frame {actual['frame']} | {actual['simSeconds']:.3f} Ts", fill="#f1f5f4")
    for col, name in enumerate(["A  Native","B  Proxy outline","C  Aligned diagnostic form"]):
        draw.text((col*480+13,38),name,fill="#aee6e1")
    for row, view in enumerate(["oblique","close","normal"]):
        for col, mode in enumerate("ABC"):
            with Image.open(root / shots[f"{phase}-{view}-{mode}"]["file"]) as source:
                canvas.paste(source.convert("RGB").resize((480,270), Image.Resampling.LANCZOS),(col*480,61+row*270))
            draw.text((col*480+12,73+row*270),view,fill="#ffffff",stroke_width=2,stroke_fill="#101418")
    image=BytesIO()
    canvas.save(image,"JPEG",quality=93)
    frames.extend([image.getvalue()]*12)
asset = root/"MP06-geometry-comparison.webm"
ff=Path("E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache/ffmpeg-1011/ffmpeg-win64.exe")
subprocess.run([ff,"-hide_banner","-loglevel","error","-nostdin","-n","-f","image2pipe","-c:v","mjpeg",
 "-framerate","12","-i","pipe:0","-frames:v","36","-c:v","libvpx","-pix_fmt","yuv420p","-b:v","1000k",asset],
 input=b"".join(frames),check=True)
report={"verdict":"PASS","source":data["commit"],"chromium":data["chromium"],"geometry":geo,"images":case["captures"],
 "comparison":{"A":"native","B":"native plus proxy outline","C":"temporary proxy-aligned diagnostic replacing only the two visible grain representations"},
 "scope":"Three presentations and three cameras at matched browser states. The recorded impact marker is the first observed render after the owner contact, with analytical contact positions retained in the event.",
 "capturePlayback":"Three phase stills, one second each at 12 fps. Staged visual evidence.",
 "recording":{"file":asset.name,"bytes":asset.stat().st_size,"sha256":hashlib.sha256(asset.read_bytes()).hexdigest()}}
(root.parent/"MP06-comparison.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
print(report["recording"])
