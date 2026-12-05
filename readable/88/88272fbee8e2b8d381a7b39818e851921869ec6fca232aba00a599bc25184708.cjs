const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const e=(...n)=>p.join(q.root,'evidence',...n),dir=n=>p.join(q.root,n);
const sha=x=>c.createHash('sha256').update(x).digest('hex'), j=x=>JSON.stringify(x,null,2)+'\n';
const put=(name,x)=>fs.writeFileSync(e(name),x,{flag:'wx'});
const raw=(cwd,exe,args,env)=>cp.execFileSync(exe,args,{cwd,env:{...process.env,...env},windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>raw(cwd,'git',['--no-optional-locks',...args]).toString().trimEnd();
const paths=(cwd,parent,head)=>g(cwd,'diff','--name-only',parent,head).split(/\r?\n/).filter(Boolean).sort();
a.equal(JSON.parse(fs.readFileSync(e('IN05-P1-promotion.json'))).commit,q.base);
const prefix='BLOB_BOT_SERIES1/director/experiments/';
const packages=[
 {name:'attachment',src:'tmp/attachment',dest:prefix+'pi08-i01',files:['pi08-attachment.mjs','pi08-fixture.mjs','pi08-attachment.test.mjs'],count:8,evidence:'PI08-I01'},
 {name:'topology',src:'tmp/flow/fl-i02',dest:prefix+'fl-i02',files:['fl-i02-topology.mjs','fl-i02-fixtures.mjs','fl-i02-topology.test.mjs'],count:9,evidence:'FL-I02'}
];
const results=[];
for(const pkg of packages){
 const work=dir(pkg.name);
 a.equal(g(work,'rev-parse','HEAD'),q.base);a.equal(g(work,'status','--porcelain=v1','-uall'),'');
 fs.mkdirSync(p.join(work,pkg.dest),{recursive:true});
 const files=pkg.files.map(x=>pkg.dest+'/'+x);
 for(const [index,file] of files.entries()){
  let body=fs.readFileSync(p.join(dir(pkg.src),pkg.files[index]),'utf8').trimEnd()+'\n';
  if(pkg.name==='attachment'&&index===0)body=body.replace('specimens.length === 2','specimens.length === 2 && specimens.filter(Boolean).length === 2');
  fs.writeFileSync(p.join(work,file),body,{flag:'wx'});
 }
 const tap=raw(work,process.execPath,['--test','--test-reporter=tap',files[2]]);
 a.match(tap.toString(),new RegExp('^# pass '+pkg.count+'$','m'));put(pkg.evidence+'.tap',tap);
 function commit(files,message){
  g(work,'add','--',...files);
  a.deepEqual(g(work,'diff','--cached','--name-only').split(/\r?\n/).sort(),[...files].sort());
  g(work,'diff','--cached','--check');g(work,'commit','-m',message);return g(work,'rev-parse','HEAD');
 }
 const runtime=commit(files.slice(0,1),'feat(director): isolate '+pkg.evidence+' numerical runtime');
 const head=commit(files.slice(1),'test(director): qualify '+pkg.evidence+' owner and controls');
 a.equal(g(work,'rev-parse','HEAD~2'),q.base);
 const patch=raw(work,'git',['diff','--binary',q.base,head]);put(pkg.evidence+'.patch',patch);
 const inventory=files.map(path=>({path,sha256:sha(raw(work,'git',['cat-file','blob','HEAD:'+path]))}));
 a.deepEqual(paths(work,q.base,head),files.sort());
 results.push({verdict:'PASS',base:q.base,runtime,head,count:pkg.count,inventory,patchSHA256:sha(patch),scope:'Laboratory runtime only'});
 put(pkg.evidence+'-manifest.json',j(results.at(-1)));
}
const work=dir('in06');
g(dir('sources'),'worktree','add','--quiet','-b','candidate/in06-c1',work,q.base);
g(work,'merge','--ff-only',results[0].head);
g(work,'merge','--no-ff','-m','test(director): converge isolated attachment and Flow topology fixtures',results[1].head);
const candidate=g(work,'rev-parse','HEAD'), tree=g(work,'rev-parse','HEAD^{tree}');
const patch=raw(work,'git',['diff','--binary',q.base,candidate]);put('IN06-C1.patch',patch);
const all=results.flatMap(x=>x.inventory);
a.deepEqual(paths(work,q.base,candidate),all.map(x=>x.path).sort());
const env={GIT_INDEX_FILE:dir('tmp/in06-reconstruct.index')};
for(const args of [['read-tree',q.base],['apply','--cached','--check',e('IN06-C1.patch')],['apply','--cached',e('IN06-C1.patch')],['write-tree']]){
 const out=raw(work,'git',args,env).toString().trim();if(args[0]==='write-tree')a.equal(out,tree);
}
for(const row of all)a.equal(sha(raw(work,'git',['cat-file','blob','HEAD:'+row.path])),row.sha256,row.path);
for(const name of ['src','public','package.json','package-lock.json','index.html'])
 a.equal(g(work,'rev-parse',q.base+':'+name),g(work,'rev-parse',candidate+':'+name),name);
const tests=packages.map(x=>x.dest+'/'+x.files[2]);
const tap=raw(work,process.execPath,['--test','--test-reporter=tap',...tests]);
a.match(tap.toString(),/^# pass 17$/m);put('IN06-experiment-parity.tap',tap);
async function witness(){
 const {pathToFileURL}=require('url');
 const values=[];
 for(const pkg of packages){
  const name=pkg.files[1], source=await import(pathToFileURL(p.join(dir(pkg.name),pkg.dest,name)).href);
  const integrated=await import(pathToFileURL(p.join(work,pkg.dest,name)).href);
  const baseline=source.tape(), replay=integrated.tape();
  a.deepEqual(baseline,replay);values.push({name:pkg.evidence,tape:baseline,integratedExact:true});
 }
 put('Wave15-fixture-witnesses.json',j({verdict:'PASS',candidate,values}));
 for(const dep of ['node_modules','BLOB_BOT_SERIES1/node_modules'])
  fs.symlinkSync(p.join(q.prev,'ci09',dep),p.join(work,dep),'junction');
 const result={verdict:'PASS',base:q.base,candidate,branch:'candidate/in06-c1',tree,patchSHA256:sha(patch),inventory:all,
  ancestry:results,independentPatchReconstruction:true,productionChanges:[],isolation:'Director laboratory modules only',exactFixtureReplay:true};
 put('IN06-C1-manifest.json',j(result));console.log(JSON.stringify({candidate,tree,files:all.length,checks:17}));
}
witness().catch(error=>{console.error(error);process.exitCode=1;});