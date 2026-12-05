from pathlib import Path, PurePosixPath
from concurrent.futures import ThreadPoolExecutor
import gzip, hashlib, json, os, posixpath, re, shutil, subprocess, sys, urllib.request
r,original=(Path(s).resolve() for s in sys.argv[1:3])
e=r/'evidence'; source=e/'v13'; repo=r/'publication'
v12=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V12'
repo_name='vrocchino45-eng/BLOB-HOST-CORE'
url='https://github.com/'+repo_name+'.git'
ref='refs/heads/evidence/director-reviews'
prior='f59042c109e19eb7b81d180f94515647419f7ec9'
dest='EVIDENCE/director/wave-15/v13'
def git(work,*args,env=None):
    return subprocess.check_output(['git','-c','core.whitespace=cr-at-eol','--no-optional-locks','-C',str(work),*map(str,args)],env=env)
def sha(data): return hashlib.sha256(data).hexdigest()
def read(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def save(p,o): p.write_bytes((json.dumps(o,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
def read_refs(raw):
    return {name:oid for oid,name in (line.split() for line in raw.decode('utf-8-sig').splitlines() if line)}
remote=read_refs((e/'remote-before.txt').read_bytes())
local=read_refs((e/'original-refs-before.txt').read_bytes())
proof=read(source/'PRESERVATION.json')
assert remote[ref]==prior and proof['newRuntimeFiles']==proof['newCandidateFiles']==0 and not proof['integratedTracks']
candidates=proof['candidates']
def review_preservation(tip):
    assert read_refs(git(v12/'publication','ls-remote','--refs',url))=={**remote,ref:tip}
    current=read_refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'))
    original_local={k:v for k,v in local.items() if not k.startswith('refs/codex/turn-diffs/')}
    observed={k:v for k,v in current.items() if not k.startswith('refs/codex/turn-diffs/')}
    evidence_tracker='refs/remotes/origin/evidence/director-reviews'
    if tip!=prior and original_local.get(evidence_tracker)==prior and observed.get(evidence_tracker)==tip:
        original_local[evidence_tracker]=tip
    assert original_local==observed,'Protected local refs changed'
    assert git(original,'rev-parse','HEAD').decode().strip()==(e/'original-head-before.txt').read_text().strip()
    assert git(original,'branch','--show-current').decode().strip()=='feature/f1-flow-silt-circuit'
    assert not git(original,'status','--porcelain=v1','-uall')
    assert sha((original/'.git/index').read_bytes())==(e/'original-index-before.txt').read_text().strip()
    history=read(v12/'evidence/v12/PRESERVATION.json')
    for version,sub,rev in [('V7','candidate',history['v7']),('V8','candidate',history['v8']),
         ('V10','pi08',history['v10PI08']),('V10','fl-i02',history['v10FLI02']),('V11','pi08',history['v11Diagnostic']),
         ('V12','pi08',candidates['pi08']['candidate']),('V12','fl-i02',candidates['fl-i02']['candidate']),
         ('V12','publication',prior),('V13','pi08',candidates['pi08']['candidate'])]:
        checkout=r.parent/('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-'+version)/sub
        assert git(checkout,'rev-parse','HEAD').decode().strip()==rev and not git(checkout,'status','--porcelain=v1','-uall'),(version,sub)
    arc=Path('E:/BLOB-GIT01/recovery')
    inventory=read(arc/'inventory.json')
    assert len(inventory['files'])==91
    for row in inventory['files']:
        assert sha((arc/'files'/row['path']).read_bytes())==row['sha256'],row['path']
    assert sha((arc/inventory['bundle']['file']).read_bytes())==inventory['bundle']['sha256']
    return dict(originalClean=True,originalIndexUnchanged=True,protectedRefsUnchanged=True,recoveryFilesVerified=91,
         checkedWorktrees=9,remoteRefChangedOnly=ref if tip!=prior else None)

before=review_preservation(prior)
save(source/'PRESERVATION.json',proof|dict(prePublication=before))
report=source/'pi08/REPORT.md'
s=report.read_text(encoding='utf-8').replace('::createHCContactSurfaces','::createHCCrawlableSurfaces').replace('both production release scopes','both native release scopes')
report.write_bytes(s.encode('utf-8'))
replay=source/'pi08/REPLAY.md'
replay.write_bytes("""# Reproduce the original handoff observation

Use Node 24.14.0 and the locked candidate dependencies. Set up the exact candidate in a clean child directory named `pi08`. Place the observer beside it. From the checkout root, set `BLOB_W15_V13_HANDLING_TRACE` to an output path outside the checkout. Optionally set `BLOB_PI08_SYNCHRONIZED_REPORT` to a second output path to write the original synchronized contact record.

```
node --import file:///absolute/path/observe-handling.mjs --test --test-isolation=none --test-name-pattern "natural directed release pair|frozen reverse-order local handoff" --test-reporter=tap scripts/testPI08NativeAttachment.mjs
```

The external observer reads frames before and after the route's existing update; it forwards the unchanged update and inputs. The Windows preload argument requires an absolute file URL. The raw replay log and regular focused test outputs are retained separately. [Observer](observe-handling.mjs) · [candidate identity](CANDIDATE-MANIFEST.json)
""".encode('utf-8'))

def retrieve(rev,path):
    req=urllib.request.Request('https://raw.githubusercontent.com/'+repo_name+'/'+rev+'/'+path,
       headers={'User-Agent':'BLOB-W15v13-evidence'})
    with urllib.request.urlopen(req,timeout=25) as response: return response.read()

observer=source/'pi08/observe-handling.mjs'
observer.write_bytes(observer.read_bytes().rstrip(b'\r\n')+b'\n')
handling=source/'pi08/HANDLING-RESULTS.json'
handling_doc=read(handling)
handling_doc['observerSHA256']=sha(observer.read_bytes())
save(handling,handling_doc)
def file_inventory(path):
    return {p.relative_to(path).as_posix(): sha(p.read_bytes()) for p in path.rglob('*') if p.is_file()}
build=source/'pi08/REGRESSIONS.json'
regressions=read(build)
comparison=file_inventory(r/'build-pi08')
assert len(comparison)==541 and comparison==file_inventory(v12/'build-pi08')
regressions['build']['identicalFileBytesComparedWithV12']=len(comparison)
save(build,regressions)
entries={}
for p in sorted(source.rglob('*')):
    if not p.is_file() or p.name=='index.json':continue
    raw=p.read_bytes()
    name=p.relative_to(source).as_posix()
    screened=gzip.decompress(raw) if p.suffix=='.gz' else raw
    assert not re.search(rb'(?i)(?:[CE]:[\\/](?:Users|BLOB)|github_pat_|gh[pousr]_[A-Za-z0-9]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bvrocc_000\b)',screened),name
    entries[name]=dict(path=name,bytes=len(raw),sha256=sha(raw))
assert len(entries)==17,sorted(entries)
save(source/'index.json',dict(version=13,parentEvidence=prior,candidates=candidates,
    verdict=dict(PI08='ISOLATED_AUTHORITY_ACCEPTED_MOUNTED_HANDLING_BLOCKED',FLI02='DIRECTOR_APPROVED_BOUNDED_ISOLATED_ADMISSION'),
    evidenceOnly=True,documents=list(entries.values())))
raw=(source/'index.json').read_bytes()
entries['index.json']=dict(path='index.json',bytes=len(raw),sha256=sha(raw))
for rel in (p for p in entries if p.endswith('.md')):
    for link in re.findall(r'\[[^]]+\]\(([^)]+)\)',(source/rel).read_text(encoding='utf-8')):
        if '://' in link:continue
        resolved=posixpath.normpath(posixpath.join(dest,posixpath.dirname(rel),link))
        if resolved.startswith(dest+'/'):assert resolved[len(dest)+1:] in entries,(rel,link)
        else: assert git(v12/'publication','cat-file','-t',prior+':'+resolved).decode().strip()=='blob',(rel,link)
files=sorted(dest+'/'+rel for rel in entries)
assert repo.exists() and git(repo,'rev-parse','HEAD').decode().strip()==prior
assert git(repo,'remote','get-url','origin').decode().strip()==url
assert sorted(git(repo,'diff','--cached','--name-only').decode().splitlines())==files
assert not git(repo,'diff','--name-only')
assert not git(repo,'ls-files','--others','--exclude-standard')
for rel in entries: shutil.copy2(source/rel,repo/dest/rel)
git(repo,'add','--',dest)
git(repo,'diff','--cached','--check')
assert sorted(git(repo,'diff','--cached','--name-only').decode().splitlines())==files
for name,meta in entries.items(): assert sha(git(repo,'show',':'+dest+'/'+name))==meta['sha256']
git(repo,'commit','--quiet','-m','docs(evidence): register Wave 15 v13 handling audit and energy admission')
tip=git(repo,'rev-parse','HEAD').decode().strip()
assert git(repo,'rev-parse','HEAD^').decode().strip()==prior
assert sorted(git(repo,'diff','--name-only',prior,tip).decode().splitlines())==files
assert not git(repo,'status','--porcelain=v1','-uall')
save(e/'publication-prepared.json',dict(commit=tip,parent=prior,files=len(entries)))
print('v13 evidence commit prepared',tip,flush=True)

for scope,meta in candidates.items():
    manifest=json.loads(retrieve(prior,dest.replace('/v13','/v12')+'/'+scope+'/CANDIDATE-MANIFEST.json'))
    blob=retrieve(prior,dest.replace('/v13','/v12')+'/'+scope+'/CANDIDATE.patch')
    assert (manifest['source'],manifest['parent'],manifest['tree'])==(meta['candidate'],meta['parent'],meta['tree'])
    assert sha(blob)==manifest['patchSHA256']
    reference=v12/scope
    replay=r/'tmp'/('reconstructed-'+scope)
    git(r,'clone','--quiet','--no-local','--no-checkout',reference,replay)
    patch=r/'tmp'/('remote-'+scope+'.patch')
    patch.write_bytes(blob)
    env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp'/('remote-'+scope+'.index'))}
    git(replay,'read-tree',meta['parent'],env=env)
    git(replay,'apply','--unidiff-zero','--cached','--check',patch,env=env)
    git(replay,'apply','--unidiff-zero','--cached',patch,env=env)
    assert git(replay,'write-tree',env=env).decode().strip()==meta['tree']
    for f,checksum in meta['sourceSHA256'].items(): assert sha(git(replay,'show',':'+f,env=env))==checksum
after=review_preservation(prior)
receipt=dict(verdict='VERIFIED_LOCAL_PUBLICATION_PENDING_AUTHORIZATION',commit=tip,parent=prior,localDocumentsVerified=len(entries),
    freshV12GitHubFilesVerified=proof['verifiedV12Documents'],preservedCandidatesReconstructed=True,
    indexSHA256=entries['index.json']['sha256'],productionFilesChanged=0,candidateBranchesPushed=False,
    evidencePublished=False,**after)
save(e/'LOCAL-EVIDENCE-RECEIPT.json',receipt)
print(json.dumps(receipt))

