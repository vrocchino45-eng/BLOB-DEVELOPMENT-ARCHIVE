const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const sha=x=>c.createHash('sha256').update(x).digest('hex'), e=(...n)=>p.join(q.e,...n);
const raw=(cwd,exe,args)=>cp.execFileSync(exe,args,{cwd,windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>raw(cwd,'git',['--no-optional-locks',...args]).toString().trimEnd();
const write=(file,content)=>fs.writeFileSync(file,content,{flag:'wx'});
const json=(file,data)=>write(file,JSON.stringify(data,null,2)+'\n');
const root=p.join(q.root,'flow'), folder='BLOB_BOT_SERIES1/director/experiments/fl-i01';
a.equal(g(root,'rev-parse','HEAD'),q.base);const once=g(root,'status','--porcelain=v1','-uall').split(/\r?\n/);
fs.mkdirSync(p.join(root,folder),{recursive:true});
const files=['fl-i01-pathway.mjs','fl-i01-fixtures.mjs','fl-i01-pathway.test.mjs','fl-i01-witness.mjs'];
a.deepEqual(once.map(x=>x.slice(3)).sort(),files.map(x=>folder+'/'+x).sort());
for(const file of files){
 const source=fs.readFileSync(p.join(q.root,'tmp/fl-i01',file),'utf8'), target=p.join(root,folder,file);
 a.equal(fs.readFileSync(target,'utf8'),source);
 fs.writeFileSync(target,source.trimEnd()+'\n');
}
const results=raw(root,process.execPath,['--test','--test-reporter=tap',folder+'/'+files[2]]);
a.match(results.toString(),/^# pass 12$/m);a.match(fs.readFileSync(e('FL-I01.tap'),'utf8'),/^# pass 12$/m);write(e('FL-I01-final.tap'),results);
raw(root,process.execPath,[folder+'/'+files[3],e('FL-I01-final-measurements.json')]);a.equal(sha(fs.readFileSync(e('FL-I01-final-measurements.json'))),sha(fs.readFileSync(e('FL-I01-measurements.json'))));
function commit(paths,msg){
 const staged=paths.map(x=>folder+'/'+x).sort();
 g(root,'add','--',...staged);g(root,'diff','--cached','--check');
 a.deepEqual(g(root,'diff','--cached','--name-only').split(/\r?\n/).sort(),staged);
 g(root,'commit','-m',msg);return g(root,'rev-parse','HEAD');
}
const runtime=commit([files[0]],'feat(director): qualify isolated two-material Flow settlement');
const qualification=commit(files.slice(1),'test(director): bind FL-I01 fixtures and energy witnesses');
a.equal(g(root,'rev-parse','HEAD~2'),q.base);a.equal(g(root,'status','--porcelain=v1','-uall'),'');
const patch=raw(root,'git',['--no-optional-locks','diff','--binary',q.base,qualification]);
const inventory=files.map(x=>{
 const path=folder+'/'+x, bytes=raw(root,'git',['--no-optional-locks','cat-file','blob','HEAD:'+path]);
 a.equal(sha(bytes),sha(fs.readFileSync(p.join(root,path))));return {path,sha256:sha(bytes)};
});
const expected=inventory.map(x=>x.path).sort(), got=g(root,'diff','--name-only',q.base,qualification).split(/\r?\n/);
a.deepEqual(expected,got);
for(const name of ['src','public','package.json','package-lock.json','index.html'])
 a.equal(g(root,'rev-parse',q.base+':'+name),g(root,'rev-parse',qualification+':'+name),name);
write(e('IN05-C1.patch'),patch);
const record={verdict:'PASS',base:q.base,isolatedBranch:'experiment/fl-i01',standaloneRuntime:runtime,standaloneQualification:qualification,inventory,
 patchSHA256:sha(patch),tree:g(root,'rev-parse','HEAD^{tree}'),focusedTests:12,productionChanges:[],scopedOwner:'Standalone fixed-potential fixture',persistence:'Same-session fixture watermark only'};
json(e('FL-I01-manifest.json'),record);
const candidate=p.join(q.root,'in05');
g(q.g,'worktree','add','--quiet','-b','candidate/in05-c1',candidate,q.base);
const testIndex={...process.env,GIT_INDEX_FILE:p.join(q.root,'tmp','in05-reconstruction.index')};
for(const args of [['read-tree',q.base],['apply','--cached','--check',e('IN05-C1.patch')],['apply','--cached',e('IN05-C1.patch')],['write-tree']]){
 const r=cp.execFileSync('git',['--no-optional-locks','-C',candidate,...args],{env:testIndex,encoding:'utf8',windowsHide:true}).trim();
 if(args[0]==='write-tree')a.equal(r,record.tree);
}
g(candidate,'merge','--ff-only',qualification);a.equal(g(candidate,'rev-parse','HEAD'),qualification);
const replay=raw(candidate,process.execPath,['--test','--test-reporter=tap',folder+'/'+files[2]]);
a.match(replay.toString(),/^# pass 12$/m);write(e('FL-I01-IN05.tap'),replay);
raw(candidate,process.execPath,[folder+'/'+files[3],e('FL-I01-IN05-measurements.json')]);
a.equal(sha(fs.readFileSync(e('FL-I01-measurements.json'))),sha(fs.readFileSync(e('FL-I01-IN05-measurements.json'))));
a.equal(g(candidate,'status','--porcelain=v1','-uall'),'');
json(e('IN05-C1-manifest.json'),{...record,branch:'candidate/in05-c1',candidate:qualification,independentPatchReconstruction:true,exactStandaloneParity:true});
console.log(JSON.stringify({candidate:qualification,runtime,tree:record.tree,files:files.length,tests:12}));