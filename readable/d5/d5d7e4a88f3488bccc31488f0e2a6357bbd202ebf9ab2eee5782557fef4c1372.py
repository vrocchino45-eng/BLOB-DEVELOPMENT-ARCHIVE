from pathlib import Path
import sys
r=Path(sys.argv[1])
p=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V9/publish.py'
s=p.read_text(encoding='utf-8')
s=s.replace("src=e/'v9'","src=e/'v10'").replace("WAVE-15-V8/publication","WAVE-15-V9/publication")
s=s.replace("9847f4d1b4792e23751cf3f05d9fc22c459e0f25","f8b8523b86a1ac056a067e56fe4aa9c22f9e2d4e")
s=s.replace("wave-15/v9","wave-15/v10").replace("'version':9","'version':10")
s=s.replace("and proof['runtimeFilesChanged']==0","and proof['integratedTracks'] is False and proof['protectedBaselinePromoted'] is False")
s=s.replace("for v,expect in zip(('V7','V8'),proof['candidates']):","for v,key in [('V7','v7'),('V8','v8')]:")
s=s.replace("assert git(legacy,'rev-parse','HEAD','HEAD^{tree}').split()==[expect['candidate'],expect['tree']]","assert git(legacy,'rev-parse','HEAD')==proof[key]")
s=s.replace("assert len(files)==13","assert len(files)==24")
s=s.replace("'source':proof['candidates'][1]['candidate']","'source':proof['v8']")
s=s.replace("'retainedV7':proof['candidates'][0]['candidate'],'outcome':'qualifications prepared; runtime authority unresolved',",
  "'retainedV7':proof['v7'],'candidates':proof['candidateLineage'],'outcome':{'PI08':'BLOCKED_NO_SIMULTANEOUS_ELIGIBILITY','FL-I02':'PASS_BOUNDED_COMMISSIONED_NATIVE_FIXTURE'},")
s=s.replace("'productionFilesChanged':0","'evidenceCommitProductionFilesChanged':0")
s=s.replace("Wave 15 v9 qualification proposals","Wave 15 v10 independent qualification results").replace("BLOB-W15v9-evidence","BLOB-W15v10-evidence")
s=s.replace("['git','--no-optional-locks'","['git','-c','core.whitespace=cr-at-eol','--no-optional-locks'")
s=s.replace("import hashlib,json,shutil,subprocess,sys,urllib.request","import hashlib,json,os,shutil,subprocess,sys,urllib.request")
key="for p,row in files.items():\n    req=urllib"
assert key in s
s=s.replace(key,"remote_bytes={}\n"+key)
key="    assert len(data)==row['bytes'] and sha(data)==row['sha256'],p\nassert recovery()==count"
assert key in s
s=s.replace(key,"""    assert len(data)==row['bytes'] and sha(data)==row['sha256'],p
    remote_bytes[p]=data
trees={}
for scope,expected in proof['candidateLineage'].items():
    meta=json.loads(remote_bytes[scope+'/CANDIDATE-MANIFEST.json'])
    assert meta['source']==expected['source'] and meta['parent']==expected['parent']==proof['v8']
    candidate=r/scope
    assert git(candidate,'rev-parse','HEAD','HEAD^').split()==[meta['source'],proof['v8']]
    assert not git(candidate,'status','--porcelain=v1','-uall')
    patch=r/'tmp'/('download-'+scope+'.patch')
    patch.write_bytes(remote_bytes[scope+'/CANDIDATE.patch'])
    assert sha(patch.read_bytes())==meta['patchSHA256']
    env={**os.environ,'GIT_INDEX_FILE':str(r/'tmp'/('remote-'+scope+'.index'))}
    def isolated(*args):
        return subprocess.check_output(['git','-c','core.whitespace=cr-at-eol','--no-optional-locks','-C',str(candidate),*map(str,args)],env=env)
    isolated('read-tree',proof['v8'])
    isolated('apply','--unidiff-zero','--cached','--check',patch)
    isolated('apply','--unidiff-zero','--cached',patch)
    assert isolated('write-tree').decode().strip()==meta['tree']
    for f in meta['files']:
        assert sha(isolated('show',':'+f['path']))==f['sha256']
    trees[scope]=meta['tree']
assert recovery()==count
compare_refs(tip)""")
s=s.replace("'protectedRefsUnchanged':True,'recoveryFiles':count,'runtimeFilesChanged':0",
  "'protectedRefsUnchanged':True,'recoveryFiles':count,'evidenceCommitProductionFilesChanged':0,'remoteReconstructedTrees':trees,'candidateBranchesPushed':False")
(r/'publish.py').write_bytes(s.encode())