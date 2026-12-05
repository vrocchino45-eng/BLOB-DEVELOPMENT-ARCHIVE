from pathlib import Path
from PIL import Image, ImageDraw
from io import BytesIO
import hashlib, json, os, subprocess, sys

e = Path(sys.argv[1])
source = json.loads((e/'IN04-C1-manifest.json').read_text(encoding='utf-8'))
ffmpeg = Path(sys.argv[2])
assets = e/'recordings'
assets.mkdir(exist_ok=True)
fps = 12
movies = []

def read(*names):
    return json.loads(e.joinpath(*names).read_text(encoding='utf-8'))

def existing(*names):
    for name in names:
        if (e/name/'summary.json').exists():
            return name
    raise AssertionError('Missing capture: '+str(names))

def render(title, subtitle, panels, columns=2, size=(1440,816)):
    frame = Image.new('RGB', size, '#141b20')
    doc = ImageDraw.Draw(frame)
    doc.text((18, 14), title, fill='#f1e5ce', font_size=22)
    doc.text((18, 45), subtitle, fill='#a9ced4', font_size=14)
    width = (size[0]-40)//columns
    rows = (len(panels)+columns-1)//columns
    height = (size[1]-89)//rows
    for index, (folder, shot, label) in enumerate(panels):
        x = 15+index%columns*width
        y = 75+index//columns*height
        doc.text((x+4,y),label,fill='#f1e5ce',font_size=13)
        if shot:
            with Image.open(e/folder/shot) as original:
                picture = original.convert('RGB')
                picture.thumbnail((width-12,height-21),Image.Resampling.LANCZOS)
                frame.paste(picture,(x+(width-picture.width)//2,y+19))
    output = BytesIO()
    frame.save(output,'JPEG',quality=91)
    return output.getvalue()

def movie(name, frames, classification, commits, description):
    path = assets/name
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-nostdin','-n','-f','image2pipe','-c:v','mjpeg',
                    '-framerate',str(fps),'-i','pipe:0','-frames:v',str(len(frames)),'-c:v','libvpx',
                    '-pix_fmt','yuv420p','-b:v','1150k',path],input=b''.join(frames),check=True)
    assert 0 < len(frames)/fps < 25*60
    movies.append({'filename':name,'source':'recordings/'+name,'bytes':path.stat().st_size,
                   'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'durationSeconds':len(frames)/fps,
                   'evidenceClass':classification,'sources':commits,'description':description})

oblique=read('pi06-browser','summary.json')
assert oblique['commit']==source['candidate'] and oblique['status']=='PASS'
cases=[row for row in oblique['cases'] if row['mode'].startswith('mu') and not row['miss']]
assert len(cases)==8
friction=[]
for c in cases:
    assert len(c['events'])==1 and len(c['retrievals'])==2 and c['inventoryQ']==8
    motion=sorted([x for x in c['captures'] if x['label'].startswith('motion-')],key=lambda x:x['frame'])
    assert len(motion)==36
    contact=next(x for x in c['captures'] if x['label']=='accepted')
    ix=next(i for i,x in enumerate(motion) if x['frame']==contact['frame'])
    event=c['events'][0]
    metrics=event['impactFriction']
    friction.append((c,motion,ix,metrics,event))
frames=[]
for mass in ("equal","one-to-three"):
    group=[entry for entry in friction if entry[0]['mode'].endswith('-'+mass) and (mass=="one-to-three" or 'one-to-three' not in entry[0]['mode'])]
    assert len(group)==4
    intro=render('PI06 - oblique contact response',
      'Fixed native 1/60 Ts steps. Matched staging. Contact aligned separately for each result.',
      [('pi06-browser',movie['file'],case['mode'])
       for case,motion,ix,metrics,event in group for movie in [motion[max(0,ix-10)]]],columns=2)
    frames.extend([intro]*(fps*2))
    for rel in range(-10,22):
        cell=[]
        for case,motion,ix,metrics,event in group:
            photo=motion[min(max(ix+rel,0),len(motion)-1)]
            caption=f"{case['mode']} | Jt {metrics['magnitude']:.4f} | slip {metrics['slipBefore']:.3f} to {metrics['slipAfter']:.3f}"
            cell.append(('pi06-browser',photo['file'],caption))
        frame=render('PI06 - '+mass+' mass comparison',
          f'Contact-aligned step {rel:+d}. Caption shows committed witness. Impulse is of both retained grain identities.',cell)
        frames.extend([frame]*2)
    frames.extend([frames[-1]]*(fps*2))
movie('Wave13-PI06-oblique-impact.webm', frames,'Mounted staged mechanical / visual',
      [source['candidate']],'Two four-way restitution-matched comparisons in the admitted native route.')

f=existing('mp08-witness','mp08')
mp=read(f,'summary.json')
assert mp['status']=='PASS' and mp['commit']==source['base']
c=mp['cases'][0]
assert len(c['captures'])==36
frames = []
captions={'A':'Native grain presentation','B':'Native grain + proxy diagnostic','C':'Proxy-aligned color and wire','D':'Proxy-aligned color and contact mark'}
for view in ['normal-facing','oblique','along-normal']:
    for phase in ['approach','accepted','after']:
        small=[shot for shot in c['captures'] if shot['view']==view and shot['label'].startswith(phase+'-')]
        assert len(small)==4
        frame=render('MP08 - '+view+' / '+phase,
            f"Matched owner step {small[0]['frame']}. Center separation {small[0]['projectedCenterSeparationPx']:.1f} px. Temporary treatments.",
            [(f,shot['file'],captions[shot['label'][-1]]) for shot in small])
        frames.extend([frame]*(fps*3))
movie('Wave13-MP08-representation.webm',frames,'Staged comparison / visual diagnostic',
      [mp['commit']],'Four matched presentations at each of nine view and interval combinations.')

f=existing('ed13-final','ed13','ed13-witness')
ed=read(f,'summary.json')
assert ed['source']==source['base']
frames=[]
for scene in ed['reports']:
    for shot in scene['captures']:
        frame=render('ED - '+scene['name'],
           f"Neutral input observation | native simulation time {shot['simSeconds']:.2f} Ts | {shot['cell']}",
           [(f,shot['file'],scene['scope'])],columns=1)
        frames.extend([frame]*3)
    frames.extend([frames[-1]]*(fps*2))
movie('Wave13-ED-native-experience-audit.webm',frames,'Native visual observations',
      [ed['source']],'Surface Wake, staged Silt Shelf and staged Core Work at rest. Visual evidence only.')

folders=['ordinary-in03-browser','ordinary-in04-browser']
obs=[read(folder,'summary.json') for folder in folders]
assert [row['commit'] for row in obs]==[source['base'],source['candidate']]
both=[row['cases'][0] for row in obs]
assert all(row['mode']=='disabled' and row['events']==[] and row['inventoryQ']==8 for row in both)
frames=[]
for phase in ['approach']+['motion-'+str(i).zfill(3) for i in range(0,36,3)]+['after']:
    samples=[next(item for item in row['captures'] if item['label']==phase) for row in both]
    frame=render('Ordinary IN03 and IN04 comparison',
      'Pair experiment disabled on both boots. Matched directed-release corridor, physical state checked separately.',
      [(folders[i],sample['file'],f"{['IN03 governing','IN04 candidate'][i]} | {phase} | frame {sample['frame']}") for i,sample in enumerate(samples)],
      size=(1440,530))
    frames.extend([frame]*9)
frames.extend([frames[-1]]*(fps*2))
movie('Wave13-ordinary-IN03-IN04.webm',frames,'Ordinary-mode browser comparison',
      [source['base'],source['candidate']],'Same normalized input and staged corridor in both disabled-mode runs.')
with (e/'recordings-local.json').open('x',encoding='utf-8',newline='\n') as store:
    json.dump({'assets':movies,'capturePolicy':'Short focused annotated review clips. Holds and playback pacing are editorial. Native timestamps in raw archives.'},store,indent=2)
    store.write('\n')
print(json.dumps(movies))
