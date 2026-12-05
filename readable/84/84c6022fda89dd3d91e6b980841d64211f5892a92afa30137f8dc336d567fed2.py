from pathlib import Path
import gzip, json, posixpath, re, runpy, shutil, sys

r=Path(sys.argv[1]).resolve(); e=r/'evidence'; src=e/'v17'; pub=r/'publication'; pref='EVIDENCE/director/wave-15/v17'
ctx=runpy.run_path(str(r/'verify-context.py'))
git, sha, read, save, require=(ctx[key] for key in ('git','sha','read','save','require'))
old, parent, url, target=(ctx[key] for key in ('publication','parent','url','destination'))
assert ctx['remote_refs']()==read(e/'remote-before.json')
p=read(src/'PRESERVATION.json')
state=ctx['preservation']()
assert state==p['preflight'] and p['verifiedV16Files']==19
allowed=['DIRECTOR-AUTHORIZATION.json','OWNERSHIP-AND-DEPENDENCIES.md','PRESERVATION.json','README.md',
    'pi08/FROZEN-REMOVAL.json','pi08/FROZEN-REMOVAL.json.sha256','pi08/QUALIFICATION.md','pi08/PASSIVE-SUPPORT-ADMISSION.json',
    'pi08/REMOVAL-TRACES.json.gz','pi08/REMOVAL-INITIAL.tap','pi08/REMOVAL-COMMITTED.tap',
    'pi08/CANDIDATE-MANIFEST.json','pi08/CANDIDATE.patch','pi08/REGRESSIONS.json',
    'fl-i02/RECEIVER-OWNERSHIP.md','fl-i02/RECEIVER-SINK-CONTRACT.md','fl-i02/NATIVE-MATRIX.md','fl-i02/ISOLATED-ADMISSION.json',
    'fl-i02/REGULATOR-RERUN.tap','fl-i02/NATIVE-RERUN.tap','fl-i02/REGULATOR-TRACE.json.gz']
assert sorted(x.relative_to(src).as_posix() for x in src.rglob('*') if x.is_file())==sorted(allowed)
auth=read(src/'DIRECTOR-AUTHORIZATION.json')
assert auth['title']=='DIRECTOR AUTHORIZATION — WAVE 15 v17' and auth['sha256']==sha(auth['authorization'].encode())
assert all(flag in auth['authorization'] for flag in ['APPROVED FOR EXECUTION AND EVIDENCE PUBLICATION',
    'Publish only the resulting Wave 15 v17 evidence commit','evidence/director-reviews',
    'No additional publication authorization is required within this exact scope.'])
candidate=read(src/'pi08/CANDIDATE-MANIFEST.json')
assert sha((src/'pi08/CANDIDATE.patch').read_bytes())==candidate['patchSHA256']
assert candidate['locallyReconstructed'] and candidate['testSourceOnly']
assert [f['path'] for f in candidate['files']]==[read(src/'pi08/FROZEN-REMOVAL.json')['allowedTest']]
reg=read(src/'pi08/REGRESSIONS.json')
assert reg['completeNewSuite']['stats']['fail']==1 and reg['completeNewSuite']['stats']['pass']==3
assert reg['originalV16FailureExactlyPreservedAndReproduced'] and reg['completedRevisedTrial']
energy=read(src/'fl-i02/ISOLATED-ADMISSION.json')
assert energy['labFreshRerun']['stats']['pass']==16 and energy['nativeExistingFreshRerun']['stats']['pass']==13
assert energy['runtimeChanges']==[]
entries={}
for rel in allowed:
    b=(src/rel).read_bytes()
    exposed=gzip.decompress(b) if rel.endswith('.gz') else b
    assert not re.search(rb'(?i)(?:[CE]:[\\/]+(?:Users|BLOB)|github_pat_|gh[pousr]_[A-Za-z0-9]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bvrocc_000\b)',exposed),rel
    entries[rel]=dict(path=rel,sha256=sha(b),bytes=len(b))
save(src/'index.json',dict(version=17,parentEvidence=parent,evidenceOnly=True,
    preservedCandidateLineage=p['candidateLineage'],revisedCandidates={'pi08':candidate},
    proposedNativeRegulatorOn=energy['energySource'],
    verdicts={'PI08':'SINGLE_CONTROLLER_EQUIVALENT_REMOVAL_PASS_INHERITED_FAILURE_RETAINED_DUAL_DEFERRED','FLI02':'ISOLATED_PRESERVED_NATIVE_RECEIVER_PROPOSED'},
    documents=list(entries.values())))
b=(src/'index.json').read_bytes()
entries['index.json']=dict(path='index.json',sha256=sha(b),bytes=len(b))
for f in entries:
    if not f.endswith('.md'):continue
    for link in re.findall(r'\[[^]]+\]\(([^)]+)\)',(src/f).read_text(encoding='utf-8')):
        if '://' in link:continue
        path=posixpath.normpath(posixpath.join(pref,posixpath.dirname(f),link))
        if path.startswith(pref+'/'):
            assert path[len(pref)+1:] in entries,(f,link)
        else: assert git(old,'cat-file','-t',parent+':'+path).decode().strip()=='blob',(f,link)
assert not pub.exists()
git(r,'clone','--quiet','--no-checkout',old,pub)
git(pub,'config','core.autocrlf','false')
git(pub,'remote','set-url','origin',url)
git(pub,'switch','--quiet','--detach',parent)
assert not git(pub,'status','--porcelain=v1','-uall')
shutil.copytree(src,pub/pref)
paths=sorted(pref+'/'+rel for rel in entries)
assert sorted(git(pub,'status','--porcelain=v1','-uall').decode().splitlines())==['?? '+f for f in paths]
git(pub,'add','--',pref)
git(pub,'-c','core.whitespace=cr-at-eol','diff','--cached','--check')
assert sorted(git(pub,'diff','--cached','--name-only').decode().splitlines())==paths
for rel,info in entries.items():
    assert sha(git(pub,'show',':'+pref+'/'+rel))==info['sha256']
git(pub,'commit','--quiet','-m','docs(evidence): record Wave 15 v16 native placement and regulator gates')
head=git(pub,'rev-parse','HEAD').decode().strip()
assert git(pub,'rev-list','--parents','-n','1',head).decode().split()==[head,parent]
assert sorted(git(pub,'diff','--name-status','--no-renames',parent,head,'--').decode().splitlines())==['A\t'+n for n in paths]
assert not git(pub,'status','--porcelain=v1','-uall')
assert ctx['preservation']()==state
save(e/'LOCAL-EVIDENCE-RECEIPT.json',dict(commit=head,parent=parent,manifestSHA256=entries['index.json']['sha256'],
    files=len(paths),candidate=candidate['candidate'],candidateTree=candidate['tree'],patchSHA256=candidate['patchSHA256'],
    evidenceOnly=True))
print(f'Prepared exact v17 evidence {head} with {len(paths)} files on {parent}.',flush=True)
