from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json, os, runpy, subprocess, sys

r=Path(sys.argv[1]).resolve(); evidence=r/'evidence'; src=evidence/'v17'; pub=r/'publication'
pi=r/'pi08'; revision=sys.argv[3]; prefix='EVIDENCE/director/wave-15/v17/'
ctx=runpy.run_path(str(r/'verify-context.py'))
git, sha, read, save, require=(ctx[key] for key in ('git','sha','read','save','require'))
prior, remote, target=(ctx[key] for key in ('parent','url','destination'))
receipt_path=evidence/'PUBLICATION-RECEIPT.json'
assert not receipt_path.exists()
pr=read(evidence/'LOCAL-EVIDENCE-RECEIPT.json')
assert pr['commit']==revision and pr['parent']==prior and pr['evidenceOnly'] and pr['files']==22
assert git(pub,'rev-list','--parents','-n','1','HEAD').decode().split()==[revision,prior]
assert git(pub,'remote','get-url','--push','--all','origin').decode().splitlines()==[remote]
assert git(pub,'remote','get-url','--all','origin').decode().splitlines()==[remote]
assert not git(pub,'status','--porcelain=v1','-uall')
auth=read(src/'DIRECTOR-AUTHORIZATION.json')
assert auth['title']=='DIRECTOR AUTHORIZATION — WAVE 15 v17' and auth['sha256']==sha(auth['authorization'].encode())
assert all(flag in auth['authorization'] for flag in ['APPROVED FOR EXECUTION AND EVIDENCE PUBLICATION',
    'Publish only the resulting Wave 15 v17 evidence commit','evidence/director-reviews',
    'No additional publication authorization is required within this exact scope.'])
raw=(src/'index.json').read_bytes()
idx=json.loads(raw)
assert pr['manifestSHA256']==sha(raw) and idx['parentEvidence']==prior and idx['version']==17 and idx['evidenceOnly']
entries={row['path']:row for row in idx['documents']}
assert len(entries)==len(idx['documents'])==21 and 'index.json' not in entries
entries['index.json']={'path':'index.json','sha256':sha(raw),'bytes':len(raw)}
eligible=sorted('A\t'+prefix+name for name in entries)
assert sorted(git(pub,'diff','--name-status','--no-renames',prior,revision,'--').decode().splitlines())==eligible
git(pub,'-c','core.whitespace=cr-at-eol','diff','--check',prior,revision,'--')
for name,row in entries.items():
    content=git(pub,'cat-file','blob',revision+':'+prefix+name)
    assert sha(content)==row['sha256'] and len(content)==row['bytes'] and content==(src/name).read_bytes(),name
local_candidate=idx['revisedCandidates']['pi08']
assert len(idx['revisedCandidates'])==1
assert local_candidate['testSourceOnly'] and [f['path'] for f in local_candidate['files']]==['scripts/testPI08WaitingSite.mjs']
assert local_candidate['candidate']==pr['candidate'] and local_candidate['tree']==pr['candidateTree']
assert local_candidate['patchSHA256']==pr['patchSHA256']
assert sha((src/'pi08/CANDIDATE.patch').read_bytes())==pr['patchSHA256']
def check_candidate(info):
    head=info['candidate']
    assert git(pi,'rev-list','--parents','-n','1','HEAD').decode().split()==[head,info['parent']]
    assert git(pi,'rev-parse',head+'^{tree}').decode().strip()==info['tree']
    assert not git(pi,'status','--porcelain=v1','-uall')
    for path, tree in info['unchangedRuntimeTrees'].items():
        assert git(pi,'rev-parse',head+':'+path).decode().strip()==tree ==git(pi,'rev-parse',info['parent']+':'+path).decode().strip()
    for expected in info['files']:
        assert sha((pi/expected['path']).read_bytes())==expected['sha256']
        assert sha(git(pi,'cat-file','blob',head+':'+expected['path']))==expected['sha256']
check_candidate(local_candidate)
before=ctx['preservation']()
assert before==read(src/'PRESERVATION.json')['preflight']
refs_before=read(evidence/'remote-before.json')
assert refs_before[target]==prior
assert ctx['remote_refs']()==refs_before,'Remote diverged, stop before push.'
print(f'Preflight verified 22 evidence additions, sole test source candidate patch, exact v16 parent and {target}.',flush=True)
output=git(pub,'-c','remote.origin.mirror=false','push','--porcelain','--no-follow-tags',
           'origin',revision+':'+target).decode()
print(output,flush=True)
expected_refs={**refs_before,target:revision}
assert ctx['remote_refs']()==expected_refs
save(evidence/'v17-push-result.json',dict(commit=revision,parent=prior,destination=target,output=output.splitlines()))
def fresh(item):
    name,row=item
    data=ctx['retrieve'](revision,prefix+name)
    assert len(data)==row['bytes'] and sha(data)==row['sha256'],name
    assert data==git(pub,'cat-file','blob',revision+':'+prefix+name),name
    return name,data
with ThreadPoolExecutor(max_workers=6) as pool:
    retrieved=dict(pool.map(fresh,sorted(entries.items())))
native=json.loads(retrieved['pi08/CANDIDATE-MANIFEST.json'])
assert native==local_candidate
patch=r/'tmp'/'downloaded-v17-candidate.patch'
patch.write_bytes(retrieved['pi08/CANDIDATE.patch'])
assert sha(patch.read_bytes())==native['patchSHA256']
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp'/'downloaded-packet-reconstruction.index')}
def tempgit(*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(pi),'-c','core.whitespace=cr-at-eol',*map(str,args)],env=env)
tempgit('read-tree',native['parent'])
tempgit('apply','--cached','--check','--unidiff-zero',patch)
tempgit('apply','--cached','--unidiff-zero',patch)
tree=tempgit('write-tree').decode().strip()
assert tree==native['tree']
for file in native['files']:
    reconstructed=tempgit('show',':'+file['path'])
    assert sha(reconstructed)==file['sha256'] and reconstructed==git(pi,'cat-file','blob',native['candidate']+':'+file['path'])
check_candidate(native)
assert ctx['preservation']()==before and ctx['remote_refs']()==expected_refs
receipt=dict(verdict='PUBLISHED_AND_VERIFIED',repository=ctx['repo_name'],remoteRef=target,publishedCommit=revision,parent=prior,
    publicationMode='single normal non-forced push',freshGitHubFilesVerified=len(retrieved),
    otherRemoteRefsUnchanged=True,manifestSHA256=pr['manifestSHA256'],
    reconstructedCandidate=dict(pi08=native['candidate'],tree=tree,filesVerified=len(native['files']),patchSHA256=sha(patch.read_bytes())),
    energyCandidateUnchanged=True,candidateBranchesPublished=False,integrationOrPromotion=False,preservation=before,
    files=[dict(path=prefix+name,bytes=entries[name]['bytes'],sha256=entries[name]['sha256']) for name in sorted(retrieved)])
save(receipt_path,receipt)
print(json.dumps({k:v for k,v in receipt.items() if k!='files'},indent=2))

