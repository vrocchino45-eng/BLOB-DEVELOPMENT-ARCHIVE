from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw
import json, subprocess, hashlib, math
e = Path("E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence")
root = e/"in03-browser"
pin = json.loads((e/"IN03-C1-manifest.json").read_text(encoding="utf-8"))
b = json.loads((root/"summary.json").read_text(encoding="utf-8"))
n = json.loads((e/"IN03-PI05-mounted.json").read_text(encoding="utf-8"))
assert b["commit"] == n["source"] == pin["candidate"]
modes = ["e0-equal","e05-equal","e1-equal","e0-one-to-three","e05-one-to-three","e1-one-to-three"]
comparisons = []
for i, mode in enumerate(modes):
    replay = next(row for row in b["cases"] if row["mode"]==mode and not row["miss"])
    mounted = next(row for row in n["mounted"] if row["id"]==mode)
    assert len(replay["events"]) == len(mounted["events"]) == 1
    motion=sorted([p for p in replay["captures"] if p["label"].startswith("motion-")],key=lambda p:p["frame"])
    assert len(motion) == 36
    contact=next(x for x in replay["captures"] if x["label"]=="accepted")
    impact=next(j for j,item in enumerate(motion) if item["frame"]==contact["frame"])
    report = lambda p: {k:p[k] for k in ["frame","substep","contactSeconds","impulse","normal","momentumBefore","momentumAfter","kineticEnergyBefore","kineticEnergyAfter","kineticEnergyLost","id","units"]}
    comparisons.append({"mode":mode,"mass": "1:1" if i<3 else "1:3","e":[0,.5,1][i%3],"browserImpactIndex":impact,
      "browserContact":report(replay["events"][0]),"mountedContact":report(mounted["events"][0]),
      "mountedRates":mounted["witness"],"initial":replay["initial"],"browserSetup":replay["trialSetup"],
      "retrievals":replay["retrievals"],"inventoryQ":replay["inventoryQ"],"receiptParity":replay["receiptParityAtContact"],"motion":motion})
approaches=[]
for first in [0,3]:
    group = comparisons[first:first+3]
    vals = [row["mountedRates"]["approach"] for row in group]
    approaches.append({"mass":group[0]["mass"],"incomingApproachLwPerTs":vals,"spread":max(vals)-min(vals),
      "identicalStagedCorridor":all([[v["position"],v["velocity"]] for v in row["initial"]] == [[v["position"],v["velocity"]] for v in group[0]["initial"]] for row in group)})
clips=[]
for delta in range(-8,22):
    image=Image.new("RGB",(1440,620),"#101417")
    doc=ImageDraw.Draw(image)
    doc.text((14,10),f"IN03 | matched contact phases | relative step {delta:+d} at 1/60 Ts | staged reproduction",fill="white")
    for i, case in enumerate(comparisons):
        x=(i%3)*480
        y=38+(i//3)*290
        ix=max(0,min(35,case["browserImpactIndex"]+delta))
        frame=case["motion"][ix]
        doc.text((x+12,y),f"{case['mass']} Mr | e={case['e']} | sim frame {frame['frame']}",fill="#ade8e4")
        with Image.open(root/frame["file"]) as source:
            image.paste(source.convert("RGB").resize((480,270),Image.Resampling.LANCZOS),(x,y+15))
    stream=BytesIO()
    image.save(stream,"JPEG",quality=91)
    clips.append(stream.getvalue())
target=root/"IN03-revision-6-contact-montage.webm"
enc=Path("E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache/ffmpeg-1011/ffmpeg-win64.exe")
subprocess.run([enc,"-hide_banner","-loglevel","error","-nostdin","-n","-f","image2pipe","-c:v","mjpeg","-framerate","12",
 "-i","pipe:0","-frames:v",str(len(clips)),"-c:v","libvpx","-pix_fmt","yuv420p","-b:v","1000k",target],input=b"".join(clips),check=True)
report={"verdict":"PASS","source":pin["candidate"],"revision":6,"classification":"staged-engineering",
 "ordinaryControls": [{"mode":c["mode"],"miss":c["miss"],"impacts":len(c["events"])} for c in b["cases"][6:]],
 "identicalInputVersusMatchedContact":{"controllerLaw":"Same normalized acquisition and launch tape, staged corridor after authenticated release",
  "measuredContact":approaches,"note":"Evaluate actual admitted contact vectors after native-force stages. Input equality by itself does not guarantee equal contact velocity."},
 "comparisons":comparisons,"playback":"30 frames at 12 fps with panels aligned to their own admitted event. Source fixed-step running is 60 steps per Ts. End panels hold boundary frames when needed.",
 "asset":{"file":target.name,"bytes":target.stat().st_size,"sha256":hashlib.sha256(target.read_bytes()).hexdigest()}}
(e/"IN03-Director-results.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
print(json.dumps({"measured":approaches,"asset":report["asset"]}))
