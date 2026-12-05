from pathlib import Path
import hashlib,json,posixpath,re,shutil,subprocess,sys,urllib.request
root,original=[Path(x).resolve() for x in sys.argv[1:3]]
repo,e=root/'publication',root/'evidence'
src=e/'v6'
dest='EVIDENCE/director/wave-15/v6'
target='refs/heads/evidence/director-reviews'
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(file):return json.loads(file.read_bytes().decode('utf-8-sig'))
def save(file,obj):file.write_bytes((json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode())
pre=read(e/'preflight.json')
parent=pre['v5']
index=read(src/'index.json')
assert index['sourceV5']==parent and len(index['documents'])==15
def raw(repo,*args):return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*args])
def git(repo,*args):return raw(repo,*args).decode().strip()
def refs(text,s):return dict(tuple(reversed(r.split(s))) for r in text.splitlines() if r)
def verify_remote(expected):
    actual=refs(git(repo,'ls-remote','--refs','origin'),'\t')
    want={**pre['remote'],target:expected}
    delta=[key for key in sorted(set(want)|set(actual)) if want.get(key)!=actual.get(key)]
    assert not delta,delta
def verify_original(expected):
    old=pre['local']
    assert git(original,'rev-parse','HEAD')==old['head']
    assert git(original,'branch','--show-current')==old['branch']
    assert sha((original/'.git/index').read_bytes())==old['index']
    assert git(original,'status','--porcelain=v1','-uall')==old['status']
    want=old['refs'].copy()
    actual=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ')
    tracker='refs/remotes/origin/evidence/director-reviews'
    trackers=[]
    if expected!=parent and actual.get(tracker)==expected and want.get(tracker)==parent:
        want[tracker]=expected;trackers.append(tracker)
    unexpected=[key for key in sorted(set(want)|set(actual))
        if not key.startswith('refs/codex/turn-diffs/') and want.get(key)!=actual.get(key)]
    assert not unexpected,unexpected
    return trackers

verify_remote(parent)
verify_original(parent)
assert git(repo,'rev-parse','HEAD')==parent
resuming=(repo/dest).exists()
docs={dest+'/'+row['path']:row for row in index['documents']}
docs[dest+'/index.json']={'path':'index.json','sha256':sha((src/'index.json').read_bytes()),'bytes':(src/'index.json').stat().st_size}
for path,row in docs.items():
    data=(src/row['path']).read_bytes()
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
    if not path.endswith('.md'):continue
    for link in re.findall(r'\]\(([^()\n]+)\)',data.decode()):
        link=link.split('#',1)[0]
        if not link or '://' in link:continue
        relative=posixpath.normpath(posixpath.join(posixpath.dirname(path),link))
        if relative not in docs:git(repo,'cat-file','-e',parent+':'+relative)
if resuming:
    assert sorted(git(repo,'status','--porcelain=v1','-uall').splitlines())==sorted('A  '+name for name in docs)
    repair={dest+'/README.md',dest+'/index.json'}
    for name,row in docs.items():
        if name in repair:
            assert (repo/name).read_bytes().replace(b'\r\n',b'\n')==(src/row['path']).read_bytes() or name.endswith('/index.json')
            shutil.copyfile(src/row['path'],repo/name)
        else:
            assert sha((repo/name).read_bytes())==row['sha256']
else:
    assert not git(repo,'status','--porcelain=v1','-uall')
    shutil.copytree(src,repo/dest)
    assert sorted(git(repo,'status','--porcelain=v1','-uall').splitlines())==sorted('?? '+name for name in docs)
git(repo,'add','--',dest)
git(repo,'diff','--cached','--check')
assert sorted(git(repo,'diff','--cached','--name-only').splitlines())==sorted(docs)
for path,row in docs.items():
    assert sha(raw(repo,'show',':'+path))==row['sha256']
git(repo,'commit','-m','docs(evidence): record Wave 15 v6 mechanical authority proposal')
commit,tree=[git(repo,'rev-parse',rev) for rev in ('HEAD','HEAD^{tree}')]
assert git(repo,'rev-parse','HEAD^')==parent
assert sorted(git(repo,'diff','--name-only','HEAD^','HEAD').splitlines())==sorted(docs)
assert not git(repo,'status','--porcelain=v1','-uall')
save(e/'evidence-prepared.json',{'commit':commit,'tree':tree,'parent':parent,'files':len(docs)})
print(json.dumps({'phase':'prepared','commit':commit,'tree':tree,'files':len(docs)}),flush=True)
git(repo,'push','origin','HEAD:'+target)
verify_remote(commit)
fresh=root/'fresh-remote-readback'
assert not fresh.exists()
git(root,'clone','--quiet','--depth','1','--no-tags','--no-checkout','--single-branch','--branch','evidence/director-reviews',url,str(fresh))
assert git(fresh,'rev-parse','HEAD')==commit
assert git(fresh,'rev-parse','HEAD^{tree}')==tree
header=raw(fresh,'cat-file','-p','HEAD').decode().split('\n\n',1)[0]
assert 'parent '+parent in header.splitlines()
for path,row in docs.items():
    data=raw(fresh,'cat-file','blob',commit+':'+path)
    assert len(data)==row['bytes'] and sha(data)==row['sha256'],path
req=urllib.request.Request('https://raw.githubusercontent.com/vrocchino45-eng/BLOB-HOST-CORE/'+commit+'/'+dest+'/index.json',
    headers={'User-Agent':'BLOB-W15v6-evidence'})
with urllib.request.urlopen(req,timeout=20) as response:
    assert response.getcode()==200 and sha(response.read())==docs[dest+'/index.json']['sha256']
tracking=verify_original(commit)
recover=Path('E:/BLOB-GIT01/recovery')
inv=read(recover/'inventory.json')
assert len(inv['files'])==91
for row in inv['files']:assert sha((recover/'files'/row['path']).read_bytes())==row['sha256']
assert sha((recover/inv['bundle']['file']).read_bytes())==inv['bundle']['sha256']
result={'verdict':'PASS','commit':commit,'tree':tree,'parent':parent,'filesCompared':len(docs),
 'originalCheckoutCleanAndIndexUnchanged':True,'productionFilesChanged':0,'recordedTrackingChanges':tracking,
 'unchangedProtectedRefs':True,'recoveryFiles':91}
save(e/'publication-receipt.json',result)
print(json.dumps(result))
