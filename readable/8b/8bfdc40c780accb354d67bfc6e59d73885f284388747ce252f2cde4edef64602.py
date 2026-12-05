from pathlib import Path
import hashlib,json,math,re,subprocess,sys
root,oldv3=(Path(x).resolve() for x in sys.argv[1:3])
ev,repo=root/'evidence',root/'publication'
out,w=ev/'v5',ev/'windows'
read=lambda p:json.loads(p.read_bytes().decode('utf-8-sig'))
sha=lambda b:hashlib.sha256(b).hexdigest()
def save(path,obj):path.write_bytes((json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode())
pre=read(ev/'preflight.json')
in05,in06,v2,v4=(pre[k] for k in ('in05','in06','v2','v4'))
d4='EVIDENCE/director/wave-15/v4/'
def git(*args):return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*args])
def blob(commit,path):return git('cat-file','blob',commit+':'+path)
old=json.loads(blob(v4,d4+'NATIVE-CONTACT-WITNESS.json'))
spec=read(root/'measurement-precommit.json')
plan=read(w/'plan-before-execution.json')
assert sha((root/'measurement-precommit.json').read_bytes())==plan['measurementSHA256']
assert spec['frozenBeforeRerun'] and plan['nativeSupportRuns']==0 and spec['nativeSupportNumericalTolerance'] is None
save(out/'MEASUREMENT-PROTOCOL.json',{**spec,'preExecutionPlan':plan})
results=out/'results'
results.mkdir(exist_ok=True)
tests={}
for name,count,rev in [('PI03-PI04',24,in05),('F1-B5-CH02',42,in05),('PI07-reference',14,v2),('IN06-isolated',17,in06),('T1-return-Hub',10,in05)]:
    data=(w/(name+'.tap')).read_bytes()
    text=data.decode('utf-8-sig').replace('\r\n','\n')
    assert re.search(r'^# pass '+str(count)+r'$',text,re.M),name
    for field in ('fail','skipped','cancelled'):assert re.search(r'^# '+field+r' 0$',text,re.M),name
    relative='results/'+name+'.tap'
    (out/relative).write_bytes(text.encode())
    tests[name]={'revision':rev,'path':relative,'passed':count,'failed':0,'skipped':0,
      'rawSHA256':sha(data),'publicationSHA256':sha(text.encode())}
assert sum(x['passed'] for x in tests.values())==107
hits=[json.loads(line[2:]) for line in (results/'PI03-PI04.tap').read_text(encoding='utf-8').splitlines()
      if line.startswith('# {"canonicalSelection"')]
assert len(hits)==1 and hits[0]==old['observed']
ob=hits[0]
hit,release=ob['delivered'],ob['launch']
assert ob['mass']==8 and hit['response']=='accepted-stop-inward'
assert hit['unitId']=='silt-grain-01' and hit['generation']==0
for k in ('unitId','generation','mountSequence','cellId','hostId'):assert hit[k]==release[k]
b=old['authoredBoundary']
assert hit['receiverId']==b['id']=='SILT_ENTRY_SEDIMENT_SHELF_D11B'
p,n,v=[hit[k] for k in ('contactPosition','normal','incomingVelocity')]
c,r=b['center'],b['radii']
level=sum(((x-y)/s)**2 for x,y,s in zip(p,c,r))
g=[(x-y)/s**2 for x,y,s in zip(p,c,r)]
err=math.hypot(*(x-y/math.hypot(*g) for x,y in zip(n,g)))
speed=-sum(x*y for x,y in zip(n,v))
tol=spec['absoluteTolerances']
assert abs(level-1)<tol['ellipsoidResidualDimensionless']
assert err<tol['normalVectorErrorDimensionless']
assert abs(speed-hit['inwardSpeedRemoved'])<tol['inwardSpeedLwPerTs'] and speed>0
assert {'appliedLoad','reaction','supportWork','intervalDisplacement'}.isdisjoint(hit)
for path,digest in pre['retainedSupportSourceHashes'].items():
    assert sha(blob(in05,path))==sha((oldv3/'pf11-in05'/path).read_bytes())==digest
save(out/'INGRESS-WITNESS.json',{'revision':in05,'equalToV4NativeEvent':True,'test':tests['PI03-PI04'],
 'authoredBoundary':b,'observation':ob,'geometry':{'ellipsoidResidual':abs(level-1),'outwardNormalError':err,
 'inwardSpeedLwPerTs':speed},'nativeSupport':{'loadTrace':None,'reactionTrace':None,'signedWorkTrace':None,
 'qualifiedSustainedIntervals':[],'status':'blocked at authorization and ownership'},'measurementSHA256':plan['measurementSHA256']})
positive=[
 ('authenticated contact','PASS_INGRESS','Mounted contact, subject, release and outward normal reproduced exactly.'),
 ('independently observable load and reaction','BLOCKED','No authorized calibrated drive or continuing reaction channel.'),
 ('two sustained intervals','BLOCKED','No eligible support settlement.'),
 ('force and displacement','BLOCKED','Existing dynamic publication covers inward velocity removal.'),
 ('signed support work','BLOCKED','No support force/displacement pair.'),
 ('stationary support','DEFERRED','No steady support trial.'),
 ('bounded load change','DEFERRED','No approved direction or magnitude range.'),
 ('interruption and release','PASS_EXISTING_ROUTE_ONLY','PI03 verifies off-route pause, remount and original-identity reacquisition.'),
 ('material identity and custody','PASS_EXISTING_ROUTE_ONLY','The mounted case preserves Q8 and receipt scope.'),
 ('exactly-once settlement','PASS_EXISTING_CONTACT_ONLY','Existing duplicate ingress and pair checks pass.')]
negative=[
 ('unsupported contact','PI03 near miss and PI04 corridor near miss.'),
 ('incorrect material generation','PI03 and PI04 generation rejection.'),
 ('mount mismatch','PI03 and PI04 scoped mount checks.'),
 ('invalid normal','PI07 laboratory geometry validation.'),
 ('stale interval','PI03/04 ordered release scope and PI07 laboratory stale-step checking.'),
 ('duplicate settlement','PI03/04 event latch and PI07 laboratory duplicate controls.'),
 ('removed support','No existing case can measure continuing support removal.'),
 ('load outside the authorized direction','No authorized direction or calibrated load path.'),
 ('unsupported load magnitude','PI04 rejects unsupported impact speed at its original scope.'),
 ('interruption during settlement','PI03 native off-route pause and PI07 isolated interruption.')]
save(out/'ACCEPTANCE-MATRIX.json',{'revision':in05,'nativeSupportRuns':0,
 'positive':[{'requirement':a,'status':b,'evidence':c} for a,b,c in positive],
 'negative':[{'case':a,'nativeSupport':'DEFERRED_UNEXECUTED','existingEvidence':b} for a,b in negative],
 'attachmentExecuted':0,'structuralClosureExecuted':0})
amend=json.loads(blob(v4,d4+'ACT-V-AMENDMENT-RECEIPT.json'))
assert amend['commit']==pre['act'] and amend['parent']==pre['ar'] and len(amend['files'])==2
assert sorted(git('diff','--name-only',pre['ar'],pre['act']).decode().splitlines())==sorted(amend['files'])
for path,row in amend['files'].items():assert sha(blob(pre['act'],path))==row['publicSHA256']
retained=pre['retainedRegression']
for row in retained['windowsFailureAndRetry']['windowsCopyManifest']:
    file=oldv3/'windows/v2-build-records'/row['name']
    assert sha(file.read_bytes())==row['sha256'] and file.stat().st_size==row['bytes']
bp=w/'foundation-journey'/'summary.json'
browser=read(bp)
assert browser['source']==in05 and browser['verdict']=='PASS' and not browser['errors']
m,j=browser['movement'],browser['journey']
assert m['pass'] and abs(m['simulatedSeconds']-90)<1e-7 and m['movementInputs']==1800 and m['longestStop']<1
assert j['pass'] and j['staged']
cross=[(x['from'],x['to']) for x in j['transitions']]
assert cross==[('CELL_MEMBRANE_NURSERY_001','CELL_SCAR_FLOW_FOLD_001'),('CELL_SCAR_FLOW_FOLD_001','CELL_SIGNAL_CHORUS_NERVE_001')]
save(results/'FOUNDATION-JOURNEY.json',{'verdict':'PASS','source':in05,'classification':browser['classification'],
 'harnessSHA256':plan['browserHarnessSHA256'],'fullReportSHA256':sha(bp.read_bytes()),
 'movement':m,'motion':browser['motion'],'crossings':[{'from':a,'to':b} for a,b in cross],
 'stagedReadiness':True,'receipts':j.get('receipts'),'custody':j.get('custody')})
save(out/'REGRESSION.json',{'totalFocusedPassed':107,'v4Rerun':97,'additionalHubReturn':10,'tests':tests,
 'browser':'results/FOUNDATION-JOURNEY.json','retained':retained,'reverifiedManifests':pre['manifestCounts'],
 'reverifiedHostedZIPs':pre['archivedZIPs'],'reverifiedRecoveryFiles':91,'reverifiedActVFiles':2,
 'unresolvedArchitectureSources':13,'testPinsChanged':0})
ad=read(out/'IN06-DISPOSITION.json')
assert ad['directorApproval']=='pending' and not ad['approvedHere']
save(out/'IN06-DISPOSITION.json',{**ad,'v5IsolatedRegression':tests['IN06-isolated']})
docs=[]
for f in sorted(out.rglob('*')):
    if not f.is_file() or f.name=='index.json':continue
    data=f.read_bytes()
    assert len(data)<1024*1024,f.name
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[/\\](?:Users|BLOB-PARALLEL|My Drive))',data),f.name
    docs.append({'path':f.relative_to(out).as_posix(),'bytes':len(data),'sha256':sha(data)})
assert len(docs)==15,docs
save(out/'index.json',{'version':5,'sourceV4':v4,'nativeReference':in05,'IN06':in06,'AR05':pre['ar'],
 'ActV':pre['act'],'scope':'audit, existing regression replay and evidence-only publication',
 'disposition':{'IN06':'awaiting explicit Director approval','nativeSupport':'blocked','M01':'unqualified','wave16':'unopened'},
 'documents':docs})
print(json.dumps({'files':len(docs)+1,'focusedPasses':107,'movement':m['pass'],'crossings':len(cross),
 'sustainedIntervals':0,'normalError':err,'equalIngressToV4':True}))
