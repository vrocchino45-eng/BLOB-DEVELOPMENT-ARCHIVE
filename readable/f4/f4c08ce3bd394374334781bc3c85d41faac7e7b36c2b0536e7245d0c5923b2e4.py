from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json, runpy, sys

root=Path(sys.argv[1]).resolve()
approved_commit=sys.argv[3]
ctx=runpy.run_path(str(root/'verify-context.py'))
git, sha, read, save, require=(ctx[key] for key in ('git','sha','read','save','require'))
parent, url, target = (ctx[key] for key in ('parent','url','destination'))
archive=root/'publication'
e=root/'evidence'
path=e/'PUBLICATION-RECEIPT.json'
prefix='EVIDENCE/director/wave-15/v14/'
require(not path.exists(), 'v14 publication already has a receipt.')
prepared=read(e/'LOCAL-EVIDENCE-RECEIPT.json')
require(prepared['commit']==approved_commit and prepared['parent']==parent and prepared['evidenceOnly'],
        'Prepared commit or scope differs from the approved v14 invocation.')
require(git(archive,'rev-parse','HEAD').decode().strip()==approved_commit and not git(archive,'status','--porcelain=v1','-uall'),
        'Publication checkout differs from the exact prepared state.')
require(git(archive,'rev-list','--parents','-n','1',approved_commit).decode().split()==[approved_commit,parent],
        'Expected one exact v13 parent.')
require(git(archive,'remote','get-url','--push','--all','origin').decode().splitlines()==[url]
        and git(archive,'remote','get-url','--all','origin').decode().splitlines()==[url], 'Origin URL mismatch.')
manifest=(e/'v14/index.json').read_bytes()
require(sha(manifest)==prepared['manifestSHA256'], 'Verified local evidence manifest changed.')
index=json.loads(manifest)
entries={row['path']:row for row in index['documents']}
require(len(entries)==len(index['documents'])==15 and prepared['files']==16 and 'index.json' not in entries,
        'Unexpected expected path inventory.')
entries['index.json']=dict(path='index.json',sha256=sha(manifest),bytes=len(manifest))
require(index['evidenceOnly'] and index['parentEvidence']==parent and index['version']==14 and not prepared['candidateChanges'],
        'Unexpected candidate or evidence scope.')
expected=sorted('A\t'+prefix+name for name in entries)
require(sorted(git(archive,'diff','--name-status','--no-renames',parent,approved_commit,'--').decode().splitlines())==expected,
        'Unexpected changes or paths in the commit.')
git(archive,'-c','core.whitespace=cr-at-eol','diff','--check',parent,approved_commit,'--')
for name,row in entries.items():
    data=git(archive,'cat-file','blob',approved_commit+':'+prefix+name)
    require(len(data)==row['bytes'] and sha(data)==row['sha256'] and data==(e/'v14'/name).read_bytes(),
            'Published input bytes differ from the verified manifest: '+name)
auth=read(e/'v14/DIRECTOR-AUTHORIZATION.json')
require(auth['title']=='DIRECTOR AUTHORIZATION — WAVE 15 v14'
        and 'Disposition: APPROVED FOR EXECUTION AND EVIDENCE PUBLICATION' in auth['authorization']
        and 'Publish only the resulting Wave 15 v14 evidence commit' in auth['authorization']
        and 'evidence/director-reviews' in auth['authorization']
        and 'No additional Director authorization is required for publication within this exact scope.' in auth['authorization']
        and sha(auth['authorization'].encode('utf-8'))==auth['sha256'], 'Explicit v14 publication authorization missing.')
base=read(e/'remote-before.json')
require(base.get(target)==parent, 'Incorrect preserved remote parent.')
checked=ctx['preservation']()
require(checked==read(e/'v14/PRESERVATION.json')['preflight'], 'Source preservation precheck changed.')
remote=ctx['remote_refs']()
require(remote.get(target)==parent and remote==base, 'Remote diverged, stop before push.')
print('Verified v13 ancestry, single evidence destination and all 16 exact v14 paths.',flush=True)
result=git(archive,'-c','remote.origin.mirror=false','push','--porcelain','--no-follow-tags',
           'origin',approved_commit+':'+target).decode()
print(result,flush=True)
expected_refs={**base,target:approved_commit}
require(ctx['remote_refs']()==expected_refs,'Post-push remote ref mismatch.')
save(e/'v14-push-result.json',dict(commit=approved_commit,parent=parent,destination=target,output=result.splitlines()))
def verify(item):
    name,row=item
    data=ctx['retrieve'](approved_commit,prefix+name)
    require(len(data)==row['bytes'] and sha(data)==row['sha256']
            and data==git(archive,'cat-file','blob',approved_commit+':'+prefix+name),
            f'Fresh GitHub content mismatch: {name}')
    return dict(path=prefix+name,bytes=len(data),sha256=sha(data))
with ThreadPoolExecutor(max_workers=6) as workers:
    verified=list(workers.map(verify,sorted(entries.items())))
require(ctx['preservation']()==checked,'Post-push candidate, original checkout, ref, or recovery verification changed.')
require(ctx['remote_refs']()==expected_refs,'Final remote verification differs.')
receipt=dict(verdict='PUBLISHED_AND_VERIFIED',repository=ctx['repo_name'],remoteRef=target,publishedCommit=approved_commit,parent=parent,
   publicationMode='single normal non-forced push',freshGitHubFilesVerified=len(verified),otherRemoteRefsUnchanged=True,
   manifestSHA256=prepared['manifestSHA256'],frozenObservationSHA256=prepared['frozenObservationSHA256'],
   changedProductionFiles=[],changedTestSourceFiles=[],candidateBranchesPublished=False,integrationOrPromotion=False,
   preservation=checked,files=verified)
save(path,receipt)
print(json.dumps({name:value for name,value in receipt.items() if name!='files'},indent=2))

