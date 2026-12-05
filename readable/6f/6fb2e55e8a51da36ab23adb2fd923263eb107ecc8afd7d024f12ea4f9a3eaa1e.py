
from pathlib import Path
import hashlib,json,sys
root=Path(sys.argv[1])
ev=root/'evidence'
repo=root/'registration-checkout'
d=repo/'docs/architecture/AR-05'
read=lambda file:json.loads(file.read_bytes())
sha=lambda b:hashlib.sha256(b).hexdigest()
def save(path,obj):
    path.write_bytes((json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode())
pre=read(ev/'preflight.json')
registration=read(ev/'registration.json')
engineering=read(ev/'wave15-verification.json')
live=read(ev/'hosted-live-readback.json')
assert live['workflowRevision']==pre['hosted']
assert sorted([(x['id'],x['sha256'],x['bytes']) for x in live['artifacts']])==sorted([
    (x['id'],x['sha256'],x['bytes']) for x in engineering['hosted']['archives']])
assert all(x['revision']==pre['hosted'] and not x['expired'] for x in live['artifacts'])
assert all(job['conclusion']=='success' for job in live['jobs'])
assert len(registration['documents'])==11
sources=registration['sourceManifestIdentityChecks']
source_text=(ev/'authority-opening.md').read_text(encoding='utf-8').format(
    matched=sum(row['identity']=='match' for row in sources),total=len(sources))
for row in sources:
    status=row['identity']
    if status.startswith('not located'):status='Unresolved in mounted search'
    if status=='match':status='SHA-256 and byte count match'
    source_text+=f"| {chr(96)}{row['filename']}{chr(96)} | {status} |\n"
source_text+=(ev/'authority-ending.md').read_text(encoding='utf-8')
(d/'SOURCE-AUTHORITY-REGISTER.md').write_bytes(source_text.encode())
support=['REGISTRATION.md','SOURCE-AUTHORITY-REGISTER.md','WAVE15-ENGINEERING-RECONCILIATION.md','NEXT-ENGINEERING-WORK-ORDER.md']
prefix='docs/architecture/AR-05/'
changes=[r['path'] for r in registration['documents']]+[prefix+n for n in support+['REGISTRATION-MANIFEST.json']]
for row in registration['documents']:
    data=(repo/row['path']).read_bytes()
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
manifest={**registration,'reference':{'v2':pre['v2'],'v3':pre['v3'],'in05':pre['in05'],'in06':pre['in06'],
    'ci10':pre['ci10'],'linuxQualification':pre['hosted']},'delivery':{'base':pre['v3'],'branch':pre['branch'],
    'changes':[{'path':path,'status':'added'} for path in sorted(changes)],
    'supplementalFingerprints':[{'path':prefix+name,'sha256':sha((d/name).read_bytes()),'bytes':(d/name).stat().st_size} for name in support],
    'manifestSelfFingerprint':'Recorded in the publication receipt', 'productionChanges':0},
 'verification':{'wave15ArchiveCounts':engineering['evidenceRevisions'],'v3LiveReadback':live,
    'historicalHostedZIPs':engineering['originalCI10ArchiveFilesVerified'],'recoveryFiles':pre['checkedRecoveryFiles']}}
save(d/'REGISTRATION-MANIFEST.json',manifest)
print(json.dumps({'imported':len(registration['documents']),'supplemental':len(support)+1,
    'publishedPaths':len(changes),'verifiedLiveJobs':len(live['jobs'])}))
