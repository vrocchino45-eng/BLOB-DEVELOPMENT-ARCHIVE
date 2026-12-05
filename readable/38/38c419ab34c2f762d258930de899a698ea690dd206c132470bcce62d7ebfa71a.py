from pathlib import Path
import hashlib,json,math,os,re,shutil,subprocess,sys
r=Path(sys.argv[1]); c=r/'candidate'; e=r/'evidence'; out=e/'v7'
base='1d4e4c649723a10288dc18accd99a60cbaeb9d5a'
v6='64fb770dc2032f0b12e956cbc29ac48b234365ca'
rev='9b822ca6992eb83086644367bd2cfb6d93a0134c'
prefix='EVIDENCE/director/wave-15/v6/'
allow=['scripts/testW15SiltNormalSupport.mjs','src/contact/SiltTrajectoryMemory.js','src/routes/SiltPressureRouteSystem.js']
def git(*args,env=None):return subprocess.check_output(['git','--no-optional-locks','-C',str(c),*map(str,args)],env=env)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_bytes().decode('utf-8-sig'))
def old(f):return json.loads(git('cat-file','blob',v6+':'+prefix+f))
def write(p,data):p.write_bytes((json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode())
def save(f,data):write(out/f,data)
out.mkdir(exist_ok=True)
assert git('rev-parse','HEAD','HEAD^').decode().split()==[rev,base]
assert not git('status','--porcelain=v1','-uall')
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
save('CANDIDATE-MANIFEST.json',{'source':rev,'branch':'candidate/w15-v7-native-support','parent':base,'tree':tree,
  'patch':'CANDIDATE.patch','apply':'git apply --unidiff-zero CANDIDATE.patch','patchSHA256':sha(patch),'files':files})
for f in ['DIRECTOR-AUTHORIZATION.json','CALIBRATION.json','CALIBRATION.sha256','PRECHECK.json','IN06-ISOLATED-ADMISSION.json']:
    shutil.copyfile(e/f,out/f)
cal=read(e/'CALIBRATION.json'); frozen=sha((e/'CALIBRATION.json').read_bytes())
assert frozen==(e/'CALIBRATION.sha256').read_text().strip()==read(e/'PRECHECK.json')['frozenCalibration']
assert (e/'CALIBRATION.json').stat().st_mtime < (e/'qualification-first.tap').stat().st_mtime
primary=(e/'qualification-final.tap').read_text(encoding='utf-8')
cases={name:('PASS' if verdict=='ok' else 'FAIL') for verdict,name in re.findall(r'^(ok|not ok) \d+ - (.+)$',primary,re.M)}
assert len(cases)==12 and list(cases.values()).count('PASS')==8
result=[json.loads(line.strip()) for line in primary.splitlines() if line.lstrip().startswith('{"reason":"normal-sweep-out-of-range"')]
assert len(result)==4 and all(x==result[0] for x in result)
rejected=result[0]
assert rejected['minimumCosine']==cal['tolerances']['minNormalCosine']>rejected['measuredCosine']
neg=read(e/'v6-ACCEPTANCE-MATRIX.json')
assert neg==old('ACCEPTANCE-MATRIX.json') and len(neg['negative'])==10
rows=[{'pinnedDefinition':row,'test':cases[row['case']],
  'disposition':'PASS' if cases[row['case']]=='PASS' else 'BLOCKED_PRECONDITION'} for row in neg['negative']]
assert sum(row['test']=='PASS' for row in rows)==7
save('NEGATIVE-CASES.json',{'v6':v6,'acceptanceMatrixSHA256':sha((e/'v6-ACCEPTANCE-MATRIX.json').read_bytes()),
  'attempted':10,'passed':7,'blockedPrecondition':3,'results':rows})
free=json.loads(next(line.removeprefix('# FREE-CONTROL ') for line in primary.splitlines() if line.startswith('# FREE-CONTROL ')))
assert free['normal']==rejected['normal'] and free['startGap']==rejected['startGap']
assert free['seconds']==cal['calibration']['stepSeconds'] and free['mass']==cal['calibration']['mass']
assert math.hypot(*free['reactionForce'])==0 and free['endLevel']<1
mounted=next(json.loads(line[2:]) for line in (e/'PI03-PI04.tap').read_text(encoding='utf-8').splitlines() if line.startswith('# {"canonicalSelection"'))
assert mounted==old('INGRESS-WITNESS.json')['observation'] and mounted['mass']==8
assert mounted['delivered']['deduplicationId']==free['ingressId']
attempt={'status':'rejected before settlement','frame':free['frame'],'fixtureLoad':-4,**rejected,
  'observedNormalDegrees':math.degrees(math.acos(rejected['measuredCosine'])),
  'maximumNormalDegrees':math.degrees(math.acos(rejected['minimumCosine'])),
  'settledReaction':None,'settledWork':None,'sustainedIntervals':[]}
save('SETTLEMENT.json',{'source':rev,'qualification':'BLOCKED_NATIVE_NORMAL_SWEEP','calibrationSHA256':frozen,
  'ingress':mounted['delivered'],'exactV6IngressParity':True,'inventoryQ':8,'supportedAttempt':attempt,'freeControl':free,
  'normalVelocityDeltaFromLoad':sum((a-b)*n for a,b,n in zip(free['outgoingVelocity'],free['nativeVelocity'],free['normal'])),
  'normalDisplacementDeltaFromLoad':sum((a-b*free['seconds'])*n for a,b,n in zip(free['displacement'],free['nativeVelocity'],free['normal'])),
  'dependentPositives':{k:'BLOCKED_PRECONDITION' for k in ['matchedAcceptedSupport','twoConsecutiveIntervals','loadChange',
  'unloadAfterSupport','supportInterruption','postSupportRecovery','exactlyOnceAcceptedSupport']},'cases':cases,
  'rawEvidenceSHA256':{f:sha((e/f).read_bytes()) for f in ['qualification-first.tap','qualification-final.tap','qualification-diagnostic-2.tap']}})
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
history=old('REGRESSION.json')['retained']
retained={k:history[k] for k in ['CI10','CI10Count','PF11','LS1Exceptions','windowsFailureAndRetry']}
for row in retained['windowsFailureAndRetry']['windowsCopyManifest']:
    data=(Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V3/windows/v2-build-records')/row['name']).read_bytes()
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
save('REGRESSIONS.json',{'source':rev,'freshPinnedPassed':107,'pinned':groups,'carriedForward':retained})
save('PI08-READINESS.json',{'source':rev,'authenticatedIngress':'REPRODUCED','calibratedFreeLoad':'PASS',
  'sustainedSupport':'BLOCKED_NATIVE_NORMAL_SWEEP','persistentAttachment':'UNQUALIFIED',
  'requiredLater':['persistent constraint authority','atomic custody and load settlement','interruption and disconnection with ordered-step evidence'],
  'structuralClosure':'UNQUALIFIED','calibratedEnergySettlement':'UNQUALIFIED','M01':'UNQUALIFIED','wave16':'UNOPENED'})
print(json.dumps({'candidate':rev,'tree':tree,'qualification':attempt,'pinned':107,'buildFiles':b['files']}))