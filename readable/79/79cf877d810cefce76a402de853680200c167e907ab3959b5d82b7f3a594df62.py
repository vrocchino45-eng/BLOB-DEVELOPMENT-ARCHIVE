from pathlib import Path
import hashlib,json,posixpath,re,subprocess,sys,urllib.request

root,original=[Path(x).resolve() for x in sys.argv[1:]]
repo,e=root/'publication',root/'evidence'
pre=json.loads((e/'preflight.json').read_bytes())
parent,branch=pre['AR05'],pre['branch']
prefix='docs/architecture/AR-05/amendments/v0.1/'
files=[prefix+'AV-A01_PRIMITIVE_ARCADE_FUNCTIONAL_GRAMMAR.md',
       prefix+'AV-A02_ENGINE_REGRESSION_AND_CONVERGENCE.md']
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
def raw(repo,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*args])
def git(repo,*args): return raw(repo,*args).decode().strip()
def refs(text,separator):return dict(tuple(reversed(row.split(separator))) for row in text.splitlines() if row)
sha=lambda data:hashlib.sha256(data).hexdigest()
def save(path,value):path.write_bytes((json.dumps(value,ensure_ascii=False,indent=2)+'\n').encode())
target='refs/heads/'+branch
def remote(commit=None):
    expected=pre['remote'].copy()
    if commit:expected[target]=commit
    actual=refs(git(repo,'ls-remote','--refs','origin'),'\t')
    delta=[ref for ref in sorted(set(actual)|set(expected)) if actual.get(ref)!=expected.get(ref)]
    assert not delta,delta
    return actual
def local(commit=None):
    old=pre['original']
    assert git(original,'rev-parse','HEAD')==old['head']
    assert git(original,'branch','--show-current')==old['branch']
    assert sha((original/'.git/index').read_bytes())==old['index']
    assert git(original,'status','--porcelain=v1','-uall')==old['status']
    current=refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ')
    expected=old['refs'].copy()
    name='refs/remotes/origin/'+branch
    tracking=[]
    if name in current and name not in expected:
        assert commit and current[name]==commit
        expected[name]=commit;tracking.append(name)
    delta=[key for key in sorted(set(current)|set(expected))
           if not key.startswith('refs/codex/turn-diffs/') and current.get(key)!=expected.get(key)]
    assert not delta,delta
    return tracking

assert git(repo,'rev-parse','HEAD')==parent
remote();local()
assert git(repo,'status','--porcelain=v1','-uall').splitlines()==['?? '+p for p in files]
digests={}
for path in files:
    data=(repo/path).read_bytes()
    for link in re.findall(r'\]\(([^()\n]+)\)',data.decode()):
        if '://' in link:continue
        full=posixpath.normpath(posixpath.join(posixpath.dirname(path),link))
        if full in files:assert (repo/full).is_file()
        else:git(repo,'cat-file','-e',parent+':'+full)
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|PRIVATE KEY|[A-Z]:[/\\](?:Users|My Drive|BLOB-PARALLEL))',data)
    digests[path]={'workingSHA256':sha(data),'size':len(data)}
git(repo,'add','--',*files)
assert git(repo,'diff','--cached','--name-only').splitlines()==files
git(repo,'diff','--cached','--check')
for path,row in digests.items():
    row['stagedSHA256']=sha(raw(repo,'show',':'+path))
    assert row['stagedSHA256']==row['workingSHA256']
git(repo,'commit','-m','docs(architecture): register Act V functional grammar and convergence')
commit,tree=[git(repo,'rev-parse',name) for name in ('HEAD','HEAD^{tree}')]
assert git(repo,'rev-parse','HEAD^')==parent
assert git(repo,'diff','--name-only','HEAD^','HEAD').splitlines()==files
assert not git(repo,'status','--porcelain=v1','-uall')
old_import='docs/architecture/AR-05/v0.1'
archiveTree=git(repo,'rev-parse',parent+':'+old_import)
assert git(repo,'rev-parse',commit+':'+old_import)==archiveTree
save(e/'amendments-prepared.json',{'commit':commit,'tree':tree,'files':digests})
print(json.dumps({'prepared':commit,'tree':tree,'branch':branch}),flush=True)
git(repo,'push','origin','HEAD:'+target)
remote(commit)
fresh=root/'amendments-readback'
assert not fresh.exists()
git(root,'clone','--quiet','--depth','1','--no-tags','--no-checkout','--single-branch','--branch',branch,url,str(fresh))
assert git(fresh,'rev-parse','HEAD')==commit
assert git(fresh,'rev-parse','HEAD^{tree}')==tree
assert git(fresh,'rev-parse',commit+':'+old_import)==archiveTree
header=raw(fresh,'cat-file','-p','HEAD').decode().split('\n\n',1)[0]
assert 'parent '+parent in header.splitlines()
for path,row in digests.items():
    row['fetchedSHA256']=sha(raw(fresh,'cat-file','blob',commit+':'+path))
    assert row['workingSHA256']==row['fetchedSHA256']
    link='https://raw.githubusercontent.com/vrocchino45-eng/BLOB-HOST-CORE/'+commit+'/'+path
    req=urllib.request.Request(link,headers={'User-Agent':'BLOB-W15v4-architecture'})
    with urllib.request.urlopen(req,timeout=20) as response:
        assert response.getcode()==200
        row['publicSHA256']=sha(response.read())
        assert row['publicSHA256']==row['workingSHA256']
after=local(commit)
result={'verdict':'PASS','branch':branch,'commit':commit,'tree':tree,'parent':parent,
    'unchangedArchivalTree':archiveTree,'files':digests,'otherRemoteRefsUnchanged':True,
    'expectedObservedTrackers':after,'productionFilesChanged':0}
save(e/'amendments-publication.json',result)
print(json.dumps(result))
