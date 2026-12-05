from pathlib import Path
import sys
r=Path(sys.argv[1])
s=(r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V10/publish.py').read_text(encoding='utf-8')
s=s.replace("src=e/'v10'","src=e/'v12'").replace("WAVE-15-V9/publication","WAVE-15-V11/publication")
s=s.replace("f8b8523b86a1ac056a067e56fe4aa9c22f9e2d4e","9395b3647845a008885e79495883d8d7d6ad9441")
s=s.replace("wave-15/v10","wave-15/v12").replace("'version':10","'version':12").replace("len(files)==24","len(files)==27")
s=s.replace('Wave 15 v10 independent qualification results','Wave 15 v12 dual support and energy control evidence').replace('BLOB-W15v10-evidence','BLOB-W15v12-evidence')
s=s.replace("'BLOCKED_NO_SIMULTANEOUS_ELIGIBILITY'","'ISOLATED_AUTHORITY_PASS_NATIVE_CONTACT_BLOCKED'")
s=s.replace("'PASS_BOUNDED_COMMISSIONED_NATIVE_FIXTURE'","'PASS_EQUAL_POTENTIAL_AND_VARIED_RESISTANCE'")
s=s.replace("==expected['parent']==proof['v8']","==expected['parent']").replace(".split()==[meta['source'],proof['v8']]",".split()==[meta['source'],expected['parent']]")
s=s.replace("isolated('read-tree',proof['v8'])","isolated('read-tree',expected['parent'])")
key="    assert git(original,'rev-parse','HEAD')==original_head"
assert key in s
s=s.replace(key,"""    for version,sub,which in [('V10','pi08','v10PI08'),('V10','fl-i02','v10FLI02'),('V11','pi08','v11Diagnostic')]:
        old=r.parent/('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-'+version)/sub
        assert git(old,'rev-parse','HEAD')==proof[which]
        assert not git(old,'status','--porcelain=v1','-uall')
"""+key)
(r/'publish.py').write_bytes(s.encode())