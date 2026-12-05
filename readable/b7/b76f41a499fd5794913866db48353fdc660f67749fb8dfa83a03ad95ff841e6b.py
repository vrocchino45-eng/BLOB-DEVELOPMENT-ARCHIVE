from pathlib import Path
import sys
r=Path(sys.argv[1])
old=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/publish.py').read_text(encoding='utf-8')
s=old.replace("src=e/'v7'","src=e/'v8'").replace("WAVE-15-V6/publication","WAVE-15-V7/publication")
s=s.replace("64fb770dc2032f0b12e956cbc29ac48b234365ca","70baa2c5d51e3d294f0af3887cd99b73609d15c5")
s=s.replace("wave-15/v7","wave-15/v8").replace("'version':7","'version':8").replace("BLOCKED_NATIVE_NORMAL_SWEEP","PASS_BOUNDED_MOUNTED_SUPPORT")
s=s.replace("Wave 15 v7 native support qualification","Wave 15 v8 native support qualification").replace("BLOB-W15v7-evidence","BLOB-W15v8-evidence")
s=s.replace("'--depth','1'","'--depth','2'").replace("['git','--no-optional-locks'","['git','-c','core.whitespace=cr-at-eol','--no-optional-locks'")
s=s.replace("    assert before==after","    tracker='refs/remotes/origin/evidence/director-reviews'\n    if tip!=parent and before.get(tracker)==parent and after.get(tracker)==tip:\n        before[tracker]=tip\n    assert before==after")
key="g(c,'read-tree',manifest['parent'],env=env)"
assert key in s
s=s.replace(key,"""prior_folder='EVIDENCE/director/wave-15/v7/'
prior_meta=json.loads(g(fresh,'cat-file','blob',parent+':'+prior_folder+'CANDIDATE-MANIFEST.json'))
assert prior_meta['source']==manifest['parent'] and prior_meta['parent']==manifest['IN05']
prior_patch=r/'tmp/remote-v7-candidate.patch'
prior_patch.write_bytes(g(fresh,'cat-file','blob',parent+':'+prior_folder+'CANDIDATE.patch'))
assert sha(prior_patch.read_bytes())==prior_meta['patchSHA256']
g(c,'read-tree',manifest['IN05'],env=env)
g(c,'apply','--unidiff-zero','--cached','--check',prior_patch,env=env)
g(c,'apply','--unidiff-zero','--cached',prior_patch,env=env)
assert g(c,'write-tree',env=env).decode().strip()==prior_meta['tree']""")
s=s.replace("'remotePatchReconstructedTree':manifest['tree']","'remoteV7ReconstructedTree':prior_meta['tree'],'remotePatchReconstructedTree':manifest['tree']")
key="    assert git(original,'rev-parse','HEAD')==original_head"
assert key in s
s=s.replace(key,"""    legacy=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/candidate'
    assert git(legacy,'rev-parse','HEAD')=='9b822ca6992eb83086644367bd2cfb6d93a0134c'
    assert not git(legacy,'status','--porcelain=v1','-uall')
    assert git(original,'rev-parse','HEAD')==original_head""")
(r/'publish.py').write_bytes(s.encode())