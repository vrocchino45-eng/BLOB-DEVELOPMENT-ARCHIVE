from pathlib import Path
import sys
r=Path(sys.argv[1])
src=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V9/publish.py'
s=src.read_text(encoding='utf-8')
s=s.replace("src=e/'v9'","src=e/'v11'").replace("WAVE-15-V8/publication","WAVE-15-V10/publication")
s=s.replace("9847f4d1b4792e23751cf3f05d9fc22c459e0f25","1c956c992707dc3d5ea6695bad4b17d5d966385a")
s=s.replace("wave-15/v9","wave-15/v11").replace("'version':9","'version':11")
s=s.replace("for v,expect in zip(('V7','V8'),proof['candidates']):\n        legacy=r.parent/('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-'+v)/'candidate'\n        assert git(legacy,'rev-parse','HEAD','HEAD^{tree}').split()==[expect['candidate'],expect['tree']]",
 """for version,folder,key in [('V7','candidate','v7'),('V8','candidate','v8'),('V10','pi08','v10PI08'),('V10','fl-i02','v10FLI02')]:
        legacy=r.parent/('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-'+version)/folder
        assert git(legacy,'rev-parse','HEAD')==proof[key]""")
s=s.replace("assert len(files)==13","assert len(files)==19,sorted(files)")
s=s.replace("'source':proof['candidates'][1]['candidate']","'source':proof['v11Diagnostic']")
s=s.replace("'retainedV7':proof['candidates'][0]['candidate'],'outcome':'qualifications prepared; runtime authority unresolved',",
 """'retainedV7':proof['v7'],'retainedV8':proof['v8'],'outcome':{'PI08':'DIAGNOSTIC_REPRODUCED_DUAL_SUPPORT_BLOCKED','FL-I02':'EXACT_BOUNDED_ISOLATED_ADMISSION'},""")
s=s.replace("Wave 15 v9 qualification proposals","Wave 15 v11 contact diagnosis and isolated energy admission")
s=s.replace("BLOB-W15v9-evidence","BLOB-W15v11-evidence")
s=s.replace("import hashlib,json,shutil,subprocess,sys,urllib.request","import gzip,hashlib,json,os,shutil,subprocess,sys,urllib.request")
s=s.replace("for p,row in files.items():\n    req=urllib","downloaded={}\nfor p,row in files.items():\n    req=urllib")
key="    assert len(data)==row['bytes'] and sha(data)==row['sha256'],p\nassert recovery()==count"
assert key in s
s=s.replace(key,"""    assert len(data)==row['bytes'] and sha(data)==row['sha256'],p
    downloaded[p]=data
meta=json.loads(downloaded['pi08/CANDIDATE-MANIFEST.json'])
trace=json.loads(downloaded['pi08/CONTACT-WINDOWS.json'])
assert sha(gzip.decompress(downloaded['pi08/SYNCHRONIZED-TRACE.json.gz']))==trace['uncompressedSHA256']
ad=json.loads(downloaded['fl-i02/BOUNDED-ADMISSION.json'])
assert ad['candidate']==proof['v10FLI02'] and ad['status']=='DIRECTOR_APPROVED_BOUNDED_ISOLATED_ADMISSION'
assert meta['source']==proof['v11Diagnostic'] and meta['parent']==proof['v10PI08']
candidate=r/'pi08'
assert git(candidate,'rev-parse','HEAD','HEAD^').split()==[meta['source'],meta['parent']]
assert not git(candidate,'status','--porcelain=v1','-uall')
patch=r/'tmp/remote-v11.patch'
patch.write_bytes(downloaded['pi08/CANDIDATE.patch'])
assert sha(patch.read_bytes())==meta['patchSHA256']
env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp/verify-remote-v11.index')}
def mounted_git(*args):
    return subprocess.check_output(['git','--no-optional-locks','-C',str(candidate),*map(str,args)],env=env)
mounted_git('read-tree',meta['parent'])
mounted_git('apply','--unidiff-zero','--cached','--check',patch)
mounted_git('apply','--unidiff-zero','--cached',patch)
assert mounted_git('write-tree').decode().strip()==meta['tree']
for row in meta['files']:assert sha(mounted_git('show',':'+row['path']))==row['sha256']
assert recovery()==count
compare_refs(tip)""")
s=s.replace("'protectedRefsUnchanged':True,'recoveryFiles':count,'runtimeFilesChanged':0",
 "'protectedRefsUnchanged':True,'recoveryFiles':count,'runtimeFilesChanged':0,'remoteDiagnosticTree':meta['tree'],'energyCandidate':ad['candidate']")
(r/'publish.py').write_bytes(s.encode())