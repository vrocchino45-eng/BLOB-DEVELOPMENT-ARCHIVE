const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const sha=x=>c.createHash('sha256').update(x).digest('hex'),e=(...n)=>p.join(q.e,...n);
const read=n=>JSON.parse(fs.readFileSync(e(n)));
const raw=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>raw(cwd,...args).toString().trimEnd();
const refs=()=>Object.fromEntries(git(q.g,'ls-remote','--refs',q.url).split(/\r?\n/).filter(Boolean).map(x=>x.split('\t').reverse()));
const put=(n,x)=>fs.writeFileSync(e(n),JSON.stringify(x,null,2)+'\n',{flag:'wx'});
const m=read('IN05-C1-manifest.json'), promoted=read('IN04-P1-promotion.json'), dir=p.join(q.root,'ci09');
a.equal(m.base,q.base);a.equal(m.verdict,'PASS');a.equal(git(q.root+'/in05','rev-parse','HEAD'),m.candidate);
a.deepEqual(refs(),promoted.upstreamRefAfter);
const branch='candidate/ci09-in05-c1', dest='refs/heads/'+branch;
a.equal(promoted.upstreamRefAfter[dest],undefined);
git(q.g,'worktree','add','--quiet','-b',branch,dir,m.candidate);
git(dir,'merge','--no-ff','-m','test(ci): inherit exact CI08 qualification tools',q.ci);
const intermediate=git(dir,'rev-parse','HEAD');
const workflow=(kind, transform)=>{
 const old=p.join(dir,'.github','workflows','blob-ci08-'+kind+'.yml');
 const next=fs.readFileSync(old,'utf8').replaceAll('CI08','CI09').replaceAll('ci08','ci09')
  .replaceAll('IN02 deterministic','IN05 deterministic').replaceAll('IN02 Chromium','IN05 Chromium')
  .replaceAll('on IN04','on IN05').replaceAll('candidate/ci09-in04-c1',branch)
  .replaceAll('scripts/ci09-verify.mjs','scripts/ci08-verify.mjs')
  .replaceAll('scripts/verifyCI09','scripts/verifyCI08');
 const path='.github/workflows/blob-ci09-'+kind+'.yml';
 fs.writeFileSync(p.join(dir,path),transform(next).trimEnd()+'\n',{flag:'wx'});
 return path;
};
const folder='BLOB_BOT_SERIES1/director/experiments/fl-i01';
const ui=['testC2ContextualLabels','testF1SiltFlow','testUI03PlayerInformation','testUI04ShelfInformation'].map(n=>'scripts/'+n+'.mjs').join(' ');
const files=[workflow('deterministic',input=>input.replace('      - name: Upload verification evidence',
 ['      - name: Run FL-I01 and the 45 UI04 cases',
  '        run: |','          node --test --test-reporter=tap '+folder+'/fl-i01-pathway.test.mjs > CI09_RESULTS/FL-I01.log',
  '          node --test --test-reporter=tap '+ui+' > CI09_RESULTS/UI04.log',
  '          node '+folder+'/fl-i01-witness.mjs CI09_RESULTS/FL-I01.json',
  '      - name: Upload verification evidence'].join('\n'))
 .replace('CI09_RESULTS/summary.json','CI09_RESULTS/summary.json\n            CI09_RESULTS/FL-I01.json')),
 workflow('chromium',input=>input)];
git(dir,'add','--',...files);git(dir,'diff','--cached','--check');
a.deepEqual(git(dir,'diff','--cached','--name-only').split(/\r?\n/).sort(),files.sort());
git(dir,'commit','-m','test(ci): qualify IN05 with preserved CI08 and Flow fixtures');
const commit=git(dir,'rev-parse','HEAD');
a.equal(git(dir,'rev-parse','HEAD^'),intermediate);
a.deepEqual(git(dir,'rev-list','--parents','-n','1',intermediate).split(' '),[intermediate,m.candidate,q.ci]);
for(const name of ['src','public','index.html','package.json','package-lock.json'])
 a.equal(git(dir,'rev-parse',q.base+':'+name),git(dir,'rev-parse','HEAD:'+name),name);
const scenarioPath='BLOB_BOT_SERIES1/director/scenarios/in04-revision-7/admission.json';
const toolingPlan=read('preflight.json').scenario;
a.equal(sha(raw(dir,'cat-file','blob','HEAD:'+scenarioPath)),toolingPlan.sha256);
a.equal(git(dir,'diff',q.ci,'HEAD','--',scenarioPath),'');
const manifest={base:q.base,source:m.candidate,commit,branch,toolingParent:q.ci,inheritanceMerge:intermediate,scenario:toolingPlan,
 files:files.map(path=>({path,sha256:sha(raw(dir,'cat-file','blob','HEAD:'+path))})),
 builds:['Windows local','hosted Linux'],phase:'Qualification tooling only'};
put('CI09-tooling-manifest.json',manifest);
fs.writeFileSync(e('CI09-tooling.patch'),raw(dir,'diff','--binary',intermediate,commit),{flag:'wx'});
for(const dep of ['node_modules','BLOB_BOT_SERIES1/node_modules'])fs.symlinkSync(p.join(q.prev,'ci08',dep),p.join(dir,dep),'junction');
a.equal(git(dir,'status','--porcelain=v1','-uall'),'');
a.deepEqual(refs(),promoted.upstreamRefAfter);
git(dir,'-c','push.followTags=false','push','--porcelain',q.url,commit+':'+dest);
const expected={...promoted.upstreamRefAfter,[dest]:commit};a.deepEqual(refs(),expected);
git(dir,'fetch','--no-tags',q.url,dest);a.equal(git(dir,'rev-parse','FETCH_HEAD'),commit);
put('CI09-publication.json',{...manifest,expected,verified:true});
console.log(JSON.stringify({commit,source:m.candidate,branch}));