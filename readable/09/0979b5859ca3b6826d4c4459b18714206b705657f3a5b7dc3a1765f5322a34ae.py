from pathlib import Path
import hashlib,json,re,subprocess,sys
r=Path(sys.argv[1])
c=r/'candidate'
e=r/'evidence'
v6=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V6/publication')
candidate='2a88d33b7badea72c65efbdc9cf00f2d41f39baa'
in06='7ff94bbaedab7ae4a5a8e7674cfa00f7a93041e7'
v2='1be9097d00510d4f9e099e1fa88cf12ada9cb7f4'
ex='BLOB_BOT_SERIES1/director/experiments'
pi='EVIDENCE/director/wave-15/v2/lab/pi07-supported'
def git(repo,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*args])
assert git(c,'rev-parse','HEAD').decode().strip()==candidate
assert not git(c,'status','--porcelain=v1','-uall')
def extract(repo, revision, names, target):
    for entry in git(repo,'ls-tree','-r','--name-only',revision,'--',*names).decode().splitlines():
        out=target/entry
        out.parent.mkdir(parents=True,exist_ok=True)
        out.write_bytes(git(repo,'cat-file','blob',revision+':'+entry))
piroot=r/'tmp/pi07-reference'
inroot=r/'tmp/in06-isolated'
extract(v6,v2,[pi],piroot)
extract(Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/candidate'),in06,[ex+'/pi08-i01',ex+'/fl-i02',ex+'/fl-i01'],inroot)
ad=json.loads((e/'IN06-ISOLATED-ADMISSION.json').read_bytes())
for row in ad['files']:
    assert hashlib.sha256((inroot/row['path']).read_bytes()).hexdigest()==row['sha256']
groups=[
 ('PI03-PI04',c,candidate,24,['scripts/testPI03FreeMaterialContact.mjs','scripts/testPI04SiltPairMomentum.mjs']),
 ('F1-B5-CH02',c,candidate,42,['scripts/testF1SiltFlow.mjs','scripts/testB5FlowReserveSettlement.mjs','scripts/testCH02SiltShelfConsequence.mjs']),
 ('T1-return-Hub',c,candidate,10,['scripts/testT1ReturnReadout.mjs']),
 ('PI07-reference',piroot,v2,14,[pi+'/pi07-sliding-reference.test.mjs',pi+'/supported-pair.test.mjs']),
 ('IN06-isolated',inroot,in06,17,[ex+'/pi08-i01/pi08-attachment.test.mjs',ex+'/fl-i02/fl-i02-topology.test.mjs'])]
results={}
for name,root,rev,count,tests in groups:
    output=e/(name+'.tap')
    with output.open('wb') as log:
        run=subprocess.run(['node','--test','--test-reporter=tap',*tests],cwd=root,stdout=log,stderr=subprocess.STDOUT)
    data=output.read_bytes()
    counts={n:int(v) for n,v in re.findall(rb'^# (tests|pass|fail|cancelled|skipped) (\d+)\r?$',data,re.M)}
    counts={n.decode():v for n,v in counts.items()}
    passing=not run.returncode and counts=={'tests':count,'pass':count,'fail':0,'cancelled':0,'skipped':0}
    results[name]={'source':rev,'files':tests,'expected':count,'counts':counts,'passed':passing,'rawSHA256':hashlib.sha256(data).hexdigest()}
    print(name, counts, passing, flush=True)
(e/'pinned-regression-results.json').write_bytes((json.dumps(results,indent=2)+'\n').encode())
assert all(x['passed'] for x in results.values())