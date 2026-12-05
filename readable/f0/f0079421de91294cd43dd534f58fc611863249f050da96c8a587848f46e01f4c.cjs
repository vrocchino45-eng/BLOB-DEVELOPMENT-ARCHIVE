const fs = require('node:fs'), p = require('node:path'), cp = require('node:child_process');
const a = require('node:assert/strict'), h = require('node:crypto'), u = require('node:url');
const [rootArg, baseline, wrapperArg, hookArg, archivedResultArg] = process.argv.slice(2);
const root = p.resolve(rootArg), wrapper = p.resolve(wrapperArg), hook = p.resolve(hookArg);
const work = p.join(root, 'pf11-in05'), output = p.join(root, 'windows', 'pf11');
const digest = file => h.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const git = (...argv) => cp.execFileSync('git', ['--no-optional-locks', '-C', work, ...argv], {encoding:'utf8'}).trim();
a.equal(git('rev-parse','HEAD'), baseline);
a.equal(git('status','--porcelain=v1','-uall'), '');
a.equal(process.version,'v24.14.0');
a.ok(!fs.existsSync(output),output);
fs.mkdirSync(output,{recursive:true});
const prior = read(p.resolve(archivedResultArg));
const results = [];
const phases = [
 ['vite','script-start','vite-ready'],['browser','browser-request','browser-ready'],
 ['mainResponse','main-fetch-start','main-response-received'],['navigation','navigation-start','network-idle'],
 ['appProbe','network-idle','application-probe-ready'],
 ['mountReady','mount-replay-start','assertion-execution'],['assertions','assertion-execution','assertion-results']
];
for(const [pair,condition] of [['a','cold'],['a','warm'],['b','cold'],['b','warm']]) {
 const name = pair+'-'+condition, out = p.join(output,name), cache = p.join(output,'cache-'+pair);
 a.equal(fs.existsSync(cache),condition==='warm','Unexpected cache state for '+name);
 const env = {...process.env, NODE_OPTIONS:'--import='+u.pathToFileURL(hook).href, BLOB_PF11_CACHE:cache};
 const start = performance.now();
 const run = cp.spawnSync(process.execPath,[wrapper,out],{cwd:work,env,encoding:'utf8',timeout:270000,
   maxBuffer:16*1024*1024,windowsHide:true});
 const wallMs = performance.now()-start;
 fs.mkdirSync(out,{recursive:true});
 const stdout=(run.stdout??'')+(run.stderr??'')+(run.error?.message??'');
 fs.writeFileSync(p.join(out,'wrapper.log'),stdout);
 const log=p.join(out,'browser.log'), text=fs.existsSync(log)?fs.readFileSync(log,'utf8'):'';
 const stages=text.split(/\r?\n/).filter(line=>line.startsWith('[PF11]')).map(line=>JSON.parse(line.slice(6)));
 const byPhase=Object.fromEntries(stages.map(item=>[item.phase,item]));
 const timing=Object.fromEntries(phases.map(([phase,from,to])=>
  [phase,byPhase[from]&&byPhase[to]?byPhase[to].ms-byPhase[from].ms:null]));
 const summary=p.join(out,'summary.json'), status=fs.existsSync(summary)?read(summary):null;
 if(status){a.equal(status.source,baseline);a.equal(status.timeoutSeconds,240);a.equal(status.chromium,'151.0.7922.34');}
 const result={name,condition,exitCode:run.status,wrapperError:run.error?.code??null,
  verdict:status?.verdict??'WRAPPER_FAILURE',assertions:status?.assertions??0,timing,stages:stages.map(x=>x.phase),
  browser:status?.chromium??null,renderer:status?.webGLRendererOnSameLaunchFlags??null,wallMs,
  timeoutObserved:run.error?.code==='ETIMEDOUT'||/TimeoutError/.test(text+stdout)};
 fs.writeFileSync(p.join(out,'phase-summary.json'),JSON.stringify(result,null,2)+'\n');
 results.push(result);
 console.log(JSON.stringify(result));
}
const report={source:baseline,platform:process.platform,node:process.version,verdict:'INCONCLUSIVE',
 wrapperSHA256:digest(wrapper),hookSHA256:digest(hook),pins:{outerSeconds:270,scenarioSeconds:240,assertions:18,browser:'151.0.7922.34'},
 successful:results.filter(x=>x.exitCode===0&&x.assertions===18).length,results,
 earlierTimeout:prior.retainedOriginalTimeout,
 interpretation:'Two paired cold/warm Vite-cache comparisons with identical browser and route. Warm runs follow their cold seed, so cache reuse and run order are confounded. Node stage boundaries do not measure Chromium/GPU time. Preserve the original incident as inconclusive.'};
fs.writeFileSync(p.join(output,'PF11-v3.json'),JSON.stringify(report,null,2)+'\n');
a.equal(git('status','--porcelain=v1','-uall'),'');
console.log(JSON.stringify({successful:report.successful,total:results.length,verdict:report.verdict}));
