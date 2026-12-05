from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,posixpath,re,subprocess,sys,urllib.request

root, original = (Path(x).resolve() for x in sys.argv[1:3])
repo=root/'registration-checkout'
ev=root/'evidence'
target='docs/architecture/AR-05'
manifestpath=target+'/REGISTRATION-MANIFEST.json'
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
read=lambda file:json.loads(file.read_bytes())
sha=lambda b:hashlib.sha256(b).hexdigest()
def dump(file,data):
    file.write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
def raw(repo,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*args])
def git(repo,*args):
    return raw(repo,*args).decode().strip()
def refs(data,sep):
    return dict(tuple(reversed(row.split(sep))) for row in data.splitlines() if row)
pre=read(ev/'preflight.json')
m=read(repo/manifestpath)
branch=pre['branch']
ref='refs/heads/'+branch
expected=sorted(x['path'] for x in m['delivery']['changes'])
assert len(expected)==16 and all(path.startswith(target+'/') for path in expected)
assert m['status']=='architectural-freeze-candidate'
documents={row['path']:row for row in m['documents']}
assert len(documents)==11
current={}
for path in expected:
    data=(repo/path).read_bytes()
    current[path]={'checkoutSHA256':sha(data),'bytes':len(data)}
    if path in documents:
        assert current[path]['checkoutSHA256']==documents[path]['sha256']
        current[path]['archiveSHA256']=documents[path]['sha256']
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[\\/](?:Users|BLOB-PARALLEL|My Drive))',data),path
    if path.endswith('.md'):
        for link in re.findall(r'\]\(([^()\n]+)\)',data.decode('utf-8')):
            link=link.split('#',1)[0]
            if not link or '://' in link: continue
            joined=posixpath.normpath(posixpath.join(posixpath.dirname(path),link))
            if joined in expected:
                assert (repo/joined).is_file(),joined
            else:
                git(repo,'cat-file','-e',pre['parent']+':'+joined)

def protect_local(allowed_commit=None):
    info=pre['local']
    assert git(original,'rev-parse','HEAD')==info['head']
    assert git(original,'branch','--show-current')==info['branch']
    assert git(original,'status','--porcelain=v1','-uall')==info['status']
    assert sha((original/'.git/index').read_bytes())==info['index']
    actual=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ')
    predicted=info['refs'].copy()
    tracker='refs/remotes/origin/'+branch
    tracked=[]
    if tracker in actual and tracker not in predicted:
        assert allowed_commit and actual[tracker]==allowed_commit
        predicted[tracker]=allowed_commit
        tracked.append(tracker)
    clean=lambda d:{k:v for k,v in d.items() if not k.startswith('refs/codex/turn-diffs/')}
    other=sorted(k for k in set(clean(actual))|set(clean(predicted)) if clean(actual).get(k)!=clean(predicted).get(k))
    assert not other,other
    return tracked

def protect_remote(expected_commit=None):
    result=refs(git(repo,'ls-remote','--refs','origin'),'\t')
    check=pre['remote'].copy()
    if expected_commit:
        assert ref not in check,ref
        check[ref]=expected_commit
    changes=sorted(k for k in set(result)|set(check) if result.get(k)!=check.get(k))
    assert not changes,changes
    return result

assert git(repo,'rev-parse','HEAD')==pre['parent']
protect_local()
protect_remote()
lines=git(repo,'status','--porcelain=v1','-uall').splitlines()
assert all(line.startswith('?? ') for line in lines),lines
assert sorted(x[3:] for x in lines)==expected
git(repo,'add','--',*expected)
assert sorted(git(repo,'diff','--cached','--name-only').splitlines())==expected
git(repo,'diff','--cached','--check')
for path,row in current.items():
    data=raw(repo,'show',':'+path)
    assert len(data)==row['bytes'] and sha(data)==row['checkoutSHA256'],path
    row['stagedSHA256']=sha(data)
git(repo,'commit','-m','docs(architecture): register AR-05 v0.1 freeze candidate')
commit=git(repo,'rev-parse','HEAD')
tree=git(repo,'rev-parse',commit+'^{tree}')
subtree=git(repo,'rev-parse',commit+':'+target+'/v0.1')
assert git(repo,'rev-parse','HEAD^')==pre['parent']
assert sorted(git(repo,'diff','--name-only','HEAD^','HEAD').splitlines())==expected
assert git(repo,'status','--porcelain=v1','-uall')==''
for path,row in current.items():
    row['committedSHA256']=sha(raw(repo,'cat-file','blob',commit+':'+path))
    assert row['committedSHA256']==row['stagedSHA256']
dump(ev/'prepared-commit.json',{'branch':branch,'commit':commit,'tree':tree,'versionTree':subtree,'base':pre['parent'],'files':current})
print(json.dumps({'phase':'prepared','commit':commit,'tree':tree,'files':len(current)}),flush=True)
git(repo,'push','origin','HEAD:'+ref)
remote=protect_remote(commit)
fresh=root/'fresh-remote-readback'
assert not fresh.exists()
git(root,'clone','--quiet','--depth','1','--no-tags','--no-checkout','--single-branch','--branch',branch,url,str(fresh))
assert git(fresh,'rev-parse','HEAD')==commit
assert git(fresh,'rev-parse','HEAD^{tree}')==tree
assert git(fresh,'rev-parse',commit+':'+target+'/v0.1')==subtree
header=raw(fresh,'cat-file','-p','HEAD').decode('utf-8').split('\n\n',1)[0]
assert 'parent '+pre['parent'] in header.splitlines()
for path,row in current.items():
    data=raw(fresh,'cat-file','blob',commit+':'+path)
    assert len(data)==row['bytes']
    row['freshRemoteSHA256']=sha(data)
    assert row['freshRemoteSHA256']==row['committedSHA256'],path
def public_get(path):
    base='https://raw.githubusercontent.com/vrocchino45-eng/BLOB-HOST-CORE/'+commit+'/'
    req=urllib.request.Request(base+path,headers={'User-Agent':'BLOB-AR05-registration'})
    with urllib.request.urlopen(req,timeout=20) as response:
        return path,response.getcode(),sha(response.read())
with ThreadPoolExecutor(max_workers=4) as pool:
    for path,status,digest in pool.map(public_get,[*documents,manifestpath]):
        assert status==200 and digest==current[path]['freshRemoteSHA256'],path
        current[path]['publicRawSHA256']=digest
tracking=protect_local(commit)
recovery=Path('E:/BLOB-GIT01/recovery')
inventory=read(recovery/'inventory.json')
assert len(inventory['files'])==pre['checkedRecoveryFiles']==91
for row in inventory['files']:
    assert sha((recovery/'files'/row['path']).read_bytes())==row['sha256'],row['path']
assert sha((recovery/inventory['bundle']['file']).read_bytes())==inventory['bundle']['sha256']
receipt={'verdict':'PASS','branch':branch,'commit':commit,'tree':tree,'versionTree':subtree,'base':pre['parent'],
    'archiveSHA256':m['archive']['sha256'],'documentsCompared':len(documents),'changedFiles':current,
    'productionChanges':0,'remoteRefMatches':remote[ref]==commit,'allExistingRemoteRefsUnchanged':True,
    'originalHead':pre['local']['head'],'originalIndexUnchanged':True,'originalTreeClean':True,
    'observedNewRemoteTrackingRefs':tracking,'recoveryVerified':len(inventory['files'])}
dump(ev/'publication-receipt.json',receipt)
print(json.dumps({k:v for k,v in receipt.items() if k!='changedFiles'}))
