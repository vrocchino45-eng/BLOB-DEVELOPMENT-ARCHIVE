from pathlib import Path
import hashlib,json,math,os,re,shutil,subprocess,sys
r=Path(sys.argv[1]); c=r/'candidate'; e=r/'evidence'; out=e/'v8'
v7=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7')
base='9b822ca6992eb83086644367bd2cfb6d93a0134c'
native='1d4e4c649723a10288dc18accd99a60cbaeb9d5a'
old_evidence='70baa2c5d51e3d294f0af3887cd99b73609d15c5'
rev='2a88d33b7badea72c65efbdc9cf00f2d41f39baa'
prefix='EVIDENCE/director/wave-15/v7/'
allow=['scripts/testW15SiltNormalSupport.mjs','src/contact/SiltTrajectoryMemory.js','src/routes/SiltPressureRouteSystem.js']
def run(repo,*args,env=None):
    return subprocess.check_output(['git','-c','core.whitespace=cr-at-eol','--no-optional-locks','-C',str(repo),*map(str,args)],env=env)
def git(*args,env=None):return run(c,*args,env=env)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_bytes().decode('utf-8-sig'))
def oldraw(f):return run(v7/'publication','cat-file','blob',old_evidence+':'+prefix+f)
def old(f):return json.loads(oldraw(f))
def write(p,data):p.write_bytes((json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode())
def save(f,data):write(out/f,data)
out.mkdir(exist_ok=True)
assert git('rev-parse','HEAD','HEAD^').decode().split()==[rev,base]
assert git('status','--porcelain=v1','-uall')==b''
assert run(v7/'candidate','rev-parse','HEAD','HEAD^{tree}').decode().split()==[base,'9901ae817fbe4603b69c849b282d8cd4d4ed1824']
assert run(v7/'candidate','status','--porcelain=v1','-uall')==b''
v7index=old('index.json')
assert len(v7index['documents'])+1==15 and v7index['source']==base
for prior in v7index['documents']:
    data=oldraw(prior['path'])
    assert len(data)==prior['bytes'] and sha(data)==prior['sha256']
assert git('diff','--name-only',base,rev).decode().splitlines()==allow
files=[]
for f in allow:
    b=git('cat-file','blob',rev+':'+f)
    assert b==(c/f).read_bytes()
    files.append(dict(path=f,blob=git('rev-parse',rev+':'+f).decode().strip(),sha256=sha(b),bytes=len(b)))
patch=git('diff','--binary','--full-index','--unified=0',base,rev,'--',*allow)
(out/'CANDIDATE.patch').write_bytes(patch)
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp/reconstruct.index')}
git('read-tree',base,env=env)
git('apply','--unidiff-zero','--cached','--check',out/'CANDIDATE.patch',env=env)
git('apply','--unidiff-zero','--cached',out/'CANDIDATE.patch',env=env)
tree=git('rev-parse','HEAD^{tree}').decode().strip()
assert git('write-tree',env=env).decode().strip()==tree
save('CANDIDATE-MANIFEST.json',{'source':rev,'branch':'candidate/w15-v8-native-support','parent':base,'tree':tree,
  'IN05':native,'v7Evidence':old_evidence,'patch':'CANDIDATE.patch','apply':'git apply --unidiff-zero CANDIDATE.patch',
  'patchSHA256':sha(patch),'files':files})
for f in ['DIRECTOR-AUTHORIZATION.json','CALIBRATION.json','CALIBRATION.sha256','IN06-ISOLATED-ADMISSION.json']:
    shutil.copyfile(e/f,out/f)
assert (out/'IN06-ISOLATED-ADMISSION.json').read_bytes()==oldraw('IN06-ISOLATED-ADMISSION.json')
cal=read(e/'CALIBRATION.json'); oldcal=old('CALIBRATION.json')
frozen=sha((e/'CALIBRATION.json').read_bytes())
assert frozen==(e/'CALIBRATION.sha256').read_text().strip()
assert cal['directorAuthorizationSHA256']==sha((out/'DIRECTOR-AUTHORIZATION.json').read_bytes())
assert cal['tolerances']==oldcal['tolerances']
assert cal['sourceV7']['frozenCalibrationSHA256']==sha(oldraw('CALIBRATION.json'))
assert (e/'CALIBRATION.json').stat().st_mtime < (e/'qualification.tap').stat().st_mtime
for key in ['mass','units','unitId','generation','receiverId','hostId','cellId']:
    assert cal['calibration'][key]==oldcal['calibration'][key]
committed=(e/'qualification-commit.tap').read_text(encoding='utf-8')
first=(e/'qualification.tap').read_text(encoding='utf-8')
def marks(text,marker):
    prefix='# '+marker+' '
    return [json.loads(line.removeprefix(prefix)) for line in text.splitlines() if line.startswith(prefix)]
for marker in ['LEGACY','FREE-WINDOW','SUPPORTED-INTERVAL','SUPPORT-TOTALS','DYNAMIC']:
    assert marks(committed,marker)==marks(first,marker)
cases={name:('PASS' if verdict=='ok' else 'FAIL') for verdict,name in re.findall(r'^(ok|not ok) \d+ - (.+)$',committed,re.M)}
assert len(cases)==13 and set(cases.values())=={'PASS'}
prior_negatives=old('NEGATIVE-CASES.json')
negative=[{'pinnedDefinition':row['pinnedDefinition'],'v7Disposition':row['disposition'],
   'v8Disposition':cases[row['pinnedDefinition']['case']]} for row in prior_negatives['results']]
assert len(negative)==10 and all(row['v8Disposition']=='PASS' for row in negative)
assert sum(row['v7Disposition']=='BLOCKED_PRECONDITION' for row in negative)==3
save('NEGATIVE-CASES.json',{'source':rev,'v7Evidence':old_evidence,'v6AcceptanceSHA256':prior_negatives['acceptanceMatrixSHA256'],
  'attempted':10,'passed':10,'results':negative})
legacy,=marks(committed,'LEGACY')
prior_settlement=old('SETTLEMENT.json')
assert all(prior_settlement['supportedAttempt'][k]==v for k,v in legacy.items())
mounted=next(json.loads(line[2:]) for line in (e/'PI03-PI04.tap').read_text(encoding='utf-8').splitlines()
  if line.startswith('# {"canonicalSelection"'))
assert mounted['delivered']==prior_settlement['ingress'] and mounted['mass']==8
free,=marks(committed,'FREE-WINDOW')
support={'intervals':marks(committed,'SUPPORTED-INTERVAL'),'totals':marks(committed,'SUPPORT-TOTALS')[0]}
h=cal['calibration']['stepSeconds']
tol=cal['tolerances']; eps=tol['momentumResidual']
dot=lambda a,b:sum(x*y for x,y in zip(a,b))
def diff(a,b):return [x-y for x,y in zip(a,b)]
def scale(a,n):return [x*n for x in a]
def plus(a,b):return [x+y for x,y in zip(a,b)]
def norm(a):return math.hypot(*a)
def verify_interval(s,supported,force):
    assert s['seconds']==h and s['mass']==1 and s['microstep']==0 and s['substep']==0
    assert s['ingressId']==mounted['delivered']['deduplicationId']
    assert norm(diff(s['appliedImpulse'],scale(s['appliedForce'],h)))<=eps
    assert abs(dot(s['appliedForce'],s['normal'])-force)<=eps
    assert norm(diff(s['reactionImpulse'],diff(s['outgoingVelocity'],s['trialVelocity'])))<=eps
    assert norm(diff(s['displacement'],scale(s['outgoingVelocity'],h)))<=eps
    assert norm(s['momentumResidual'])<=eps and abs(s['workResidual'])<=tol['workResidual']
    assert abs(s['rawWorkDifference'])<=tol['rawDiscreteWorkDifference']
    assert s['boundaryDisplacement']==[0,0,0] and s['supportWork']==0
    if supported:
        assert s['sweepCosine']>=tol['minNormalCosine'] and s['endLevel']>=1-tol['surfaceResidual']
        if force<0:assert norm(s['reactionForce'])>0
        s['normalSweepDegrees']=math.degrees(math.acos(min(1,s['sweepCosine'])))
    else:
        assert s['reactionImpulse']==[0,0,0] and s['endLevel']<1
        assert norm(diff(diff(s['outgoingVelocity'],s['nativeVelocity']),scale(s['normal'],force*h)))<=eps
        increment=dot(diff(s['displacement'],scale(s['nativeVelocity'],h)),s['normal'])
        assert abs(increment-force*h*h)<=eps
        s['incrementalNormalDisplacementFromLoad']=increment
for arm,supported in [(support,True),(free,False)]:
    steps,total=arm['intervals'],arm['totals']
    assert len(steps)==4 and total['seconds']==0.05
    assert [step['frame'] for step in steps]==[266,267,268,269] and len({step['id'] for step in steps})==4
    for i,s in enumerate(steps):
        verify_interval(s,supported,-4)
        if i:
            assert s['startPosition']==steps[i-1]['endPosition'] and s['velocityBefore']==steps[i-1]['outgoingVelocity']
    firststep,last=steps[0],steps[-1]
    delta_p=diff(last['outgoingVelocity'],firststep['velocityBefore'])
    clear=diff(delta_p,plus(plus(total['appliedImpulse'],total['reactionImpulse']),total['nativeImpulse']))
    assert norm(clear)<=eps and norm(diff(diff(last['endPosition'],firststep['startPosition']),total['displacement']))<=eps
    assert abs(total['kineticChange']-total['nativeMidpointWork']-total['appliedWork']-total['supportWork']
      -total['discreteWorkAdjustment'])<=tol['workResidual']
    assert total['supportWork']==0
s0,f0=support['intervals'][0],free['intervals'][0]
assert all(s0[key]==f0[key] for key in ['startPosition','velocityBefore','nativeVelocity','trialVelocity','normal','appliedForce'])
dynamic,=marks(committed,'DYNAMIC')
verify_interval(dynamic['changed'],True,-5)
verify_interval(dynamic['unloaded'],True,0)
assert dynamic['recovered']=={'id':'silt-grain-01','generation':0,'owner':'grip','inventory':8}
assert dynamic['unchangedReceipts'] and dynamic['unloaded']['appliedImpulse']==[0,0,0]
save('SETTLEMENT.json',{'source':rev,'verdict':'PASS_BOUNDED_MOUNTED_SUPPORT','calibrationSHA256':frozen,
  'clock':cal['sourceClock'],'ingress':mounted['delivered'],'exactV7IngressParity':True,'inventoryQ':8,
  'retainedV7Rejection':{'previousEvidence':old_evidence,'intervalSeconds':0.025,'frame':266,
    'result':legacy,'inheritedFrozenCalibrationSHA256':cal['sourceV7']['frozenCalibrationSHA256'],'settlementCount':0},
  'matchedWindows':{'supported':support,'freeControl':free,'secondsPerArm':0.05,
    'initialNormalDisplacement':{'supported':dot(support['totals']['displacement'],s0['normal']),
      'freeControl':dot(free['totals']['displacement'],s0['normal'])}},
  'dynamic':{'loadChangeAndReleaseRecovery':dynamic,'supportRemoval':'PASS','interruptionDuringSettlement':'PASS',
    'duplicateSettlement':'PASS'},'cases':cases,
  'rawEvidenceSHA256':{f:sha((e/f).read_bytes()) for f in ['qualification.tap','qualification-commit.tap']}})
groups=read(e/'pinned-regression-results.json')
assert all(x['passed'] for x in groups.values()) and sum(x['counts']['pass'] for x in groups.values())==107
bp=e/'foundation-journey/summary.json'; browser=read(bp); m,j=browser['movement'],browser['journey']
assert browser['source']==rev and browser['verdict']=='PASS' and not browser['errors']
assert m['pass'] and abs(m['simulatedSeconds']-90)<1e-7 and m['movementInputs']==1800 and m['longestStop']<1 and j['pass'] and j['staged']
cross=[(x['from'],x['to']) for x in j['transitions']]
assert cross==[('CELL_MEMBRANE_NURSERY_001','CELL_SCAR_FLOW_FOLD_001'),('CELL_SCAR_FLOW_FOLD_001','CELL_SIGNAL_CHORUS_NERVE_001')]
save('BROWSER.json',{'source':rev,'result':'PASS','classification':browser['classification'],'movement':m,
  'preparedCrossings':cross,'harnessSHA256':'fbf32eb656e0ec1233063dd6464eff38e624665d654375a57b9ad0d119c81533',
  'rawReportSHA256':sha(bp.read_bytes()),'humanAcceptance':'unexecuted'})
b=read(e/'build-result.json'); assert b['exit']==0
build=r/'build'
assets=[dict(path=p.relative_to(build).as_posix(),bytes=p.stat().st_size,sha256=sha(p.read_bytes())) for p in sorted(build.rglob('*')) if p.is_file()]
assert len(assets)==b['files']==541
write(e/'build-files.json',assets)
save('BUILD.json',{'source':rev,'result':'PASS','files':b['files'],'seconds':b['seconds'],
  'command':'npm run build -- --outDir <isolated-build>','warning':'Vite chunk size warning',
  'rawLogSHA256':sha((e/'production-build.log').read_bytes()),'localOutputManifestSHA256':sha((e/'build-files.json').read_bytes())})
retained=old('REGRESSIONS.json')['carriedForward']
for row in retained['windowsFailureAndRetry']['windowsCopyManifest']:
    data=(Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V3/windows/v2-build-records')/row['name']).read_bytes()
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
save('REGRESSIONS.json',{'source':rev,'freshPinnedPassed':107,'pinned':groups,'freshMountedPassed':13,
 'freshBrowser':'BROWSER.json','freshBuild':'BUILD.json','verifiedPriorV7EvidenceFiles':15,'carriedForward':retained})
save('PI08-READINESS.json',{'source':rev,'authenticatedIngress':'REPRODUCED',
 'calibratedFreeLoad':'PASS_50MS','sustainedSupport':'PASS_BOUNDED_12_5MS_X4','dynamicSupportChecks':'PASS_BOUNDED_FIXTURE',
 'attachmentReadiness':'SUSTAINED_SUPPORT_PREREQUISITE_MET_FOR_THIS_FIXTURE','persistentAttachment':'UNQUALIFIED',
 'requiredLater':['separately authorized persistent constraint authority','atomic custody and load settlement',
 'interruption and disconnection across ordered steps and mounts','separate matched native attachment evidence'],
 'structuralClosure':'UNQUALIFIED','calibratedEnergySettlement':'UNQUALIFIED','M01':'UNQUALIFIED','wave16':'UNOPENED'})
print(json.dumps({'candidate':rev,'tree':tree,'maxSweep':max(s['normalSweepDegrees'] for s in support['intervals']),
 'reactionMagnitudes':[norm(s['reactionForce']) for s in support['intervals']],
 'pairedIntervals':len(support['intervals']),'pinned':107,'buildFiles':b['files']}))