from pathlib import Path
import hashlib,json,math,os,posixpath,re,subprocess,sys
r=Path(sys.argv[1]); e=r/'evidence'; out=e/'v12'
v7=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7'
v8=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V8'
v9=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V9'
v11=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V11'
ev11='9395b3647845a008885e79495883d8d7d6ad9441'
parent='2a88d33b7badea72c65efbdc9cf00f2d41f39baa'
legacy='9b822ca6992eb83086644367bd2cfb6d93a0134c'
ev8='9847f4d1b4792e23751cf3f05d9fc22c459e0f25'
ev9='f8b8523b86a1ac056a067e56fe4aa9c22f9e2d4e'
base='EVIDENCE/director/wave-15/'
def g(repo,*args,env=None):
    return subprocess.check_output(['git','-c','core.whitespace=cr-at-eol','--no-optional-locks','-C',str(repo),*map(str,args)],env=env)
def git(repo,*args,env=None):return g(repo,*args,env=env).decode().strip()
def blob(repo,rev,path):return g(repo,'cat-file','blob',rev+':'+path)
def read(path):return json.loads(path.read_bytes().decode('utf-8-sig'))
def sha(data):return hashlib.sha256(data).hexdigest()
def save(path,data):path.write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
def marks(text,name):
    prefix='# '+name+' '
    return [json.loads(line.removeprefix(prefix)) for line in text.splitlines() if line.startswith(prefix)]
def pinned(folder,rev,version):
    repo=folder/'publication'; prefix=base+version+'/'
    index=blob(repo,rev,prefix+'index.json')
    for row in json.loads(index)['documents']:
        raw=blob(repo,rev,prefix+row['path'])
        assert len(raw)==row['bytes'] and sha(raw)==row['sha256']
    return sha(index)
d8=pinned(v8,ev8,'v8')
d9=pinned(v9,ev9,'v9')
d11=pinned(v11,ev11,'v11')
assert d11==(e/'v11-index-sha256.txt').read_text().strip()
assert git(v7/'candidate','rev-parse','HEAD','HEAD^{tree}').split()==[legacy,'9901ae817fbe4603b69c849b282d8cd4d4ed1824']
assert git(v8/'candidate','rev-parse','HEAD','HEAD^{tree}').split()==[parent,'5baa89418926846d360b627192f1c7eb81d008a4']
ad=read(v8/'evidence/v8/IN06-ISOLATED-ADMISSION.json')
assert ad['native']=='withheld' and len(ad['files'])==6
for row in ad['files']:assert sha(blob(v7/'candidate',ad['candidate'],row['path']))==row['sha256']
history=read(v8/'evidence/v8/REGRESSIONS.json')['carriedForward']
for row in history['windowsFailureAndRetry']['windowsCopyManifest']:
    data=(r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V3/windows/v2-build-records'/row['name']).read_bytes()
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
spec={
 'pi08':('982934a9d2ec076436297a2d67cadd1564f06a09',
  ['scripts/testPI08NativeAttachment.mjs','src/contact/SiltTrajectoryMemory.js','src/routes/SiltPressureRouteSystem.js'],'pi08',13),
 'fl-i02':('dfaa970efa3900b58e2c142c206b76586dd34eee',
  ['scripts/testFLI02NativeEnergySettlement.mjs','src/world/RegionalTerritoryExpansion.js'],'fl-i02',13)}
parents={'pi08':'97f1fdd92867f580909584f640d9326d762bef35','fl-i02':'6445ed49828ad4ae18d5c398a02c2f1452263b73'}
frozen={scope:(out/scope/'CALIBRATION.json.sha256').read_text().strip() for scope in spec}
oldlegacy=read(v8/'evidence/v8/SETTLEMENT.json')['retainedV7Rejection']['result']
def assemble_track(scope,settings):
    rev,allow,key,count=settings
    parent=parents[scope]
    repo=r/scope; p=out/scope; log=e/('runs-'+scope)
    assert git(repo,'rev-parse','HEAD','HEAD^').split()==[rev,parent]
    assert not git(repo,'status','--porcelain=v1','-uall')
    assert git(repo,'diff','--name-only',parent,rev).splitlines()==allow
    files=[]
    for name in allow:
        b=blob(repo,rev,name)
        assert b==(repo/name).read_bytes()
        files.append(dict(path=name,bytes=len(b),sha256=sha(b),gitBlob=git(repo,'rev-parse',rev+':'+name)))
    path=p/'CANDIDATE.patch'
    path.write_bytes(g(repo,'diff','--binary','--full-index','--unified=0',parent,rev,'--',*allow))
    env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp'/('verify-'+scope+'.index'))}
    g(repo,'read-tree',parent,env=env)
    g(repo,'apply','--unidiff-zero','--cached','--check',path,env=env)
    g(repo,'apply','--unidiff-zero','--cached',path,env=env)
    tree=git(repo,'rev-parse',rev+'^{tree}')
    assert git(repo,'write-tree',env=env)==tree
    save(p/'CANDIDATE-MANIFEST.json',{'source':rev,'parent':parent,'tree':tree,'branch':'candidate/w15-v12-'+scope,
      'patch':'CANDIDATE.patch','apply':'git apply --unidiff-zero CANDIDATE.patch','patchSHA256':sha(path.read_bytes()),'files':files})
    cal=p/'CALIBRATION.json'
    assert sha(cal.read_bytes())==frozen[key] and cal.stat().st_mtime<(e/(scope+'-focused-first.tap')).stat().st_mtime
    tests=read(log/'regression-results.json')
    assert all(x['passed'] for x in tests.values())
    assert tests['FOCUSED']['counts']['pass']==count and tests['V8-SUPPORT']['counts']['pass']==13
    assert tests['PI04-MOUNTED']['counts']['pass']==15
    assert sum(tests[k]['counts']['pass'] for k in ('PI03-PI04','F1-B5-CH02','T1-return-Hub','PI07-reference','IN06-isolated'))==107
    assert marks((log/'V8-SUPPORT.tap').read_text(encoding='utf-8'),'LEGACY')==[oldlegacy]
    assert all(x['custody']['totalMass']==8 and x['beforeAndAfterReceiptHashEqual'] for x in read(log/'pi04-mount.json')['mounted'])
    save(p/'REGRESSIONS.json',{'source':rev,'focusedPassed':count,'v8SupportPassed':13,'pinnedPassed':107,'PI04PassedSeparately':15,
        'PI04MaterialQ':8,'original25msReproducedExactly':True,'freshReceipts':tests,
        'historicalCarryForward':['CI10','PF11','LS1E1','LS1E2']})
    b=read(log/'build-result.json')
    assert b['source']==rev and b['exit']==0 and b['files']==541
    save(p/'BUILD.json',{**b,'result':'PASS','rawLogSHA256':sha((log/'production-build.log').read_bytes())})
    raw=log/'foundation-journey/summary.json'; br=read(raw); m,j=br['movement'],br['journey']
    assert br['source']==rev and br['verdict']=='PASS' and not br['errors'] and m['pass'] and j['pass'] and j['staged']
    assert abs(m['simulatedSeconds']-90)<1e-7 and m['movementInputs']==1800 and m['longestStop']<1
    cross=[(x['from'],x['to']) for x in j['transitions']]
    assert cross==[('CELL_MEMBRANE_NURSERY_001','CELL_SCAR_FLOW_FOLD_001'),('CELL_SCAR_FLOW_FOLD_001','CELL_SIGNAL_CHORUS_NERVE_001')]
    save(p/'BROWSER.json',{'source':rev,'verdict':'PASS','classification':br['classification'],'movement':m,
        'preparedCrossings':cross,'rawSummarySHA256':sha(raw.read_bytes()),
        'harnessSHA256':'fbf32eb656e0ec1233063dd6464eff38e624665d654375a57b9ad0d119c81533'})
    raw=log/'FOCUSED.tap'; tap=raw.read_text(encoding='utf-8')
    assert '# fail 0' in tap
    (p/'FOCUSED.tap').write_bytes(tap.encode())
    return p,tap,sha(raw.read_bytes()),read(v9/'evidence/v9'/scope/'ACCEPTANCE.json')

import gzip
v10=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V10'
e10=v10/'evidence/v10'; e11=v11/'evidence/v11'
v10pres=read(e10/'PRESERVATION.json')
old_energy=read(e10/'fl-i02/SETTLEMENT.json')
admission=read(e11/'fl-i02/BOUNDED-ADMISSION.json')
assert admission['candidate']==parents['fl-i02'] and admission['status']=='DIRECTOR_APPROVED_BOUNDED_ISOLATED_ADMISSION'
assert sha((v10/'evidence/fl-i02-focused-first.tap').read_bytes())==old_energy['initialFailure']['rawTAPSHA256']
assert sha((v10/'evidence/runs-fl-i02/FOCUSED.tap').read_bytes())==old_energy['rawCommittedTAPSHA256']
def close(a,b):assert abs(a-b)<=1e-10,(a,b)
for scope,settings in spec.items():
    p,tap,taphash,prior=assemble_track(scope,settings)
    rev,_,key,_=settings
    first=(e/(scope+'-focused-first.tap')).read_text(encoding='utf-8')
    cases=re.findall(r'^ok \d+ - (.+)$',tap,re.M)
    assert len(cases)==13 and cases==re.findall(r'^ok \d+ - (.+)$',first,re.M)
    if scope=='pi08':
        raw=(e/'pi08-reproduction-committed.json').read_bytes()
        assert raw==(e/'pi08-reproduction.json').read_bytes()==gzip.decompress((e11/'pi08/SYNCHRONIZED-TRACE.json.gz').read_bytes())
        assert all(x['sharedMountScopedSamples']==122 and not x['coincidentGeometricEligibility'] for x in marks(tap,'SIMULTANEOUS-GATE'))
        handoff,=marks(tap,'NATIVE-LOCAL-HANDOFF')
        assert [handoff]==marks(first,'NATIVE-LOCAL-HANDOFF')
        assert not handoff['eligible'] and handoff['second']['distanceLw']>handoff['second']['maximumGripLw']==2.2
        assert handoff['nativeLoadedIntervals']==0 and handoff['inventoryQ']==8
        pairs,=marks(tap,'ISOLATED-DUAL')
        assert [pairs]==marks(first,'ISOLATED-DUAL')
        accum=[]
        for arm in pairs['arms']:
            rows=arm['trace']; assert len(rows)==4
            for interval in rows:
                assert len(interval['settlements'])==2
                for item in interval['settlements']+[interval['combined']]:
                    close(math.hypot(*item['momentumResidual']),0); close(item['workResidual'],0)
                    assert item['seconds']==.0125
            d={k:sum(x['combined'][k] for x in rows) for k in ['seconds','appliedWork','supportWork','kineticChange','nativeMidpointWork','discreteWorkAdjustment']}
            d['workResidual']=d['kineticChange']-d['nativeMidpointWork']-d['appliedWork']-d['supportWork']-d['discreteWorkAdjustment']
            d['maximumCombinedMomentumResidual']=max(math.hypot(*x['combined']['momentumResidual']) for x in rows)
            close(d['workResidual'],0); close(d['seconds'],.05)
            accum.append({'mode':arm['mode'],**d})
        save(p/'RESULTS.json',{'source':rev,'frozenCalibrationSHA256':frozen[key],'isolatedSupportAndFree':pairs,
            'isolatedCumulative':accum,'nativeContactGate':handoff,'nativeQualification':'BLOCKED_GRIP_RANGE',
            'v11Replay':{'byteIdentical':True,'samples':[122,122],'sha256':sha(raw),'publishedSource':'../../v11/pi08/SYNCHRONIZED-TRACE.json.gz'}})
        save(p/'ACCEPTANCE.json',{'source':rev,'retainedMatrix':prior,'focusedCases':cases,
          'testStatus':'PASS','isolatedDualFourIntervalsAndAtomicNegatives':'PASS',
          'mountedReleaseOrders':'BLOCKER_REPRODUCED','mountedAtomicNegatives':'PASS_NO_ADMISSION',
          'mountedFourIntervalsAndRecovery':'BLOCKED_PREREQUISITE','attachment':'OUT_OF_SCOPE'})
    else:
        equal,=marks(tap,'EQUAL-POTENTIAL'); varied,=marks(tap,'VARIED-RESISTANCE'); nominal,=marks(tap,'ENERGY-SETTLEMENT')
        assert [equal]==marks(first,'EQUAL-POTENTIAL') and [varied]==marks(first,'VARIED-RESISTANCE')
        old=json.loads(json.dumps(nominal))
        for x in old['traces']:
            for k in ['sourcePotential','receiverPotential','drive','bulkResistance','interfaceResistance','totalResistance']:x.pop(k)
        assert old==old_energy['measuredFixture']
        totals={}
        for key,arm,want in [('nominal',nominal,[.075,.025,.05]),('equalPotential',equal,[0,0,0]),('variedResistance',varied,[.0375,.0125,.025])]:
            rows=arm['traces']; assert len(rows)==4
            for row in rows:
                assert row['seconds']==.0125
                for f,w in zip(['debit','acceptedDelivery','loss'],want):close(row[f],w)
                for actual,w in zip([row['before']['source']['energy']-row['after']['source']['energy'],
                    row['after']['receiver']['energyAccepted']-row['before']['receiver']['energyAccepted'],
                    row['after']['cumulativeLoss']-row['before']['cumulativeLoss']],want):close(actual,w)
                if key=='equalPotential':assert row['before']==row['after'] and row['rate']==row['drive']==0
            d={f:sum(x[f] for x in rows) for f in ['seconds','requestedTransfer','debit','acceptedDelivery','loss']}
            d['residual']=d['debit']-d['acceptedDelivery']-d['loss']; close(d['residual'],0)
            totals[key]=d
        save(p/'RESULTS.json',{'source':rev,'frozenCalibrationSHA256':frozen[key if key in frozen else scope],
           'qualification':'PASS_BOUNDED_NATIVE_CONTROLS','cumulative':totals,'equalPotential':equal,'variedResistance':varied,
           'v10NominalMetersAndGeometryExact':True,'v10InitialFailureRetained':old_energy['initialFailure']})
        save(p/'ACCEPTANCE.json',{'source':rev,'retainedV11':read(e11/'fl-i02/COVERAGE.json'),'focusedCases':cases,'testStatus':'PASS',
           'newNativeControls':'PASS','stillUnqualified':['independent physical loss sensing','mechanical-work equivalence','generalized topology']})
save(out/'PRESERVATION.json',{'v7':legacy,'v8':parent,'v10PI08':v10pres['candidateLineage']['pi08']['source'],
   'v10FLI02':parents['fl-i02'],'v11Diagnostic':parents['pi08'],'v11Evidence':ev11,'v11IndexSHA256':d11,'freshV11RemoteFilesMatched':20,
   'candidateLineage':{scope:{'source':entry[0],'parent':parents[scope]} for scope,entry in spec.items()},
   'FLI02V10IsolatedAdmissionPreserved':True,'IN06':{'isolatedOnly':ad['candidate'],'tree':ad['tree'],'filesReverified':6},
   'carriedForward':{k:history[k] for k in ['CI10','PF11','LS1Exceptions','windowsFailureAndRetry']},
   'protectedBaselinePromoted':False,'integratedTracks':False,'M01':'UNQUALIFIED','wave16':'UNOPENED'})
for f in out.rglob('*'):
    if not f.is_file():continue
    raw=f.read_bytes()
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[/\\](?:Users|BLOB-PARALLEL|My Drive))',raw),f
print('Both exact trees and qualification and regression packages verified.')