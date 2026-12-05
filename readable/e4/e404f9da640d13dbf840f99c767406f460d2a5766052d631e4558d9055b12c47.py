from pathlib import Path
import hashlib,json,math,re,subprocess,sys
root,prior=(Path(x).resolve() for x in sys.argv[1:3])
e,repo=root/'evidence',root/'publication'
out=e/'v4'
sha=lambda data:hashlib.sha256(data).hexdigest()
def read(path):return json.loads(path.read_bytes().decode('utf-8-sig'))
def save(path,data):path.write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
pre=read(e/'preflight.json')
amend=read(e/'amendments-publication.json')
assert amend['verdict']=='PASS' and len(amend['files'])==2
ad=read(e/'IN06-director-preparation.json')
assert ad['recommendedAdmission']=='exact six-file isolated laboratory scope only'
assert len(ad['files'])==6 and ad['tree']==pre['tree']
git=lambda w,*args:subprocess.check_output(['git','--no-optional-locks','-C',str(w),*args])
def blob(commit,path):return git(repo,'cat-file','blob',commit+':'+path)
def j(commit,path):return json.loads(blob(commit,path))
in05,in06,v2,v3=(pre[k] for k in ('in05','in06','v2','v3'))
d1,d2,d3=('EVIDENCE/director/wave-15/'+x+'/' for x in ('v1','v2','v3'))
r=out/'results'
r.mkdir(exist_ok=True)
tests={}
for name,expected,revision in [('PI03-PI04',24,in05),('F1-B5-CH02',42,in05),('PI07-reference',14,v2),('IN06-isolated',17,in06)]:
    file=e/'windows'/f'{name}.tap'
    raw=file.read_bytes()
    text=raw.decode('utf-8-sig').replace('\r\n','\n')
    assert re.search(r'^# pass '+str(expected)+r'$',text,re.M)
    for count in ('fail','skipped','cancelled'):assert re.search(r'^# '+count+r' 0$',text,re.M)
    (r/file.name).write_bytes(text.encode())
    tests[name]={'source':revision,'passed':expected,'failed':0,'skipped':0,
      'path':'results/'+file.name,'originalWindowsSHA256':sha(raw),'publishedSHA256':sha(text.encode())}

records=[json.loads(line[2:]) for line in (r/'PI03-PI04.tap').read_text(encoding='utf-8').splitlines()
  if line.startswith('# {"canonicalSelection"')]
assert len(records)==1
record=records[0]
impact,launch=record['delivered'],record['launch']
recipe_path='public/data/routes/siltPressureRouteCircuit_HC012A.json'
recipe=j(in05,recipe_path)
supported=[x for x in recipe['hcCrawlableSurfaceProof']['surfaces'] if x.get('freeMaterialContact')=='stop-inward']
assert len(supported)==1
boundary=supported[0]
assert impact['receiverId']==boundary['id']=='SILT_ENTRY_SEDIMENT_SHELF_D11B'
assert impact['response']=='accepted-stop-inward'
assert record['canonicalSelection']==launch['intendedTargetId']=='silt_porosity_shelf'
assert launch['actualRecipientId'] is None
for key in ['unitId','generation','hostId','cellId','mountSequence']:
    assert launch[key]==impact[key],key
assert impact['generation']==0 and record['mass']==8 and impact['frame']>launch['frame']
assert impact['releaseSequence']>0
point,normal,velocity=(impact[k] for k in ('contactPosition','normal','incomingVelocity'))
center,radii=(boundary[k] for k in ('position','scale'))
eq=sum(((p-c)/rad)**2 for p,c,rad in zip(point,center,radii))
gradient=[(p-c)/rad**2 for p,c,rad in zip(point,center,radii)]
glen=math.hypot(*gradient)
err=math.hypot(*(n-g/glen for n,g in zip(normal,gradient)))
inward=-sum(a*b for a,b in zip(normal,velocity))
assert abs(eq-1)<1e-10 and err<1e-10
assert abs(inward-impact['inwardSpeedRemoved'])<1e-10 and inward>0
on_scope=['src/routes/SiltPressureRouteSystem.js','src/contact/SiltTrajectoryMemory.js',
          'src/contact/SiltPairMomentum.js','src/ecology/MaterialIdentityLedger.js','src/contact/SiltGripAuthority.js',
          'src/contact/SiltPlateSeat.js','src/player/PlayerMovementController.js','src/interaction/SiltFlowContract.js',
          'src/player/CoreFlowSystem.js','src/player/CoreRadialPerformanceSystem.js','src/world/RegionalTerritoryExpansion.js',
          recipe_path]
source_hashes={path:sha(blob(in05,path)) for path in on_scope}
for path,digest in source_hashes.items():
    assert sha((prior/'pf11-in05'/path).read_bytes())==digest,path
v3w=j(v3,d3+'BOUNDARY-WITNESSES.json')
pair=v3w['pair']
assert pair['Q']==8 and pair['receiptHashEqual'] and pair['remountNoNewImpact']
assert v3w['shelf']['scenarios'][0]['acceptedCurrent01']>0
assert v3w['shelf']['scenarios'][1]['actualFlowDebit']==0
negative=['unsupported-contact','stale-identity','invalid-support-direction','mount-mismatch','interruption','duplicate-settlement']
witness={'source':in05,'test':'scripts/testPI03FreeMaterialContact.mjs',
  'testName':'the canonically selected Shelf does not override intervening sediment contact',
  'classification':'mounted native-owner deterministic ingress; acceptable support intervals absent',
  'authoredBoundary':{'recipe':recipe_path,'id':boundary['id'],'center':center,'radii':radii,'policy':'stop-inward'},
  'observed':record,'computedGeometry':{'ellipsoidEquation':eq,'outwardNormalError':err,'inwardVelocityLwPerTs':inward},
  'separateRetainedPI06':pair,
  'missingSupportPublications':['appliedLoad','independentReaction','signedSupportDisplacement','supportWork','distinctSupportIntervalSettlement'],
  'qualifiedSustainedIntervals':0,
  'nativeSupportNegativeCases':[{ 'case':name,'status':'deferred, no admitted sustained support owner'} for name in negative],
  'sourceFingerprints':source_hashes}
save(out/'NATIVE-CONTACT-WITNESS.json',witness)
fixture={'status':'prepared; native execution deferred','reference':in05,'labReference':in06,
  'authoredBoundary':boundary['id'],'route':impact['cellId'],'participants':['silt-grain-01','silt-grain-02'],
  'requiresBeforeExecution':['E01 sustained support and measured reactions admitted by Director','one admitted native axial constraint authority',
    'fresh released identities, generations, frame/substep/microstep and Host/cell/mount stamps',
    'two independent consecutive load/reaction witnesses and declared work units','environment custody and no grip, seat or competing settlement'],
  'phases':['authenticate live scoped endpoints','validate and establish both endpoints together',
    'measure force and displacement and settle the agreed intervals once','interrupt or disconnect and recover each original identity once'],
  'reject':negative+['overload','regrip or seat conflict','unqualified support','unaccountable work','partial recovery'],
  'invariants':['Q=8','identities and generations preserved','no new receipt, material transfer, chemistry change or progression credit'],
  'executedCases':0,'structuralClosure':'awaiting admitted native support and attachment'}
save(out/'ATTACHMENT-FIXTURE.json',fixture)
un=read(e/'unresolved-sources.json')
assert len(un['sources'])==13
save(out/'PRESERVED-SOURCES.json',un)
save(out/'IN06-DIRECTOR-PREPARATION.json',{**ad,'freshIsolatedTests':tests['IN06-isolated']})
save(out/'ACT-V-AMENDMENT-RECEIPT.json',amend)
ci=j(v2,d1+'CI10-verified.json')
assert sum(ci['counts'].values())==389
assert ci['foundation']['gateRepetitions']==10 and ci['ordinary']['physicalTraceExact']
assert ci['build']['files']==541 and ci['build']['productionReferenceIdentical']
pf=pre['PF11']
assert all(x['assertions']==18 and not x['timeoutObserved'] for x in pf['results'])
checks={'freshWindows':tests,'totalPassed':sum(item['passed'] for item in tests.values()),
 'retained':{'verifiedRecoveryFiles':pre['recoveryFiles'],'verifiedHostedZIPs':pre['archivedZIPs'],
  'CI10':pre['ci10'],'CI10Count':389,'LS1Exceptions':ci['exceptions'],'foundation':ci['foundation'],
  'ordinary':ci['ordinary'],'productionBuild':ci['build'],'windowsFailureAndRetry':pre['windows'],
  'PF11':{'source':pf['source'],'pins':pf['pins'],'latestStatus':pf['verdict'],'freshV4Runs':0,
          'priorMatchedTrials':pf['successful'],'historicalFailure':pf['earlierTimeout']},
  'human':v3w['mp10']},
 'changesToTestsOrPins':0,'nativeSupportExecution':'deferred','nativeAttachmentExecution':'deferred'}
assert checks['totalPassed']==97
save(out/'REGRESSION-DISPOSITION.json',checks)
root_url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE'
amend_link=root_url+'/tree/'+amend['commit']+'/docs/architecture/AR-05/amendments/v0.1'
adv=f"""# Wave 15 v4 — Native authority convergence

**Ownership reconciliation complete. Native sustained support BLOCKED.** Exact native reference `{in05}`. Architecture authority `{pre['AR05']}`. Wave 15 v2 `{v2}` and v3 `{v3}` remain pinned evidence. Scope is design registration, read-only authority tracing and existing tests. Production files changed zero. M01 remains unqualified and Wave 16 remains unopened.

| Workstream | Disposition |
| --- | --- |
| A IN06 | PASS for preparation. DEFERRED for Director admission. Exact tree and six file hashes reconstructed independently. Recommend isolated laboratory scope only. [Admission record](IN06-DIRECTOR-PREPARATION.json) |
| B Act V | PASS. Two versioned Markdown amendments were published and independently retrieved. The AR-05 v0.1 subtree stayed byte-identical. [Amendments]({amend_link}) · [Publication proof](ACT-V-AMENDMENT-RECEIPT.json) |
| C Mechanical | BLOCKED for sustained load. Fresh PI03 reproduced the authored sediment ingress with authenticated release and outward normal. No observable applied load, independent reaction, signed work or successive support settlements. [Mechanical audit](MECHANICAL-SUPPORT.md) · [Mounted data](NATIVE-CONTACT-WITNESS.json) |
| D Energy | BLOCKED for calibrated material-to-material settlement. Native normalized acceptance and reserve remain scoped to gameplay. One source/receiver proposal awaits calibrated ports and a named atomic authority. [Energy audit](ENERGY-SETTLEMENT.md) |
| E Attachment | DEFERRED. Prepared two-endpoint native fixture. It and structural closure await explicit support and constraint admission. [Readiness](ATTACHMENT-READINESS.md) · [Fixture](ATTACHMENT-FIXTURE.json) |
| F Regression | PASS for 97 focused Windows checks and rehashing retained evidence. PF11 attribution remains INCONCLUSIVE. Original failures, retries, signatures, and limits are retained. [Disposition and TAP links](REGRESSION-DISPOSITION.json) |
| G Sources | PASS for preservation. Thirteen exact original references remain unresolved. [Preserved register](PRESERVED-SOURCES.json) |
| H Delivery | PASS for records and next work order. Source admission and any later engineering pass await Director review. [Proposed next pass](NEXT-BOUNDED-PASS.md) |

## Results

- PI03/PI04 **24/24** on IN05 includes mounted ingress, near miss, authentic release and remount, first-contact precedence and impact identity. The accepted grain `{impact['unitId']}` generation {impact['generation']} reached `{impact['receiverId']}` at `{impact['frame']}/{impact['substep']}/{impact['microstep']}`. Inward speed removed was {inward:.9f} Lw/Ts. That record qualifies contact only. [TAP](results/PI03-PI04.tap)
- F1/B5/CH02 **42/42** on IN05 covers normalized receiver acceptance, reserve and imprint, ownership and rejection. [TAP](results/F1-B5-CH02.tap)
- PI07 **14/14** from exact v2 and IN06 **17/17** from the original candidate. The PI07 supported-pair work remains isolated. IN06's fresh results cover eight axial and nine energetic topology cases. [PI07](results/PI07-reference.tap) · [IN06](results/IN06-isolated.tap)
- Retained CI10 checks, original Windows build timeout and 541-output retry, original PF11 240/270-second limits and inconclusive historical failure, hosted v3 archives, movement and prepared route regression evidence and 91 recovery files remained pinned. Raw Windows TAP files live in the E: archive. Public TAP copies use LF, with both digests recorded. Human experience remains deferred.

The next gate is Director selection of a legitimate load source and an independently observable reaction at the chosen boundary. The proposal preserves one route and custody authority.
"""
(out/'README.md').write_bytes(adv.encode())
docs=[]
for file in sorted(out.rglob('*')):
    if not file.is_file() or file.name=='index.json':continue
    data=file.read_bytes()
    assert len(data)<1024*1024,file.name
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[/\\](?:Users|BLOB-PARALLEL|My Drive))',data),file.name
    docs.append({'path':file.relative_to(out).as_posix(),'sha256':sha(data),'bytes':len(data)})
save(out/'index.json',{'version':4,'sourceV3':v3,'sourceV2':v2,'nativeReference':in05,'IN06':in06,
  'AR05':pre['AR05'],'amendmentCommit':amend['commit'],'scope':'documentation, evidence, existing tests only',
  'disposition':{'M01':'unqualified','wave16':'unopened','support':'blocked','IN06':'director pending'},
  'documents':docs})
print(json.dumps({'files':len(docs)+1,'passed':checks['totalPassed'],'nativeReceiver':impact['receiverId'],
 'actualInwardSpeed':inward,'sustainedIntervals':0}))
