from pathlib import Path, PurePosixPath
import gzip, json, posixpath, re, runpy, shutil, sys

root = Path(sys.argv[1]).resolve()
context = runpy.run_path(str(root / 'verify-context.py'))
git, sha, save, read, require = (context[name] for name in ('git','sha','save','read','require'))
prerequisite, preserved, parent, url = (context[name] for name in ('publication','preservation','parent','url'))
before = context['remote_refs']()
assert before == read(root / 'evidence/remote-before.json')
report = preserved()
source = root / 'evidence/v14'
archive = root / 'publication'
prefix = 'EVIDENCE/director/wave-15/v14'
allowed = [
    'DIRECTOR-AUTHORIZATION.json','OWNERSHIP-AND-BLOCKERS.md','PRESERVATION.json','README.md','REGRESSIONS.json',
    'fl-i02/ACCEPTANCE-MATRIX.md','fl-i02/REGULATOR-SPEC.md','pi08/CIRCULATION-AUDIT.md',
    'pi08/CIRCULATION-RESULTS.json','pi08/CIRCULATION-TRACE.json.gz','pi08/FOCUSED.tap',
    'pi08/FROZEN-OBSERVATION.json','pi08/FROZEN-OBSERVATION.json.sha256','pi08/OBSERVATION.tap',
    'pi08/observe-circulation.mjs',
]
require(not archive.exists(), 'Publication checkout already exists.')
assert sorted(path.relative_to(source).as_posix() for path in source.rglob('*') if path.is_file()) == sorted(allowed)
reports = read(source / 'PRESERVATION.json')
assert report == reports['preflight'] and not reports['revisedSourceFiles']
assert read(source / 'pi08/CIRCULATION-RESULTS.json')['dualQualification']['qualifiedLoadedIntervals']==0
auth = read(source / 'DIRECTOR-AUTHORIZATION.json')
assert auth['sha256']==sha(auth['authorization'].encode('utf-8'))
assert auth['title']=='DIRECTOR AUTHORIZATION — WAVE 15 v14'
assert 'APPROVED FOR EXECUTION AND EVIDENCE PUBLICATION' in auth['authorization']
assert 'No additional Director authorization is required for publication within this exact scope.' in auth['authorization']
assert len(allowed)==15
entries={}
for name in allowed:
    content=(source / name).read_bytes()
    screened=gzip.decompress(content) if name.endswith('.gz') else content
    require(not re.search(rb'(?i)(?:[CE]:[\\/](?:Users|BLOB)|github_pat_|gh[pousr]_[A-Za-z0-9]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bvrocc_000\b)',screened),
        f'Local identifiers or private evidence in {name}')
    entries[name]={'path':name,'bytes':len(content),'sha256':sha(content)}
save(source/'index.json', {'version':14,'parentEvidence':parent,'evidenceOnly':True,'candidates':reports['candidateLineage'],
    'verdicts':{'PI08':'OBSERVATION_PASS_MOUNTED_DUAL_SUPPORT_BLOCKED','FLI02':'SPECIFICATION_ONLY_BOUNDED_ADMISSIONS_PRESERVED'},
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
git(archive,'commit','--quiet','-m','docs(evidence): record Wave 15 v14 circulation and regulator specification')
sha_commit=git(archive,'rev-parse','HEAD').decode().strip()
assert git(archive,'rev-list','--parents','-n','1',sha_commit).decode().split()==[sha_commit,parent]
assert sorted(git(archive,'diff','--name-status','--no-renames',parent,sha_commit,'--').decode().splitlines())==['A\t'+name for name in files]
assert not git(archive,'status','--porcelain=v1','-uall')
assert preserved()==report
save(root/'evidence/LOCAL-EVIDENCE-RECEIPT.json', dict(commit=sha_commit,parent=parent,manifestSHA256=entries['index.json']['sha256'],
          files=len(files),frozenObservationSHA256=entries['pi08/FROZEN-OBSERVATION.json']['sha256'],
          candidateChanges=[],evidenceOnly=True))
print(f'Prepared evidence-only {sha_commit} ({len(files)} additions) on {parent}.',flush=True)

