from pathlib import Path
import hashlib,json,os,subprocess,sys

root,prior,original=[Path(x).resolve() for x in sys.argv[1:4]]
ar,act,v2,v3,v4,v5,in05,in06,tree,ci=sys.argv[4:]
repo,evidence,tmp=root/'publication',root/'evidence',root/'tmp'
v4dir='EVIDENCE/director/wave-15/v4/'
url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
for d in (evidence,tmp,evidence/'v6'): d.mkdir()
sha=lambda data:hashlib.sha256(data).hexdigest()
def read(p):return json.loads(p.read_bytes().decode('utf-8-sig'))
def save(p,data):p.write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
def raw(repo,*args,env=None):return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*map(str,args)],env=env)
def git(repo,*args,env=None):return raw(repo,*args,env=env).decode('utf-8').strip()
def refs(rows,sep):return dict(tuple(reversed(row.split(sep))) for row in rows.splitlines() if row)
local={'branch':git(original,'branch','--show-current'),'head':git(original,'rev-parse','HEAD'),
    'status':git(original,'status','--porcelain=v1','-uall'),'index':sha((original/'.git/index').read_bytes()),
    'refs':refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ')}
assert local['head']=='d7517ee78361bed2c50dc726472b9a2aa099331a' and not local['status']
remote=refs(git(original,'ls-remote','--refs',url),'\t')
heads={'docs/ar05-master-reference-v0.1':ar,'docs/ar05-act-v-amendments-v0.1':act,
    'evidence/director-reviews':v5,'integration/in05-p1':in05,'candidate/ci10-in06-c1':ci,
    'main':'0bf8ec000d5a8ce0b322713a0dca08f52de25050','CONNECTION-61':'26e8cda5e8237252a822cba271849076252da1da'}
for name,value in heads.items():assert remote['refs/heads/'+name]==value,name
assert 'refs/heads/integration/in06-p1' not in remote
assert not (prior/'publication/.git/objects/info/alternates').exists()
git(root,'clone','--quiet','--shared','--no-checkout','--no-tags',prior/'publication',repo)
for key,val in [('core.autocrlf','false'),('core.longpaths','true'),('core.hooksPath',root/'empty-hooks')]:git(repo,'config',key,val)
git(repo,'remote','set-url','origin',url)
bindings={'evidence/director-reviews':('v5',v5),'docs/ar05-act-v-amendments-v0.1':('act',act),
    'candidate/ci10-in06-c1':('ci10',ci),'integration/in05-p1':('in05',in05)}
git(repo,'fetch','--no-tags','origin',*[f'refs/heads/{name}:refs/archive/{key}' for name,(key,value) in bindings.items()])
for key,value in bindings.values():assert git(repo,'rev-parse','refs/archive/'+key)==value
git(repo,'checkout','--quiet','--detach',v5)
assert not git(repo,'status','--porcelain=v1','-uall')
assert git(repo,'rev-parse',act+'^')==ar
assert git(repo,'rev-parse',v5+'^')==v4
assert git(repo,'rev-parse',v4+'^')==v3
assert git(repo,'rev-parse',v3+'^')==v2
arpath='docs/architecture/AR-05/v0.1'
assert git(repo,'rev-parse',ar+':'+arpath)==git(repo,'rev-parse',act+':'+arpath)
blob=lambda rev,path:raw(repo,'cat-file','blob',rev+':'+path)
j=lambda rev,path:json.loads(blob(rev,path))
reg=j(ar,'docs/architecture/AR-05/REGISTRATION-MANIFEST.json')
assert len(reg['documents'])==11
for row in reg['documents']:assert len(blob(ar,row['path']))==row['bytes'] and sha(blob(ar,row['path']))==row['sha256']
counts={}
for ver,commit,n in [(2,v2,28),(3,v3,15),(4,v4,16),(5,v5,16)]:
    folder=f'EVIDENCE/director/wave-15/v{ver}/'
    index=j(commit,folder+'index.json')
    assert len(index['documents'])==n-1
    for row in index['documents']:
        data=blob(commit,folder+(row['path'] if 'path' in row else row['name']))
        assert sha(data)==row['sha256'] and len(data)==row['bytes'],row
    counts[f'v{ver}']=n
ad=j(v4,v4dir+'IN06-DIRECTOR-PREPARATION.json')
ad5=j(v5,'EVIDENCE/director/wave-15/v5/IN06-DISPOSITION.json')
assert ad5['directorApproval']=='pending' and not ad5['approvedHere']
assert ad5['candidate']==in06 and ad5['files']==ad['files'] and ad5['tree']==ad['tree']
assert j(v5,'EVIDENCE/director/wave-15/v5/ACCEPTANCE-MATRIX.json')['nativeSupportRuns']==0
assert ad['directorApproval']=='pending' and ad['candidate']==in06 and ad['tree']==tree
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
patch=blob(v2,'EVIDENCE/director/wave-15/v1/IN06-C1.patch')
assert sha(patch)==ad['patchSHA256']
p=evidence/'IN06-exact.patch'
p.write_bytes(patch)
env={**os.environ,'GIT_INDEX_FILE':str(tmp/'in06.index')}
git(repo,'read-tree',in05,env=env)
git(repo,'apply','--cached','--check',p,env=env)
git(repo,'apply','--cached',p,env=env)
assert git(repo,'write-tree',env=env)==tree
for k in ('src','public','package.json','package-lock.json','index.html'):
    assert len({git(repo,'rev-parse',id+':'+k) for id in [in05,in06,ci]})==1,k
save(evidence/'v6'/'IN06-DISPOSITION.json',{**ad,'latestAudit':v5,
    'disposition':'awaiting explicit Director approval',
    'approvedHere':False,'recommendedAdmission':'exact isolated laboratory scope only',
    'native':'withheld','integrated':'withheld','baselinePromotion':'withheld'})
archive=Path('E:/BLOB-GIT01/recovery')
inv=read(archive/'inventory.json')
assert len(inv['files'])==91
for row in inv['files']:assert sha((archive/'files'/row['path']).read_bytes())==row['sha256'],row['path']
assert sha((archive/inv['bundle']['file']).read_bytes())==inv['bundle']['sha256']
old=j(v2,'EVIDENCE/director/wave-15/v2/candidate-provenance.json')['archives']
cache=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-CONTINUATION/evidence/hosted-archive')
actual={item.name:item for item in cache.rglob('*.zip')}
assert len(actual)==len(old)==12
for row in old:assert sha(actual[row['name']].read_bytes())==row['sha256']
host=j(v3,'EVIDENCE/director/wave-15/v3/results/HOSTED-LINUX.json')
hfolder=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V3/hosted-archive')/('attempt-'+str(host['run']['attempt']))
assert len(host['archives'])==2 and host['run']['conclusion']=='success'
for row in host['archives']:assert sha((hfolder/row['filename']).read_bytes())==row['sha256']
history=j(v4,v4dir+'REGRESSION-DISPOSITION.json')
ci_history=j(v2,'EVIDENCE/director/wave-15/v1/CI10-verified.json')
assert history['totalPassed']==97 and ci_history['exceptions']==history['retained']['LS1Exceptions']
assert history['retained']['productionBuild']['files']==541
pf=j(v3,'EVIDENCE/director/wave-15/v3/results/PF11-COLD-WARM.json')
assert (pf['pins']['scenarioSeconds'],pf['pins']['outerSeconds'])==(240,270)
assert pf['verdict']=='INCONCLUSIVE' and pf['successful']==4
assert pf['earlierTimeout']==history['retained']['PF11']['historicalFailure']
blood=j(v4,v4dir+'NATIVE-CONTACT-WITNESS.json')
assert blood['qualifiedSustainedIntervals']==0
source_hashes=blood['sourceFingerprints']
for k,digest in source_hashes.items():assert sha(blob(in05,k))==digest,k
preserved=j(v4,v4dir+'PRESERVED-SOURCES.json')
assert len(preserved['sources'])==13
record={'local':local,'remote':remote,'v5':v5,'v4':v4,'in05':in05,'in06':in06,'ci':ci,'ar':ar,'act':act,
 'v2':v2,'v3':v3,'in06Tree':tree,'manifestCounts':counts,'archivedZIPs':14,'recoveryFiles':91,
 'retainedRegression':history['retained'],'retainedSupportSourceHashes':source_hashes,'unresolvedSources':13}
save(evidence/'preflight.json',record)
print(json.dumps({k:v for k,v in record.items() if k not in ('local','remote','retainedRegression','retainedSupportSourceHashes')}))
