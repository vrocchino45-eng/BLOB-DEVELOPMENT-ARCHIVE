from pathlib import Path
import hashlib,json,os,subprocess,sys
r=Path(sys.argv[1])
c=r/'candidate'
v6=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V6')
p=v6/'publication'
e=r/'evidence'
base='1d4e4c649723a10288dc18accd99a60cbaeb9d5a'
candidate='7ff94bbaedab7ae4a5a8e7674cfa00f7a93041e7'
previous='64fb770dc2032f0b12e956cbc29ac48b234365ca'
folder='EVIDENCE/director/wave-15/v6/'
def g(root,*args,env=None):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(root),*map(str,args)],env=env)
def blob(repo,revision,path):
    return g(repo,'cat-file','blob',revision+':'+path)
def sha(data):
    return hashlib.sha256(data).hexdigest()
def save(name,data):
    (e/name).write_bytes((json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode())
assert g(c,'rev-parse','HEAD').decode().strip()==base
index=json.loads(blob(p,previous,folder+'index.json'))
assert index['nativeReference']==base and index['IN06']==candidate
for row in index['documents']:
    content=blob(p,previous,folder+row['path'])
    assert len(content)==row['bytes'] and sha(content)==row['sha256']
ad=json.loads(blob(p,previous,folder+'IN06-DISPOSITION.json'))
assert ad['candidate']==candidate and len(ad['files'])==6 and ad['approvedHere']==False
assert g(c,'rev-parse',candidate+'^{tree}').decode().strip()==ad['tree']
assert g(c,'rev-list','--parents','-n','1',candidate).decode().split()[1:]==ad['parents']
assert all(g(c,'rev-parse',parent+'~2').decode().strip()==base for parent in ad['parents'])
for row in ad['files']:
    assert sha(blob(c,candidate,row['path']))==row['sha256']
    assert g(c,'rev-parse',candidate+':'+row['path']).decode().strip()==row['blob']
patch=(v6/'evidence/IN06-exact.patch').read_bytes()
assert sha(patch)==ad['patchSHA256']
isolated_index=r/'tmp/in06-verification.index'
env={**os.environ,'GIT_INDEX_FILE':str(isolated_index)}
g(c,'read-tree',base,env=env)
g(c,'apply','--cached','--check',v6/'evidence/IN06-exact.patch',env=env)
g(c,'apply','--cached',v6/'evidence/IN06-exact.patch',env=env)
assert g(c,'write-tree',env=env).decode().strip()==ad['tree']
ad.update(disposition='admitted for isolated laboratory qualification only',directorApproval='explicitly approved 2026-11-29',
          approvedHere=True,authorization='DIRECTOR-AUTHORIZATION.json',native='withheld',
          integrated='withheld',baselinePromotion='withheld',evidenceSupersedesDispositionAt=previous)
save('IN06-ISOLATED-ADMISSION.json',ad)
neg=blob(p,previous,folder+'ACCEPTANCE-MATRIX.json')
(e/'v6-ACCEPTANCE-MATRIX.json').write_bytes(neg)
save('PRECHECK.json',{'IN05':base,'v6':previous,'v6FilesVerified':len(index['documents'])+1,
 'IN06':candidate,'IN06SourceFilesVerified':6,'IN06ReconstructedTree':ad['tree'],
 'AR05':index['AR05'],'ActV':index['ActV'],'v6NegativePin':sha(neg),
 'frozenCalibration':(e/'CALIBRATION.sha256').read_text().strip()})
print('Verified all 16 v6 evidence files and reconstructed exact six-file IN06 tree. Isolated admission recorded.')