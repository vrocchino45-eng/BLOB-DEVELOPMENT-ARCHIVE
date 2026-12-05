from pathlib import Path
import hashlib,sys
r=Path(sys.argv[1]); repo=r/'pi08'; protocol=r/'evidence/v17/pi08/FROZEN-REMOVAL.json'
assert hashlib.sha256(protocol.read_bytes()).hexdigest()==Path(str(protocol)+'.sha256').read_text().strip()
f=repo/'scripts/testPI08WaitingSite.mjs'
d=f.read_bytes().decode()
nl='\r\n' if d.count('\r\n')>d.count('\n')/2 else '\n'
def subst(old,new):
 global d
 old=old.replace('\n',nl); new=new.replace('\n',nl)
 assert d.count(old)==1,old
 d=d.replace(old,new,1)
subst("import { Vector3 } from 'three';","import { Vector3 } from 'three';\nimport { PlayerMovementController } from '../src/player/PlayerMovementController.js';")
subst("  .replace('flowExperiment, recipeDataSystem:', 'flowExperiment, waitingPocketTrial, recipeDataSystem:');",
"""  .replace('flowExperiment, recipeDataSystem:', 'flowExperiment, waitingPocketTrial, recipeDataSystem:')
  .replace('return { frame, route, targeting, radial, ledger, playerRoot, camera, step,',
    'return { frame, route, targeting, radial, ledger, playerRoot, camera, step, registry, setApproachStick(x, y) { pad.axes[0] = x; pad.axes[1] = y; },');""")
trial=(r/'v17-trial.txt').read_text(encoding='utf-8-sig').strip()
subst("after(() => {",trial+'\n\nafter(() => {')
f.write_bytes(d.encode())

