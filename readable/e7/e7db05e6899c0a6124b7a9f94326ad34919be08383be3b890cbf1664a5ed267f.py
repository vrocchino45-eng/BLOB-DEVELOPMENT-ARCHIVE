from pathlib import Path
import hashlib,json,math,os,posixpath,re,subprocess,sys
r=Path(sys.argv[1]); e=r/'evidence'; out=e/'v10'
v7=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7'
v8=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V8'
v9=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V9'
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
assert d9==(e/'v9-index-sha256.txt').read_text().strip()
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
 'pi08':('6e80b570bf8318247910154c137e77b22b607f5c',['scripts/testPI08NativeAttachment.mjs'],'pi08',2),
 'fl-i02':('6445ed49828ad4ae18d5c398a02c2f1452263b73',['scripts/testFLI02NativeEnergySettlement.mjs','src/world/RegionalTerritoryExpansion.js'],'flI02',10)}
frozen=read(e/'frozen-hashes.json')
oldlegacy=read(v8/'evidence/v8/SETTLEMENT.json')['retainedV7Rejection']['result']
def assemble_track(scope,settings):
    rev,allow,key,count=settings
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
    save(p/'CANDIDATE-MANIFEST.json',{'source':rev,'parent':parent,'tree':tree,'branch':'candidate/w15-v10-'+scope,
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
for scope,settings in spec.items():
    p,tap,taphash,prior=assemble_track(scope,settings)
    rev,_,key,_=settings
    first=e/(scope+'-focused-first.tap')
    if scope=='pi08':
        runs=marks(tap,'SIMULTANEOUS-GATE')
        assert runs==marks(first.read_text(encoding='utf-8'),'SIMULTANEOUS-GATE') and len(runs)==2
        for tr in runs:
            assert tr['sharedMountScopedSamples']==122 and not tr['coincidentGeometricEligibility']
            assert tr['loadedSupportIntervals']==tr['attachmentSettlements']==0 and tr['inventoryQ']==8
            assert {h['unitId'] for h in tr['actualIngress']}=={'silt-grain-01','silt-grain-02'}
            assert all(h['generation']==0 for h in tr['actualIngress'])
        save(p/'NATIVE-GATE.json',{'source':rev,'verdict':'BLOCKED_NO_SIMULTANEOUS_ELIGIBILITY','calibrationSHA256':frozen[key],
            'nativeSupportIntervalsSettled':0,'requiredIntervals':4,'bothEligibleSameStep':False,'launchOrders':runs,
            'rawFirstTAPSHA256':sha(first.read_bytes()),'rawCommittedTAPSHA256':taphash})
        save(p/'ACCEPTANCE.json',{'source':rev,'priorV9Evidence':ev9,'pinnedV9Acceptance':prior,
            'simultaneousSupport':'BLOCKED','qualifyingSimultaneousIntervals':0,'freshIsolatedCases':8,
            'nativeDispositions':{row['id']:'BLOCKED_SIMULTANEOUS_SUPPORT' for row in prior['proposed']}})
    else:
        trace,=marks(tap,'ENERGY-SETTLEMENT')
        interval=trace['traces']; eps=1e-10
        assert len(interval)==4 and len({row['settlementId'] for row in interval})==4
        for i,row in enumerate(interval):
            assert row['seconds']==.0125 and row['rate']==2 and abs(row['requestedTransfer']-.075)<=eps
            assert abs(row['before']['source']['energy']-row['after']['source']['energy']-.075)<=eps
            assert abs(row['after']['receiver']['energyAccepted']-row['before']['receiver']['energyAccepted']-.025)<=eps
            assert abs(row['before']['cumulativeLoss']-row['after']['cumulativeLoss']+.05)<=eps
            assert abs(row['bulkLoss']-.0375)<=eps and abs(row['interfaceLoss']-.0125)<=eps
            assert abs(row['conservationResidual'])<=eps and row['after']['settlements']==i+1
            assert all(port['gap']<=1e-8 and port['facing']>=.995 for port in row['geometry']['ports'])
            if i:assert row['before']==interval[i-1]['after'] and row['frame']==interval[i-1]['frame']+1
        totals={'intervals':4,'seconds':sum(x['seconds'] for x in interval),'debit':sum(x['debit'] for x in interval),
            'acceptedDelivery':sum(x['acceptedDelivery'] for x in interval),'loss':sum(x['loss'] for x in interval),
            'largestAbsResidual':max(abs(x['conservationResidual']) for x in interval)}
        fault=first.read_text(encoding='utf-8')
        assert '# pass 9' in fault and '# fail 1' in fault and '-2.4499999999999997' in fault
        save(p/'SETTLEMENT.json',{'source':rev,'verdict':'PASS_BOUNDED_COMMISSIONED_NATIVE_FIXTURE',
            'calibrationSHA256':frozen[key],'measuredFixture':trace,'cumulative':totals,'frozenToleranceUnchanged':True,
            'ordinaryF1Parity':True,'inventoryQ':8,'sameHostReceipts':True,
            'initialFailure':{'case':'B01 spline endpoint bitwise equality','rawTAPSHA256':sha(first.read_bytes()),
                'nativeEndpoint':[-2.4499999999999997,-.7200000000000001,-5.799999999999999],
                'authoredDatum':[-2.45,-.72,-5.8],'resolution':'Use the already frozen error bound; runtime thresholds unchanged.'},
            'rawCommittedTAPSHA256':taphash})
        deferred={'B02':'Equal-potential and varied-resistance cases remain isolated lab coverage.',
            'B05':'Insufficient receiver allowance and nominal exhaustion executed. Independent prefilled receiver and external allowance mutation were not exercised.',
            'B09':'Displaced geometry and context veto executed. Deliberately corrupt calibration or inconsistent measured loss was not admitted as native input.'}
        rows={row['id']:{'v10ScopedCheck':'PASS','broaderV9Variants':deferred.get(row['id'],'covered by the scoped v10 case')}
            for row in prior['proposed']}
        save(p/'ACCEPTANCE.json',{'source':rev,'priorV9Evidence':ev9,'pinnedV9Acceptance':prior,
            'nativeV10ChecksPassed':10,'freshIsolatedCases':9,'dispositions':rows})
        print(json.dumps(totals),flush=True)
save(out/'PRESERVATION.json',{'v7':legacy,'v8':parent,'v8Evidence':ev8,'v8IndexSHA256':d8,
    'v9Evidence':ev9,'v9IndexSHA256':d9,'freshV9RemoteFilesChecked':14,
    'candidateLineage':{scope:{'source':entry[0],'parent':parent} for scope,entry in spec.items()},
    'v7AndV8CalibrationsPreserved':True,'IN06':{'isolatedOnly':ad['candidate'],'tree':ad['tree'],'reverifiedFiles':6},
    'carriedForward':{k:history[k] for k in ['CI10','PF11','LS1Exceptions','windowsFailureAndRetry']},
    'integratedTracks':False,'protectedBaselinePromoted':False,'M01':'UNQUALIFIED','wave16':'UNOPENED'})
for f in out.rglob('*'):
    if not f.is_file():continue
    data=f.read_bytes()
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[/\\](?:Users|BLOB-PARALLEL|My Drive))',data),f
    if f.suffix in ('.md','.json'):
        f.write_bytes(data.replace(b'\r\n',b'\n'))
    if f.suffix=='.md':
        for link in re.findall(r'\]\(([^()\n]+)\)',f.read_text(encoding='utf-8')):
            if '://' in link or link.endswith('index.json'):continue
            target=posixpath.normpath(posixpath.join(posixpath.dirname('v10/'+f.relative_to(out).as_posix()),link))
            if target.startswith('v10/'):assert (out/target.removeprefix('v10/')).is_file(),(f,link)
            else:g(v9/'publication','cat-file','-e',ev9+':'+base+target)
print('Exact trees, frozen evidence and both regression runs verified. PI08 blocked. FL-I02 qualified.')