import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const [repo, out] = process.argv.slice(2);
const actual = execFileSync('git', ['--no-optional-locks','-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.equal(actual,'1d4e4c649723a10288dc18accd99a60cbaeb9d5a');
assert.equal(execFileSync('git',['--no-optional-locks','-C',repo,'status','--porcelain','-uno'],{encoding:'utf8'}).trim(),'');
const require = createRequire(path.join(repo,'package.json'));
const { createServer } = await import(pathToFileURL(require.resolve('vite')).href);
const { chromium } = require('./BLOB_BOT_SERIES1/node_modules/playwright');
await mkdir(out);
const launchFlags = ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'];
const report = { source:actual, tool:{node:process.version,playwright:'1.62.1',vite:'7.1.0'},
  profile:{freshContext:true,headless:true,viewport:[960,540],deviceScaleFactor:1,launchFlags,experimentalFlags:[],video:false,
    mode:'ordinary dev build with telemetry reads, no in-game debug probes, fixture seeding or timed capture'},
  runs:[], pageErrors:[] };
const begin = performance.now();
let server, browser;
const mark = name => (report[name+'Ms'] = performance.now()-begin);
try {
  server = await createServer({root:repo,cacheDir:path.join(out,'vite-cache'),logLevel:'warn',server:{host:'127.0.0.1',port:0,hmr:false}});
  await server.listen();
  mark('viteReady');
  browser = await chromium.launch({headless:true,args:launchFlags});
  report.tool.chromium = browser.version();
  mark('browserReady');
  const context = await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
  const page = await context.newPage();
  page.on('pageerror',error=>report.pageErrors.push(error.message));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/',{waitUntil:'domcontentloaded',timeout:60000});
  mark('domReady');
  await page.waitForFunction(()=>typeof window.BLOB_TELEMETRY?.getSession==='function'
    && document.querySelector('canvas'), null, {timeout:60000});
  mark('appProbeReady');
  report.webgl = await page.evaluate(()=>{
    const c = document.querySelector('canvas');
    const gl = c.getContext('webgl2');
    const id = gl?.getExtension('WEBGL_debug_renderer_info');
    return { drawingBuffer:[c.width,c.height], vendor:id?gl.getParameter(id.UNMASKED_VENDOR_WEBGL):null,
      renderer:id?gl.getParameter(id.UNMASKED_RENDERER_WEBGL):null, visible:!document.hidden, focused:document.hasFocus() };
  });
  const readTruth = () => page.evaluate(() => {const e=window.BLOB_TELEMETRY.getSession();
    return {truth:e.developerTruth.frameTruth,buildId:e.session.buildId,samples:e.movementSamples.length,events:e.events.length};});
  const perf = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics
    .filter(row=>['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration','JSHeapUsedSize','JSHeapTotalSize'].includes(row.name))
    .map(row=>[row.name,row.value]));
  await page.waitForTimeout(4000);
  for (const mode of ['neutral','ordinary-keyboard']) {
    const snapshot=await readTruth();
    const before = await perf();
    const channel = await page.evaluateHandle(() => {
      const state = { last:null, buffer:[], active:true };
      function sample(t) {
        if (!state.active) return;
        if (state.last!==null) state.buffer.push(t-state.last);
        state.last=t;
        if (state.buffer.length<4096) requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
      return state;
    });
    if (mode==='neutral') await page.waitForTimeout(24000);
    else {
      for (let round=0;round<6;round++) for (const key of ['w','d','s','a']) {
        await page.keyboard.down(key);
        await page.waitForTimeout(1000);
        await page.keyboard.up(key);
      }
    }
    const raf = await channel.evaluate(state=>{state.active=false;return state.buffer;});
    await channel.dispose();
    const after=await perf();
    const final=await readTruth();
    const edge=snapshot.truth?.windows?.at(-1)?.lastFrame ?? 0;
    const selected=final.truth.windows.slice(0,-1).filter(w=>w.firstFrame>edge);
    const p=(arr,q)=>arr.length?[...arr].sort((a,b)=>a-b)[Math.ceil(arr.length*q)-1]:null;
    report.runs.push({ mode, start:snapshot.truth.total, end:final.truth.total, decision:'retain fully contained observer windows',
      before,after,observerWindows:selected,movementAndEventCounts:[snapshot.samples,final.samples,snapshot.events,final.events],
      raf:{samples:raf.length,p50:p(raf,.50),p95:p(raf,.95),p99:p(raf,.99),max:Math.max(...raf),source:'separate browser RAF observer'},
      buildId:final.buildId });
  }
  report.result='measured-limited-surface-only';
} catch(error) {
  report.result='unavailable';
  report.error=error.message;
  process.exitCode=1;
} finally {
  await browser?.close().catch(()=>{});
  await server?.close().catch(()=>{});
  await writeFile(path.join(out,'TIMINGS.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({result:report.result,renderer:report.webgl?.renderer,runs:report.runs.map(r=>[r.mode,r.raf,r.observerWindows.length]), error:report.error,pageErrors:report.pageErrors}));
}
