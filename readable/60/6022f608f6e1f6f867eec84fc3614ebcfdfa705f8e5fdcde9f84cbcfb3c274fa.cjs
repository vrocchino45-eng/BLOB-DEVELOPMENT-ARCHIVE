const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const e=(...n)=>p.join(q.root,'evidence',...n), dir=n=>p.join(q.root,n), r=n=>JSON.parse(fs.readFileSync(e(n)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>raw(cwd,...args).toString().trimEnd();
const refs=()=>Object.fromEntries(g(dir('sources'),'ls-remote','--refs',q.url).split(/\r?\n/).filter(Boolean).map(x=>x.split('\t').reverse()));
const m=r('IN06-C1-manifest.json'), pre=r('IN05-P1-promotion.json'), branch='candidate/ci10-in06-c1', dest='refs/heads/'+branch, w=dir('ci10');
a.equal(m.base,q.base);a.equal(m.verdict,'PASS');a.equal(g(dir('in06'),'rev-parse','HEAD'),m.candidate);
a.deepEqual(refs(),pre.expected);a.equal(pre.expected[dest],undefined);
g(dir('sources'),'worktree','add','--quiet','-b',branch,w,m.candidate);
g(w,'merge','--no-ff','-m','test(ci): inherit CI09 gates without modifying scenario revisions',q.ci);
const inherited=g(w,'rev-parse','HEAD');
const files=[];
const work=p.join(w,'BLOB_BOT_SERIES1/director/numerics/wave-14');
fs.mkdirSync(work,{recursive:true});
for(const name of ['pi07-sliding-reference.mjs','pi07-sliding-reference.test.mjs']){
 const path='BLOB_BOT_SERIES1/director/numerics/wave-14/'+name;
 const expected=raw(w,'cat-file','blob',q.ev+':EVIDENCE/director/wave-14/v1/'+name);
 fs.writeFileSync(p.join(w,path),expected,{flag:'wx'});files.push(path);
}
const testPaths=['BLOB_BOT_SERIES1/director/experiments/pi08-i01/pi08-attachment.test.mjs',
 'BLOB_BOT_SERIES1/director/experiments/fl-i02/fl-i02-topology.test.mjs',
 'BLOB_BOT_SERIES1/director/numerics/wave-14/pi07-sliding-reference.test.mjs'];
for(const kind of ['deterministic','chromium']){
 const from=p.join(w,'.github','workflows','blob-ci09-'+kind+'.yml');
 let body=fs.readFileSync(from,'utf8').replaceAll('CI09','CI10').replaceAll('ci09','ci10').replaceAll('IN05','IN06')
  .replaceAll('candidate/ci10-in05-c1',branch);
 if(kind==='deterministic'){
  const anchor='      - name: Upload verification evidence';
  a.ok(body.includes(anchor));
  body=body.replace(anchor,['      - name: Verify isolated attachment, topology and PI07 reference',
    '        run: node --test --test-reporter=tap '+testPaths.join(' ')+' > CI10_RESULTS/WAVE15.log',anchor].join('\n'));
 }
 const path='.github/workflows/blob-ci10-'+kind+'.yml';
 fs.writeFileSync(p.join(w,path),body.trimEnd()+'\n',{flag:'wx'});files.push(path);
}
g(w,'add','--',...files);g(w,'diff','--cached','--check');g(w,'commit','-m','test(ci): qualify IN06 lab models and preserved production gates');
const commit=g(w,'rev-parse','HEAD');
a.deepEqual(g(w,'rev-list','--parents','-n','1',inherited).split(' '),[inherited,m.candidate,q.ci]);
a.deepEqual(g(w,'diff','--name-only',inherited,commit).split(/\r?\n/).sort(),files.sort());
for(const part of ['src','public','package.json','package-lock.json','index.html'])a.equal(g(w,'rev-parse','HEAD:'+part),g(w,'rev-parse',q.base+':'+part),part);
const fingerprint='BLOB_BOT_SERIES1/director/scenarios/in04-revision-7/admission.json';
a.equal(sha(raw(w,'cat-file','blob','HEAD:'+fingerprint)),sha(raw(w,'cat-file','blob',q.ci+':'+fingerprint)));
const manifest={branch,commit,inherited,source:m.candidate,base:q.base,previousTooling:q.ci,
 inventory:files.map(path=>({path,sha256:sha(raw(w,'cat-file','blob','HEAD:'+path))})),testPaths,scenario:r('preflight.json').scenario};
fs.writeFileSync(e('CI10-tooling-manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
fs.writeFileSync(e('CI10-tooling.patch'),raw(w,'diff','--binary',inherited,commit),{flag:'wx'});
for(const dep of ['node_modules','BLOB_BOT_SERIES1/node_modules'])fs.symlinkSync(p.join(q.prev,'ci09',dep),p.join(w,dep),'junction');
a.equal(g(w,'status','--porcelain=v1','-uall'),'');
a.deepEqual(refs(),pre.expected);
g(w,'-c','push.followTags=false','push','--porcelain',q.url,commit+':'+dest);
const expected={...pre.expected,[dest]:commit};a.deepEqual(refs(),expected);
g(w,'fetch','--no-tags',q.url,dest);a.equal(g(w,'rev-parse','FETCH_HEAD'),commit);
fs.writeFileSync(e('CI10-publication.json'),JSON.stringify({...manifest,expected},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({commit,source:m.candidate,branch}));