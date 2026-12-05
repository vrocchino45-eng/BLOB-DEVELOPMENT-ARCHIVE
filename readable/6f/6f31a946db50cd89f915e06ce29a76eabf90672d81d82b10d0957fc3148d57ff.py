from decimal import Decimal as D
from pathlib import Path
import hashlib, json, sys
r=Path(sys.argv[1]); p=r/'evidence/v15'; lab=p/'lab'
def read(path): return json.loads(path.read_text(encoding='utf-8-sig'),parse_float=D)
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
scope=read(lab/'SCOPE.json')
frozen=read(lab/'FROZEN-FIXTURE.json')
c=frozen['calibration']
assert sha(lab/'FROZEN-FIXTURE.json')==scope['fixtureSHA256']==(lab/'FROZEN-FIXTURE.json.sha256').read_text().strip()
prior=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V14'
spec=prior/'evidence/v14/fl-i02/REGULATOR-SPEC.md'
matrix=prior/'evidence/v14/fl-i02/ACCEPTANCE-MATRIX.md'
prior_receipt=read(prior/'evidence/PUBLICATION-RECEIPT.json')
assert sha(spec)==next(item['sha256'] for item in prior_receipt['files'] if item['path'].endswith('REGULATOR-SPEC.md'))
assert sha(matrix)==next(item['sha256'] for item in prior_receipt['files'] if item['path'].endswith('ACCEPTANCE-MATRIX.md'))
assert '0.075 E*** and rated output **1 E*/Ts** are test design targets requiring approval and calibration' in spec.read_text(encoding='utf-8')
prior_energy=r.parent/'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V13/evidence/v13/fl-i02/BOUNDED-ADMISSION.json'
admission=read(prior_energy)
assert admission['candidate']==frozen['authorities']['flI02V12']
assert admission['parent']==frozen['authorities']['flI02V10']
assert c['referenceIntervalTs']==D('0.0125')==admission['intervalTs']
assert c['residualToleranceE']==D('1e-10')==admission['accountingTolerance']
marks=sorted(D(mark)*c['energyQuantumE'] for mark in c['incomingMarksQ'])
assert marks==sorted(row['delivery'] for row in admission['profileCalibration'])
assert c['initialInventoryQ']==c['internalLossQ']==0 and c['interruptionIntervals']==8
assert c['capacityQ']*c['energyQuantumE']==D('0.200')
assert c['ratedRateQPerTs']*c['energyQuantumE']==D('1.000')
duration=c['interruptionIntervals']*c['referenceIntervalTs']
assert duration==D('0.100')==c['interruptionTs']
charge=sum(frozen['matrix']['matchedOutage']['offersQ'][:4])*c['energyQuantumE']
assert charge==D('0.100')==duration*c['ratedRateQPerTs']*c['energyQuantumE']
pinned=read(p/'PRESERVATION.json')
assert pinned['verifiedV14Files']==16 and pinned['sourceEvidence']==frozen['authorities']['v14']
result={'status':'COMPATIBLE','source':pinned['sourceEvidence'],'v14ContractSHA256':sha(spec),'v14AcceptanceSHA256':sha(matrix),
 'intervalTs':'0.0125','ratingEPerTs':'1.000','capacityE':'0.200','interruptionTs':'0.100',
 'interruptionIntervals':8,'chargedBeforeOutageE':'0.100','lossModel':'ideal zero',
 'sourceMarksE':[str(m) for m in marks],'toleranceE':'1e-10','v14CapacityDisposition':'0.075 E* was a provisional test target. v15 approves 0.200 E* for this new isolated fixture only.',
 'sourceBoundary':'Uses FL-I02 accepted-delivery magnitudes as separate synthetic input marks. Source driver begins at the isolated port; its budget is not the existing mounted FL-I02 upstream capacity.',
 'fixtureSHA256':sha(lab/'FROZEN-FIXTURE.json')}
(lab/'COMPATIBILITY.json').write_bytes((json.dumps(result,indent=2)+'\n').encode())
print(json.dumps(result))

