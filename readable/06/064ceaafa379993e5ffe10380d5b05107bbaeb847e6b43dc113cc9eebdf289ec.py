from pathlib import Path
import hashlib,json,re,subprocess,sys
r=Path(sys.argv[1]); e=r/'evidence'
v10=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V10'
v9=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V9'
v7=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7'
out=e/'v11/fl-i02'
repo=v10/'fl-i02'
rev='6445ed49828ad4ae18d5c398a02c2f1452263b73'
base='2a88d33b7badea72c65efbdc9cf00f2d41f39baa'
source='1c956c992707dc3d5ea6695bad4b17d5d966385a'
in06='7ff94bbaedab7ae4a5a8e7674cfa00f7a93041e7'
def g(c,*args):return subprocess.check_output(['git','--no-optional-locks','-C',str(c),*args])
def sha(x):return hashlib.sha256(x).hexdigest()
def read(p):return json.loads(p.read_bytes().decode('utf-8-sig'))
def save(name,obj):(out/name).write_bytes((json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode())
p=v10/'evidence/v10'
m=read(p/'index.json')
assert sha((p/'index.json').read_bytes())==(e/'v10-index-sha256.txt').read_text().strip()
for row in m['documents']:
    b=(p/row['path']).read_bytes()
    assert len(b)==row['bytes'] and sha(b)==row['sha256']
p=p/'fl-i02'
manifest=read(p/'CANDIDATE-MANIFEST.json')
assert g(repo,'rev-parse','HEAD','HEAD^','HEAD^{tree}').decode().split()==[rev,base,manifest['tree']]
assert not g(repo,'status','--porcelain=v1','-uall')
assert [row['path'] for row in manifest['files']]==g(repo,'diff','--name-only',base,rev).decode().splitlines()
for row in manifest['files']:
    b=g(repo,'cat-file','blob',rev+':'+row['path'])
    assert b==(repo/row['path']).read_bytes() and sha(b)==row['sha256']
assert sha((p/'CANDIDATE.patch').read_bytes())==manifest['patchSHA256']
cal=read(p/'CALIBRATION.json')
s=read(p/'SETTLEMENT.json')
assert s['calibrationSHA256']==sha((p/'CALIBRATION.json').read_bytes())
assert cal['interval']==.0125 and len(s['measuredFixture']['traces'])==s['cumulative']['intervals']==4
assert s['cumulative']['debit']==.3 and s['cumulative']['acceptedDelivery']==.1 and s['cumulative']['loss']==.2
for name,path in [('first',v10/'evidence/fl-i02-focused-first.tap'),('final',v10/'evidence/runs-fl-i02/FOCUSED.tap')]:
    b=path.read_bytes()
    if name=='first':
        assert sha(b)==s['initialFailure']['rawTAPSHA256'] and b'# fail 1' in b and b'strictly deep-equal' in b
    else:
        assert sha(b)==s['rawCommittedTAPSHA256'] and b'# pass 10' in b and b'# fail 0' in b
        final_cases=[x.decode() for x in re.findall(rb'^ok \d+ - (.*?)\r?$',b,re.M)]
assert len(final_cases)==10
labp=v9/'evidence/v9/fl-i02/LAB-REPLAY.json'
lab=read(labp)
assert lab['source']==in06 and lab['counts']['pass']==9 and len(lab['caseNames'])==9
for path,h in lab['sourceFileSHA256'].items():assert sha(g(v7/'candidate','cat-file','blob',in06+':'+path))==h
prior=read(p/'ACCEPTANCE.json')
assert prior['source']==rev and prior['nativeV10ChecksPassed']==10
save('BOUNDED-ADMISSION.json',{'status':'DIRECTOR_APPROVED_BOUNDED_ISOLATED_ADMISSION','candidate':rev,
  'parent':base,'tree':manifest['tree'],'publishedV10Evidence':source,'evidenceMode':'fresh byte verification; no test execution',
  'authorizedBy':'../DIRECTOR-AUTHORIZATION.json','fixture':cal['fixture'],'calibrationSHA256':s['calibrationSHA256'],
  'qualifiedBoundary':cal,'verifiedCumulative':s['cumulative'],'tenFocusedChecks':final_cases,
  'initialSplineAssertionFailureRetained':s['initialFailure'],'passingCommittedTAPSHA256':s['rawCommittedTAPSHA256'],
  'validityLimits':['Only this separately commissioned path and these fixed budgets, interval, and rejection/recovery policies.',
    'Loss values are calculated from the declared fixture law; direct physical dissipation sensing was not qualified.',
    'E* belongs to the fixture. No cross-calibration to v8 mechanical work or normalized Flow, reserve, pressure, imprint or Q is admitted.',
    'Atomic source and receiver meters are on one existing territory instance. No production promotion or cross-track integration is authorized.'],
  'runtimeEditsV11':0,'freshEnergyTestRunsV11':0})
notes=[
 ('NATIVE_QUALIFIED','One commissioned closed path with independent source/receiver meter observations and scoped conservation.'),
 ('NATIVE_QUALIFIED','Wrong direction, port order and duration rejected; exact commissioned nominal rate witnessed.'),
 ('NATIVE_QUALIFIED','Wrong terminal, carrier mismatch and displaced real terminal reject.'),
 ('NATIVE_QUALIFIED','Positive but insufficient source energy and post-exhaustion controls reject.'),
 ('NATIVE_QUALIFIED','Insufficient receiver allowance and joint nominal exhaustion are covered.'),
 ('NATIVE_QUALIFIED','Contact interlock interrupt, stale prepared offer, and fresh same-mount recovery.'),
 ('NATIVE_QUALIFIED','Host, cell, frame, substep, mount and remount reject.'),
 ('NATIVE_QUALIFIED','Repeated prepare, forged offer, repeated settlement and owner reopening reject.'),
 ('NATIVE_QUALIFIED','Displaced terminal and interruption in world context veto an offer without meter changes.'),
 ('NATIVE_QUALIFIED','Matched accepted F1 delivery, imprint, physiology, chemistry and receipts.')]
extra=[
 ('B02','ISOLATED_LAB_QUALIFIED','Equal potential, reversed potential gradient and varied resistance measured in the pinned topology lab.'),
 ('B02','DEFERRED','Matched equal-potential and varied-resistance controls through commissioned native owner.'),
 ('B05','DEFERRED','Separate prefilled/full receiver while source remains available; concurrent receiver allowance invalidation requires a separately approved model.'),
 ('B09','DEFERRED','Native malformed commissioning calibration or inconsistent loss injection with fail-closed metering.'),
 ('B09','BLOCKED','Independent physical dissipation requires a calibrated loss measurement witness.'),
 ('B01/B10','BLOCKED','Any equivalence between E* and mechanical work, normalized quantities or production resource use requires approved dimensional calibration.'),
 ('B01','UNASSESSED','Native multi-path, intermediate storage and cross-mount handoff are outside the independent one-path fixture.')]
save('COVERAGE.json',{'candidate':rev,'classificationMethod':'Verify exact reports and source bytes. No fresh energy test or build run.',
 'nativeRows':[{'priorV9':row,'v10FocusedCase':case,'status':status,'evidence':note}
    for row,case,(status,note) in zip(prior['pinnedV9Acceptance']['proposed'],final_cases,notes,strict=True)],
 'isolatedLabRows':[{'ordinal':i,'case':case,'status':'ISOLATED_LAB_QUALIFIED','source':in06}
    for i,case in enumerate(lab['caseNames'],1)],
 'additionalDispositions':[{'case':case,'status':status,'detail':note} for case,status,note in extra],
 'priorEvidence':{'v10Regression':'../../v10/fl-i02/REGRESSIONS.json','v10Settlement':'../../v10/fl-i02/SETTLEMENT.json',
      'v9Lab':'../../v9/fl-i02/LAB-REPLAY.json','v10Acceptance':'../../v10/fl-i02/ACCEPTANCE.json'}})
print('FL-I02 exact isolated admission registered. Verified all ten native and nine isolated results by reference.')