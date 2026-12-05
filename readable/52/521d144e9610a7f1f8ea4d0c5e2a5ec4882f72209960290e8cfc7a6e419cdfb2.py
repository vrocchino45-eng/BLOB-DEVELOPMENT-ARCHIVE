from pathlib import Path
import hashlib,json,os,re,shutil,subprocess,sys,urllib.request
r,original=(Path(s).resolve() for s in sys.argv[1:3])
e=r/'evidence'; src=e/'v8'; repo=r/'publication'; c=r/'candidate'
prior=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/publication')
remote='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
target='refs/heads/evidence/director-reviews'
parent='70baa2c5d51e3d294f0af3887cd99b73609d15c5'
dest='EVIDENCE/director/wave-15/v8'
def g(repo,*args,env=None):
    return subprocess.check_output(['git','-c','core.whitespace=cr-at-eol','--no-optional-locks','-C',str(repo),*map(str,args)],env=env)
def git(repo,*args):
    return g(repo,*args).decode().strip()
def sha(b):return hashlib.sha256(b).hexdigest()
def read(f):return json.loads(f.read_bytes().decode('utf-8-sig'))
def save(f,o):f.write_bytes((json.dumps(o,ensure_ascii=False,indent=2)+'\n').encode())
def refs(content):
    return {ref:oid for oid,ref in (line.split(maxsplit=1) for line in content.splitlines() if line)}
remote_refs=refs((e/'remote-before.txt').read_text(encoding='utf-8-sig'))
local_refs=refs((e/'original-refs-before.txt').read_text(encoding='utf-8-sig'))
original_head=(e/'original-head-before.txt').read_text(encoding='utf-8-sig').strip()
original_index=(e/'original-index-before.txt').read_text(encoding='utf-8-sig').strip().lower()
assert remote_refs[target]==parent
def verify_refs(remote_repo, tip):
    assert refs(git(remote_repo,'ls-remote','--refs',remote))=={**remote_refs,target:tip}
    current=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'))
    before={k:v for k,v in local_refs.items() if not k.startswith('refs/codex/turn-diffs/')}
    after={k:v for k,v in current.items() if not k.startswith('refs/codex/turn-diffs/')}
    tracker='refs/remotes/origin/evidence/director-reviews'
    if tip!=parent and before.get(tracker)==parent and after.get(tracker)==tip:
        before[tracker]=tip
    assert before==after
    legacy=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/candidate'
    assert git(legacy,'rev-parse','HEAD')=='9b822ca6992eb83086644367bd2cfb6d93a0134c'
    assert not git(legacy,'status','--porcelain=v1','-uall')
    assert git(original,'rev-parse','HEAD')==original_head
    assert git(original,'branch','--show-current')=='feature/f1-flow-silt-circuit'
    assert not git(original,'status','--porcelain=v1','-uall')
    assert sha((original/'.git/index').read_bytes())==original_index
def recovery():
    archive=Path('E:/BLOB-GIT01/recovery')
    inv=read(archive/'inventory.json')
    assert len(inv['files'])==91
    for row in inv['files']:assert sha((archive/'files'/row['path']).read_bytes())==row['sha256'],row['path']
    assert sha((archive/inv['bundle']['file']).read_bytes())==inv['bundle']['sha256']
    return len(inv['files'])
verify_refs(c,parent)
count=recovery()
assert not repo.exists()
g(r,'clone','--quiet','--no-local','--no-checkout',prior,repo)
g(repo,'config','core.autocrlf','false')
g(repo,'remote','set-url','origin',remote)
g(repo,'switch','--quiet','--detach',parent)
assert git(repo,'rev-parse','HEAD')==parent and not git(repo,'status','--porcelain=v1','-uall')
assert not (repo/dest).exists()
manifest=read(src/'CANDIDATE-MANIFEST.json')
assert manifest['source']==git(c,'rev-parse','HEAD')
files={}
for p in sorted(src.iterdir()):
    if p.name=='index.json':continue
    data=p.read_bytes()
    assert len(data)<1024*1024
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[/\\](?:Users|BLOB-PARALLEL|My Drive))',data),p.name
    files[p.name]={'path':p.name,'bytes':len(data),'sha256':sha(data)}
save(src/'index.json',{'version':8,'parentEvidence':parent,'source':manifest['source'],'nativeBase':manifest['parent'],
  'status':'PASS_BOUNDED_MOUNTED_SUPPORT','recoveryVerified':count,'documents':list(files.values())})
data=(src/'index.json').read_bytes()
files['index.json']={'path':'index.json','bytes':len(data),'sha256':sha(data)}
shutil.copytree(src,repo/dest)
paths=[dest+'/'+path for path in files]
assert sorted(git(repo,'status','--porcelain=v1','-uall').splitlines())==sorted('?? '+p for p in paths)
g(repo,'add','--',dest)
g(repo,'-c','core.whitespace=cr-at-eol','diff','--cached','--check')
assert sorted(git(repo,'diff','--cached','--name-only').splitlines())==sorted(paths)
for f,row in files.items():
    assert sha(g(repo,'show',':'+dest+'/'+f))==row['sha256']
g(repo,'commit','--quiet','-m','docs(evidence): record Wave 15 v8 native support qualification')
tip=git(repo,'rev-parse','HEAD')
assert git(repo,'rev-parse','HEAD^')==parent
assert not git(repo,'status','--porcelain=v1','-uall')
save(e/'publication-prepared.json',{'commit':tip,'parent':parent,'files':len(files),'source':manifest['source']})
print('Evidence commit prepared', tip, len(files),flush=True)
g(repo,'push','origin','HEAD:'+target)
verify_refs(repo,tip)
fresh=r/'fresh-remote-readback'
g(r,'clone','--quiet','--depth','2','--no-tags','--no-checkout','--single-branch','--branch','evidence/director-reviews',remote,fresh)
assert git(fresh,'rev-parse','HEAD')==tip
assert 'parent '+parent in g(fresh,'cat-file','-p',tip).decode().split('\n\n',1)[0].splitlines()
for f,row in files.items():
    b=g(fresh,'cat-file','blob',tip+':'+dest+'/'+f)
    assert len(b)==row['bytes'] and sha(b)==row['sha256'],f
req=urllib.request.Request('https://raw.githubusercontent.com/vrocchino45-eng/BLOB-HOST-CORE/'+tip+'/'+dest+'/index.json',
    headers={'User-Agent':'BLOB-W15v8-evidence'})
with urllib.request.urlopen(req,timeout=25) as response:
    assert response.status==200 and sha(response.read())==files['index.json']['sha256']
patch=r/'tmp/remote-candidate.patch'
patch.write_bytes(g(fresh,'cat-file','blob',tip+':'+dest+'/CANDIDATE.patch'))
assert sha(patch.read_bytes())==manifest['patchSHA256']
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp/remote-reconstruct.index')}
prior_folder='EVIDENCE/director/wave-15/v7/'
prior_meta=json.loads(g(fresh,'cat-file','blob',parent+':'+prior_folder+'CANDIDATE-MANIFEST.json'))
assert prior_meta['source']==manifest['parent'] and prior_meta['parent']==manifest['IN05']
prior_patch=r/'tmp/remote-v7-candidate.patch'
prior_patch.write_bytes(g(fresh,'cat-file','blob',parent+':'+prior_folder+'CANDIDATE.patch'))
assert sha(prior_patch.read_bytes())==prior_meta['patchSHA256']
g(c,'read-tree',manifest['IN05'],env=env)
g(c,'apply','--unidiff-zero','--cached','--check',prior_patch,env=env)
g(c,'apply','--unidiff-zero','--cached',prior_patch,env=env)
assert g(c,'write-tree',env=env).decode().strip()==prior_meta['tree']
g(c,'apply','--unidiff-zero','--cached','--check',patch,env=env)
g(c,'apply','--unidiff-zero','--cached',patch,env=env)
assert g(c,'write-tree',env=env).decode().strip()==manifest['tree']
for row in manifest['files']:
    assert sha(g(c,'show',':'+row['path'],env=env))==row['sha256']
verify_refs(repo,tip)
assert recovery()==count
receipt={'verdict':'PASS','evidenceCommit':tip,'evidenceParent':parent,'candidate':manifest['source'],
  'remoteV7ReconstructedTree':prior_meta['tree'],'remotePatchReconstructedTree':manifest['tree'],'freshFilesChecked':len(files),'uncheckedRecoveryFiles':0,'recoveryFiles':count,
  'originalCheckoutCleanAndIndexUnchanged':True,'allProtectedRefsUnchanged':True,'candidateBranchPushed':False}
save(e/'PUBLICATION-RECEIPT.json',receipt)
print(json.dumps(receipt))