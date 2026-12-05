from pathlib import Path
import hashlib,json,os,re,subprocess,sys
r=Path(sys.argv[1])
ev=r/'evidence'
v7=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7'
v8=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V8'
in06='7ff94bbaedab7ae4a5a8e7674cfa00f7a93041e7'
v8rev='2a88d33b7badea72c65efbdc9cf00f2d41f39baa'
sha=lambda b:hashlib.sha256(b).hexdigest()
def git(repo,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*map(str,args)])
def extract(repo,rev,dirs,dest):
    rows={}
    for f in git(repo,'ls-tree','-r','--name-only',rev,'--',*dirs).decode().splitlines():
        raw=git(repo,'cat-file','blob',rev+':'+f)
        path=dest/f
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(raw)
        rows[f]=sha(raw)
    return rows
ex='BLOB_BOT_SERIES1/director/experiments'
assert git(v8/'candidate','rev-parse','HEAD').decode().strip()==v8rev
assert not git(v8/'candidate','status','--porcelain=v1','-uall')
assert git(v7/'candidate','rev-parse',in06+'^{tree}').decode().strip()=='1d50d2d8811fb5ae3d0830ea7629c7ad598d4e27'
def run(name,root,test,expected,source,extra=None):
    log=ev/(name+'.tap')
    with log.open('wb') as f:
        p=subprocess.run(['node','--test','--test-reporter=tap',test],cwd=root,stdout=f,stderr=subprocess.STDOUT,env={**os.environ,**(extra or {})})
    raw=log.read_bytes()
    nums={k:int(v) for k,v in re.findall(rb'^# (tests|pass|fail|cancelled|skipped) (\d+)\r?$',raw,re.M)}
    nums={k.decode():v for k,v in nums.items()}
    assert not p.returncode and nums==dict(tests=expected,**{'pass':expected,'fail':0,'cancelled':0,'skipped':0}),(name,nums,p.returncode)
    names=[line.decode() for line in re.findall(rb'^ok \d+ - (.+?)\r?$',raw,re.M)]
    assert len(names)==expected
    return {'source':source,'test':test,'counts':nums,'caseNames':names,'rawTAPSHA256':sha(raw)}
ad=json.loads((v8/'evidence/v8/IN06-ISOLATED-ADMISSION.json').read_bytes())
pins={row['path']:row['sha256'] for row in ad['files']}
for name,folders,suffix,expected,scope in [
 ('PI08-lab',['pi08-i01'],'pi08-i01/pi08-attachment.test.mjs',8,'pi08'),
 ('FL-I02-lab',['fl-i02','fl-i01'],'fl-i02/fl-i02-topology.test.mjs',9,'fl-i02')]:
    lab=r/'tmp'/name
    hashes=extract(v7/'candidate',in06,[ex+'/'+f for f in folders],lab)
    assert all(hashes[path]==digest for path,digest in pins.items() if any('/'+folder+'/' in path for folder in folders))
    result=run(name,lab,ex+'/'+suffix,expected,in06)
    result['sourceFileSHA256']=hashes
    result['classification']='fresh isolated lab replay'
    (ev/'v9'/scope/'LAB-REPLAY.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8',newline='\n')
    print(name,expected,'PASS',flush=True)
pair_report=ev/'PI04-native-endpoints.json'
result=run('PI04-endpoints',v8/'candidate','scripts/testPI04SiltPairMomentum.mjs',15,v8rev,{'BLOB_PI04_MOUNTED_REPORT':str(pair_report)})
data=json.loads(pair_report.read_bytes())
p=next(x for x in data['mounted'] if x['mode']=='one-to-three' and not x['miss'] and not x.get('repeat'))
assert [i['id'] for i in p['initial']]==['silt-grain-01','silt-grain-02']
assert all(i['scope']['generation']==0 for i in p['initial'])
assert len({i['release'] for i in p['initial']})==2
assert p['custody']['totalMass']==8
assert [x['owner'] for x in p['custody']['records'] if x['id'] in {i['id'] for i in p['initial']}]==['environment','environment']
assert not git(v8/'candidate','status','--porcelain=v1','-uall')
result.update(classification='mounted native identity and directed release; PI04 incoming motion staged separately; no attachment',
    mountedReportSHA256=sha(pair_report.read_bytes()),witness={
      'endpoints':p['initial'],'directedReleases':p['releases'],'selectedCustody':[x for x in p['custody']['records'] if x['id'] in {i['id'] for i in p['initial']}],
      'inventoryQ':p['custody']['totalMass'],'authoredStaging':p['staging'],'receiptParityAfterRelease':p['beforeAndAfterReceiptHashEqual'],
      'retrievals':p['retrievals'],'continuedConstraintMeasured':False})
(ev/'v9/pi08/NATIVE-ENDPOINTS.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8',newline='\n')
print('PI04-endpoints',15,'PASS',flush=True)