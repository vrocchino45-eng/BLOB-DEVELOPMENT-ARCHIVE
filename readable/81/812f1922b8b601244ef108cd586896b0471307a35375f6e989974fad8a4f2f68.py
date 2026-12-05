from pathlib import Path
import gzip,hashlib,json,os,posixpath,re,subprocess,sys
r=Path(sys.argv[1]); e=r/'evidence'; out=e/'v11'; p=out/'pi08'; c=r/'pi08'; q=e/'runs-pi08'
v8=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V8'
v10=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V10'
e10=v10/'evidence/v10'; oldpub=v10/'publication'
parent='6e80b570bf8318247910154c137e77b22b607f5c'
rev='97f1fdd92867f580909584f640d9326d762bef35'
ev10='1c956c992707dc3d5ea6695bad4b17d5d966385a'
base='EVIDENCE/director/wave-15/'
def git(repo,*args,env=None):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*map(str,args)],env=env)
def read(f):return json.loads(f.read_bytes().decode('utf-8-sig'))
def save(f,obj):f.write_bytes((json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode())
def sha(b):return hashlib.sha256(b).hexdigest()
def blob(repo,source,path):return git(repo,'cat-file','blob',source+':'+path)
assert git(c,'rev-parse','HEAD','HEAD^').decode().split()==[rev,parent]
assert not git(c,'status','--porcelain=v1','-uall')
file='scripts/testPI08NativeAttachment.mjs'
assert git(c,'diff','--name-only',parent,rev).decode().splitlines()==[file]
assert git(c,'rev-parse',parent+':src')==git(c,'rev-parse',rev+':src')
data=blob(c,rev,file)
assert (c/file).read_bytes()==data
patch=p/'CANDIDATE.patch'
patch.write_bytes(git(c,'diff','--binary','--full-index','--unified=0',parent,rev,'--',file))
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp/verify-v11.index')}
git(c,'read-tree',parent,env=env)
git(c,'apply','--unidiff-zero','--cached','--check',patch,env=env)
git(c,'apply','--unidiff-zero','--cached',patch,env=env)
tree=git(c,'rev-parse',rev+'^{tree}').decode().strip()
assert git(c,'write-tree',env=env).decode().strip()==tree
save(p/'CANDIDATE-MANIFEST.json',{'source':rev,'parent':parent,'tree':tree,'branch':'candidate/w15-v11-pi08',
  'patch':'CANDIDATE.patch','apply':'git apply --unidiff-zero CANDIDATE.patch','patchSHA256':sha(patch.read_bytes()),
  'files':[{'path':file,'sha256':sha(data),'bytes':len(data),'gitBlob':git(c,'rev-parse',rev+':'+file).decode().strip()}],
  'runtimeSourceChanges':0})
trace=(e/'synchronized-committed.json').read_bytes()
assert trace==(e/'synchronized.json').read_bytes()==gzip.decompress((p/'SYNCHRONIZED-TRACE.json.gz').read_bytes())
windows=read(p/'CONTACT-WINDOWS.json')
assert sha(trace)==windows['uncompressedSHA256']
assert [row['bothScopedSamples'] for row in windows['launches']]==[122,122]
assert windows['actualSupportIntervals']==0
oldcases=read(e10/'pi08/ACCEPTANCE.json')
save(p/'ACCEPTANCE.json',{'source':rev,'retainedV10':oldcases,'runtimeAuthorityGate':'BLOCKED_SINGLETON',
     'v10DiagnosticReplay':'PASS_EXACT_BOTH_ORDERS','newConfigurationFrozen':False,'newConfigurationRun':False,
     'approvedSupportIntervalsRequired':4,'dualSupportIntervalsExecuted':0,'persistentAttachmentExecuted':False})
tests=read(q/'regression-results.json')
assert all(row['passed'] for row in tests.values())
assert tests['FOCUSED']['counts']['pass']==2 and tests['V8-SUPPORT']['counts']['pass']==13 and tests['PI04-MOUNTED']['counts']['pass']==15
assert sum(tests[n]['counts']['pass'] for n in ('PI03-PI04','F1-B5-CH02','T1-return-Hub','PI07-reference','IN06-isolated'))==107
s=(q/'V8-SUPPORT.tap').read_text(encoding='utf-8')
pre='# LEGACY '
actual=[json.loads(line.removeprefix(pre)) for line in s.splitlines() if line.startswith(pre)]
assert actual==[read(v8/'evidence/v8/SETTLEMENT.json')['retainedV7Rejection']['result']]
assert all(row['custody']['totalMass']==8 and row['beforeAndAfterReceiptHashEqual'] for row in read(q/'pi04-mount.json')['mounted'])
tap=(q/'FOCUSED.tap').read_text(encoding='utf-8')
assert '# pass 2' in tap and '# fail 0' in tap
(p/'FOCUSED.tap').write_bytes(tap.encode())
save(p/'REGRESSIONS.json',{'source':rev,'freshDiagnosticPasses':2,'v8SupportPasses':13,'pinnedPasses':107,'separatePI04Passes':15,
    'Q8Witnesses':True,'original25msRejectionReproduced':True,'allFreshResults':tests,'byteIdenticalCommittedTrace':True})
b=read(q/'build-result.json'); assert b['source']==rev and b['exit']==0 and b['files']==541
save(p/'BUILD.json',{**b,'verdict':'PASS','rawLogSHA256':sha((q/'production-build.log').read_bytes())})
bp=q/'foundation-journey/summary.json'; br=read(bp); m,j=br['movement'],br['journey']
assert br['source']==rev and br['verdict']=='PASS' and not br['errors'] and m['pass'] and j['pass'] and j['staged']
assert abs(m['simulatedSeconds']-90)<1e-7 and m['movementInputs']==1800 and m['longestStop']<1
cross=[(x['from'],x['to']) for x in j['transitions']]
assert cross==[('CELL_MEMBRANE_NURSERY_001','CELL_SCAR_FLOW_FOLD_001'),('CELL_SCAR_FLOW_FOLD_001','CELL_SIGNAL_CHORUS_NERVE_001')]
save(p/'BROWSER.json',{'source':rev,'verdict':'PASS','classification':br['classification'],'movement':m,
    'stagedCrossings':cross,'rawSummarySHA256':sha(bp.read_bytes()),
    'harnessSHA256':'fbf32eb656e0ec1233063dd6464eff38e624665d654375a57b9ad0d119c81533'})
idx=(e10/'index.json').read_bytes()
assert sha(idx)==(e/'v10-index-sha256.txt').read_text().strip()
assert len(json.loads(idx)['documents'])+1==25
for row in json.loads(idx)['documents']:
    data=blob(oldpub,ev10,base+'v10/'+row['path'])
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
pres=read(e10/'PRESERVATION.json')
history=pres['carriedForward']
for row in history['windowsFailureAndRetry']['windowsCopyManifest']:
    data=(r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V3/windows/v2-build-records'/row['name']).read_bytes()
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
save(out/'PRESERVATION.json',{'v7':pres['v7'],'v8':pres['v8'],'v10PI08':parent,
    'v10FLI02':pres['candidateLineage']['fl-i02']['source'],'v10Evidence':ev10,
    'v10GitHubFilesVerified':25,'v10IndexSHA256':sha(idx),'v11Diagnostic':rev,
    'runtimeFilesChanged':0,'bothOriginalBlockersRetained':True,'energyFreshTestRuns':0,
    'IN06':pres['IN06'],'carriedForward':history,
    'protectedBaselinePromoted':False,'crossTrackIntegrated':False,'M01':'UNQUALIFIED','wave16':'UNOPENED'})
for f in out.rglob('*'):
    if not f.is_file():continue
    data=f.read_bytes()
    if f.suffix=='.gz':data=gzip.decompress(data)
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[/\\](?:Users|BLOB-PARALLEL|My Drive))',data),f
    if f.suffix=='.md':
        for link in re.findall(r'\]\(([^()\n]+)\)',data.decode()):
            if '://' in link or link.endswith('index.json'):continue
            target=posixpath.normpath(posixpath.join(posixpath.dirname('v11/'+f.relative_to(out).as_posix()),link))
            if target.startswith('v11/'):assert (out/target.removeprefix('v11/')).is_file(),(f,link)
            else:git(oldpub,'cat-file','-e',ev10+':'+base+target)
print('Exact diagnostic tree',tree,'all fresh regression/build/browser gates passed; full trace verified byte-for-byte.')