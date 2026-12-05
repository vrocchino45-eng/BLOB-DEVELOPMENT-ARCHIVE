from collections import Counter
from pathlib import Path
import gzip, hashlib, json, math, re, subprocess, sys

r=Path(sys.argv[1]); e=r/'evidence'; dest=e/'v14'; pi=dest/'pi08'
v13=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V13'
source='982934a9d2ec076436297a2d67cadd1564f06a09'
frozen=(pi/'FROZEN-OBSERVATION.json').read_bytes()
digest=lambda content:hashlib.sha256(content).hexdigest()
def read(path): return json.loads(path.read_text(encoding='utf-8-sig'))
def save(path,data): path.write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
def git(path,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(path),*args])
def verify_tap(path,expected):
    raw=path.read_bytes(); tap=raw.decode('utf-8-sig').replace('\r\n','\n')
    count={name:int(total) for name,total in re.findall(r'^# (tests|pass|fail|cancelled|skipped|todo) (\d+)$',tap,re.M)}
    assert count==dict(tests=expected,**{'pass':expected,'fail':0,'cancelled':0,'skipped':0,'todo':0})
    return raw,tap

pre=read(dest/'PRESERVATION.json')
assert pre['verifiedV13Files']==18 and pre['revisedSourceFiles']==[]
assert git(r/'pi08','rev-parse','HEAD').decode().strip()==source
assert not git(r/'pi08','status','--porcelain=v1','-uall')
assert not git(r/'pi08','diff','--name-only',source,'HEAD')
authorization=Path(sys.argv[2]).read_text(encoding='utf-8-sig').split('DIRECTOR AUTHORIZATION — WAVE 15 v14',1)[1].strip()
assert authorization.startswith('Disposition: APPROVED FOR EXECUTION AND EVIDENCE PUBLICATION')
for line in ('No additional Director authorization is required for publication within this exact scope.',
             'Proceed with the complete Wave 15 v14 work order.',source,
             pre['preflight']['candidates']['fl-i02'],pre['preflight']['FLI02V10'],pre['sourceEvidence']):
    assert line in authorization
save(dest/'DIRECTOR-AUTHORIZATION.json',
    dict(title='DIRECTOR AUTHORIZATION — WAVE 15 v14',authorization=authorization,sha256=digest(authorization.encode('utf-8'))))
calibration=read(pi/'FROZEN-OBSERVATION.json')
assert digest(frozen)==(pi/'FROZEN-OBSERVATION.json.sha256').read_text().strip()
assert calibration['source']==source and digest((r/'observe-circulation.mjs').read_bytes())==calibration['observerSHA256']
trace_path=pi/'CIRCULATION-TRACE.json.gz'
trace_bytes=trace_path.read_bytes()
trace=json.loads(gzip.decompress(trace_bytes))
assert trace['protocolSHA256']==digest(frozen) and trace['source']==source
assert trace['completedSteps']==9600 and trace['armedSupportIntervals']==trace['nativeLoadedIntervals']==0
assert trace['hostReceiptsUnchanged'] and trace['massQ']==8
v13_obs=read(v13/'evidence/v13/pi08/HANDLING-RESULTS.json')['nativeContactGate']
assert trace['launch']==v13_obs['first'] and trace['ingress']==v13_obs['ingress']
rows=trace['motionRows']; h=calibration['clock']['stepTs']
assert len(rows)==9601 and all(row['totalQ']==8 and row['offsetSteps']==i for i,row in enumerate(rows))
pinned=calibration['initial']
assert rows[0]['frame']==1026 and rows[0]['coreLocal']==pinned['coreLocal']
assert rows[0]['specimens'][0]['distanceFromCoreLw']==pinned['otherGripDistanceLw']
assert all(row['coreLocal']==pinned['coreLocal'] and row['mountCount']==1 and row['mountSequence']==1 for row in rows)
def select(with_predicate, pairs):
    return [row for row in pairs if with_predicate(row[1])]
def runs(pairs):
    result=[]
    for row,item in pairs:
        n=row['offsetSteps']
        if not result or result[-1]['lastStep']+1!=n:
            result.append(dict(firstStep=n,lastStep=n,firstFrame=row['frame'],lastFrame=row['frame'],measuredSpanTs=0,samples=1))
        else:
            span=result[-1]
            span.update(lastStep=n,lastFrame=row['frame'],
                measuredSpanTs=(n-span['firstStep'])*h,samples=span['samples']+1)
    return result
def closest(pairs):
    row,item=min(pairs,key=lambda z:z[1]['distanceFromCoreLw'])
    return dict(frame=row['frame'],secondsAfterOrigin=row['elapsedFromOriginTs'],distanceLw=item['distanceFromCoreLw'],
        specimenGeneration=item['generation'],position=item['position'])
capsule={}
for idx,specimen in enumerate(calibration['specimens']):
    id_=specimen['id']
    pairs=[(row,row['specimens'][idx]) for row in rows]
    assert all(s['id']==id_ and s['custody']=='environment' and s['representation']=='individual' and not s['seated'] for r,s in pairs)
    phases=[]
    for row,spec in pairs:
        if not phases or (spec['generation'],spec['phase'])!=(phases[-1]['generation'],phases[-1]['phase']):
            phases.append(dict(generation=spec['generation'],phase=spec['phase'],frame=row['frame'],
                secondsAfterOrigin=row['elapsedFromOriginTs'],distFromCoreLw=spec['distanceFromCoreLw']))
    contact_runs=runs(select(lambda s:s['geometryAndAuthoredIngressEligible'],pairs))
    reach=runs(select(lambda s:s['reachableByRangeAndPhase'],pairs))
    fresh=[dict(frame=row['frame'],substep=row['substep'],secondsAfterOrigin=row['elapsedFromOriginTs'],
           generation=s['generation'],deduplicationId=s['ingressDeduplicationId']) for row,s in select(lambda s:s['freshIngress'],pairs)]
    ingress=[hit for hit in trace['ingressEvents'] if hit['unitId']==id_]
    assert all(s['positionAuthority']=='trajectory' for row,s in pairs)
    capsule[id_]=dict(initial=pairs[0][1],terminal=pairs[-1][1],
        phaseTransitions=phases,mechanicallyScopedGeometryWindows=contact_runs,reachableByRangeAndPhaseWindows=reach,
        aimAndGripFilterWindows=runs(select(lambda s:s['instantaneousGripFilter'],pairs)),
        freshIngress=fresh,ownerIngressRecords=ingress,
        closestFromStation=closest(pairs), closestGeneration0FromStation=closest(select(lambda s:s['generation']==0,pairs)),
        ecologyReturnsToReservoir=[row for row in phases if row['phase']=='reservoir'])
def joint(a,b):
    return sum(row['specimens'][0][a] and row['specimens'][1][b] for row in rows)
assert capsule['silt-grain-01']['mechanicallyScopedGeometryWindows']==[]
assert capsule['silt-grain-01']['reachableByRangeAndPhaseWindows']==[]
first=capsule['silt-grain-02']
assert first['mechanicallyScopedGeometryWindows']==[dict(firstStep=0,lastStep=36,firstFrame=1026,lastFrame=1062,
    measuredSpanTs=.45,samples=37)]
assert len(first['freshIngress'])==len(first['ownerIngressRecords'])==12
assert first['freshIngress'][-1]['secondsAfterOrigin']==.3125
assert all(len(s['ecologyReturnsToReservoir'])==2 for s in capsule.values())
assert joint('generation0FirstSupportPrecondition','generation0FirstSupportPrecondition')==0
assert joint('reachableByRangeAndPhase','geometryAndAuthoredIngressEligible')==0
active_first=[(row,row['specimens'][0]) for row in rows if row['specimens'][1]['geometryAndAuthoredIngressEligible']]
assert len(active_first)==37
verification=dict(source=source,tree=calibration['sourceTree'],sourceChanges=[],elapsedTs=120,
    observedFixedIntervals=9600,samples=9601,traceSHA256=digest(trace_bytes),
    observerSHA256=calibration['observerSHA256'],protocolSHA256=digest(frozen),
    commonIdentity=dict(host=pinned['hostId'],cell=pinned['cellId'],mountSequence=1,mountCount=1,boundary=calibration['boundary']),
    materialQ=8,hostReceiptsUnchanged=True,
    chargeAndPlacement=dict(v13FrozenChargeTs=.8,rangeLw=2.2,
        closestSecondDuringFirstContact=closest(active_first),
        gripReachOnlyFromStation=True,legalNewHandlingScheduleEstablished=False),
    dualQualification=dict(jointFreshGeneration0Steps=0,jointGeometrySteps=0,
        firstScopedGeometryWithSecondInRangeSteps=0,qualifiedLoadedIntervals=0,conditionalFixtureExecuted=False,
        status='NOT_EXECUTED_NO_AUTHENTICATED_OVERLAP_OR_SECOND_HANDOFF'),
    specimens=capsule)
save(pi/'CIRCULATION-RESULTS.json',verification)
(pi/'observe-circulation.mjs').write_bytes((r/'observe-circulation.mjs').read_bytes())
observer,runnable_trace=verify_tap(e/'OBSERVATION-RAW.tap',1)
focus,focus_trace=verify_tap(e/'PI08-FOCUSED-RAW.tap',13)
(pi/'OBSERVATION.tap').write_bytes(runnable_trace.encode('utf-8'))
(pi/'FOCUSED.tap').write_bytes(focus_trace.encode('utf-8'))
old=read(v13/'evidence/v13/pi08/REGRESSIONS.json')
assert old['build']['identicalFileBytesComparedWithV12']==541
assert all(s['passed'] for s in old['tests'].values())
save(dest/'REGRESSIONS.json',dict(originalCandidate=source,anyRevisedCandidate=False,
    freshlyExecuted=[dict(case='Frozen v14 neutral observation',passed=1,rawTAPSHA256=digest(observer)),
      dict(case='Unchanged exact PI08 focus suite',passed=13,rawTAPSHA256=digest(focus))],
    carriedOnExactPI08=dict(v8Support=13,retained25msForceSweepRejection=True,pinned=107,
        separatePI04=15,browserTrajectorySeconds=90,preparedCrossings=['Surface → Scar','Scar → Hub'],
        productionBuild='PASS',byteIdenticalBuildFiles=541,proof='../../v13/pi08/REGRESSIONS.json'),
    carriedOnExactFLI02=dict(revision=pre['preflight']['candidates']['fl-i02'],
        priorEvidenceFreshlyVerified=True,testsFreshlyExecuted=False,
        unchangedBoundedAdmission='../../v13/fl-i02/BOUNDED-ADMISSION.json'),
    historical=['CI10','PF11','LS1E1','LS1E2'],
    notExecuted=['Conditional mounted loaded control or matched-free arm','Any regulator executable fixture']))
print(json.dumps({'traceSamples':len(rows),'ids':{id_:{k:v for k,v in item.items() if k in (
    'mechanicallyScopedGeometryWindows','closestFromStation','ecologyReturnsToReservoir')} for id_,item in capsule.items()},
 'closestSecondDuringFirst':verification['chargeAndPlacement']['closestSecondDuringFirstContact']},indent=2))

