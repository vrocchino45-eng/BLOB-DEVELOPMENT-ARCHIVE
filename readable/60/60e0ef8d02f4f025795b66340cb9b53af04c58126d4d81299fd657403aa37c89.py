from pathlib import Path
from datetime import datetime,timezone
import hashlib,json,sys
r=Path(sys.argv[1])
e=r/'evidence'
v7=Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/evidence')
before=(v7/'CALIBRATION.json').read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(before)==(v7/'CALIBRATION.sha256').read_text().strip()=='e48a39a42c027c2f062d4903222f619162a4d3cefd92801525366cade71b70c2'
cal=json.loads(before)
def freeze(name,data):
    path=e/name
    with path.open('xb') as f:f.write((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
    return sha(path.read_bytes())
auth={'disposition':'APPROVED FOR EXECUTION','source':'Explicit Director authorization in the Wave 15 v8 request',
 'parentCandidate':'9b822ca6992eb83086644367bd2cfb6d93a0134c','approvedStepSeconds':0.0125,'minimumConsecutiveIntervals':4,
 'minimumSustainedSeconds':0.05,'sameNormalSweepAndMechanicalTolerances':True,'runtimeAllowlist':['src/routes/SiltPressureRouteSystem.js',
 'src/contact/SiltTrajectoryMemory.js','scripts/testW15SiltNormalSupport.mjs'],'globalClockChangesAuthorized':False,
 'persistentAttachmentClosureOrCalibratedEnergyAuthorized':False,'protectedBaselinePromotionAuthorized':False}
auth_hash=freeze('DIRECTOR-AUTHORIZATION.json',auth)
cal['revision']='w15-v8-silt-normal-support-1'
cal['sourceV7']={'candidate':auth['parentCandidate'],'evidence':'70baa2c5d51e3d294f0af3887cd99b73609d15c5',
 'frozenCalibrationSHA256':sha(before)}
cal['sourceClock']={'planner':'src/core/BoundedSimulationCatchUp.js buildBoundedSimulationSteps',
 'schedule':'Default planner admits a single 0.0125 Ts step. GameRuntime publishes runtimeSimulationSubstepSeconds and the step identity before SystemRegistry.update. The mounted test uses the same planner and existing registry order.',
 'route':'src/routes/SiltPressureRouteSystem.js advanceSiltTrajectories/authenticated step',
 'trajectory':'src/contact/SiltTrajectoryMemory.js existing microstep maximum 0.025 Ts admits the entire 0.0125 Ts interval.',
 'sourceChangesToClock':False}
cal['calibration'].update(stepSeconds=0.0125, loadSchedule=[-4,-4,-4,-4,-5,0],freeControlSchedule=[-4,-4,-4,-4],
 minimumConsecutiveIntervals=4,minimumSustainedSeconds=0.05,
 direction='Inward force along the actual start outward-normal axis of each interval. Zero separately unloads after the four-interval comparison and bounded load change.',
 start='Identical mounted PI03 procedure and ingress with subsequent identical 12.5 ms native simulation steps. Reevaluate the authored normal at every start and end. The free control omits the same support surface solely for this specimen over the four-step comparison; continued free motion may enter the omitted surface.',
 loadJustification='Keep the v7 force calibration of -4 and -5 Mr Lw/Ts^2 and the same impulse integration. No change to native drive, contact geometry or tolerances.',
 accounting='Measure signed vector impulse separately for native drive, load and reaction. Kinetic and midpoint terms and actual accepted displacement use the existing v7 discrete accounting. Convert only within the draft NF02 fixture dimensions.')
cal['intervalExpectations']={'referenceMassMr':1,'atMinus4':{'signedImpulse':-0.05,'incrementalFreeNormalVelocity':-0.05,
 'incrementalFreeNormalDisplacementAtSameNativeTrial':-0.000625},'atMinus5':{'signedImpulse':-0.0625,'incrementalFreeNormalVelocity':-0.0625,
 'incrementalFreeNormalDisplacementAtSameNativeTrial':-0.00078125},'comparison':'First 4 x 0.0125 Ts in both arms. Integrate actual rotated impulse vectors and accepted step displacements. Do not scale the 25 ms trajectory or sum force magnitudes as a vector.',
 'sweep':'Check actual accepted endpoint normal against the start normal at every supported interval using the same cosine >= 0.995.',
 'cumulative':'Sum native, load and reaction impulses, work terms and displacements, and reconcile against endpoint momentum, displacement and kinetic change. Momentum and reconciled work use the original 1e-10 tolerances.',
 'legacyRegression':'An independent 25 ms fixture must still reject at frame 266/0/0 with the exact v7 sweep values and zero support settlements.'}
cal['directorAuthorizationSHA256']=auth_hash
cal['frozenUTC']=datetime.now(timezone.utc).isoformat()
new=freeze('CALIBRATION.json',cal)
(e/'CALIBRATION.sha256').write_text(new,encoding='ascii')
print(new)