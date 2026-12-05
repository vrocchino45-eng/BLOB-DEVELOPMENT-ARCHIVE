from pathlib import Path
import hashlib,json,os,shutil,subprocess,sys,urllib.request
r,original=(Path(s).resolve() for s in sys.argv[1:3])
e=r/'evidence'; src=e/'v12'; repo=r/'publication'
prior=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V11/publication'
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
target='refs/heads/evidence/director-reviews'
parent='9395b3647845a008885e79495883d8d7d6ad9441'
dest='EVIDENCE/director/wave-15/v12'
def raw(root,*args):
    return subprocess.check_output(['git','-c','core.whitespace=cr-at-eol','--no-optional-locks','-C',str(root),*map(str,args)])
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
assert remote_refs[target]==parent and proof['integratedTracks'] is False and proof['protectedBaselinePromoted'] is False
def compare_refs(tip):
    assert refs(git(prior,'ls-remote','--refs',url))=={**remote_refs,target:tip}
    current=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'))
    before={k:v for k,v in local_refs.items() if not k.startswith('refs/codex/turn-diffs/')}
    after={k:v for k,v in current.items() if not k.startswith('refs/codex/turn-diffs/')}
    tracker='refs/remotes/origin/evidence/director-reviews'
    if tip!=parent and before.get(tracker)==parent and after.get(tracker)==tip:before[tracker]=tip
    assert before==after
    for version,sub,which in [('V10','pi08','v10PI08'),('V10','fl-i02','v10FLI02'),('V11','pi08','v11Diagnostic')]:
        old=r.parent/('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-'+version)/sub
        assert git(old,'rev-parse','HEAD')==proof[which]
        assert not git(old,'status','--porcelain=v1','-uall')
    assert git(original,'rev-parse','HEAD')==original_head
    assert git(original,'branch','--show-current')=='feature/f1-flow-silt-circuit'
    assert not git(original,'status','--porcelain=v1','-uall')
    assert sha((original/'.git/index').read_bytes())==original_index
    for v,key in [('V7','v7'),('V8','v8')]:
        legacy=r.parent/('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-'+v)/'candidate'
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
assert len(files)==27,sorted(files)
save(src/'index.json',{'version':12,'parentEvidence':parent,'source':proof['v8'],
  'retainedV7':proof['v7'],'candidates':proof['candidateLineage'],'outcome':{'PI08':'ISOLATED_AUTHORITY_PASS_NATIVE_CONTACT_BLOCKED','FL-I02':'PASS_EQUAL_POTENTIAL_AND_VARIED_RESISTANCE'},
  'evidenceCommitProductionFilesChanged':0,'recoveryFilesVerified':count,'documents':list(files.values())})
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
raw(repo,'commit','--quiet','-m','docs(evidence): register Wave 15 v12 dual support and energy control evidence')
tip=git(repo,'rev-parse','HEAD')
assert git(repo,'rev-parse','HEAD^')==parent
assert sorted(git(repo,'diff','--name-only',parent,tip).splitlines())==paths
assert not git(repo,'status','--porcelain=v1','-uall')
save(e/'publication-prepared.json',{'commit':tip,'parent':parent,'files':len(files)})
print('Evidence commit prepared',tip,flush=True)
raw(repo,'push','origin','HEAD:'+target)
compare_refs(tip)
remote_bytes={}
for p,row in files.items():
    req=urllib.request.Request('https://raw.githubusercontent.com/vrocchino45-eng/BLOB-HOST-CORE/'+tip+'/'+dest+'/'+p,
     headers={'User-Agent':'BLOB-W15v12-evidence'})
    with urllib.request.urlopen(req,timeout=25) as response:
        data=response.read()
    assert len(data)==row['bytes'] and sha(data)==row['sha256'],p
    remote_bytes[p]=data
trees={}
for scope,expected in proof['candidateLineage'].items():
    meta=json.loads(remote_bytes[scope+'/CANDIDATE-MANIFEST.json'])
    assert meta['source']==expected['source'] and meta['parent']==expected['parent']
    candidate=r/scope
    assert git(candidate,'rev-parse','HEAD','HEAD^').split()==[meta['source'],expected['parent']]
    assert not git(candidate,'status','--porcelain=v1','-uall')
    patch=r/'tmp'/('download-'+scope+'.patch')
    patch.write_bytes(remote_bytes[scope+'/CANDIDATE.patch'])
    assert sha(patch.read_bytes())==meta['patchSHA256']
    env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp'/('remote-'+scope+'.index'))}
    def isolated(*args):
        return subprocess.check_output(['git','-c','core.whitespace=cr-at-eol','--no-optional-locks','-C',str(candidate),*map(str,args)],env=env)
    isolated('read-tree',expected['parent'])
    isolated('apply','--unidiff-zero','--cached','--check',patch)
    isolated('apply','--unidiff-zero','--cached',patch)
    assert isolated('write-tree').decode().strip()==meta['tree']
    for f in meta['files']:
        assert sha(isolated('show',':'+f['path']))==f['sha256']
    trees[scope]=meta['tree']
assert recovery()==count
compare_refs(tip)
receipt={'verdict':'PASS','evidenceCommit':tip,'parent':parent,'freshGitHubFilesVerified':len(files),
   'changedFiles':paths,'originalCheckoutCleanAndIndexUnchanged':True,
   'exactV7AndV8CandidatesVerified':True,'protectedRefsUnchanged':True,'recoveryFiles':count,'evidenceCommitProductionFilesChanged':0,'remoteReconstructedTrees':trees,'candidateBranchesPushed':False}
save(e/'PUBLICATION-RECEIPT.json',receipt)
print(json.dumps({k:v for k,v in receipt.items() if k!='changedFiles'}))