const fs=require('fs'),p=require('path'),a=require('assert/strict');
const root=__dirname.replaceAll('\\','/'), prev=root.replace('WAVE-15','WAVE-14'), e=p.join(root,'evidence');
const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const names=(file)=>fs.readFileSync(p.join(prev,file),'utf8');
let hook=names('evidence/PF10-stage-hooks.mjs').replaceAll('PF10','PF11');
const place="    replace('await server.listen();const port=',";
a.ok(hook.includes(place));
const extra=[
  "    replace(\"const response=await route.fetch();await route.fulfill({response,body:(await response.text())\",",
  "      phase('main-fetch-start')+\"const response=await route.fetch();\"+phase('main-response-received')+\"await route.fulfill({response,body:(await response.text())\");",
].join('\n')+'\n';
hook=hook.replace(place,extra+place);
fs.writeFileSync(p.join(e,'PF11-stage-hooks.mjs'),hook,{flag:'wx'});
let driver=names('run-pf10.cjs').replace(/^const q=.*?;\r?\n/,'const q='+JSON.stringify(q)+';\n')
 .replaceAll('PF10','PF11').replaceAll("'pf10'","'pf11'").replaceAll("+'/pf10'","+'/pf11'")
 .replaceAll("+'/ci08/scripts/","+'/ci09/scripts/").replaceAll("q.base,original:start","q.base,original:start")
 .replace("const start=JSON.parse(fs.readFileSync(e('preflight.json'))).c01;","const start=JSON.parse(fs.readFileSync(p.join(q.prev,'evidence','PF10-timings.json'))).original;")
 .replace("['warm-seed','warm-shared',true],['cold-a','cold-a',true],['warm-a','warm-shared',true],\n  ['cold-b','cold-b',true],['warm-b','warm-shared',true]","['warm-seed','warm-shared',true],['warm-a','warm-shared',true],['warm-b','warm-shared',true],['warm-c','warm-shared',true]");
a.ok(driver.includes("['warm-c'"));a.ok(driver.includes("'/pf11'"));a.ok(driver.includes("'/ci09/scripts/"));
fs.writeFileSync(p.join(root,'run-pf11.cjs'),driver,{flag:'wx'});