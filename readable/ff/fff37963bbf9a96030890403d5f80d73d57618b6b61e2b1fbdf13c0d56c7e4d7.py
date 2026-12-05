from pathlib import Path
import gzip, hashlib, json, math, re, subprocess, sys

r=Path(sys.argv[1]); prior=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V12'
v11=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V11'
e=r/'evidence'; out=e/'v13'; pi=out/'pi08'; fl=out/'fl-i02'
parent='f59042c109e19eb7b81d180f94515647419f7ec9'
mechanical='982934a9d2ec076436297a2d67cadd1564f06a09'
energy='dfaa970efa3900b58e2c142c206b76586dd34eee'
oldEnergy='6445ed49828ad4ae18d5c398a02c2f1452263b73'
v12=prior/'evidence/v12'
def sha(bytes_): return hashlib.sha256(bytes_).hexdigest()
def read(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def write(p,s): p.write_bytes(s.strip().encode('utf-8')+b'\n')
def save(p,o): write(p,json.dumps(o,ensure_ascii=False,indent=2))
def git(root,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(root),*args])
def marker(tap,tag):
    return [json.loads(x) for x in re.findall('^# '+tag+r' (.*)$',tap.read_text(encoding='utf-8-sig'),re.M)]

pre=read(e/'v12-readback.json')
assert pre['commit']==parent and pre['filesVerified']==28 and pre['v10Admission']['candidate']==oldEnergy
assert git(r/'pi08','rev-parse','HEAD').decode().strip()==mechanical
assert not git(r/'pi08','status','--porcelain=v1','-uall')
assert not git(r/'pi08','diff','--name-only',mechanical,'HEAD')
authorization=Path(sys.argv[2]).read_text(encoding='utf-8-sig').split('DIRECTOR AUTHORIZATION — WAVE 15 v13',1)[1].strip()
assert authorization.startswith('Disposition: APPROVED FOR EXECUTION')
for item in (mechanical,energy,oldEnergy,parent,'All conditional Director authorization clauses are satisfied.'):
    assert item in authorization
save(out/'DIRECTOR-AUTHORIZATION.json',dict(title='DIRECTOR AUTHORIZATION — WAVE 15 v13',
    disposition='APPROVED FOR EXECUTION',authorization=authorization,sha256=sha(authorization.encode('utf-8'))))
save(out/'V12-READBACK.json',pre)

native_tap=e/'handling-replay-rerun.tap'
native,=marker(native_tap,'NATIVE-LOCAL-HANDOFF')
sync=(e/'pi08-native-synchronized.json').read_bytes()
archived=(v11/'evidence/v11/pi08/SYNCHRONIZED-TRACE.json.gz').read_bytes()
assert sync==gzip.decompress(archived)
old=read(v12/'pi08/RESULTS.json')
assert native==old['nativeContactGate']
runs=json.loads(sync)['diagnostics']
data=(e/'handling.observed.json.gz').read_bytes()
trace=json.loads(gzip.decompress(data))['trace']
assert all(row['after']['totalQ']==8 for row in trace)
trace_summary=[]
for trial in (1,2,3):
    steps=[row for row in trace if row['trial']==trial]
    events=[]
    for row in steps:
        b,a=row['before'],row['after']
        if b['heldId']!=a['heldId'] or b['release']!=a['release'] or (trial==3 and row is steps[-1]):
            kind=('directed-release' if b['release']!=a['release'] else
                  'grip-acquired' if a['heldId']!=b['heldId'] and a['heldId'] else
                  'ordinary-release' if a['heldId']!=b['heldId'] else 'stopped-grip-precheck')
            events.append({k:v for k,v in row.items() if k not in ('before','after')} |
                dict(kind=kind,coreWorld=a['coreWorld'],coreLocal=a['coreLocal'],heldBefore=b['heldId'],
                     heldAfter=a['heldId'],charge=a['charge'],release=a['release'] if kind=='directed-release' else None,
                     specimens=[{k:v for k,v in s.items() if k not in ('free','ingress')} for s in a['specimens']]))
    pairs={}
    if trial<3:
        prior_run=runs[trial-1]
        assert prior_run['bothScopedSamples']==122 and prior_run['simultaneousEligibleSamples']==0
        simultaneous=[row for row in prior_run['samples'] if all(e['after']['geometricallyEligible'] for e in row['endpoints'])]
        assert not simultaneous
        for endpoint in prior_run['order']:
            ok=[]; spans=[]
            for row in prior_run['samples']:
                specimen=next(s['after'] for s in row['endpoints'] if s['after']['id']==endpoint)
                if specimen['geometricallyEligible']:
                    match={k:row[k] for k in ('frame','substep','endSimulationSeconds','seconds')}
                    if not ok or row['frame']!=ok[-1]['frame']+1:spans.append([])
                    ok.append(match)
                    spans[-1].append(match)
            pairs[endpoint]=dict(eligibleSamples=len(ok),first=ok[0],last=ok[-1],
                runs=[dict(first=s[0]['frame'],last=s[-1]['frame'],steps=len(s),seconds=sum(x['seconds'] for x in s)) for s in spans],
                firstIngress=next(hit for hit in prior_run['actualIngress'] if hit['unitId']==endpoint))
    trace_summary.append(dict(trial=trial,scopeRows=len(steps),custodyAndLaunchEvents=events,geometricWindows=pairs))

handoff=trace_summary[-1]['custodyAndLaunchEvents'][-1]
core=handoff['coreLocal']; failed=handoff['specimens'][0]
assert handoff['frame']==1026 and handoff['heldAfter'] is None
assert [failed[k] for k in ('id','generation','phase','owner','representation','visible','seated')]==[
    'silt-grain-01',0,'settled','environment','individual',True,False]
distance=math.dist(core,failed['bodyLocal'])
assert math.isclose(distance,native['second']['distanceLw'],abs_tol=1e-12)
assert native['second']['maximumGripLw']==2.2 and not native['eligible'] and native['nativeLoadedIntervals']==0
assert math.isclose(failed['signedGripMarginLw'],2.2-distance,abs_tol=1e-12)
config=read(v12/'pi08/CALIBRATION.json')
assert config['nativeIntervalTs']==.0125 and config['minimumIntervals']==4 and config['v8Tolerances']['normalCosine']==.995
assert config['loadsMrLwPerTs2']==[-4,-4,-4,-4]
assert sha((v12/'pi08/CALIBRATION.json').read_bytes())==old['frozenCalibrationSHA256']
reverse=trace_summary[1]['geometricWindows']['silt-grain-02']
assert reverse['runs']==[dict(first=1026,last=1052,steps=27,seconds=reverse['runs'][0]['seconds'])]
assert math.isclose(reverse['runs'][0]['seconds'],.45,abs_tol=1e-12)
(pi/'HANDLING-TRACE.json.gz').write_bytes(data)
observer=(r/'observe-handling.mjs').read_bytes().replace(b'\r\n',b'\n')
(pi/'observe-handling.mjs').write_bytes(observer)
save(pi/'HANDLING-RESULTS.json',dict(source=mechanical,observedFrames=len(trace),
    observerSHA256=sha(observer),traceSHA256=sha(data),tapSHA256=sha(native_tap.read_bytes()),
    scope='Mounted route/input/targeting fixture. Core poses and carry increments are fixture inputs. No live movement-solver route claimed.',
    nativeContactGate=native,attemptedSecondTarget=failed,coreLocal=core,coreWorld=handoff['coreWorld'],
    distanceLw=distance,rangeDeficitLw=distance-2.2,
    diagnosticTiming=dict(reverseFirstWindowSimSeconds=.45,chargeFrames=48,fixtureChargeSeconds=.8,
        chargesAreSpecificToHeldGrain=True,windowIsObservedAndNotGlobal=True),
    simultaneousEligibleSamples=0,nativeLoadedIntervals=0,nativeMatchedFreeAndLoadedAccounting='unexecuted; no eligible pair',
    reproducedHistoricalTrace=dict(published='../../v11/pi08/SYNCHRONIZED-TRACE.json.gz',sameUncompressedBytes=True,sha256=sha(sync)),
    freshScopeRegressions=3,fullTrialSummary=trace_summary))
save(pi/'CANDIDATE-MANIFEST.json',dict(source=mechanical,tree=pre['candidates']['pi08']['tree'],
    originalParent=pre['candidates']['pi08']['parent'],revised=False,changedFilesFromV12=[],sourceSHA256=pre['candidates']['pi08']['sourceSHA256'],
    retainedPatch='../../v12/pi08/CANDIDATE.patch',retainedManifest='../../v12/pi08/CANDIDATE-MANIFEST.json',
    frozenReplay='../../v12/pi08/CALIBRATION.json',newFrozenConfiguration=None,
    decision='No verified legal new sequence meets handling, ingress and overlap preconditions in the admitted scope.'))

logs=e/'runs-pi08'; tests=read(logs/'regression-results.json')
assert all(x['passed'] for x in tests.values())
assert [tests[k]['counts']['pass'] for k in ('FOCUSED','V8-SUPPORT','PI04-MOUNTED')]==[13,13,15]
assert sum(tests[k]['counts']['pass'] for k in ('PI03-PI04','F1-B5-CH02','T1-return-Hub','PI07-reference','IN06-isolated'))==107
legacy=marker(logs/'V8-SUPPORT.tap','LEGACY')
assert legacy and legacy==marker(prior/'evidence/runs-pi08/V8-SUPPORT.tap','LEGACY')
mounted=read(logs/'pi04-mount.json')
assert all(x['custody']['totalMass']==8 and x['beforeAndAfterReceiptHashEqual'] for x in mounted['mounted'])
build=read(logs/'build-result.json')
assert build['source']==mechanical and build['exit']==0 and build['files']==541
for name in ['FOCUSED','V8-SUPPORT']:
    (pi/(name+'.tap')).write_bytes((logs/(name+'.tap')).read_bytes().replace(b'\r\n',b'\n'))
save(pi/'REGRESSIONS.json',dict(source=mechanical,tests=tests,original25msRejection=legacy,normalizedTapPaths=['FOCUSED.tap','V8-SUPPORT.tap'],
    newInstrumentedHandlingReplay=dict(passed=3,failed=0,testsDidNotChange=True),
    observedFixtureTooling=dict(initial='Node rejected a bare drive-letter import (ERR_UNSUPPORTED_ESM_URL_SCHEME)',
        resolved='Reran identical fixture with a file:/// URL; all three requested cases passed',
        originalLogSHA256=sha((e/'handling-replay.tap').read_bytes())),
    build=dict(**build,logSHA256=sha((logs/'production-build.log').read_bytes())),
    carriedForward=dict(browser='../../v12/pi08/BROWSER.json',bothPreparedCrossings=True,
      browserSimulatedSeconds=90,reason='No revised mechanical candidate. Same exact source.',
      historical=['CI10','PF11','LS1E1','LS1E2'])))
save(pi/'FROZEN-REPLAY.json',dict(source=mechanical,contract='../../v12/pi08/CALIBRATION.json',
    contractSHA256=old['frozenCalibrationSHA256'],workOrder='v13',scheduleChanged=False,secondAcquisitionAttempted=False,
    nativeSupportAttempted=False,newConfiguration=None,frozenLoadRetained=config['loadsMrLwPerTs2'],
    isolatedFourIntervals='retained exact v12 outcome and freshly checked by the unchanged focused suite'))

results=read(v12/'fl-i02/RESULTS.json'); calib=read(v12/'fl-i02/CALIBRATION.json')
assert results['source']==energy and results['qualification']=='PASS_BOUNDED_NATIVE_CONTROLS'
oldEnergyCal=read(v11/'evidence/v11/fl-i02/BOUNDED-ADMISSION.json')
assert oldEnergyCal['candidate']==oldEnergy
assert len(results['equalPotential']['traces'])==len(results['variedResistance']['traces'])==4
for row in results['equalPotential']['traces']:
    assert row['reason']=='equal-potential' and row['rate']==row['debit']==row['acceptedDelivery']==row['loss']==0
    assert row['before']==row['after'] and row['before']['source']['energy']>0 and len(row['geometry']['ports'])==2
nom=results['cumulative']['nominal']; vary=results['cumulative']['variedResistance']
for key in ('debit','acceptedDelivery','loss'):
    assert math.isclose(nom[key]/2,vary[key],abs_tol=1e-10)
coverage=marker(prior/'evidence/runs-fl-i02/FOCUSED.tap','VARIED-INTERRUPTION')
save(fl/'BOUNDED-ADMISSION.json',dict(status='DIRECTOR_APPROVED_BOUNDED_ISOLATED_ADMISSION',
    candidate=energy,parent=oldEnergy,tree=pre['candidates']['fl-i02']['tree'],
    sourceSHA256=pre['candidates']['fl-i02']['sourceSHA256'],previousAdmission='../../v11/fl-i02/BOUNDED-ADMISSION.json',
    previousAdmissionUnchanged=True,authority='../DIRECTOR-AUTHORIZATION.json',evidence='../../v12/fl-i02/RESULTS.json',
    freshExecution=False,freshRemoteEvidenceVerified=True,runtimeChanged=False,
    path=oldEnergyCal['qualifiedBoundary']['path'],
    initialBudgets=dict(source=calib['source'],receiver=calib['receiver']),
    accountingTolerance=calib['tolerance'],intervalTs=calib['timeTs'],
    calibrationSHA256=results['frozenCalibrationSHA256'],qualifiedCases=['nominal transmission','equal potential under live contact and available budgets',
      'doubled total resistance under otherwise matched conditions','duplicate rejection',
      'interruption without meter changes','fresh-interval recovery'],
    cumulative=results['cumulative'],profileCalibration=calib['profiles'],
    interpretation='Scoped one-path fixture E* and U; modeled loss, no separately sensed physical dissipation; no calibrated mechanical-work conversion, storage or consumption.'))
save(out/'PRESERVATION.json',dict(v12Evidence=parent,verifiedV12Documents=28,v12IndexSHA256=pre['indexSHA256'],
    candidates=pre['candidates'],priorAdmission=pre['v10Admission'],newRuntimeFiles=0,newCandidateFiles=0,
    historiesPreserved=['CI10','PF11','LS1E1','LS1E2','v7','v8','v10','v11','v12'],
    in06=read(v12/'PRESERVATION.json')['IN06'],integratedTracks=False,protectedBaselinePromoted=False,
    recoveryFilesExpected=91,m01='unqualified',wave16='unopened'))
print(f'Packaged {len(trace)} synchronized step observations and exact bounded v12 energy admission')

