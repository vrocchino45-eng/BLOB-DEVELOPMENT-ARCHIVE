from pathlib import Path
import sys
r=Path(sys.argv[1])
v10=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V10'
s=(v10/'assemble.py').read_text(encoding='utf-8').split('for scope,settings in spec.items():')[0]
s=s.replace("out=e/'v10'","out=e/'v12'")
s=s.replace("v9=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V9'","v9=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V9'\nv11=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V11'\nev11='9395b3647845a008885e79495883d8d7d6ad9441'")
s=s.replace("assert d9==(e/'v9-index-sha256.txt').read_text().strip()","d11=pinned(v11,ev11,'v11')\nassert d11==(e/'v11-index-sha256.txt').read_text().strip()")
start=s.index('spec={')
end=s.index('oldlegacy=',start)
replacement="""spec={
 'pi08':('982934a9d2ec076436297a2d67cadd1564f06a09',
  ['scripts/testPI08NativeAttachment.mjs','src/contact/SiltTrajectoryMemory.js','src/routes/SiltPressureRouteSystem.js'],'pi08',13),
 'fl-i02':('dfaa970efa3900b58e2c142c206b76586dd34eee',
  ['scripts/testFLI02NativeEnergySettlement.mjs','src/world/RegionalTerritoryExpansion.js'],'fl-i02',13)}
parents={'pi08':'97f1fdd92867f580909584f640d9326d762bef35','fl-i02':'6445ed49828ad4ae18d5c398a02c2f1452263b73'}
frozen={scope:(out/scope/'CALIBRATION.json.sha256').read_text().strip() for scope in spec}
"""
s=s[:start]+replacement+s[end:]
s=s.replace("    rev,allow,key,count=settings","    rev,allow,key,count=settings\n    parent=parents[scope]")
s=s.replace("'candidate/w15-v10-'","'candidate/w15-v12-'")
(r/'assemble.py').write_bytes(s.encode())