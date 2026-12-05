const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"18491dcdd608d5e06868a7da573de106ba25647d","pi":"e25cb89a7b5f1c90fd162eb0c8649fa56afefac2","ci":"0ce25cb38a303a63bcb86adb3be6c820fcde182f","ui":"d2236ace722f9d3449035c0125bc5d493c983934","ev":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","attachment":"C:/Users/vrocc_000/.codex/attachments/0926624f-ce65-4fa6-ab21-2123c0ddf6f5/Pasted text.txt","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/sources","a":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in02","b":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/pi05","c":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-in02","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in03","u":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-exact","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ci07","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/publication"};
const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),c=require('node:crypto'),cp=require('node:child_process');
const ev=p.join(q.prev,'publication','EVIDENCE','director','wave-11','v1');
const read=(...names)=>JSON.parse(fs.readFileSync(p.join(...names)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const raw=(cwd,args,env=process.env)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{windowsHide:true,maxBuffer:96e6,env,stdio:['ignore','pipe','inherit']});
const git=(cwd,...args)=>raw(cwd,args).toString().trimEnd();
const list=x=>x.split(/\r?\n/).filter(Boolean).sort();
a.equal(read(q.e,'preflight.json').verdict,'PASS');
const basePatch=read(ev,'PI05-I1-manifest.json'),uiPatch=read(ev,'UI04-P1-qualification.json');
function add(cwd,commit,branch) {
 git(q.git,'worktree','add',...(branch?['-b',branch]:['--detach']),cwd,commit);
 a.equal(git(cwd,'rev-parse','HEAD'),commit);
 a.equal(git(cwd,'status','--porcelain=v1','-uall'),'');
}
function joinUI(cwd,parent,message) {
 const originalTree=git(cwd,'rev-parse','HEAD^{tree}');
 git(cwd,'merge','--no-ff','--no-commit',q.ui);
 a.equal(git(cwd,'rev-parse','MERGE_HEAD'),q.ui);
 a.deepEqual(list(git(cwd,'diff','--cached','--name-only')),uiPatch.files.map(x=>x.path).sort());
 const actual=git(cwd,'write-tree');
 const env={...process.env,GIT_INDEX_FILE:p.join(q.root,'tmp','expected-'+p.basename(cwd)+'.index')};
 raw(cwd,['read-tree',originalTree],env);
 raw(cwd,['-c','core.whitespace=cr-at-eol','apply','--cached',p.join(ev,'UI04-I1.patch')],env);
 a.equal(actual,raw(cwd,['write-tree'],env).toString().trim());
 git(cwd,'commit','-m',message);const head=git(cwd,'rev-parse','HEAD');
 a.deepEqual(git(cwd,'rev-list','--parents','-n','1',head).split(' '),[head,parent,q.ui]);
 a.equal(git(cwd,'status','--porcelain=v1','-uall'),'');return head;
}
add(q.d,q.pi,'candidate/in03-c1');
const head=joinUI(q.d,q.pi,'merge(in03): qualify PI05 restitution with UI04 receiver information');
const names=[...basePatch.files,...uiPatch.files].sort((a,b)=>a.path.localeCompare(b.path,'en'));
a.deepEqual(list(git(q.d,'diff','--name-only',q.base,head)),names.map(x=>x.path).sort());
for(const row of names){
 a.equal(sha(raw(q.d,['cat-file','blob',head+':'+row.path])),row.sha256,row.path);
 a.equal(sha(fs.readFileSync(p.join(q.d,row.path))),row.sha256,row.path);
}
const patch=raw(q.d,['diff','--binary',q.base,head]);
fs.writeFileSync(p.join(q.e,'IN03-C1.patch'),patch,{flag:'wx'});
const env={...process.env,GIT_INDEX_FILE:p.join(q.root,'tmp','combined-replay.index')};
raw(q.d,['read-tree',q.base],env);
raw(q.d,['-c','core.whitespace=cr-at-eol','apply','--cached',p.join(q.e,'IN03-C1.patch')],env);
a.equal(raw(q.d,['write-tree'],env).toString().trim(),git(q.d,'rev-parse','HEAD^{tree}'));
const manifest={base:q.base,pi05:q.pi,ui04:q.ui,candidate:head,branch:'candidate/in03-c1',tree:git(q.d,'rev-parse','HEAD^{tree}'),
 files:names,patchSHA256:sha(patch),mergeConflict:false,patchTreeVerified:true,exactChildBytes:true};
fs.writeFileSync(p.join(q.e,'IN03-C1-manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({IN03:head,files:names.length}));
add(q.c,q.base,'verify/ui04-on-in02');
const uiOnBase=joinUI(q.c,q.base,'merge(ui04): independently verify exact UI04 patch on IN02');
a.equal(git(q.c,'rev-parse','HEAD^{tree}'),git(q.c,'rev-parse',uiPatch.compatibility+'^{tree}'));
add(q.a,q.base);add(q.b,q.pi);add(q.u,q.ui);
for(const cwd of [q.a,q.b,q.c,q.d,q.u]){
 a.equal(git(cwd,'rev-parse','HEAD:package-lock.json'),git(q.git,'rev-parse',q.ci+':package-lock.json'));
 const deps=p.join(q.prev,'ci06','node_modules');
 a.ok(fs.existsSync(p.join(deps,'three','package.json')));
 fs.symlinkSync(deps,p.join(cwd,'node_modules'),'junction');
}
fs.writeFileSync(p.join(q.e,'IN03-configurations.json'),JSON.stringify({A:q.base,B:q.pi,C:uiOnBase,D:head,UI04:q.ui},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({A:q.base,B:q.pi,C:uiOnBase,D:head,UI04:q.ui}));
