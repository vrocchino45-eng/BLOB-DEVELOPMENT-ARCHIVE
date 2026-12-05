from pathlib import Path
from PIL import Image, ImageDraw
from io import BytesIO
import hashlib, json, subprocess, sys

e=Path(sys.argv[1])
ffmpeg=Path(sys.argv[2])
out=e/'recordings'
out.mkdir(exist_ok=True)
fps=6
base=json.loads((e/'IN05-C1-manifest.json').read_text())
media=[]

def read(*parts):
    return json.loads(e.joinpath(*parts).read_text(encoding='utf-8-sig'))

def page(title, subtitle, size=(1920,600)):
    img=Image.new('RGB',size,'#151c20')
    doc=ImageDraw.Draw(img)
    doc.text((28,13),title,fill='#f2e6d2',font_size=30)
    doc.text((29,52),subtitle,fill='#b9d6d4',font_size=19)
    return img,doc

def photo(image, filepath, left, top, wide, high):
    with Image.open(filepath) as raw:
        original=raw.convert('RGB')
        original.thumbnail((wide,high),Image.Resampling.LANCZOS)
        image.paste(original,(left+(wide-original.width)//2,top+(high-original.height)//2))

def jpeg(image):
    output=BytesIO()
    image.save(output,format='JPEG',quality=94)
    return output.getvalue()

def movie(name, frames, evidence, sources, description):
    source=out/name
    cmd=[ffmpeg,'-hide_banner','-loglevel','error','-nostdin','-n',
         '-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','pipe:0','-frames:v',str(len(frames)),
         '-c:v','libvpx','-deadline','realtime','-cpu-used','5','-pix_fmt','yuv420p','-b:v','1300k',source]
    subprocess.run(cmd,input=b''.join(frames),check=True)
    duration=len(frames)/fps
    assert 60<=duration<=120
    media.append({'filename':name,'source':'recordings/'+name,'bytes':source.stat().st_size,
                  'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'durationSeconds':duration,
                  'evidenceClass':evidence,'sources':sources,'description':description})

def mp():
    m=read('MP09-qualification.json')
    assert m['physicalStateParity'] and m['frames']==36
    frames=[]
    for x in m['cases']:
        img,doc=page('MP09 matched contact presentation',
          f"{x['phase']} at {x['view']} | native step {x['frame']} | projected center distance {x['centerPixels']:.2f} px")
        for i,shot in enumerate(x['files']):
            left=12+i*634
            doc.text((left+16,100),['A  Native','B  Depth-tested contact accent','C  Accepted-contact identity cue'][i],
                     fill='#e1d4c2',font_size=20)
            photo(img,e/'mp09'/shot['name'],left,145,625,394)
        doc.text((29,553),'Actual native geometry in all panels. C is a temporary review composite. No extra grain renders.',fill='#b9d6d4',font_size=19)
        frames.extend([jpeg(img)]*(fps*5))
    movie('Wave14-MP09-contact-representation.webm',frames,'Matched visual diagnostic',[m['source']],
          'Three treatments, four views and three owner phases from the same step in each comparison.')

def flow():
    model=read('FL-I01-IN05-measurements.json')
    assert model['verdict']=='PASS' and len(model['cases'])==4
    frames=[]
    for step in range(12):
        img,doc=page('FL-I01 two-material pathway',
          f"Numerical fixture | step {step+1} at {(step+1)*0.25:.2f} Ts | fixed potentials, provisional qF and reference energy E",(1600,750))
        for i,scenario in enumerate(model['cases']):
            x=32+(i%2)*785
            y=108+(i//2)*302
            result=scenario['timeline'][step]
            doc.rounded_rectangle((x,y,x+755,y+271),radius=13,fill='#1c282d',outline='#41555e')
            doc.text((x+19,y+13),scenario['name'],fill='#f1e5cf',font_size=23)
            accepted=result['current']>0
            ink='#a4e9ba' if accepted else '#bd8f7c'
            doc.text((x+19,y+48),f"{result['reason']}  |  I {result['current']:.2f} qF/Ts",
                     fill=ink,font_size=19)
            labels=['Source','A','B','Receiver']
            positions=[30,220,410,600]
            for j,label in enumerate(labels):
                node=x+positions[j]
                if j<3:
                    next_node=x+positions[j+1]
                    if result['reason']=='open' and j==1:
                        doc.line((node+102,y+115,node+139,y+115),fill=ink,width=4)
                        doc.line((next_node-32,y+115,next_node,y+115),fill=ink,width=4)
                    else:
                        doc.line((node+102,y+115,next_node,y+115),fill=ink,width=4 if accepted else 2)
                doc.rounded_rectangle((node,y+96,node+102,y+134),radius=8,fill=['#3e4848','#315d5d','#635644','#3e4848'][j])
                doc.text((node+8,y+104),label,fill='#f1e5cf',font_size=17)
            doc.text((x+19,y+157),f"Step  moved {result['quantity']:.3f} qF    debit {result['debited']:.3f} E",
                     fill='#f1e5cf',font_size=19)
            doc.text((x+19,y+184),f"Step  receiver work {result['accepted']:.3f} E    losses {result['loss']:.3f} E",
                     fill='#b9d6d4',font_size=19)
            state=result['state']
            doc.text((x+19,y+225),f"Retained in fixture  receiver {state['receiverQuantity']:.3f} qF    loss {state['dissipatedEnergy']:.3f} E",
                     fill='#b9d6d4',font_size=17)
        frames.extend([jpeg(img)]*(fps*5))
    movie('Wave14-FL-I01-two-material-pathway.webm',frames,'Executable numerical-flow witness',[base['candidate']],
          'Matched conductive, higher-conductivity, incompatible and capped pathways. Steps 5–7 briefly open the seam in compatible paths.')

def ordinary():
    dirs=['ordinary-in04','ordinary-in05']
    runs=[read(folder,'summary.json') for folder in dirs]
    assert [r['commit'] for r in runs]==[base['base'],base['candidate']]
    samples=[r['cases'][0] for r in runs]
    assert all(s['mode']=='disabled' and not s['events'] and s['inventoryQ']==8 for s in samples)
    frames=[]
    phases=['approach']+[f'motion-{i:03}' for i in range(0,36,3)]+['after']
    for k,phase in enumerate(phases):
        img,doc=page('Ordinary IN04 and isolated IN05',
          'Same native route, directed input tape and disabled pair experiment. No Flow experiment entry in either gameplay build.',(1600,625))
        for i,s in enumerate(samples):
            shot=next(v for v in s['captures'] if v['label']==phase)
            left=17+i*791
            name=['IN04 governing','IN05 isolated'][i]
            doc.text((left+7,100),f"{name}  |  {phase}  |  native frame {shot['frame']}",fill='#e1d4c2',font_size=21)
            photo(img,e/dirs[i]/shot['file'],left,144,775,435)
        frames.extend([jpeg(img)]*(fps*(6 if k in (0,len(phases)-1) else 4)))
    movie('Wave14-IN04-IN05-ordinary-parity.webm',frames,'Staged ordinary-gameplay parity',[r['commit'] for r in runs],
          'Paired staged ordinary-mode browser captures with no laboratory selector. Native timestamps are retained separately.')

mp()
flow()
ordinary()
with (e/'recordings-local.json').open('x',encoding='utf-8',newline='\n') as store:
    json.dump({'assets':media,'policy':'Short annotated visual and engineering evidence. Native time coordinates in manifests. Editorial playback holds.'},store,indent=2)
    store.write('\n')
print(json.dumps(media))
