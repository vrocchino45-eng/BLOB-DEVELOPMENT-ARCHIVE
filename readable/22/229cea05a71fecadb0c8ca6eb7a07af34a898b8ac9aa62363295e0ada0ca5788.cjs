const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const lines=s=>s.trim().split(/\r?\n/).filter(Boolean), sha=x=>c.createHash('sha256').update(x).digest('hex');
const load=(...p0)=>JSON.parse(fs.readFileSync(p.join(...p0))), b=(cwd,args,env)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{env:{...process.env,...env},maxBuffer:128e6,windowsHide:true,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>b(cwd,args).toString().trimEnd(), ref=(s,d)=>Object.fromEntries(lines(s).map(x=>x.split(d).reverse())), prev=p.join(q.prev,'evidence');
const pubPlan=load(prev,'wave13-prepared.json'), pub=load(prev,'wave13-published','publication-verified.json'), protected13=load(prev,'protected-after-publication.json'), pre13=load(prev,'preflight.json');
const original=process.cwd(), gitIndex=p.join(original,'.git','index'), local=ref(g(original,'for-each-ref','--format=%(objectname) %(refname)'),' ');
a.equal(g(original,'branch','--show-current'),'feature/f1-flow-silt-circuit');a.equal(g(original,'rev-parse','HEAD'),pre13.originalHead);
a.equal(g(original,'status','--porcelain=v1','-uall'),'');const index=sha(fs.readFileSync(gitIndex));a.equal(index,pre13.originalIndex);
const before=ref(g(original,'ls-remote','--refs',q.url),'\t'), baseRef='refs/heads/integration/in04-p1';
a.deepEqual(before,{...pubPlan.before,'refs/heads/evidence/director-reviews':q.ev,['refs/tags/'+pubPlan.tag]:q.ev});
a.equal(pub.head,q.ev);a.equal(pubPlan.head,q.ev);a.equal(before['refs/heads/integration/in03-p1'],q.before);a.equal(before['refs/heads/candidate/ci08-in04-c1'],q.ci);
a.equal(before[baseRef],undefined);a.equal(before['refs/heads/main'],protected13.main);a.equal(before['refs/heads/CONNECTION-61'],protected13.connection61);
const expectedTracking={'refs/remotes/origin/evidence/director-reviews':[pre13.local['refs/remotes/origin/evidence/director-reviews'],pub.parent,q.ev],
  'refs/remotes/origin/candidate/ci08-in04-c1':[q.ci],'refs/remotes/origin/integration/in03-p1':[q.before],['refs/tags/'+pubPlan.tag]:[q.ev]};
for(const k of Object.keys({...pre13.local,...local}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&pre13.local[k]!==local[k])){
 a.ok(expectedTracking[k]?.includes(local[k]),k);
}
const archive='E:/BLOB-GIT01/recovery', inv=load(archive,'inventory.json');a.equal(inv.files.length,91);
for(const x of inv.files)a.equal(sha(fs.readFileSync(p.join(archive,'files',x.path))),x.sha256,x.path);
a.equal(sha(fs.readFileSync(p.join(archive,inv.bundle.file))),inv.bundle.sha256);
g(q.root,'clone','--quiet','--shared','--no-tags','--no-checkout',q.prev+'/ci08',q.g);
for(const [key,value] of [['core.autocrlf','false'],['core.longpaths','true'],['core.hooksPath',q.root+'/no-hooks']])g(q.g,'config',key,value);
g(q.g,'remote','set-url','origin',q.url);
g(q.g,'fetch','--no-tags',q.url,'refs/heads/integration/in03-p1:refs/archive/in03',
 'refs/heads/candidate/ci08-in04-c1:refs/archive/ci08','refs/heads/evidence/director-reviews:refs/archive/wave13',
 'refs/heads/maintenance/git01-reconciliation:refs/archive/maintenance');
for(const [r,h] of [['in03',q.before],['ci08',q.ci],['wave13',q.ev]])a.equal(g(q.g,'rev-parse','refs/archive/'+r),h);
const dir='EVIDENCE/director/wave-13/v1/', cat=(h,x)=>b(q.g,['cat-file','blob',h+':'+x]), read=n=>JSON.parse(cat(q.ev,dir+n));
for(const item of pubPlan.files)a.equal(sha(cat(q.ev,item.path)),item.sha256,item.path);
const manifest=read('IN04-C1-manifest.json'), ci=read('CI08-verified.json'), tool=read('CI08-tooling-manifest.json');
a.equal(manifest.base,q.before);a.equal(manifest.candidate,q.base);a.equal(manifest.files.length,5);
a.equal(g(q.g,'rev-parse',q.base+'^'),q.before);a.equal(g(q.g,'rev-parse',q.ci+'^'),q.base);
for(const [parent,head,rows] of [[q.before,q.base,manifest.files],[q.base,q.ci,tool.files]]){
 a.deepEqual(lines(g(q.g,'diff','--name-only',parent,head)).sort(),rows.map(x=>x.path).sort());
 for(const item of rows)a.equal(sha(cat(head,item.path)),item.sha256,item.path);
}
const patch=cat(q.ev,dir+'IN04-C1.patch'), out=p.join(q.e,'IN04-C1-verified.patch');
a.equal(sha(patch),manifest.patchSHA256);fs.writeFileSync(out,patch,{flag:'wx'});
const env={GIT_INDEX_FILE:p.join(q.root,'tmp','reconstruction.index')};
b(q.g,['read-tree',q.before],env);
b(q.g,['-c','core.whitespace=cr-at-eol','apply','--cached','--check',out],env);
b(q.g,['-c','core.whitespace=cr-at-eol','apply','--cached',out],env);
const tree=b(q.g,['write-tree'],env).toString().trim();
a.equal(tree,manifest.tree);a.equal(tree,g(q.g,'rev-parse',q.base+'^{tree}'));
for(const name of ['src','public','package.json','package-lock.json','index.html'])a.equal(g(q.g,'rev-parse',q.base+':'+name),g(q.g,'rev-parse',q.ci+':'+name),name);
a.equal(ci.verdict,'PASS');a.equal(ci.build.candidateBytesMatch,true);a.equal(ci.build.selectorsCompiledOut,true);a.equal(ci.build.matchingFiles,541);
a.equal(Object.values(ci.counts).reduce((x,y)=>x+y),389);a.equal(ci.supplemental,9);a.equal(ci.ui04,45);
const fail=read('CI08-C01-local/summary.json'), retry=read('CI08-C01-retry/summary.json'), failLog=cat(q.ev,dir+'CI08-C01-local/browser.log').toString();
a.equal(fail.verdict,'FAIL');a.equal(fail.assertions,0);a.equal(retry.verdict,'PASS');a.equal(retry.assertions,18);
for(const k of Object.keys(fail).filter(k=>!['verdict','assertions'].includes(k)))a.deepEqual(fail[k],retry[k],k);
a.equal(fail.timeoutSeconds,240);a.match(failLog,/30000ms/);a.match(failLog,/browser\.mjs:13:109/);
const scenario=read('Director-revision-7-admission.json'), scenarioPath='BLOB_BOT_SERIES1/director/scenarios/in04-revision-7/admission.json';
a.equal(scenario.source.commit,q.base);a.equal(scenario.source.fingerprint,tool.fingerprint);a.equal(scenario.scenarios.length,8);a.equal(scenario.revision,7);
a.equal(sha(cat(q.ci,scenarioPath)),tool.admissionSHA256);
const priorArchive=read('hosted-archive-manifest.json').archived;
a.equal(priorArchive.length,8);
for(const row of priorArchive){
 const src=p.join(prev,'hosted-archive',row.group,row.filename), dst=p.join(q.e,'hosted-archive',row.group,row.filename);
 const bytes=fs.readFileSync(src);a.equal(sha(bytes),row.sha256);a.equal(bytes.length,row.bytes);
 fs.mkdirSync(p.dirname(dst),{recursive:true});fs.writeFileSync(dst,bytes,{flag:'wx'});
}
for(const row of pub.downloads){
 const file=p.join(prev,'wave13-published','asset-downloads',row.file);
 a.equal(sha(fs.readFileSync(file)),row.sha256,row.file);
}
const priorAuth=read('Authority-manifest.json');
const strategyPath='G:/My Drive/BUILD_STRATEGY_REFERENCE.md', rebuildPath='G:/My Drive/BLOB_HOST_CORE_REBUILD_BLUEPRINT_v0_1.zip';
a.equal(sha(fs.readFileSync(strategyPath)),priorAuth.strategySHA256);a.equal(sha(fs.readFileSync(rebuildPath)),priorAuth.rebuildArchiveSHA256);
a.equal(sha(cp.execFileSync('tar',['-xOf',rebuildPath,'BLOB_HOST_CORE_BLUEPRINT_v0_1/BLOB_HOST_CORE_REBUILD_BLUEPRINT_v0_1.md'])),priorAuth.rebuildDocumentSHA256);
const universal='docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md';
g(q.g,'merge-base','--is-ancestor',priorAuth.universalCommit,'refs/archive/maintenance');
a.equal(sha(cat(priorAuth.universalCommit,universal)),priorAuth.universalSHA256);
for(const row of read('Architecture-registration.json').files)a.equal(sha(cat(q.ev,row.path)),row.sha256,row.path);
const prev12='1448ede43b5d650b2c7e2829970d0ef1548a291d', dir12='EVIDENCE/director/wave-12/v1/';
for(const [name,key] of [['BLOB_Flow_Engineering_Foundation_v1.md','flowFoundationSHA256'],['BLOB_Architecture_Roadmap_Supplement_v1.md','roadmapSHA256']])
 a.equal(sha(cat(prev12,dir12+name)),priorAuth[key]);
const result={verdict:'PASS',source:q.base,previous:q.before,tree,tooling:q.ci,priorEvidence:q.ev,priorEvidenceFiles:pubPlan.files.length,
 archive:priorArchive,original:{head:pre13.originalHead,index,clean:true},local,before,protected:{main:protected13.main,connection61:protected13.connection61,recovery:91},
 c01:{fail,retry,invariantKeys:Object.keys(fail).filter(k=>!['verdict','assertions'].includes(k))},
 strategySHA256:priorAuth.strategySHA256,universalSHA256:priorAuth.universalSHA256,scenario:{revision:7,fingerprint:tool.fingerprint,sha256:tool.admissionSHA256},manifest};
fs.writeFileSync(p.join(q.e,'preflight.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({source:q.base,tree,verifiedEvidence:pubPlan.files.length,archived:priorArchive.length,preflight:'PASS'}));