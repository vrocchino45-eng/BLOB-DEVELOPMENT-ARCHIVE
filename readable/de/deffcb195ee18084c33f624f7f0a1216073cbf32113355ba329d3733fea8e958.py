from PIL import Image, ImageDraw
from pathlib import Path
from io import BytesIO
import hashlib, json, subprocess, sys

e=Path(sys.argv[1])
prior=Path(sys.argv[2])
ffmpeg=Path(sys.argv[3])
out=e/'mp10'
out.mkdir(exist_ok=False)
movies=e/'recordings'
movies.mkdir(exist_ok=True)
fps=6

def read(*parts):
    return json.loads(e.joinpath(*parts).read_text(encoding='utf-8-sig'))

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def write(path,data):
    path.write_text(json.dumps(data,indent=2)+'\n',encoding='utf8')

def board(title,description,size=(1460,630)):
    im=Image.new('RGB',size,'#171c1d')
    d=ImageDraw.Draw(im)
    d.text((35,28),title,fill='#efe0c1',font_size=32)
    d.text((36,76),description,fill='#c3d3cf',font_size=20)
    return im,d

def photo(im,file,x,y,w,h):
    with Image.open(file) as raw:
        snap=raw.convert('RGB')
        snap.thumbnail((w,h),Image.Resampling.LANCZOS)
        im.paste(snap,(x+(w-snap.width)//2,y+(h-snap.height)//2))

def bottom(d,text,y=583):
    d.text((36,y),text,fill='#a9c1ba',font_size=19)

phase=[]
def save(name,im,kind,witness):
    file=out/(name+'.png')
    im.save(file)
    phase.append({'name':name,'file':'mp10/'+file.name,'sha256':digest(file),'classification':kind,'witness':witness})

cx=read('CX01-measurements.json')
fixtures=read('Wave15-fixture-witnesses.json')
candidate=read('IN06-C1-manifest.json')
attachment=fixtures['values'][0]['tape']
flow=fixtures['values'][1]['tape']
old=prior/'mp09'
def native_board(title,sub,file,caption,name,witness):
    im,d=board(title,sub)
    photo(im,file,30,110,1400,454)
    bottom(d,caption)
    save(name,im,'Native staged renderer',witness)
native_board('Unconnected materials','Native Silt approach before accepted pair impact',
             old/'equal-approach-normal-facing-A.png','Native geometry, same view used for the contact witness.',
             '01-unconnected',{'wave':14,'case':'MP09 approach/normal-facing/A'})
native_board('Accepted contact','Native Silt impact and accepted-only identity tag from MP09',
             old/'equal-accepted-normal-facing-C.png','The review tag names actual contacting grains. This observation carries no attachment or Flow claim.',
             '02-contact',{'wave':14,'case':'MP09 accepted/normal-facing/C'})

def attachment_board(title,sub,state,name,caption):
    im,d=board(title,sub)
    owner=state['state']
    samples=owner['specimens']
    xy=[(590,313),(870,313)]
    for i,((x,y),part) in enumerate(zip(xy,samples)):
        d.rounded_rectangle((x-77,y-67,x+77,y+67),radius=48,
                            fill=['#39787b','#775e3e'][i],outline='#e3d4b9',width=2)
        d.text((x-36,y-20),['Grain A','Grain B'][i],fill='#fff0d1',font_size=20)
        d.text((x-76,y+91),f"x {part['x']:.3f} Lw",fill='#b6cdc4',font_size=19)
    if owner['connected']:
        d.line((xy[0][0]+80,313,xy[1][0]-80,313),fill='#e2c890',width=6)
    if state['operation']=='load':
        d.line((260,313,476,313),fill='#deba83',width=5)
        d.polygon([(476,313),(447,297),(447,329)],fill='#deba83')
    d.text((35,138),f"{state['operation']} | sequence {owner['sequence']} | connection {'retained' if owner['connected'] else 'released'}",
           fill='#dbd1b9',font_size=21)
    d.text((35,491),f"Reaction {state['reaction']:.3f} Mr·Lw/Ts²   Work {state['work']:.3f} E   Kinetic change {state['kineticChange']:.3f} E",
           fill='#b9d3cc',font_size=22)
    bottom(d,caption)
    save(name,im,'Isolated axial attachment schematic',{'operation':state['operation'],'sequence':owner['sequence'],'connected':owner['connected']})
attachment_board('Retained mechanical attachment','Isolated axial model. The manipulation input has released.',
                 attachment['states'][1],'03-attachment','The link shows the retained constraint. No gameplay object, Flow state or custody was created.')
attachment_board('Supported axial load','Isolated model state at the measured load step',
                 attachment['states'][2],'04-supported-load','Applied force, reaction and work are drawn from the evaluated model. Particle outlines are diagram symbols.')
def flow_board(title,sub,step,name,caption):
    im,d=board(title,sub)
    s=flow['steps'][step]
    for i,(y,r) in enumerate(zip([250,389],s['deliveries'])):
        ink='#87cbb2' if r['quantity']>0 else '#ad927c'
        d.rounded_rectangle((190,y-52,1270,y+54),radius=14,fill='#262c29',outline=ink,width=3)
        d.text((220,y-22),r['id'],fill='#efe0c1',font_size=21)
        d.text((550,y-22),r['reason'],fill=ink,font_size=21)
        d.text((810,y-22),f"I {r['current']:.2f} qF/Ts    q {r['quantity']:.3f} qF",fill='#efe0c1',font_size=21)
    d.text((36,502),f"Source debit {s['debit']:.3f} E   Receiver work {s['acceptance']:.3f} E   Loss {s['loss']:.3f} E",
           fill='#c3d3cf',font_size=22)
    bottom(d,caption)
    save(name,im,'Isolated FL-I02 ledger schematic',{'step':step+1,'debit':s['debit'],'receiver':s['acceptance'],'loss':s['loss']})
flow_board('Energetic connection','Two compatible closed paths in the independent FL-I02 topology model',
           0,'05-energetic-connection','Energetic continuity has its own interface and receiver authority. No mechanical link is presumed.')
native_board('Native Flow operation','Owner-confirmed accepted Shelf current in the CX01 replay',
             e/'cx01'/'neutral-flow-baseline.png','Existing native crown, circulation and Shelf cues. The staged receiver is not the isolated FL-I02 model.',
             '06-flow-operation',{'case':'neutral-flow','acceptedCount':cx['cases'][0]['acceptedCount']})
flow_board('Interrupted connection','Open second series path during the same isolated fixture',
           3,'07-interruption','The remaining branch continues. The open branch settles zero current and no catch-up.')
attachment_board('Intentional release','Isolated model after deliberate disconnect',
                 attachment['states'][4],'08-release','Pose and velocity continue. The two original fixture identities each recover once.')

def encode(name,frames,description,sources):
    file=movies/name
    proc=subprocess.Popen([ffmpeg,'-nostdin','-hide_banner','-loglevel','error','-n','-f','image2pipe',
                           '-c:v','mjpeg','-framerate',str(fps),'-i','pipe:0','-c:v','libvpx','-deadline','realtime',
                           '-cpu-used','5','-pix_fmt','yuv420p','-b:v','1250k',file],stdin=subprocess.PIPE)
    count=0
    for image,seconds in frames:
        buffer=BytesIO()
        image.convert('RGB').save(buffer,format='JPEG',quality=93)
        for _ in range(seconds*fps):
            proc.stdin.write(buffer.getvalue())
            count+=1
    proc.stdin.close()
    assert proc.wait()==0
    return {'filename':name,'source':'recordings/'+name,'bytes':file.stat().st_size,'sha256':digest(file),
            'durationSeconds':count/fps,'description':description,'sources':sources}

media=[]
media.append(encode('Wave15-MP10-functional-connection.webm',
    ((Image.open(e/row['file']),8) for row in phase),
    'Native and separately labelled numerical witnesses for eight connection phases.',
    [candidate['base'],candidate['candidate']]))
def cx_frames():
    for step in ['baseline','step-30','step-108','step-120']:
        im,d=board('CX01 matched Silt controls',step+' | native input and receiver ownership after staged setup',(1520,1020))
        for i,row in enumerate(cx['cases']):
            x=(i%2)*748+15
            y=(i//2)*440+130
            d.text((x+20,y),row['profile'],fill='#f1e5c7',font_size=23)
            photo(im,e/'cx01'/f"{row['profile']}-{step}.png",x,y+28,732,366)
            d.text((x+20,y+398),f"Held window drift {row['relativeDisplacement']:.3f} Lw   accepted {row['acceptedCount']}/108",
                   fill='#becfc9',font_size=17)
        yield im,16
media.append(encode('Wave15-CX01-Silt-drift.webm',cx_frames(),
    'Four native matched input profiles. Each input/release phase is retained with case totals separately annotated.',[candidate['base']]))
write(e/'MP10-manifest.json',{'verdict':'DIAGNOSTIC_ONLY','source':candidate['base'],'fixtureSource':candidate['candidate'],
     'stages':phase,'lockedGeometry':True,'runtimeChanges':[],'humanReview':'OPEN'})
write(e/'recordings-local.json',{'assets':media,'scope':'Short annotated staged engineering and visual evidence. Preserve native timestamps separately.'})
print(json.dumps({'cards':len(phase),'recordings':[(x['filename'],x['durationSeconds']) for x in media]}))
