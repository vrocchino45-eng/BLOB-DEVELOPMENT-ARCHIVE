from decimal import Decimal
from pathlib import Path
from hashlib import sha256
import json, re, sys

root=Path(sys.argv[1]); e=root/'evidence'; out=e/'v15'; lab=out/'lab'
def read(path): return json.loads(path.read_bytes())
def save(path, obj): path.write_bytes((json.dumps(obj,indent=2)+'\n').encode())
def sha(path): return sha256(path.read_bytes()).hexdigest()

registration=read(lab/'SCOPE.json')
freeze=read(lab/'FROZEN-FIXTURE.json')
results=read(lab/'RESULTS.json')
compatibility=read(lab/'COMPATIBILITY.json')
cases=freeze['matrix']; traces=results['measurements']
assert len(cases)==16 and list(cases)==results['frozenCases'] and list(cases)==list(traces)
assert registration['registeredBeforeImplementation'] and compatibility['status']=='COMPATIBLE'
assert registration['fixtureSHA256']==compatibility['fixtureSHA256']==results['freezeHash']==sha(lab/'FROZEN-FIXTURE.json')
assert registration['executablePaths']==['EVIDENCE/director/wave-15/v15/'+f for f in freeze['files']]
metadata=[]
for f in freeze['files']:
    path=out/f
    assert results['files'][f]==sha(path)
    metadata.append(dict(path=f,sha256=sha(path),bytes=path.stat().st_size))
save(lab/'EXECUTABLES.json',dict(freezeSHA256=results['freezeHash'],classification='isolated laboratory only',files=metadata))
raw=e/'LAB-FIRST.tap'; tap=raw.read_text(encoding='utf-8-sig').replace('\r\n','\n')
stats={key:int(value) for key,value in re.findall(r'^# (tests|pass|fail|cancelled|skipped|todo) (\d+)$',tap,re.M)}
assert stats==dict(tests=16,**{'pass':16,'fail':0,'cancelled':0,'skipped':0,'todo':0})
assert [row[1] for row in re.findall(r'^ok (\d+) - (.+)$',tap,re.M)]==list(cases)
(lab/'REGULATOR.tap').write_bytes(tap.encode())
all_groups={}
largest=0
for name,result in traces.items():
    if name=='matchedOutage':
        all_groups['matchedOutage.regulated']=result['regulated']['trace']
        all_groups['matchedOutage.direct']=result['direct']['trace']
    else:
        all_groups[name]=result['trace']

accepted=refused=0
for name,rows in all_groups.items():
    assert rows[0]['before']['receiver']['storedQ']==0 and rows[0]['before']['sink']['deliveredQ']==0
    for i, row in enumerate(rows):
        before,after=row['before'],row['after']
        if i:assert before==rows[i-1]['after']
        d_source=before['source']['remainingAllowanceQ']-after['source']['remainingAllowanceQ']
        d_state=after['receiver']['storedQ']-before['receiver']['storedQ']
        d_sink=after['sink']['deliveredQ']-before['sink']['deliveredQ']
        d_loss=after['receiver']['lossQ']-before['receiver']['lossQ']
        assert d_source==row['acceptedQ']==row['sourceDebitQ']
        assert after['receiver']['acceptedQ']-before['receiver']['acceptedQ']==d_source
        assert d_sink==row['independentSinkDeltaQ']
        assert d_loss==row['modeledLossQ']==0
        assert d_source-d_sink-d_loss-d_state==0
        assert row['authorizedDrawQ']==(0 if name=='matchedOutage.direct' else d_sink+d_loss)
        assert 0<=after['receiver']['storedQ']<=freeze['calibration']['capacityQ']
        assert after['sink']['receiptCount']-before['sink']['receiptCount']==(1 if d_sink else 0)
        if d_sink:
            assert after['sink']['lastReceipt']['measuredQ']==d_sink
        assert abs(Decimal(str(row['residualE'])))<=Decimal('1e-10')
        largest=max(largest,abs(row['residualE']))
        accepted+=bool(d_source or d_sink)
        refused+=not(d_source or d_sink)
m=traces['matchedOutage']
assert m['outage']['directMeasuredOutputQ']==0 and m['outage']['regulatedMeasuredOutputQ']==100000
assert m['regulated']['cumulative']==dict(sourceQ=125000,deliveredQ=112500,lossQ=0,closingQ=12500,drawQ=112500)
assert m['direct']['cumulative']==dict(sourceQ=125000,deliveredQ=125000,lossQ=0,closingQ=0,drawQ=0)
assert traces['exhaustion']['cumulative']==dict(sourceQ=25000,deliveredQ=25000,lossQ=0,closingQ=0,drawQ=25000)
save(out/'VERIFICATION.json',dict(freshRegulatorLabs=stats,quickRunNode='v24.14.0',
    rawTAPSHA256=sha(raw),traceSHA256=sha(lab/'RESULTS.json'),
    independentPostRunAccountAudit=dict(measuredIntervals=sum(map(len,all_groups.values())),
        intervalsWithSettlement=accepted,intervalsWithNoEnergyChange=refused,maxFloatResidualE=largest,integerResidualQ=0),
    carriedForwardOnExactCandidate={'PI08':{
        'focusedV14':13,'neutralV14Intervals':9600,'v8Support':13,'original25msRejectionPreserved':True,'pinned':107,
        'separatePI04':15,'browserSeconds':90,'preparedCrossings':['Surface → Scar','Scar → Hub'],
        'buildOutputFiles':541,'details':'../v14/REGRESSIONS.json'},
        'FLI02':{'twoExactAdmissionsVerified':True,'freshRuntimeExecution':False,
                  'details':'../v13/fl-i02/BOUNDED-ADMISSION.json'}},
    tooling={'issue':'v14 receipt schema stores confirmed tip as publishedCommit; inherited verifier first looked for confirmedRemoteCommit.',
        'disposition':'Preflight verifier checks the receipt and live ls-remote separately after correcting that field reference. No qualification execution occurred until compatible source and preflight passed.'},
    mechanicalRuntimeAndGeometryChanges=[],runtimeOrCandidateTestSourceChanges=[],
    notExecuted=['New mounted waiting-site, supported and matched unsupported arms.',
                 'Any native energy-regulator, physical conversion or cross-track machine operation.'],
    historicalCarryForward=['CI10','PF11','LS1E1','LS1E2']))
print(json.dumps({'files':metadata,'intervals':accepted+refused,'maxResidualE':largest,'matched':m['outage']}))

