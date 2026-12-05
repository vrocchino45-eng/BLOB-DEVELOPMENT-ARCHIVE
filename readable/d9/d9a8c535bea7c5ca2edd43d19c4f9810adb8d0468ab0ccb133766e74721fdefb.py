from pathlib import Path
import gzip, hashlib, json, math, os, re, runpy, subprocess, sys

r=Path(sys.argv[1]).resolve(); origin=Path(sys.argv[2]).resolve(); e=r/'evidence'; out=e/'v16'; pi=out/'pi08'; fl=out/'fl-i02'
ctx=runpy.run_path(str(r/'verify-context.py'))
git, sha, read, save, require=(ctx[key] for key in ('git','sha','read','save','require'))
candidate=r/'pi08'; previous=ctx['prior']; p=read(out/'PRESERVATION.json')
assert ctx['preservation']()==p['preflight'] and p['verifiedV15Files']==17
expected='10d251e4d766f7e84f2fe6e58bbe54045ae8d442'
base='982934a9d2ec076436297a2d67cadd1564f06a09'
flprior='dfaa970efa3900b58e2c142c206b76586dd34eee'
assert git(candidate,'rev-list','--parents','-n','1','HEAD').decode().split()==[expected,base]
assert not git(candidate,'status','--porcelain=v1','-uall')
spec=read(pi/'FROZEN-POCKET.json')
assert spec['parent']==base and spec['site']['id']=='SILT_ENTRY_WAITING_POCKET_V15'
freeze=sha((pi/'FROZEN-POCKET.json').read_bytes())
assert freeze==(pi/'FROZEN-POCKET.json.sha256').read_text().strip()
changes=sorted(git(candidate,'diff','--name-only','--no-renames',base,expected).decode().splitlines())
assert changes==sorted(spec['files'])
tree=git(candidate,'rev-parse',expected+'^{tree}').decode().strip()
patch=git(candidate,'diff','--binary','--full-index','--no-renames','--unified=0',base,expected)
(pi/'CANDIDATE.patch').write_bytes(patch)
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp'/'local-patch-verification.index')}
def temporary_git(*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(candidate),*map(str,args)],env=env)
temporary_git('read-tree',base)
temporary_git('apply','--cached','--check','--unidiff-zero',pi/'CANDIDATE.patch')
temporary_git('apply','--cached','--unidiff-zero',pi/'CANDIDATE.patch')
assert temporary_git('write-tree').decode().strip()==tree
fileinfo=[]
for name in changes:
    blob=git(candidate,'cat-file','blob',expected+':'+name)
    assert blob==(candidate/name).read_bytes()==temporary_git('show',':'+name)
    fileinfo.append(dict(path=name,size=len(blob),sha256=sha(blob)))
save(pi/'CANDIDATE-MANIFEST.json', {'candidate':expected,'parent':base,'tree':tree,'mode':'local isolated opt-in candidate',
    'qualification':'partial: retention passes; full mounted placement/removal fails',
    'combineWithFLI02':False,'files':fileinfo,'patchSHA256':sha(patch),'localPatchReconstructed':True,
    'apply':'git apply --unidiff-zero CANDIDATE.patch on the exact PI08 v12 parent'})

first=read(e/'POCKET-FIRST.json'); final=read(e/'POCKET-COMMITTED.json')
assert first['frozenProtocolSHA256']==final['frozenProtocolSHA256']==freeze
assert first['matched']==final['matched']
assert final['status']=={'authorization':'PASS','interruptionAndMount':'PASS'}
m=final['matched']; physical=m['physical']; control=m['control']
assert physical['directed']==control['directed'] and m['onset']==7 and m['firstReaction']==24
assert m['supportedFromImpact']==161 and m['unsupportedInside']==17
assert all(row['q']==8 for arm in (physical,control) for row in arm['rows'])
assert all(arm['conservedQ']==8 and arm['hostReceiptsUnchanged'] for arm in (physical,control))
assert final['removal']['attempt']['phase']=='growing' and final['removal']['attempt']['aimCandidateId'] is None
assert final['removal']['distance']>2.2 and final['removal']['afterCustody']=='environment'
assert final['outOfRange']['attempt']['phase']=='growing' and final['outOfRange']['distance']>2.2
assert final['recovery']['reacquire']['afterCustody']=='grip'
isolated_range=read(e/'INDEPENDENT-RANGE.json')
assert isolated_range['phase']=='settled' and isolated_range['rangeLw']==2.2 and isolated_range['refusedLw']>2.2
assert isolated_range['acceptedLw']<2.2 and isolated_range['mounted'] is False
traces=dict(frozenSHA256=freeze,candidate=expected,firstAttempt=first,committedAttempt=final,
    firstAndCommittedMatchedTraceIdentical=True,independentRangeAuthorityControl=isolated_range,
    mountedDualSupport='NOT_EXECUTED_NO_FULL_PLACEMENT_OR_SIMULTANEOUS_SHELF_INGRESS')
(pi/'PLACEMENT-TRACES.json.gz').write_bytes(gzip.compress((json.dumps(traces,separators=(',',':'))+'\n').encode(),mtime=0))
def normalized_tap(source,destination,expected_pass,expected_fail):
    raw=source.read_bytes(); text=raw.decode('utf-8-sig').replace('\r\n','\n')
    stats={key:int(value) for key,value in re.findall(r'^# (tests|pass|fail|cancelled|skipped|todo) (\d+)$',text,re.M)}
    assert stats==dict(tests=expected_pass+expected_fail,**{'pass':expected_pass,'fail':expected_fail,'cancelled':0,'skipped':0,'todo':0}),stats
    text=re.sub(r'(?i)(?:file:///)?E:[\\/]+BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V16[\\/]+pi08[\\/]+','<isolated-candidate>/',text)
    destination.write_bytes((text.strip()+'\n').encode())
    return dict(stats=stats,rawTAPSHA256=sha(raw),publishedTAPSHA256=sha(destination.read_bytes()))
placement=dict(initial=normalized_tap(e/'POCKET-FIRST.tap',pi/'PLACEMENT-FIRST.tap',2,1),
    committed=normalized_tap(e/'POCKET-COMMITTED.tap',pi/'PLACEMENT-COMMITTED.tap',2,1),
    preservedFailure='release and retention established; removal after fixed observation not attainable in settled grip phase',
    isolatedRange=isolated_range,outOfRange=final['outOfRange']['attempt'],removal=final['removal']['attempt'],
    supportedMonitoringIntervalCount=161,unsupportedContainedIntervalCount=17,matchedTraceIdentical=True)
j=e/'runs-pi08'
reg=read(j/'regression-results.json')
assert all(row['passed'] for row in reg.values())
assert [reg[k]['counts']['pass'] for k in ('FOCUSED','V8-SUPPORT','PI04-MOUNTED')]==[13,13,15]
assert sum(reg[k]['counts']['pass'] for k in ('PI03-PI04','F1-B5-CH02','T1-return-Hub','PI07-reference','IN06-isolated'))==107
legacy_raw=(j/'V8-SUPPORT.tap').read_text(encoding='utf-8-sig')
legacy=[json.loads(data) for data in re.findall(r'^# LEGACY (.*)$',legacy_raw,re.M)]
past=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V12/evidence/runs-pi08/V8-SUPPORT.tap'
assert legacy==[json.loads(data) for data in re.findall(r'^# LEGACY (.*)$',past.read_text(encoding='utf-8-sig'),re.M)]
assert len(legacy)==1 and legacy[0]['reason']=='normal-sweep-out-of-range'
mounted=read(j/'pi04-mount.json')
assert all(item['custody']['totalMass']==8 and item['beforeAndAfterReceiptHashEqual'] for item in mounted['mounted'])
boot=read(j/'build-result.json')
assert boot['source']==expected and boot['exit']==0 and boot['files']==541
browser_path=j/'foundation-journey'/'summary.json'; browser=read(browser_path)
assert browser['source']==expected and browser['verdict']=='PASS' and browser['errors']==[]
journey=browser['journey']
assert journey['pass'] and journey['staged'] and journey['receipts']==0 and not journey['siltMounted']
crossings=[(row['from'],row['to']) for row in journey['transitions']]
assert crossings==[('CELL_MEMBRANE_NURSERY_001','CELL_SCAR_FLOW_FOLD_001'),('CELL_SCAR_FLOW_FOLD_001','CELL_SIGNAL_CHORUS_NERVE_001')]
assert math.isclose(browser['movement']['simulatedSeconds'],90,abs_tol=1e-7) and browser['movement']['movementInputs']==1800
harness=sha((r/'foundation-journey.mjs').read_bytes())
assert harness=='fbf32eb656e0ec1233063dd6464eff38e624665d654375a57b9ad0d119c81533'
save(pi/'REGRESSIONS.json',dict(source=expected,placement=placement,freshExistingSuites=reg,
    preservedOriginal25ms=legacy,PI04MountedMaterialQ=8,PI04MountedHostReceiptParity=True,
    browser=dict(source=expected,verdict='PASS',movement=browser['movement'],preparedCrossings=crossings,
       steps=[row['steps'] for row in journey['transitions']],errors=[],harnessSHA256=harness,
       rawSummarySHA256=sha(browser_path.read_bytes()),experimentalPocketEnabled=False),
    build=dict(**boot,rawLogSHA256=sha((j/'production-build.log').read_bytes())),
    carriedForwardHistorical=['CI10','PF11','LS1E1','LS1E2']))

oldlab=previous/'evidence/v15/lab'
rerun=(e/'REGULATOR-V15-RERUN.json').read_bytes()
assert rerun==(oldlab/'RESULTS.json').read_bytes()
old_proof=read(previous/'evidence/v15/VERIFICATION.json')['independentPostRunAccountAudit']
assert old_proof['integerResidualQ']==0 and old_proof['measuredIntervals']==77
labpaths=read(oldlab/'EXECUTABLES.json')['files']
assert [item['sha256'] for item in labpaths]==[
    'd82634fdf90b1fdb7ebf78d53d26215810474f1f8d1ecd03efd2d2a747a6bd7d',
    '5b7adc57efa5f15331109b9ef48a14417dbb6c2b157aaba4efad9bee95549e4d']
lab_tap=normalized_tap(e/'REGULATOR-V15-RERUN.tap',fl/'REGULATOR-RERUN.tap',16,0)
native_tap=normalized_tap(e/'FLI02-NATIVE-RERUN.tap',fl/'NATIVE-EXISTING-RERUN.tap',13,0)
(fl/'REGULATOR-TRACE.json.gz').write_bytes(gzip.compress(rerun,mtime=0))
assert git(r/'fl-i02','rev-parse','HEAD').decode().strip()==flprior and not git(r/'fl-i02','status','--porcelain=v1','-uall')
save(fl/'ISOLATED-ADMISSION.json',dict(status='DIRECTOR_ACCEPTED_ISOLATED_FUNCTIONAL_REGULATION',authority='../DIRECTOR-AUTHORIZATION.json',
    publishedLaboratory=ctx['parent'],files=labpaths,resultsSHA256=sha(rerun),freshRerun=lab_tap,
    identicalTraceBytes=True,accounting=old_proof,reference=dict(capacityE=.2,ratingEPerTs=1,intervalTs=.0125,interruptionTs=.1,
        actualOutageChargeE=.1,actualExhaustionChargeE=.025,modeledInternalLossE=0),
    nativeExistingRerun=native_tap,nativeCandidate=flprior,oldNativeAdmission=p['preflight']['FLI02V10'],
    nativeRegulatorChanges=[],nativeRegulatorDisposition='BLOCKED_AT_OWNERSHIP_AND_CAPACITY_GATE'))
print(f'Assembled measured qualification and failed gate, regression results, lab admission, and exact candidate tree {tree}.')

