from pathlib import Path
import hashlib,json,os,re,subprocess,sys
r=Path(sys.argv[1]); scope=sys.argv[2]
c=r/scope; e=r/'evidence'/('runs-'+scope)
e.mkdir(exist_ok=True)
v6=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V6/publication'
v7=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/candidate'
v8=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V8'
base={'pi08':'10d251e4d766f7e84f2fe6e58bbe54045ae8d442','fl-i02':'6445ed49828ad4ae18d5c398a02c2f1452263b73'}[scope]
candidate=(r/'evidence'/(scope+'-candidate-sha.txt')).read_text().strip()
in06='7ff94bbaedab7ae4a5a8e7674cfa00f7a93041e7'
v2='1be9097d00510d4f9e099e1fa88cf12ada9cb7f4'
ex='BLOB_BOT_SERIES1/director/experiments'
pi='EVIDENCE/director/wave-15/v2/lab/pi07-supported'
sha=lambda data:hashlib.sha256(data).hexdigest()
def git(repo,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*args])
def extract(repo,revision,names,target):
    for entry in git(repo,'ls-tree','-r','--name-only',revision,'--',*names).decode().splitlines():
        out=target/entry
        out.parent.mkdir(parents=True,exist_ok=True)
        out.write_bytes(git(repo,'cat-file','blob',revision+':'+entry))
assert git(c,'rev-parse','HEAD','HEAD^').decode().split()==[candidate,base]
assert not git(c,'status','--porcelain=v1','-uall')
pinned=v8/'evidence/v8/IN06-ISOLATED-ADMISSION.json'
piroot=e/'pi07-reference'
inroot=e/'in06-isolated'
extract(v6,v2,[pi],piroot)
extract(v7,in06,[ex+'/pi08-i01',ex+'/fl-i02',ex+'/fl-i01'],inroot)
for row in json.loads(pinned.read_bytes())['files']:
    assert sha((inroot/row['path']).read_bytes())==row['sha256']
focused={'pi08':('scripts/testPI08NativeAttachment.mjs',13),'fl-i02':('scripts/testFLI02NativeEnergySettlement.mjs',13)}
test,amount=focused[scope]
bench=[
 ('FOCUSED',c,candidate,amount,[test],{}),
 ('V8-SUPPORT',c,candidate,13,['scripts/testW15SiltNormalSupport.mjs'],{}),
 ('PI04-MOUNTED',c,candidate,15,['scripts/testPI04SiltPairMomentum.mjs'],{'BLOB_PI04_MOUNTED_REPORT':str(e/'pi04-mount.json')}),
 ('PI03-PI04',c,candidate,24,['scripts/testPI03FreeMaterialContact.mjs','scripts/testPI04SiltPairMomentum.mjs'],{}),
 ('F1-B5-CH02',c,candidate,42,['scripts/testF1SiltFlow.mjs','scripts/testB5FlowReserveSettlement.mjs','scripts/testCH02SiltShelfConsequence.mjs'],{}),
 ('T1-return-Hub',c,candidate,10,['scripts/testT1ReturnReadout.mjs'],{}),
 ('PI07-reference',piroot,v2,14,[pi+'/pi07-sliding-reference.test.mjs',pi+'/supported-pair.test.mjs'],{}),
 ('IN06-isolated',inroot,in06,17,[ex+'/pi08-i01/pi08-attachment.test.mjs',ex+'/fl-i02/fl-i02-topology.test.mjs'],{})]
for target in (piroot, inroot):
    subprocess.run(['cmd','/c','mklink','/J',str(target/'node_modules'),str(c/'node_modules')],check=True)
results={}
for name,root,rev,count,tests,env in bench:
    log=e/(name+'.tap')
    with log.open('wb') as output:
        p=subprocess.run(['node','--test','--test-reporter=tap',*tests],cwd=root,env={**os.environ,**env},
                         stdout=output,stderr=subprocess.STDOUT)
    data=log.read_bytes()
    counts={k.decode():int(v) for k,v in re.findall(rb'^# (tests|pass|fail|cancelled|skipped) (\d+)\r?$',data,re.M)}
    ok=not p.returncode and counts==dict(tests=count,**{'pass':count,'fail':0,'cancelled':0,'skipped':0})
    results[name]={'source':rev,'files':tests,'expected':count,'counts':counts,'passed':ok,'rawSHA256':sha(data)}
    print(scope,name,counts,ok,flush=True)
(e/'regression-results.json').write_bytes((json.dumps(results,indent=2)+'\n').encode())
assert all(row['passed'] for row in results.values())


