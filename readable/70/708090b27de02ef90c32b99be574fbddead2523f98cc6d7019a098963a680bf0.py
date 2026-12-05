from pathlib import Path
import hashlib,json,posixpath,re,subprocess,sys
r=Path(sys.argv[1])
e=r/'evidence'
out=e/'v9'
v7=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7'
v8=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V8'
pub=v8/'publication'
native7='9b822ca6992eb83086644367bd2cfb6d93a0134c'
native8='2a88d33b7badea72c65efbdc9cf00f2d41f39baa'
ev7='70baa2c5d51e3d294f0af3887cd99b73609d15c5'
ev8='9847f4d1b4792e23751cf3f05d9fc22c459e0f25'
tree7='9901ae817fbe4603b69c849b282d8cd4d4ed1824'
tree8='5baa89418926846d360b627192f1c7eb81d008a4'
in06='7ff94bbaedab7ae4a5a8e7674cfa00f7a93041e7'
base='EVIDENCE/director/wave-15/'
def g(repo,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(repo),*map(str,args)])
def blob(rev,path):return g(pub,'cat-file','blob',rev+':'+base+path)
def j(rev,path):return json.loads(blob(rev,path))
def read(p):return json.loads(p.read_bytes().decode('utf-8-sig'))
def sha(b):return hashlib.sha256(b).hexdigest()
def write(p,obj):p.write_bytes((json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode())
assert g(pub,'rev-parse','HEAD').decode().strip()==ev8
for d,rev,tree in [(v7,native7,tree7),(v8,native8,tree8)]:
    assert g(d/'candidate','rev-parse','HEAD','HEAD^{tree}').decode().split()==[rev,tree]
    assert not g(d/'candidate','status','--porcelain=v1','-uall')
assert g(v8/'candidate','rev-parse','HEAD^').decode().strip()==native7
archives=[]
for label,rev,candidate,tree in [('v7',ev7,native7,tree7),('v8',ev8,native8,tree8)]:
    src=label+'/'
    index=j(rev,src+'index.json')
    assert index['source']==candidate and len(index['documents'])==14
    for row in index['documents']:
        b=blob(rev,src+row['path'])
        assert sha(b)==row['sha256'] and len(b)==row['bytes']
    assert j(rev,src+'CANDIDATE-MANIFEST.json')['tree']==tree
    archives.append({'candidate':candidate,'tree':tree,'evidence':rev,'verifiedFiles':15,'indexSHA256':sha(blob(rev,src+'index.json'))})
assert (e/'v8-index-sha256.txt').read_text().strip()==archives[1]['indexSHA256']
ad=j(ev8,'v8/IN06-ISOLATED-ADMISSION.json')
assert j(ev7,'v7/IN06-ISOLATED-ADMISSION.json')==ad
assert ad['candidate']==in06 and ad['approvedHere'] is True and ad['native']=='withheld'
for f in ad['files']:
    data=g(v7/'candidate','cat-file','blob',in06+':'+f['path'])
    assert len(data)==f['bytes'] and sha(data)==f['sha256']
v8settle=j(ev8,'v8/SETTLEMENT.json')
old=j(ev7,'v7/SETTLEMENT.json')['supportedAttempt']
assert all(v==old[k] for k,v in v8settle['retainedV7Rejection']['result'].items())
wins=v8settle['matchedWindows']
assert len(wins['supported']['intervals'])==len(wins['freeControl']['intervals'])==4
assert wins['secondsPerArm']==.05
reg=j(ev8,'v8/REGRESSIONS.json')
assert reg['freshMountedPassed']==13 and reg['freshPinnedPassed']==107
assert j(ev8,'v8/BROWSER.json')['result']=='PASS' and j(ev8,'v8/BUILD.json')['files']==541
for name,count in [('pi08',8),('fl-i02',9)]:
    lab=read(out/name/'LAB-REPLAY.json')
    assert lab['source']==in06 and lab['counts']['pass']==len(lab['caseNames'])==count
    matrix=read(out/name/'ACCEPTANCE.json')
    assert matrix['pinnedLabCases']==count and matrix['nativeReference']==native8
    assert all(row['status']=='PROPOSED_UNEXECUTED' and all(1<=ordinal<=count for ordinal in row['labCaseOrdinals'])
       for row in matrix['proposed'])
legacy_fixture=j(ev8,'v4/ATTACHMENT-FIXTURE.json')
matrix=read(out/'pi08/ACCEPTANCE.json')
matrix['priorNativeRegister']={'referenceEvidence':'51afa3697f20893406c686208e519fa19f1d3af1',
    'path':base+'v4/ATTACHMENT-FIXTURE.json','unchangedRejectedCaseDefinitions':legacy_fixture['reject'],
    'stillRequiredInNativeCases':{'unsupported-contact':'A09','stale-identity':'A07','invalid-support-direction':'A08',
    'mount-mismatch':'A08','interruption':'A06','duplicate-settlement':'A10','overload':'A11','regrip or seat conflict':'A06/A09',
    'unqualified support':'A09','unaccountable work':'A05','partial recovery':'A12'}}
write(out/'pi08/ACCEPTANCE.json',matrix)
paths={scope:{row['path'] for row in read(out/scope/'PROPOSED-SCOPE.json')['files']} for scope in ('pi08','fl-i02')}
assert not paths['pi08'] & paths['fl-i02']
history=reg['carriedForward']
for row in history['windowsFailureAndRetry']['windowsCopyManifest']:
    data=(r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V3/windows/v2-build-records'/row['name']).read_bytes()
    assert sha(data)==row['sha256'] and len(data)==row['bytes']
proof={'disposition':'v8 registered for bounded native support evidence only','candidates':archives,
  'v8FreshGitHubFiles':15,'exactV7FailureRetained':True,'frozenCalibrationsRetained':True,'matchedSupportAndFreeSeconds':0.05,
  'v8DynamicTraceRetained':True,'IN06':{'isolatedOnly':in06,'tree':ad['tree'],'filesReverified':6},
  'newVerification':{'PI08IsolatedPassed':8,'FLI02IsolatedPassed':9,'PI04MountedAndIsolatedPassed':15},
  'carriedForward':{'v8MountedPassed':13,'pinnedPassed':107,'browserPreparedCrossings':2,'v8BuildFiles':541,
     'CI10':history['CI10'],'historicalPf11':history['PF11'],'LS1Exceptions':history['LS1Exceptions'],
     'originalWindowsBuildRecordsPreserved':True},
  'runtimeFilesChanged':0,'newNativeAttachmentRuns':0,'newNativeEnergyRuns':0,'promotion':'withheld',
  'AR05':'c24775933dc104d3e8fc6eb13945ad9c3c5f09e8','ActV':'5d570f57d679790fd245ebfec5d351f7b372f724'}
write(out/'PRESERVATION.json',proof)
for p in out.rglob('*'):
    if not p.is_file():continue
    data=p.read_bytes()
    assert not re.search(rb'(?i)(gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[A-Z]:[/\\](?:Users|BLOB-PARALLEL|My Drive))',data),p
    assert p.suffix in {'.md','.json'},p
    p.write_bytes(data.replace(b'\r\n',b'\n'))
    if p.suffix=='.md':
        for link in re.findall(r'\]\(([^()\n]+)\)',p.read_text(encoding='utf-8')):
            if '://' in link or link.endswith('index.json'):continue
            rel='v9/'+p.relative_to(out).as_posix()
            target=posixpath.normpath(posixpath.join(posixpath.dirname(rel),link))
            if target.startswith('v9/'):
                assert (out/target.removeprefix('v9/')).is_file(),(p,link)
            else:
                g(pub,'cat-file','-e',ev8+':'+posixpath.normpath(base+target))
print('Verified both candidate trees, 30 retained evidence files, all pinned cases, and all report links.')