from pathlib import Path
import gzip, json, math, os, re, runpy, subprocess, sys

r=Path(sys.argv[1]).resolve(); e=r/'evidence'; out=e/'v17'; pi=out/'pi08'; fl=out/'fl-i02'
ctx=runpy.run_path(str(r/'verify-context.py'))
git,sha,read,save=(ctx[k] for k in ('git','sha','read','save'))
previous=ctx['prior']; candidate=r/'pi08'; baseline='10d251e4d766f7e84f2fe6e58bbe54045ae8d442'
record=read(out/'PRESERVATION.json')
assert record['verifiedV16Files']==19 and record['waitingPocketBase']['candidate']==baseline
assert ctx['preservation']()==record['preflight']
revision=(e/'pi08-candidate-sha.txt').read_text().strip()
assert git(candidate,'rev-list','--parents','-n','1','HEAD').decode().split()==[revision,baseline]
assert not git(candidate,'status','--porcelain=v1','-uall')
focus='scripts/testPI08WaitingSite.mjs'
assert git(candidate,'diff','--name-only','--no-renames',baseline,revision).decode().splitlines()==[focus]
trees={path: git(candidate,'rev-parse',baseline+':'+path).decode().strip() for path in ('src','public')}
assert trees=={path: git(candidate,'rev-parse',revision+':'+path).decode().strip() for path in trees}
tree=git(candidate,'rev-parse',revision+'^{tree}').decode().strip()
patch=git(candidate,'diff','--binary','--full-index','--no-renames','--unified=0',baseline,revision)
(pi/'CANDIDATE.patch').write_bytes(patch)
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp'/'v17-local-reconstruction.index')}
def tempgit(*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(candidate),'-c','core.whitespace=cr-at-eol',*map(str,args)],env=env)
tempgit('read-tree',baseline)
tempgit('apply','--cached','--check','--unidiff-zero',pi/'CANDIDATE.patch')
tempgit('apply','--cached','--unidiff-zero',pi/'CANDIDATE.patch')
assert tempgit('write-tree').decode().strip()==tree
code=git(candidate,'cat-file','blob',revision+':'+focus)
assert code==(candidate/focus).read_bytes()==tempgit('show',':'+focus)
specfile=pi/'FROZEN-REMOVAL.json'; freeze=sha(specfile.read_bytes())
assert freeze==(pi/'FROZEN-REMOVAL.json.sha256').read_text().strip()
spec=read(specfile)
assert spec['base']==baseline and spec['allowedTest']==focus
abort_commit='96e59facdfafa08778009c8dd57a65ca9b2ba0e5'
assert git(candidate,'rev-parse','refs/heads/experiment/w15-v17-harness-initial').decode().strip()==abort_commit
save(pi/'CANDIDATE-MANIFEST.json',dict(candidate=revision,parent=baseline,tree=tree,unchangedRuntimeTrees=trees,
    applies='git apply --unidiff-zero CANDIDATE.patch on exact v16 waiting-pocket candidate',
    files=[dict(path=focus,bytes=len(code),sha256=sha(code))],patchSHA256=sha(patch),
    locallyReconstructed=True,initialAbortedHarnessCandidate=abort_commit,testSourceOnly=True))

old_trace=previous/'evidence/v16/pi08/PLACEMENT-TRACES.json.gz'
old_bytes=old_trace.read_bytes()
old=json.loads(gzip.decompress(old_bytes))['committedAttempt']
initial=read(e/'REMOVAL-RAW.json'); final=read(e/'REMOVAL-COMMITTED.json')
assert {k:final[k] for k in old}==old
assert initial['revisedRemoval']['status']=='pending' and initial['revisedRemoval']['worldInput']==[] and initial['revisedRemoval']['acquisition'] is None
revised=final['revisedRemoval']; assert revised['protocolHash']==initial['revisedRemoval']['protocolHash']==freeze
passed=revised['status']=='PASS'
assert isinstance(revised['worldInput'],list)
if passed:
    assert len(revised['worldInput'])==16 and revised['continuousContainmentSamples']==105
    assert revised['acquisition']['phase']=='settled' and revised['acquisition']['reach']<=2.2
    assert revised['acquisition']['reacquisitionIncrease']==1 and revised['acquisition']['releasesAdded']==0
    assert revised['acquisition']['lastExit']['reason']=='reacquired'
    assert revised['hostReceiptsAfter']==revised['hostReceiptsBefore']
observed=old['matched']['physical']['rows']
available=[row for row in observed if row['activeWitness'] and row['activeWitness']['inside'] and row['phase']=='settled' and row['reachLw']<=2.2]
a,b=available[0],available[-1]
impact=old['matched']['firstReaction']; required=spec['measure']['requiredContinuousContainedReactionIntervals']
earliest_supported=observed[impact+required-2]
retire=old['removal']['lastExit']['step']['frame']
release=old['matched']['physical']['directed']['frame']
h=spec['clock']['stepTs']
initial_age=observed[0]['phaseAge']-h
assert retire==spec['clock']['observedV16RetirementFrame'] and release==spec['initial']['expectedReleaseFrame']
assert math.isclose(initial_age+(retire-release)*h,5,abs_tol=1e-10)
assert old['matched']['supportedFromImpact']==161 and old['matched']['unsupportedInside']==17
save(pi/'PASSIVE-SUPPORT-ADMISSION.json',dict(status='DIRECTOR_ACCEPTED_BOUNDED_PASSIVE_SUPPORT_ONLY',
    authorizedBy='../DIRECTOR-AUTHORIZATION.json',preservedSource=baseline,
    v16Evidence='../..'+'/v16/pi08/PLACEMENT-TRACES.json.gz',v16TraceSHA256=sha(old_bytes),
    supportedSamples=161,unsupportedSamples=17,scope='native reaction and geometric retention in the measured fixture',
    massQ=8,hostReceiptsUnchanged=True,originalRemoval=dict(verdict='FAIL',mayReacquireLw=2.2,
      measuredLw=old['removal']['distance'],phase=old['removal']['attempt']['phase'],step=old['removal']['step']),
    separateSuccessfulRecovery=dict(distanceLw=old['recovery']['reacquire']['distance'],custody='grip'),
    completeV16CandidateQualified=False,nativeDualSupportQualified=False))
timing=dict(sourceMinimumSettledAgeTs=5,releasePhaseAgeTs=initial_age,releaseFrame=release,
    firstConditionallyAccessiblePocketSample=dict(frame=a['frame'],interval=a['interval'],reachLw=a['reachLw'],phaseAgeTs=a['phaseAge']),
    firstSampleMeetingPlanningSupport=dict(frame=earliest_supported['frame'],interval=earliest_supported['interval'],
        reachLw=earliest_supported['reachLw'],phaseAgeTs=earliest_supported['phaseAge']),
    lastDirectlyObservedFreeRangeAndSettled=dict(frame=b['frame'],interval=b['interval'],reachLw=b['reachLw'],phaseAgeTs=b['phaseAge']),
    observedV16RetirementFrame=retire,observedV16RetirementSecondsAfterRelease=(retire-release)*h,
    conservativeLastFullySettledFrameInOriginalRun=retire-1,
    note='The unheld settled state grows only when the authored age floor and independent pairing condition are both reached. Records after late fixture approach do not establish continuous aim or range. The step evaluates grip before ecology. Deadline is a conservative timing bound, not a guarantee of last-frame grip.',
    measuredFreeFirstAfterRetirementGap=dict(actualLateDistanceLw=old['removal']['distance'],
        latePhase=old['removal']['attempt']['phase'],lateFrame=old['removal']['step']['frame']))
rows=revised['worldInput']
if revised.get('acquisition',{}):
    timing['finalTrial']=dict(passed=passed,initialScope=spec['initial'],approach=revised.get('approach'),
        acquisition=revised.get('acquisition'),settledTimeMarginAtCommitTs=(retire-revised['acquisition']['commitFrame'])*h if 'commitFrame' in revised['acquisition'] else None)
(pi/'REMOVAL-TRACES.json.gz').write_bytes(gzip.compress((json.dumps(dict(candidate=revision,timing=timing,
    initialHarnessAbort=initial,committedSuite=final,originalV16TraceSHA256=sha(old_bytes),
    originalV16InheritedWitnessExactlyReproduced=True),separators=(',',':'))+'\n').encode(),mtime=0))

def tap(source,dest,passes,fail):
    raw=source.read_bytes(); text=raw.decode('utf-8-sig').replace('\r\n','\n')
    stats={key:int(value) for key,value in re.findall(r'^# (tests|pass|fail|cancelled|skipped|todo) (\d+)$',text,re.M)}
    assert stats==dict(tests=passes+fail,**{'pass':passes,'fail':fail,'cancelled':0,'skipped':0,'todo':0}),stats
    text=re.sub(r'(?i)(?:file:///)?E:[\\/]+BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V17[\\/]+pi08[\\/]+','<isolated-candidate>/',text)
    dest.write_bytes(('\n'.join(line.rstrip() for line in text.strip().splitlines())+'\n').encode())
    return dict(stats=stats,rawSHA256=sha(raw),publishedSHA256=sha(dest.read_bytes()))

aborted=tap(e/'REMOVAL-RAW.tap',pi/'REMOVAL-INITIAL.tap',2,2)
complete=tap(e/'REMOVAL-COMMITTED.tap',pi/'REMOVAL-COMMITTED.tap',3 if passed else 2,1 if passed else 2)
j=e/'runs-pi08'; reg=read(j/'regression-results.json')
assert all(row['passed'] for row in reg.values())
assert [reg[k]['counts']['pass'] for k in ('FOCUSED','V8-SUPPORT','PI04-MOUNTED')]==[13,13,15]
assert sum(reg[k]['counts']['pass'] for k in ('PI03-PI04','F1-B5-CH02','T1-return-Hub','PI07-reference','IN06-isolated'))==107
legacy=[json.loads(data) for data in re.findall(r'^# LEGACY (.*)$',(j/'V8-SUPPORT.tap').read_text(encoding='utf-8-sig'),re.M)]
old_reg=read(previous/'evidence/v16/pi08/REGRESSIONS.json')
assert legacy==old_reg['preservedOriginal25ms']
assert all(row['custody']['totalMass']==8 and row['beforeAndAfterReceiptHashEqual'] for row in read(j/'pi04-mount.json')['mounted'])
assert old_reg['browser']['source']==old_reg['build']['source']==baseline
assert old_reg['browser']['verdict']=='PASS' and old_reg['build']['exit']==0 and old_reg['build']['files']==541
save(pi/'REGRESSIONS.json',dict(source=revision,initialHarnessAbort=aborted,
    initialHarnessFailure='Movement fixture constructor lacked the authored initial cell recipe. No approach input or removal executed; corrected test wiring using exact runtime startup recipe, retaining frozen schedule.',
    completeNewSuite=complete,originalV16FailureExactlyPreservedAndReproduced=True,completedRevisedTrial=passed,
    cases=reg,legacy25msRejection=legacy,
    carriedForward=dict(browser=old_reg['browser'],build=old_reg['build'],reason='Exact v16 source and authored content trees. Sole diff is one test script. No fresh browser/build execution.',
        history=['CI10','PF11','LS1E1','LS1E2'])))
lab=tap(e/'REGULATOR-V15-RERUN.tap',fl/'REGULATOR-RERUN.tap',16,0)
native=tap(e/'FLI02-NATIVE-RERUN.tap',fl/'NATIVE-RERUN.tap',13,0)
labtrace=(e/'REGULATOR-V15-RERUN.json').read_bytes()
old_energy=read(previous/'evidence/v16/fl-i02/ISOLATED-ADMISSION.json')
assert sha(labtrace)==old_energy['resultsSHA256']
assert old_energy['accounting']['measuredIntervals']==77 and old_energy['accounting']['integerResidualQ']==0
assert old_energy['nativeCandidate']=='dfaa970efa3900b58e2c142c206b76586dd34eee'
(fl/'REGULATOR-TRACE.json.gz').write_bytes(gzip.compress(labtrace,mtime=0))
save(fl/'ISOLATED-ADMISSION.json',dict(admissionStatus='EXACT_V15_ISOLATED_QUALIFICATION_RETAINED',
    priorEvidence='../../v16/fl-i02/ISOLATED-ADMISSION.json',energySource=old_energy['nativeCandidate'],
    oldAdmission=old_energy['oldNativeAdmission'],labFreshRerun=lab,nativeExistingFreshRerun=native,
    exactPublishedLabHashes=old_energy['files'],exactTraceSHA256=sha(labtrace),byteIdenticalTrace=True,
    accounting=old_energy['accounting'],calibration=old_energy['reference'],runtimeChanges=[],
    proposedNativeReceiverDisposition='ARCHITECTURE_ONLY_EXISTING_INPUT_CAPACITY_AND_UNMEASURED_OUTPUT_BLOCKERS'))
save(e/'SUMMARY.json',dict(candidate=revision,passed=passed,timing=timing,approach=revised.get('approach'),
    acquisition=revised.get('acquisition'),originalFailure=old['removal'],suite=complete['stats']))
print(json.dumps({'candidate':revision,'passed':passed,'timing':timing,'completedSuite':complete['stats']},indent=2))

