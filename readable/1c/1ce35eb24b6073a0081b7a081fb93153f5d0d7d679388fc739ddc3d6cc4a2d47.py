from pathlib import Path
import gzip,hashlib,json,os,shutil,subprocess,sys,urllib.request
r,original=(Path(s).resolve() for s in sys.argv[1:3])
e=r/'evidence'; src=e/'v11'; repo=r/'publication'
prior=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V10/publication'
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
target='refs/heads/evidence/director-reviews'
parent='1c956c992707dc3d5ea6695bad4b17d5d966385a'
dest='EVIDENCE/director/wave-15/v11'
def raw(root,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(root),*map(str,args)])
def git(root,*args):return raw(root,*args).decode().strip()
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_bytes().decode('utf-8-sig'))
def save(p,o):p.write_bytes((json.dumps(o,ensure_ascii=False,indent=2)+'\n').encode())
def refs(s):return {ref:oid for oid,ref in (line.split(maxsplit=1) for line in s.splitlines() if line)}
remote_refs=refs((e/'remote-before.txt').read_text(encoding='utf-8-sig'))
local_refs=refs((e/'original-refs-before.txt').read_text(encoding='utf-8-sig'))
original_head=(e/'original-head-before.txt').read_text().strip()
original_index=(e/'original-index-before.txt').read_text().strip().lower()
proof=read(src/'PRESERVATION.json')
assert remote_refs[target]==parent and proof['runtimeFilesChanged']==0
def compare_refs(tip):
    assert refs(git(prior,'ls-remote','--refs',url))=={**remote_refs,target:tip}
    current=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'))
    before={k:v for k,v in local_refs.items() if not k.startswith('refs/codex/turn-diffs/')}
    after={k:v for k,v in current.items() if not k.startswith('refs/codex/turn-diffs/')}
    tracker='refs/remotes/origin/evidence/director-reviews'
    if tip!=parent and before.get(tracker)==parent and after.get(tracker)==tip:before[tracker]=tip
    assert before==after
    assert git(original,'rev-parse','HEAD')==original_head
    assert git(original,'branch','--show-current')=='feature/f1-flow-silt-circuit'
    assert not git(original,'status','--porcelain=v1','-uall')
    assert sha((original/'.git/index').read_bytes())==original_index
    for version,folder,key in [('V7','candidate','v7'),('V8','candidate','v8'),('V10','pi08','v10PI08'),('V10','fl-i02','v10FLI02')]:
        legacy=r.parent/('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-'+version)/folder
        assert git(legacy,'rev-parse','HEAD')==proof[key]
        assert not git(legacy,'status','--porcelain=v1','-uall')
def recovery():
    archive=Path('E:/BLOB-GIT01/recovery')
    inv=read(archive/'inventory.json')
    assert len(inv['files'])==91
    for row in inv['files']:assert sha((archive/'files'/row['path']).read_bytes())==row['sha256'],row['path']
    assert sha((archive/inv['bundle']['file']).read_bytes())==inv['bundle']['sha256']
    return 91
compare_refs(parent)
count=recovery()
files={}
for p in sorted(src.rglob('*')):
    if not p.is_file() or p.name=='index.json':continue
    b=p.read_bytes()
    name=p.relative_to(src).as_posix()
    files[name]={'path':name,'bytes':len(b),'sha256':sha(b)}
assert len(files)==19,sorted(files)
save(src/'index.json',{'version':11,'parentEvidence':parent,'source':proof['v11Diagnostic'],
  'retainedV7':proof['v7'],'retainedV8':proof['v8'],'outcome':{'PI08':'DIAGNOSTIC_REPRODUCED_DUAL_SUPPORT_BLOCKED','FL-I02':'EXACT_BOUNDED_ISOLATED_ADMISSION'},
  'productionFilesChanged':0,'recoveryFilesVerified':count,'documents':list(files.values())})
b=(src/'index.json').read_bytes()
files['index.json']={'path':'index.json','bytes':len(b),'sha256':sha(b)}
assert not repo.exists()
raw(r,'clone','--quiet','--no-local','--no-checkout',prior,repo)
raw(repo,'config','core.autocrlf','false')
raw(repo,'remote','set-url','origin',url)
raw(repo,'switch','--quiet','--detach',parent)
assert git(repo,'rev-parse','HEAD')==parent and not git(repo,'status','--porcelain=v1','-uall')
shutil.copytree(src,repo/dest)
paths=sorted(dest+'/'+path for path in files)
assert sorted(git(repo,'status','--porcelain=v1','-uall').splitlines())==sorted('?? '+p for p in paths)
raw(repo,'add','--',dest)
raw(repo,'diff','--cached','--check')
assert sorted(git(repo,'diff','--cached','--name-only').splitlines())==paths
for p,row in files.items():assert sha(raw(repo,'show',':'+dest+'/'+p))==row['sha256']
raw(repo,'commit','--quiet','-m','docs(evidence): register Wave 15 v11 contact diagnosis and isolated energy admission')
tip=git(repo,'rev-parse','HEAD')
assert git(repo,'rev-parse','HEAD^')==parent
assert sorted(git(repo,'diff','--name-only',parent,tip).splitlines())==paths
assert not git(repo,'status','--porcelain=v1','-uall')
save(e/'publication-prepared.json',{'commit':tip,'parent':parent,'files':len(files)})
print('Evidence commit prepared',tip,flush=True)
raw(repo,'push','origin','HEAD:'+target)
compare_refs(tip)
downloaded={}
for p,row in files.items():
    req=urllib.request.Request('https://raw.githubusercontent.com/vrocchino45-eng/BLOB-HOST-CORE/'+tip+'/'+dest+'/'+p,
     headers={'User-Agent':'BLOB-W15v11-evidence'})
    with urllib.request.urlopen(req,timeout=25) as response:
        data=response.read()
    assert len(data)==row['bytes'] and sha(data)==row['sha256'],p
    downloaded[p]=data
meta=json.loads(downloaded['pi08/CANDIDATE-MANIFEST.json'])
trace=json.loads(downloaded['pi08/CONTACT-WINDOWS.json'])
assert sha(gzip.decompress(downloaded['pi08/SYNCHRONIZED-TRACE.json.gz']))==trace['uncompressedSHA256']
ad=json.loads(downloaded['fl-i02/BOUNDED-ADMISSION.json'])
assert ad['candidate']==proof['v10FLI02'] and ad['status']=='DIRECTOR_APPROVED_BOUNDED_ISOLATED_ADMISSION'
assert meta['source']==proof['v11Diagnostic'] and meta['parent']==proof['v10PI08']
candidate=r/'pi08'
assert git(candidate,'rev-parse','HEAD','HEAD^').split()==[meta['source'],meta['parent']]
assert not git(candidate,'status','--porcelain=v1','-uall')
patch=r/'tmp/remote-v11.patch'
patch.write_bytes(downloaded['pi08/CANDIDATE.patch'])
assert sha(patch.read_bytes())==meta['patchSHA256']
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp/verify-remote-v11.index')}
def mounted_git(*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(candidate),*map(str,args)],env=env)
mounted_git('read-tree',meta['parent'])
mounted_git('apply','--unidiff-zero','--cached','--check',patch)
mounted_git('apply','--unidiff-zero','--cached',patch)
assert mounted_git('write-tree').decode().strip()==meta['tree']
for row in meta['files']:assert sha(mounted_git('show',':'+row['path']))==row['sha256']
assert recovery()==count
compare_refs(tip)
receipt={'verdict':'PASS','evidenceCommit':tip,'parent':parent,'freshGitHubFilesVerified':len(files),
   'changedFiles':paths,'originalCheckoutCleanAndIndexUnchanged':True,
   'exactV7AndV8CandidatesVerified':True,'protectedRefsUnchanged':True,'recoveryFiles':count,'runtimeFilesChanged':0,'remoteDiagnosticTree':meta['tree'],'energyCandidate':ad['candidate']}
save(e/'PUBLICATION-RECEIPT.json',receipt)
print(json.dumps({k:v for k,v in receipt.items() if k!='changedFiles'}))