from pathlib import Path, PurePosixPath
import gzip, json, os, posixpath, re, runpy, shutil, subprocess, sys

root = Path(sys.argv[1]).resolve()
context = runpy.run_path(str(root / 'verify-context.py'))
git, sha, save, read, require = (context[name] for name in ('git','sha','save','read','require'))
prerequisite, preserved, parent, url = (context[name] for name in ('publication','preservation','parent','url'))
before = context['remote_refs']()
assert before == read(root / 'evidence/remote-before.json')
report = preserved()
source = root / 'evidence/v15'
archive = root / 'publication'
prefix = 'EVIDENCE/director/wave-15/v15'
allowed = [
    'DIRECTOR-AUTHORIZATION.json','OWNERSHIP-AND-DEPENDENCIES.md','PRESERVATION.json','README.md','VERIFICATION.json',
    'pi08/WAITING-SITE-PROPOSAL.md',
    'lab/COMPATIBILITY.json','lab/EXECUTABLES.json','lab/FROZEN-FIXTURE.json','lab/FROZEN-FIXTURE.json.sha256',
    'lab/QUALIFICATION.md','lab/REGULATOR.tap','lab/RESULTS.json','lab/SCOPE.json',
    'lab/regulator.mjs','lab/regulator.test.mjs',
]
require(not archive.exists(), 'Publication checkout already exists.')
assert sorted(path.relative_to(source).as_posix() for path in source.rglob('*') if path.is_file()) == sorted(allowed)
reports = read(source / 'PRESERVATION.json')
assert report == reports['preflight'] and not reports['revisedSourceFiles']
assert read(source / 'VERIFICATION.json')['freshRegulatorLabs']['pass']==16
scope=read(source/'lab/SCOPE.json')
assert scope['registeredBeforeImplementation'] and scope['fixtureSHA256']==sha((source/'lab/FROZEN-FIXTURE.json').read_bytes())
assert sorted(f for f in allowed if f.endswith('.mjs'))==['lab/regulator.mjs','lab/regulator.test.mjs']
assert sorted(scope['executablePaths'])==sorted(prefix+'/'+f for f in allowed if f.endswith('.mjs'))
assert all(row['sha256']==sha((source/row['path']).read_bytes()) for row in read(source/'lab/EXECUTABLES.json')['files'])
auth = read(source / 'DIRECTOR-AUTHORIZATION.json')
assert auth['sha256']==sha(auth['authorization'].encode('utf-8'))
assert auth['title']=='DIRECTOR AUTHORIZATION — WAVE 15 v15'
assert 'APPROVED FOR EXECUTION AND EVIDENCE PUBLICATION' in auth['authorization']
assert 'No additional publication authorization is required within this exact scope.' in auth['authorization']
assert len(allowed)==16
entries={}
for name in allowed:
    content=(source / name).read_bytes()
    screened=gzip.decompress(content) if name.endswith('.gz') else content
    require(not re.search(rb'(?i)(?:[CE]:[\\/](?:Users|BLOB)|github_pat_|gh[pousr]_[A-Za-z0-9]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bvrocc_000\b)',screened),
        f'Local identifiers or private evidence in {name}')
    entries[name]={'path':name,'bytes':len(content),'sha256':sha(content)}
save(source/'index.json', {'version':15,'parentEvidence':parent,'evidenceOnly':True,'candidates':reports['candidateLineage'],
    'verdicts':{'PI08':'PROPOSED_TEMPORARY_PLACEMENT_MOUNTED_DUAL_SUPPORT_BLOCKED','FLI02':'ISOLATED_FUNCTIONAL_REGULATOR_PASS'},
    'documents':list(entries.values())})
data=(source/'index.json').read_bytes()
entries['index.json']={'path':'index.json','bytes':len(data),'sha256':sha(data)}
for rel in entries:
    if not rel.endswith('.md'):continue
    for link in re.findall(r'\[[^]]+\]\(([^)]+)\)',(source/rel).read_text(encoding='utf-8')):
        if '://' in link:continue
        resolved=posixpath.normpath(posixpath.join(prefix,posixpath.dirname(rel),link))
        if resolved.startswith(prefix+'/'):
            assert resolved[len(prefix)+1:] in entries,(rel,link)
        else:
            assert git(prerequisite,'cat-file','-t',parent+':'+resolved).decode().strip()=='blob',(rel,link)
git(root,'clone','--quiet','--no-local','--no-checkout',prerequisite,archive)
git(archive,'config','core.autocrlf','false')
git(archive,'remote','set-url','origin',url)
git(archive,'switch','--quiet','--detach',parent)
require(not git(archive,'status','--porcelain=v1','-uall'), 'Unexpected original publication files.')
shutil.copytree(source,archive/prefix)
files=sorted(prefix+'/'+name for name in entries)
require(sorted(git(archive,'status','--porcelain=v1','-uall').decode().splitlines())==['?? '+name for name in files],
        'Publication paths are not evidence-only.')
git(archive,'add','--',prefix)
git(archive,'-c','core.whitespace=cr-at-eol','diff','--cached','--check')
assert sorted(git(archive,'diff','--cached','--name-only').decode().splitlines())==files
for name,record in entries.items():
    assert sha(git(archive,'show',':'+prefix+'/'+name))==record['sha256']
git(archive,'commit','--quiet','-m','docs(evidence): record Wave 15 v15 waiting-site proposal and regulator qualification')
sha_commit=git(archive,'rev-parse','HEAD').decode().strip()
assert git(archive,'rev-list','--parents','-n','1',sha_commit).decode().split()==[sha_commit,parent]
assert sorted(git(archive,'diff','--name-status','--no-renames',parent,sha_commit,'--').decode().splitlines())==['A\t'+name for name in files]
assert not git(archive,'status','--porcelain=v1','-uall')
assert preserved()==report
result_after_checkout=root/'tmp/isolated-commit-replay.json'
env={**os.environ, 'BLOB_V15_REGULATOR_RESULTS':str(result_after_checkout),'NODE_COMPILE_CACHE':str(root/'tmp/node-cache-commit')}
run=subprocess.run(['node','--test','--test-reporter=tap','lab/regulator.test.mjs'],cwd=archive/prefix,env=env,check=True,stdout=subprocess.PIPE)
require(result_after_checkout.read_bytes()==(source/'lab/RESULTS.json').read_bytes(),'Committed isolated lab did not reproduce evidence bytes.')
(root/'evidence/ISOLATED-COMMIT-REPLAY.tap').write_bytes(run.stdout)
save(root/'evidence/ISOLATED-COMMIT-REPLAY.json',dict(commit=sha_commit,testsPassed=16,
    identicalTraceSHA256=sha(result_after_checkout.read_bytes()),TAPSHA256=sha(run.stdout)))
save(root/'evidence/LOCAL-EVIDENCE-RECEIPT.json', dict(commit=sha_commit,parent=parent,manifestSHA256=entries['index.json']['sha256'],
          files=len(files),frozenFixtureSHA256=entries['lab/FROZEN-FIXTURE.json']['sha256'],
          candidateChanges=[],evidenceOnly=True))
print(f'Prepared evidence-only {sha_commit} ({len(files)} additions) on {parent}.',flush=True)
