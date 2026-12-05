from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib, json, subprocess, urllib.request
r=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V13')
prior=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V12'
e=r/'evidence'; rev='f59042c109e19eb7b81d180f94515647419f7ec9'
repo='vrocchino45-eng/BLOB-HOST-CORE'
url='https://github.com/'+repo+'.git'
target='refs/heads/evidence/director-reviews'
dest='EVIDENCE/director/wave-15/v12'
def sha(b): return hashlib.sha256(b).hexdigest()
def git(path,*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(path),*args])
def save(path,data): path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def retrieve(rev,path):
    req=urllib.request.Request('https://raw.githubusercontent.com/'+repo+'/'+rev+'/'+path,headers={'User-Agent':'BLOB-W15v13-evidence'})
    with urllib.request.urlopen(req,timeout=25) as response:return response.read()
refs=git(prior/'publication','ls-remote','--refs',url)
assert dict((name,oid) for oid,name in (line.split() for line in refs.decode().splitlines()))[target]==rev
(e/'remote-before.txt').write_bytes(refs)
prefix=dest+'/'
local=prior/'evidence/v12'
index=retrieve(rev,prefix+'index.json')
assert index==(local/'index.json').read_bytes()
records=json.loads(index)['documents']
assert len(records)==27
def check(row):
    name=row['path']; b=retrieve(rev,prefix+name)
    assert len(b)==row['bytes'] and sha(b)==row['sha256'] and b==(local/name).read_bytes(),name
    return name
with ThreadPoolExecutor(max_workers=6) as pool:
    names=list(pool.map(check,records))
admissionPath='EVIDENCE/director/wave-15/v11/fl-i02/BOUNDED-ADMISSION.json'
admission=retrieve('9395b3647845a008885e79495883d8d7d6ad9441',admissionPath)
assert admission==(r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V11/evidence/v11/fl-i02/BOUNDED-ADMISSION.json').read_bytes()
assert json.loads(admission)['candidate']=='6445ed49828ad4ae18d5c398a02c2f1452263b73'
candidates={}
for scope in ('pi08','fl-i02'):
    manifest=json.loads((local/scope/'CANDIDATE-MANIFEST.json').read_bytes())
    p=prior/scope
    assert git(p,'rev-parse','HEAD','HEAD^','HEAD^{tree}').decode().split()==[manifest['source'],manifest['parent'],manifest['tree']]
    assert not git(p,'status','--porcelain=v1','-uall')
    checks={}
    for f in manifest['files']:
        name=f['path']
        blob=git(p,'cat-file','blob',manifest['source']+':'+name)
        assert sha(blob)==f['sha256'] and (p/name).read_bytes()==blob
        checks[name]=f['sha256']
    assert sha((local/scope/'CANDIDATE.patch').read_bytes())==manifest['patchSHA256']
    candidates[scope]=dict(candidate=manifest['source'], parent=manifest['parent'], tree=manifest['tree'], sourceSHA256=checks)
save(e/'v12-readback.json',dict(commit=rev,indexSHA256=sha(index),filesVerified=len(names)+1,
 candidates=candidates,v10Admission=dict(candidate=json.loads(admission)['candidate'],evidence='9395b3647845a008885e79495883d8d7d6ad9441',sha256=sha(admission))))
print('Fresh GitHub readback for all 28 v12 evidence files and v10 admission at v11; both v12 candidates exact')

