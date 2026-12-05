from pathlib import Path
import hashlib, json, os, re, shutil, stat, subprocess, sys, zipfile

root, archive, prior, original = (Path(x).resolve() for x in sys.argv[1:5])
v2, v3, in05, in06, ci10, hosted, branch = sys.argv[5:]
url = 'https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git'
expected_archive = '747648a5f6d29cede1199d19de3cf31dd2e54dff936ad16ad1cc78d4ec713760'
names = ['00_README.md','01_SOURCE_AUTHORITY.md','02_WORLD_AND_CORE.md',
    '03_UNIVERSAL_ARCHITECTURE.md','04_RELIC_COMPANION_CONTINUITY.md','05_ACTS_AND_MIRROR.md',
    '06_OWNERSHIP_AND_DEPENDENCIES.md','07_QUALIFICATION_AND_EVIDENCE.md','08_FREEZE_AND_OPEN_REGISTER.md',
    '09_SOURCE_MANIFEST.json','BLOB_MASTER_ARCHITECTURE_v0.1.md']
docs_rel = 'docs/architecture/AR-05/v0.1'
work, evidence, temp = root/'publication',root/'evidence',root/'tmp'
for folder in (evidence,temp):
    folder.mkdir()
sha = lambda data: hashlib.sha256(data).hexdigest()
def dump(file, obj):
    file.write_bytes((json.dumps(obj, ensure_ascii=False, indent=2)+'\n').encode())
def load(file):
    return json.loads(file.read_bytes().decode('utf-8-sig'))
def git_raw(folder, *args, env=None):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(folder),*map(str,args)], env=env)
def git(folder, *args, env=None):
    return git_raw(folder,*args,env=env).decode().strip()
def refs(text, sep):
    return dict(tuple(reversed(line.split(sep))) for line in text.splitlines() if line)
local = {'branch':git(original,'branch','--show-current'),'head':git(original,'rev-parse','HEAD'),
    'index':sha((original/'.git/index').read_bytes()),'status':git(original,'status','--porcelain=v1','-uall'),
    'refs':refs(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' ')}
assert local['head']=='d7517ee78361bed2c50dc726472b9a2aa099331a'
assert local['status']==''
remote = refs(git(original,'ls-remote','--refs',url),'\t')
for ref, commit in {
    'evidence/director-reviews':v3,
    'integration/in05-p1':in05,
    'candidate/ci10-in06-c1':ci10,
    'candidate/w15-v3-qualification':hosted,
    'CONNECTION-61':'26e8cda5e8237252a822cba271849076252da1da',
    'main':'0bf8ec000d5a8ce0b322713a0dca08f52de25050'
}.items():
    assert remote['refs/heads/'+ref]==commit,(ref,remote.get('refs/heads/'+ref))
for guarded in [branch,'integration/in06-p1']:
    assert 'refs/heads/'+guarded not in remote, guarded
assert sha(archive.read_bytes())==expected_archive
archive_copy=root/archive.name
shutil.copyfile(archive,archive_copy)
assert sha(archive_copy.read_bytes())==expected_archive
with zipfile.ZipFile(archive_copy) as z:
    expected={'BLOB_AR05_v0.1/'+n for n in names}
    assert len(z.infolist())==len(names)==11 and set(z.namelist())==expected
    assert z.testzip() is None
    entries={}
    for member in z.infolist():
        mode=member.external_attr>>16
        assert not member.is_dir() and not stat.S_ISLNK(mode) and not member.flag_bits&1
        assert member.file_size<1024*1024
        item=z.read(member)
        assert len(item)==member.file_size
        text=item.decode('utf-8')
        assert not re.search(r'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[\\/](?:Users|BLOB-PARALLEL|My Drive)|[\w.+-]+@[\w-]+\.[a-z]{2,})',text),member.filename
        entries[Path(member.filename).name]=(member,item)
    source_manifest=json.loads(entries['09_SOURCE_MANIFEST.json'][1])
    assert len(source_manifest)==15 and len({item['filename'] for item in source_manifest})==15
    sources=[]
    for item in source_manifest:
        base=item['filename']
        assert Path(base).name==base and '/' not in base and '\\' not in base
        assert re.fullmatch(r'[a-f0-9]{64}',item['sha256'])
        path=archive.parent/base
        if not path.is_file():
            sources.append({**item,'identity':'not located at supplied Drive root','contentReview':'not performed'})
        else:
            bytes_=path.read_bytes()
            matched=sha(bytes_)==item['sha256'] and len(bytes_)==item['bytes']
            sources.append({**item,'identity':'match' if matched else 'mismatch',
                'actualSHA256':sha(bytes_),'actualBytes':len(bytes_),'contentReview':'not performed'})

git(root,'clone','--quiet','--shared','--no-checkout','--no-tags',prior/'qualification',work)
for k,val in [('core.autocrlf','false'),('core.longpaths','true'),('core.hooksPath',root/'empty-hooks')]:
    git(work,'config',k,val)
git(work,'remote','set-url','origin',url)
git(work,'fetch','--no-tags','origin',
    'refs/heads/evidence/director-reviews:refs/archive/w15v3',
    'refs/heads/integration/in05-p1:refs/archive/in05',
    'refs/heads/candidate/ci10-in06-c1:refs/archive/ci10',
    'refs/heads/candidate/w15-v3-qualification:refs/archive/w15hosted')
for ref,commit in [('w15v3',v3),('in05',in05),('ci10',ci10),('w15hosted',hosted)]:
    assert git(work,'rev-parse','refs/archive/'+ref)==commit
git(work,'checkout','--quiet','--detach',v3)
assert not git(work,'status','--porcelain=v1','-uall')
assert git(work,'rev-parse',v3+'^')==v2
assert git(work,'rev-parse',hosted+'^')==v2
d1='EVIDENCE/director/wave-15/v1/'
d2='EVIDENCE/director/wave-15/v2/'
d3='EVIDENCE/director/wave-15/v3/'
def blob(rev, rel):
    return git_raw(work,'cat-file','blob',rev+':'+rel)
def js(rev, rel):
    return json.loads(blob(rev,rel))
counts={}
for commit, folder, count in [(v2,d2,28),(v3,d3,15)]:
    manifest=js(commit,folder+'index.json')
    rows=manifest['documents']
    assert len(rows)==count-1
    scope=git(work,'diff','--name-only',commit+'^',commit,'--',folder).splitlines()
    assert sorted(scope)==sorted([folder+'index.json']+[folder+r['name'] for r in rows])
    for row in rows:
        b=blob(commit,folder+row['name'])
        assert sha(b)==row['sha256'],row['name']
        assert len(b)==row['bytes'],row['name']
    counts[commit]=count
assert git(work,'diff','--name-only',v2,v3).splitlines()==git(work,'diff','--name-only',v2,v3,'--',d3).splitlines()
git(work,'merge-base','--is-ancestor',in05,in06)
git(work,'merge-base','--is-ancestor',in06,ci10)
manifest=js(v2,d1+'IN06-C1-manifest.json')
admission=js(v3,d3+'IN06-DIRECTOR-ADMISSION.json')
tree=git(work,'rev-parse',in06+'^{tree}')
assert tree==manifest['tree']==admission['tree']=='1d50d2d8811fb5ae3d0830ea7629c7ad598d4e27'
assert admission['disposition']=='awaiting-director'
assert admission['candidate']==in06
parents=git(work,'rev-list','--parents','-n','1',in06).split()[1:]
assert parents==admission['parents']==[row['head'] for row in manifest['ancestry']]
assert all(git(work,'rev-parse',parent+'~2')==in05 for parent in parents)
changed=git(work,'diff','--name-only',in05,in06).splitlines()
assert len(changed)==6
assert sorted(changed)==sorted(row['path'] for row in admission['files'])
for row in admission['files']:
    data=blob(in06,row['path'])
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
    assert git(work,'rev-parse',in06+':'+row['path'])==row['blob']
patch=blob(v2,d1+'IN06-C1.patch')
assert sha(patch)==admission['patchSHA256']==manifest['patchSHA256']
patchfile=evidence/'IN06-exact.patch'
patchfile.write_bytes(patch)
env={**os.environ,'GIT_INDEX_FILE':str(temp/'in06.index')}
git(work,'read-tree',in05,env=env)
git(work,'apply','--cached','--check',patchfile,env=env)
git(work,'apply','--cached',patchfile,env=env)
assert git(work,'write-tree',env=env)==tree
for key in ('src','public','package.json','package-lock.json','index.html'):
    assert git(work,'rev-parse',in05+':'+key)==git(work,'rev-parse',in06+':'+key)==git(work,'rev-parse',ci10+':'+key)
host=js(v3,d3+'results/HOSTED-LINUX.json')
assert host['run']['conclusion']=='success' and host['run']['source']==hosted
assert len(host['archives'])==2
for item in host['archives']:
    zfile=prior/'hosted-archive'/('attempt-'+str(host['run']['attempt']))/item['filename']
    data=zfile.read_bytes()
    assert sha(data)==item['sha256'] and len(data)==item['bytes']
    with zipfile.ZipFile(zfile) as z:
        assert z.testzip() is None
        member='deterministic.json' if item['name'].endswith('fixtures') else 'browser.json'
        match=[name for name in z.namelist() if name==member or name.endswith('/'+member)]
        assert len(match)==1 and json.loads(z.read(match[0]))==item['report']
        assert item['report']['verdict']=='PASS' and item['report']['verifiedV2Files']==28
archive_rows=js(v2,d2+'candidate-provenance.json')['archives']
older=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-CONTINUATION/evidence/hosted-archive')
present={p.name:p for p in older.rglob('*.zip')}
assert len(archive_rows)==len(present)==12
for item in archive_rows:
    assert sha(present[item['name']].read_bytes())==item['sha256'],item['name']
recovery=Path('E:/BLOB-GIT01/recovery')
inventory=load(recovery/'inventory.json')
assert len(inventory['files'])==91
for row in inventory['files']:
    assert sha((recovery/'files'/row['path']).read_bytes())==row['sha256'],row['path']
assert sha((recovery/inventory['bundle']['file']).read_bytes())==inventory['bundle']['sha256']
focus=js(v3,d3+'results/WINDOWS-FOCUSED.json')
for field,count in [('originalFixtures',17),('shelfRegression',42)]:
    row=focus[field]
    assert row['passed']==count and row['failed']==0
    tap=blob(v3,d3+row['path'])
    assert re.search(rb'^# pass '+str(count).encode()+rb'$',tap,re.M) and re.search(rb'^# fail 0$',tap,re.M)
    raw=prior/'windows/v3-focused-originals'/Path(row['path']).name
    expected_hash=next(x['sha256'] for x in focus['originalTranscripts'] if x['name']==raw.name)
    assert sha(raw.read_bytes())==expected_hash and raw.read_bytes().replace(b'\r\n',b'\n')==tap
win=js(v3,d3+'results/WINDOWS-V2-BUILD.json')
assert win['firstFailure']['signature']=='ETIMEDOUT' and win['firstFailure']['originalLimitSeconds']==240
assert win['successfulRetry']['productionOutputs']==541 and win['successfulRetry']['manifestDifferences']==0
for row in win['windowsCopyManifest']:
    path=prior/'windows/v2-build-records'/row['name']
    assert sha(path.read_bytes())==row['sha256'] and len(path.read_bytes())==row['bytes']
pf=js(v3,d3+'results/PF11-COLD-WARM.json')
assert pf['source']==in05 and pf['verdict']=='INCONCLUSIVE'
assert pf['pins']['outerSeconds']==270 and pf['pins']['scenarioSeconds']==240
assert pf['successful']==4 and len(pf['results'])==4
for row in pf['results']:
    assert row['verdict']=='PASS' and row['assertions']==18 and not row['timeoutObserved']
    actual=load(prior/'windows/pf11'/row['name']/'phase-summary.json')
    assert actual==row
prior_pf=js(v2,d1+'PF11-qualification.json')
assert pf['earlierTimeout']==prior_pf['retainedOriginalTimeout']
assert prior_pf['retainedOriginalRetry']['assertions']==18
authority=js(v3,d3+'PRESERVED-AUTHORITY.json')
human=authority['human']
assert human['durationMinutes']==23 and human['recordingCapMinutes']==25
assert sha(blob(v2,d2+'HUMAN-QUALIFICATION.md'))==human['sha256']
mp=js(v3,d3+'BOUNDARY-WITNESSES.json')['mp10']
mpdir=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15/evidence')
final=load(mpdir/'MP10-final-manifest.json')
assert len(final['stages'])==mp['verified']==8
for manifest_stage, verified in zip(final['stages'],mp['stages']):
    assert sha((mpdir/manifest_stage['file']).read_bytes())==verified['sha256']==manifest_stage['sha256']
assert not (work/docs_rel).exists()
(work/docs_rel).mkdir(parents=True)
rows=[]
for n in names:
    member,data=entries[n]
    out=work/docs_rel/n
    out.write_bytes(data)
    assert out.read_bytes()==data
    rows.append({'path':docs_rel+'/'+n,'archiveMember':member.filename,'bytes':len(data),
        'sha256':sha(data),'crc32':f'{member.CRC:08x}'})
dump(evidence/'preflight.json',{'local':local,'remote':remote,'branch':branch,'parent':v3,
    'v2':v2,'v3':v3,'in05':in05,'in06':in06,'ci10':ci10,'hosted':hosted,'checkedRecoveryFiles':91})
dump(evidence/'registration.json',{'status':'architectural-freeze-candidate','archive':{
    'filename':archive.name,'bytes':archive_copy.stat().st_size,'sha256':expected_archive,
    'zipCRCValidated':True,'members':len(rows)},
    'destination':docs_rel,'referenceParent':v3,'documents':rows,'sourceManifestIdentityChecks':sources})
dump(evidence/'wave15-verification.json',{'evidenceRevisions':counts,'IN06':admission,'hosted':host,
    'originalCI10ArchiveFilesVerified':len(archive_rows),'windowsFocused':focus,'windowsBuild':win,
    'PF11':pf,'PF11HistoricalRetry':prior_pf['retainedOriginalRetry'],'authority':authority,'MP10':mp})
print(json.dumps({'archive':expected_archive,'documents':len(rows),'sourceFilesMatched':sum(x['identity']=='match' for x in sources),
    'sourcesUnavailable':sum(x['identity'].startswith('not located') for x in sources),'sourceMismatches':[x['filename'] for x in sources if x['identity']=='mismatch'],
    'evidenceFiles':counts,'v3HostedZIPs':2,'CI10ZIPs':len(archive_rows),'tree':tree,'candidateFiles':len(changed),'PF11':pf['successful'],
    'protectedRefs':len(remote)}))
