from pathlib import Path
import hashlib,json,posixpath,re,shutil,subprocess,sys,urllib.request

root,original=[Path(x).resolve() for x in sys.argv[1:]]
repo,e=root/'publication',root/'evidence'
work=root/'evidence-publication'
fresh=root/'evidence-readback'
source=e/'v4'
base='EVIDENCE/director/wave-15/v4'
ref='refs/heads/evidence/director-reviews'
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(file):return json.loads(file.read_bytes().decode('utf-8-sig'))
def save(file,x):file.write_bytes((json.dumps(x,ensure_ascii=False,indent=2)+'\n').encode())
pre=read(e/'preflight.json')
amend=read(e/'amendments-publication.json')
index=read(source/'index.json')
ar=pre['AR05']
amendment=amend['commit']
amend_ref='refs/heads/'+amend['branch']
parent=pre['v3']
assert index['sourceV3']==parent and index['amendmentCommit']==amendment
def raw(repo,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*args])
def git(repo,*args):return raw(repo,*args).decode().strip()
def refs(s,sep):return dict(tuple(reversed(line.split(sep))) for line in s.splitlines() if line)
def remote(evidence=parent):
    expected={**pre['remote'],amend_ref:amendment,ref:evidence}
    actual=refs(git(repo,'ls-remote','--refs','origin'),'\t')
    diff=[k for k in sorted(set(actual)|set(expected)) if actual.get(k)!=expected.get(k)]
    assert not diff,diff
def local(evidence=parent):
    snapshot=pre['original']
    assert git(original,'rev-parse','HEAD')==snapshot['head']
    assert git(original,'branch','--show-current')==snapshot['branch']
    assert git(original,'status','--porcelain=v1','-uall')==snapshot['status']
    assert sha((original/'.git/index').read_bytes())==snapshot['index']
    start=snapshot['refs'].copy()
    now=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ')
    trackers=[]
    for name,commit,expected in [('refs/remotes/origin/'+amend['branch'],amendment,None),
                                 ('refs/remotes/origin/evidence/director-reviews',evidence,parent)]:
        if now.get(name)==commit and start.get(name)==expected and expected!=commit:
            start[name]=commit
            trackers.append(name)
    diff=[k for k in sorted(set(now)|set(start))
          if not k.startswith('refs/codex/turn-diffs/') and now.get(k)!=start.get(k)]
    assert not diff,diff
    return trackers
remote()
local()
assert git(repo,'rev-parse','HEAD')==amendment
assert git(repo,'rev-parse','HEAD^')==ar
assert not work.exists() and not fresh.exists()
assert len(index['documents'])==15
docs={base+'/'+x['path']:x for x in index['documents']}
docs[base+'/index.json']={'path':'index.json','sha256':sha((source/'index.json').read_bytes()),'bytes':(source/'index.json').stat().st_size}
for path,w in docs.items():
    data=(source/w['path']).read_bytes()
    assert sha(data)==w['sha256'] and len(data)==w['bytes']
    if path.endswith('.md'):
        for link in re.findall(r'\]\(([^()\n]+)\)',data.decode('utf-8')):
            rel=link.split('#',1)[0]
            if not rel or '://' in rel: continue
            full=posixpath.normpath(posixpath.join(posixpath.dirname(path),rel))
            if full not in docs:git(repo,'cat-file','-e',parent+':'+full)
git(repo,'worktree','add','--quiet','--detach',str(work),parent)
assert not git(work,'status','--porcelain=v1','-uall')
shutil.copytree(source,work/base)
changed=git(work,'status','--porcelain=v1','-uall').splitlines()
assert sorted(changed)==sorted('?? '+path for path in docs)
git(work,'add','--',base)
assert sorted(git(work,'diff','--cached','--name-only').splitlines())==sorted(docs)
git(work,'diff','--cached','--check')
for path,row in docs.items():assert sha(raw(work,'show',':'+path))==row['sha256']
git(work,'commit','-m','docs(evidence): record Wave 15 v4 authority boundaries')
commit,tree=[git(work,'rev-parse',x) for x in ('HEAD','HEAD^{tree}')]
assert git(work,'rev-parse','HEAD^')==parent
assert sorted(git(work,'diff','--name-only','HEAD^','HEAD').splitlines())==sorted(docs)
assert not git(work,'status','--porcelain=v1','-uall')
save(e/'evidence-prepared.json',{'commit':commit,'tree':tree,'parent':parent,'files':len(docs),'amendment':amendment})
print(json.dumps({'phase':'prepared','commit':commit,'tree':tree,'files':len(docs)}),flush=True)
git(work,'push','origin','HEAD:'+ref)
remote(commit)
git(root,'clone','--quiet','--depth','1','--no-tags','--no-checkout','--single-branch','--branch','evidence/director-reviews',url,str(fresh))
assert git(fresh,'rev-parse','HEAD')==commit
assert git(fresh,'rev-parse','HEAD^{tree}')==tree
header=raw(fresh,'cat-file','-p','HEAD').decode().split('\n\n',1)[0]
assert 'parent '+parent in header.splitlines()
for path,row in docs.items():
    data=raw(fresh,'cat-file','blob',commit+':'+path)
    assert len(data)==row['bytes'] and sha(data)==row['sha256'],path
req=urllib.request.Request('https://raw.githubusercontent.com/vrocchino45-eng/BLOB-HOST-CORE/'+commit+'/'+base+'/index.json',
                           headers={'User-Agent':'BLOB-W15v4-evidence'})
with urllib.request.urlopen(req,timeout=20) as response:
    assert response.getcode()==200
    assert sha(response.read())==docs[base+'/index.json']['sha256']
tracked=local(commit)
recovery=Path('E:/BLOB-GIT01/recovery')
inv=read(recovery/'inventory.json')
assert len(inv['files'])==91
for row in inv['files']:assert sha((recovery/'files'/row['path']).read_bytes())==row['sha256'],row['path']
assert sha((recovery/inv['bundle']['file']).read_bytes())==inv['bundle']['sha256']
result={'verdict':'PASS','evidenceCommit':commit,'tree':tree,'parent':parent,'files':len(docs),
  'amendmentCommit':amendment,'runtimeFilesChanged':0,'originalCleanAndIndexIdentical':True,
  'observedExpectedRemoteTrackingRefs':tracked,'recoveryVerified':91,'protectedRefsUnchanged':True}
save(e/'v4-publication-receipt.json',result)
print(json.dumps(result))
