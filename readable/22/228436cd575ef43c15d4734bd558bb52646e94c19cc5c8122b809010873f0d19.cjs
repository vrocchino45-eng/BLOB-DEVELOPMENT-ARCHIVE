const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"462f1278ea069b41b4c0216335f4bb9363ee38af","pi03":"1c86d1f5a2466e218bc667d4a969a24d2be08797","dl":"bd8622941baac6fc74cc09f47438d205862bb053","prior":"fca9ae3af6bdbd7a2ed26984091251308c0f591b","uiSha":"c68944ae723976273d5f2577c4d6c48d529c7362","uiRev":"133c979aa0fd420eeede40d51df55c7bda668663","ci03":"c8c9136f4f4d2387a1f02f71c88908f1c5f4a65b","chromium":"bdbabf733c40fa36cbd44b2e9c7eb3472dd7b97d","baseline":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","oldEvidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/evidence","uiOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ui","ciOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","pinBrowser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","w7":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","evidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/evidence","runtime":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/runtime","ui":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ui","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci","publication":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/publication","tmp":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/tmp","npm-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/npm-cache","vite-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/vite-cache","architecture":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/architecture","prevPub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence/wave08-published/fresh-remote/EVIDENCE/director/wave-08/v1","ci04":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04","runtimeHead":"18c891838a1e8710e32c550b936341e42466cbe1","ciFinal":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04-final","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","maint":"2ced7acdb5a3f6a30629c0a824e97890abcc52b8","reg":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","blue":"docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md","ciHead":"e6688a95d3e2bcb04dd098a40743b84764c49307","repoDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/pi04","combined":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/in02","uiWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ui04","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/publication","dHead":"18491dcdd608d5e06868a7da573de106ba25647d","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ci05"};
const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict');
function edit(path, replacements, at=q.uiWork){
 const file=p.join(at,path),old=fs.readFileSync(file,'utf8'),windows=old.includes('\r\n');
 let value=old.replace(/\r\n/g,'\n');
 for(const [before,after] of replacements){a.ok(value.includes(before),path+' missing '+before);value=value.replace(before,after);}
 fs.writeFileSync(file,windows?value.replace(/\n/g,'\r\n'):value);
}
edit('src/ui/PlaytestHudSystem.js',[
 ["    const flowLine = siltFlowLabelsOpen && inSiltFlowWorld(frameState)\n      ? describeSiltFlow(frameState.coreFlow, currentShelfDelivery(frameState)) : '';",
  "    const showSiltFlow = siltFlowLabelsOpen && inSiltFlowWorld(frameState);\n    const shelfDelivery = showSiltFlow ? currentShelfDelivery(frameState) : null;\n    const flowLine = showSiltFlow ? describeSiltFlow(frameState.coreFlow, shelfDelivery) : '';"],
 ["      cascade, freshConsequence\n    })", "      cascade, freshConsequence, shelfDelivery\n    })"]
]);
edit('src/ui/ContextualWorldLabels.js',[
 ["{ action, targetLabel, cascade, freshConsequence })", "{ action, targetLabel, cascade, freshConsequence, shelfDelivery })"],
 ["  if (blockedFlow) return { tier: 'instruction', text: blockedFlow };\n  if (flow?.overloaded && flow.result?.acceptedCurrent01 > 0) {",
  "  if (blockedFlow) return { tier: 'instruction', text: blockedFlow };\n  const acceptedFlow = shelfDelivery === undefined\n    ? (flow?.result?.acceptedCurrent01 > 0 ? flow.result : null) : shelfDelivery;\n  if (flow?.overloaded && acceptedFlow) {"],
 ["  if (flow?.result?.acceptedCurrent01 > 0) return {\n    tier: 'interaction', text: flow.result.resistance01 > 0",
  "  if (flow && acceptedFlow) return {\n    tier: 'interaction', text: acceptedFlow.resistance01 > 0"]
]);
edit('scripts/testUI04ShelfInformation.mjs',[
 ["    quickLookInspector: { coreLabelsEnabled: true },","    quickLookInspector: { coreLabelsEnabled: true },\n    siltPressureRoute: { active: true },"],
 ["  const read = () => hud.resolveHudState(frame, true).flowLine;\n  return { frame, read };",
  "  const read = () => hud.resolveHudState(frame, true).flowLine;\n  const context = () => hud.resolveHudState(frame,true).contextualLabel?.text;\n  return { frame, read, context };"],
 ["  const { frame, read } = fixture();\n  frame.playerInformation = projectPlayerInformation(frame);\n  assert.equal(frame.playerInformation.accepted.flow.actualRecipient, receiverId);",
  "  const { frame, read, context } = fixture();\n  frame.playerInformation = projectPlayerInformation(frame);\n  assert.equal(frame.playerInformation.accepted.flow.actualRecipient, receiverId);"],
 ["  assert.equal(read(), text);\n  assert.equal(frame.coreFlow.result.after.imprint, 0.1);",
  "  assert.equal(read(), text);\n  assert.equal(context(), 'Shelf · current accepted, resistance felt');\n  assert.equal(frame.coreFlow.result.after.imprint, 0.1);"],
 ["  const { frame, read } = fixture();\n  frame.playerInformation = projectPlayerInformation(frame);\n  frame.coreFlow.actionSequence = 5;",
  "  const { frame, read, context } = fixture();\n  frame.playerInformation = projectPlayerInformation(frame);\n  frame.coreFlow.actionSequence = 5;"],
 ["  frame.firstSliceRuntimeMount.mountSequence++;\n  assert.doesNotMatch(read(), /Current accepted/);",
  "  frame.firstSliceRuntimeMount.mountSequence++;\n  assert.doesNotMatch(read(), /Current accepted/);\n  assert.doesNotMatch(context() ?? '', /current accepted/);"]
]);
const browser=fs.readFileSync(p.join(q.evidence,'UI04-browser-verified.mjs'),'utf8');
const final=browser.replace('r.playtestHudSystem.flowEl?.textContent','r.playtestHudSystem.objectiveEl?.textContent')
 .replace('assert.match(active.text,/Current accepted|Overload · current limited/);','assert.match(active.text,/current accepted|current limited/i);')
 .replace("assert.doesNotMatch(variations.oldMount,/Current accepted/);","assert.doesNotMatch(variations.oldMount,/Current accepted|current limited/i);")
 .replace("scope:'Native accepted receiver and DOM. Interruption/read-model variants applied to presentation-only readback of the same mounted browser frame.'",
  "scope:'Native mounted owner delivery and rendered contextual primary instruction. Interruption/read-model variants applied to presentation-only readback of the same accepted frame.'");
fs.writeFileSync(p.join(q.evidence,'UI04-browser-complete.mjs'),final,{flag:'wx'});
