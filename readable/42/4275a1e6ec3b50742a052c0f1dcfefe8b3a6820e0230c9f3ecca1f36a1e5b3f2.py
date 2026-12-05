from pathlib import Path
import hashlib,json,os,subprocess,sys

root,original,v3root,ar_root=(Path(x).resolve() for x in sys.argv[1:5])
ar,ar_branch,branch,v2,v3,in05,in06,tree,ci=sys.argv[5:]
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
repo,ev,tmp=root/'publication',root/'evidence',root/'tmp'
for d in [ev,tmp]:d.mkdir()
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(file): return json.loads(file.read_bytes().decode('utf-8-sig'))
def save(file,data):file.write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
def raw(w,*args,env=None):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(w),*map(str,args)],env=env)
def git(w,*args,env=None):return raw(w,*args,env=env).decode('utf-8').strip()
def refs(text,sep):return dict(tuple(reversed(s.split(sep))) for s in text.splitlines() if s)
local={'branch':git(original,'branch','--show-current'),'head':git(original,'rev-parse','HEAD'),
       'index':sha((original/'.git/index').read_bytes()),'status':git(original,'status','--porcelain=v1','-uall'),
       'refs':refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ')}
assert local['head']=='d7517ee78361bed2c50dc726472b9a2aa099331a' and not local['status']
remote=refs(git(original,'ls-remote','--refs',url),'\t')
heads={
    ar_branch:ar,'evidence/director-reviews':v3,'integration/in05-p1':in05,
    'candidate/ci10-in06-c1':ci,'CONNECTION-61':'26e8cda5e8237252a822cba271849076252da1da',
    'main':'0bf8ec000d5a8ce0b322713a0dca08f52de25050'}
for name,value in heads.items():assert remote['refs/heads/'+name]==value,name
assert 'refs/heads/'+branch not in remote and 'refs/heads/integration/in06-p1' not in remote

git(root,'init','--quiet',repo)
for name,value in [('core.autocrlf','false'),('core.longpaths','true'),('core.hooksPath',root/'empty-hooks')]:git(repo,'config',name,value)
git(repo,'remote','add','origin',url)
bindings={ar_branch:('ar05',ar),'evidence/director-reviews':('w15v3',v3),
          'integration/in05-p1':('in05',in05),'candidate/ci10-in06-c1':('ci10',ci)}
git(repo,'fetch','--no-tags','origin',*[f'refs/heads/{name}:refs/archive/{key}' for name,(key,value) in bindings.items()])
for key,value in bindings.values():assert git(repo,'rev-parse','refs/archive/'+key)==value
git(repo,'checkout','--quiet','--detach',ar)
assert git(repo,'rev-parse','HEAD^')==v3
assert git(repo,'rev-parse',v3+'^')==v2
assert not git(repo,'status','--porcelain=v1','-uall')
blob=lambda rev,path:raw(repo,'cat-file','blob',rev+':'+path)
j=lambda rev,path:json.loads(blob(rev,path))
base='docs/architecture/AR-05/'
reg=j(ar,base+'REGISTRATION-MANIFEST.json')
receipt=read(ar_root/'evidence/publication-receipt.json')
assert receipt['commit']==ar and receipt['tree']==git(repo,'rev-parse',ar+'^{tree}')
assert reg['archive']['sha256']==receipt['archiveSHA256']
assert len(reg['documents'])==11
for row in reg['documents']:
    data=blob(ar,row['path'])
    assert len(data)==row['bytes'] and sha(data)==row['sha256']
unresolved=[row for row in reg['sourceManifestIdentityChecks'] if row['identity'].startswith('not located')]
assert len(unresolved)==13
save(ev/'unresolved-sources.json',{'authority':ar,'disposition':'preserved; no new original submitted','sources':unresolved})
d1='EVIDENCE/director/wave-15/v1/'
d2='EVIDENCE/director/wave-15/v2/'
d3='EVIDENCE/director/wave-15/v3/'
for commit,folder,n in [(v2,d2,28),(v3,d3,15)]:
    index=j(commit,folder+'index.json')
    assert len(index['documents'])==n-1
    for item in index['documents']:
        data=blob(commit,folder+item['name'])
        assert len(data)==item['bytes'] and sha(data)==item['sha256'],item['name']
ad=j(v3,d3+'IN06-DIRECTOR-ADMISSION.json')
assert ad['disposition']=='awaiting-director' and ad['candidate']==in06 and ad['tree']==tree
assert git(repo,'rev-parse',in06+'^{tree}')==tree
assert git(repo,'rev-list','--parents','-n','1',in06).split()[1:]==ad['parents']
assert all(git(repo,'rev-parse',parent+'~2')==in05 for parent in ad['parents'])
git(repo,'merge-base','--is-ancestor',in06,ci)
changed=git(repo,'diff','--name-only',in05,in06).splitlines()
assert len(changed)==6 and sorted(changed)==sorted(row['path'] for row in ad['files'])
for row in ad['files']:
    data=blob(in06,row['path'])
    assert len(data)==row['bytes'] and sha(data)==row['sha256']
    assert git(repo,'rev-parse',in06+':'+row['path'])==row['blob']
patch=blob(v2,d1+'IN06-C1.patch')
assert sha(patch)==ad['patchSHA256']
patchfile=ev/'IN06-exact.patch'
patchfile.write_bytes(patch)
patchenv={**os.environ,'GIT_INDEX_FILE':str(tmp/'IN06.index')}
git(repo,'read-tree',in05,env=patchenv)
git(repo,'apply','--cached','--check',patchfile,env=patchenv)
git(repo,'apply','--cached',patchfile,env=patchenv)
assert git(repo,'write-tree',env=patchenv)==tree
for name in ['src','public','package.json','package-lock.json','index.html']:
    pins=[git(repo,'rev-parse',rev+':'+name) for rev in [in05,in06,ci]]
    assert len(set(pins))==1,name
save(ev/'IN06-director-preparation.json',{**ad,'preparation':'ready for Director review',
    'recommendedAdmission':'exact six-file isolated laboratory scope only',
    'directorApproval':'pending','authority':v3,'native':'withheld','productionIntegration':'withheld',
    'baselinePromotion':'withheld'})
recovery=Path('E:/BLOB-GIT01/recovery')
inv=read(recovery/'inventory.json')
assert len(inv['files'])==91
for row in inv['files']: assert sha((recovery/'files'/row['path']).read_bytes())==row['sha256'],row['path']
assert sha((recovery/inv['bundle']['file']).read_bytes())==inv['bundle']['sha256']
older=j(v2,d2+'candidate-provenance.json')['archives']
cache=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-CONTINUATION/evidence/hosted-archive')
cache_files={path.name:path for path in cache.rglob('*.zip')}
assert len(older)==len(cache_files)==12
for row in older:assert sha(cache_files[row['name']].read_bytes())==row['sha256'],row['name']
host=j(v3,d3+'results/HOSTED-LINUX.json')
assert host['run']['conclusion']=='success' and len(host['archives'])==2
for row in host['archives']:
    file=v3root/'hosted-archive'/('attempt-'+str(host['run']['attempt']))/row['filename']
    assert sha(file.read_bytes())==row['sha256'] and file.stat().st_size==row['bytes']
pf=j(v3,d3+'results/PF11-COLD-WARM.json')
assert pf['verdict']=='INCONCLUSIVE' and pf['successful']==4
assert (pf['pins']['scenarioSeconds'],pf['pins']['outerSeconds'])==(240,270)
assert pf['earlierTimeout']==j(v2,d1+'PF11-qualification.json')['retainedOriginalTimeout']
f=j(v3,d3+'results/WINDOWS-V2-BUILD.json')
assert f['successfulRetry']['productionOutputs']==541 and f['firstFailure']['signature']=='ETIMEDOUT'
assert f['baselineExceptions']==j(v2,d1+'CI10-verified.json')['exceptions']
for row in f['windowsCopyManifest']:
    path=v3root/'windows/v2-build-records'/row['name']
    assert sha(path.read_bytes())==row['sha256'] and path.stat().st_size==row['bytes']
snap={'original':local,'remote':remote,'AR05':ar,'v2':v2,'v3':v3,'in05':in05,'in06':in06,'ci10':ci,
      'branch':branch,'tree':tree,'recoveryFiles':91,'archivedZIPs':14,'v2Files':28,'v3Files':15,
      'importedDocuments':11,'unresolvedSources':13,'PF11':pf,'windows':f,'hosted':host}
save(ev/'preflight.json',snap)
print(json.dumps({k:v for k,v in snap.items() if k not in ['original','remote','PF11','windows','hosted']}))
