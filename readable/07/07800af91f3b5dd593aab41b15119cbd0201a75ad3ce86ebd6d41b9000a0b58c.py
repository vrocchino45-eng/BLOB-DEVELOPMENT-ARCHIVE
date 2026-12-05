from pathlib import Path
import json,sys
r=Path(sys.argv[1])
changes=json.loads("{\"src/routes/SiltPressureRouteSystem.js\":[[\"\\n/**\\n * HC-012A owns\",\"\\nconst NORMAL_SUPPORT_REFINED = Object.freeze({\\n  ...NORMAL_SUPPORT, revision: 'w15-v8-silt-normal-support-1', h: 0.0125,\\n  loads: Object.freeze([-4, -4, -4, -4, -5, 0]), freeLoads: Object.freeze([-4, -4, -4, -4])\\n});\\n\\n/**\\n * HC-012A owns\"],[\"    normalSupportExperiment = null }) {\\n    this.normalSupportExperiment = ['supported', 'free-control'].includes(normalSupportExperiment)\\n      ? { mode: normalSupportExperiment, pending: null, result: null, last: null, next: 0, retired: false } : null;\",\"    normalSupportExperiment = null, normalSupportStepSeconds = NORMAL_SUPPORT.h }) {\\n    const supportConfig = [NORMAL_SUPPORT, NORMAL_SUPPORT_REFINED].find(config => config.h === normalSupportStepSeconds);\\n    this.normalSupportExperiment = supportConfig && ['supported', 'free-control'].includes(normalSupportExperiment)\\n      ? { config: supportConfig, mode: normalSupportExperiment,\\n        pending: null, result: null, last: null, next: 0, retired: false } : null;\"],[\"    const config = NORMAL_SUPPORT;\",\"    const { config } = fixture;\"],[\"            ? NORMAL_SUPPORT.loads.length : NORMAL_SUPPORT.freeLoads.length);\",\"            ? supportFixture.config.loads.length : supportFixture.config.freeLoads.length);\"]],\"src/contact/SiltTrajectoryMemory.js\":[[\"    if (startGap === null || startGap > config.gap || startGap < -config.penetration) {\",\"    // A consecutive free-control step may start inside the one omitted surface.\\n    // This exception follows an accepted free step and never admits a support reaction.\\n    const continuingFreeControl = mode === 'free-control' && last?.mode === mode;\\n    if (startGap === null || startGap > config.gap || (!continuingFreeControl && startGap < -config.penetration)) {\"]]}")
for file,pairs in changes.items():
    path=r/file
    text=path.read_bytes()
    sep=b'\r\n' if b'\r\n' in text else b'\n'
    for a,b in pairs:
        a,b=(s.encode().replace(b'\n',sep) for s in (a,b))
        assert text.count(a)==1,file
        text=text.replace(a,b)
    path.write_bytes(text)