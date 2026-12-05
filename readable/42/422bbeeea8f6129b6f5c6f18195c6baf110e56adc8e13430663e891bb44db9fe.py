from collections import Counter
from pathlib import Path
import gzip,hashlib,json,math,re,sys
r=Path(sys.argv[1]); e=r/'evidence'; out=e/'v11/pi08'
v10=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V10'
sha=lambda x:hashlib.sha256(x).hexdigest()
def read(p):return json.loads(p.read_bytes().decode('utf-8-sig'))
def save(p,obj):p.write_bytes((json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode())
raw=(e/'synchronized.json').read_bytes()
protocol=read(out/'DIAGNOSTIC-PROTOCOL.json')
assert sha((out/'DIAGNOSTIC-PROTOCOL.json').read_bytes())=='7929aef98d95b1306d1627b5668125a6ffade0e9bdef6b17d2c60fe12515fa5b'
assert (out/'DIAGNOSTIC-PROTOCOL.json').stat().st_mtime < (e/'diagnostic-first.tap').stat().st_mtime
data=json.loads(raw)
assert data['protocol']==protocol['protocol'] and len(data['diagnostics'])==2
pin=read(v10/'evidence/v10/pi08/NATIVE-GATE.json')
v10runs=pin['launchOrders']
def windows(samples,axis):
    result=[]; first=None
    for i,step in enumerate(samples+[None]):
        in_contact=bool(step and step['endpoints'][axis]['after']['geometricallyEligible'])
        if in_contact and first is None:first=i
        if first is not None and not in_contact:
            a,b=samples[first],samples[i-1]
            prev=samples[first-1]['endSimulationSeconds'] if first else a['endSimulationSeconds']-a['seconds']
            start,end=a['endSimulationSeconds'],b['endSimulationSeconds']
            dwell=sum(row['seconds'] for row in samples[first:i])
            result.append({'firstFrame':a['frame'],'lastFrame':b['frame'],'firstRejectedFrame':step['frame'] if step else None,
              'lastIneligibleBeforeTs':prev,'firstEligibleTs':start,'lastEligibleTs':end,
              'firstIneligibleAfterTs':step['endSimulationSeconds'] if step else None,'eligibleSamples':i-first,
              'eligibleStepTimeSumTs':dwell,'continuousDurationBoundsTs':[end-start,step['endSimulationSeconds']-prev if step else None],
              'arrivalGapLw':a['endpoints'][axis]['after']['signedNormalGap'],
              'arrivalNormalVelocityLwPerTs':a['endpoints'][axis]['after']['normalVelocity'],
              'arrivalTangentialSpeedLwPerTs':math.hypot(*a['endpoints'][axis]['after']['tangentVelocity']),
              'departureReason':step['endpoints'][axis]['after']['eligibilityReason'] if step else 'trace-ended'})
            first=None
    return result
results=[]
for d,old in zip(data['diagnostics'],v10runs,strict=True):
    assert d['order']==old['order'] and d['launches']==old['launches'] and d['actualIngress']==old['actualIngress']
    a=d['samples']
    same=[row for row in a if all(x['after']['scopedRelease'] for x in row['endpoints'])]
    assert len(same)==d['bothScopedSamples']==old['sharedMountScopedSamples']==122
    assert len([row for row in same if all(x['after']['geometricallyEligible'] for x in row['endpoints'])])==0
    assert not any(x['after']['support']['configured'] or x['after']['support']['settlement'] for row in a for x in row['endpoints'])
    assert d['inventoryQ']==8 and len({(row['frame'],row['substep']) for row in a})==len(a)
    source=[]
    for axis in range(2):
        id=a[0]['endpoints'][axis]['after']['id']
        end=[row['endpoints'][axis]['after'] for row in same]
        w=windows(a,axis)
        source.append({'id':id,'generation':0,'release':next(x for x in d['launches'] if x['result']['unitId']==id),
            'authoredIngresses':[hit for hit in d['actualIngress'] if hit['unitId']==id],
            'geometricEligibilityWindows':w,
            'largestEligibleStepTimeSumTs':max((x['eligibleStepTimeSumTs'] for x in w),default=0),
            'duringDualRelease':{'eligibleSamples':sum(x['geometricallyEligible'] for x in end),
                'reasonCounts':dict(Counter(x['eligibilityReason'] for x in end)),
                'centerRayDistancesLw':[min(x['signedCenterRayDistance'] for x in end),max(x['signedCenterRayDistance'] for x in end)]}})
    earlier,later=(next(x for x in source if x['id']==id) for id in d['order'])
    duration=later['geometricEligibilityWindows'][0]['firstEligibleTs']-earlier['geometricEligibilityWindows'][-1]['lastEligibleTs']
    results.append({'order':d['order'],'boundary':d['boundary'],'synchronizedSteps':len(a),'nativeV10WitnessExact':True,
        'bothScopedSamples':len(same),'simultaneousEligibleSamples':0,'geometricGapBetweenLastEarlierAndFirstLaterTs':duration,
        'supportAuthorization':'fixture off throughout both diagnostic replays','authorizedSupportSettlements':0,
        'inventoryQ':8,'endpoints':source})
packed=gzip.compress(raw,compresslevel=9,mtime=0)
assert gzip.decompress(packed)==raw and len(packed)<1024*1024
(out/'SYNCHRONIZED-TRACE.json.gz').write_bytes(packed)
save(out/'CONTACT-WINDOWS.json',{'protocol':protocol['protocol'],'units':{'time':'Ts','distance':'Lw','velocity':'Lw/Ts'},
    'trace':'SYNCHRONIZED-TRACE.json.gz','uncompressedSHA256':sha(raw),'compressedSHA256':sha(packed),
    'timeInterpretation':'Before and after snapshots bracket the native trajectory update on each step. Window duration is bounded between sampled endpoints and adjacent rejected samples; ingress receipt time is a frame witness.',
    'actualSupportIntervals':0,'requiredSupportIntervals':4,'launches':results})
for row in results:
    print(json.dumps({'order':row['order'],'steps':row['synchronizedSteps'],'gapTs':row['geometricGapBetweenLastEarlierAndFirstLaterTs'],
       'endpoints':[{'id':a['id'],'duringDualRelease':a['duringDualRelease'],'windows':[
         (x['firstFrame'],x['lastFrame'],round(x['eligibleStepTimeSumTs'],7)) for x in a['geometricEligibilityWindows']]} for a in row['endpoints']]}))
print('raw',len(raw),'compressed',len(packed))