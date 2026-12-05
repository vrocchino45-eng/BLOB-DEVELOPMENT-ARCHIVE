const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-CONTINUATION","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","candidate":"7ff94bbaedab7ae4a5a8e7674cfa00f7a93041e7","ci":"286da835ab8ef6cfbcf5a58e7d2a68e8f3d39b56","ev":"5d29d016b23412159a89d215db917a6d1d0be2a2","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const old=p.join(q.prev,'evidence'), root=p.join(q.root,'sources'), e=(...n)=>p.join(q.root,'evidence',...n);
const read=(...n)=>JSON.parse(fs.readFileSync(p.join(...n),'utf8').replace(/^\ufeff/,''));
const sha=x=>c.createHash('sha256').update(x).digest('hex'), j=x=>JSON.stringify(x,null,2)+'\n';
const raw=(cwd,args,env)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{env:{...process.env,...env},maxBuffer:128e6,windowsHide:true,stdio:['ignore','pipe','inherit']});
const g=(cwd,...n)=>raw(cwd,n).toString().trimEnd(), ref=(s,d)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(x=>x.split(d).reverse()));
const initial=read(old,'preflight.json'), plan=read(old,'wave15-prepared.json'), protection=read(old,'protected-after-publication.json');
const ciPlan=read(old,'CI10-publication.json'), original=process.cwd();
const index=sha(fs.readFileSync(p.join(original,'.git','index')));
a.equal(g(original,'rev-parse','HEAD'),protection.originalHead);a.equal(g(original,'status','--porcelain=v1','-uall'),'');a.equal(index,initial.original.index);
const before=ref(g(original,'ls-remote','--refs',q.url),'\t'), local=ref(g(original,'for-each-ref','--format=%(objectname) %(refname)'),' ');
a.deepEqual(before,{...plan.before,'refs/heads/evidence/director-reviews':q.ev,['refs/tags/'+plan.tag]:q.ev});
a.equal(before['refs/heads/integration/in05-p1'],q.base);a.equal(before['refs/heads/integration/in06-p1'],undefined);
a.equal(before['refs/heads/candidate/ci10-in06-c1'],q.ci);a.equal(before['refs/heads/main'],protection.main);a.equal(before['refs/heads/CONNECTION-61'],protection.connection61);
const expected={'refs/remotes/origin/evidence/director-reviews':q.ev,'refs/remotes/origin/integration/in05-p1':q.base,
 'refs/remotes/origin/candidate/ci10-in06-c1':q.ci,['refs/tags/'+plan.tag]:q.ev};
for(const key of Object.keys({...initial.local,...local}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&initial.local[k]!==local[k]))
 a.equal(local[key],expected[key],key);
const recovery='E:/BLOB-GIT01/recovery',inv=read(recovery,'inventory.json');
a.equal(inv.files.length,91);for(const f of inv.files)a.equal(sha(fs.readFileSync(p.join(recovery,'files',f.path))),f.sha256,f.path);
a.equal(sha(fs.readFileSync(p.join(recovery,inv.bundle.file))),inv.bundle.sha256);
g(q.root,'clone','--quiet','--shared','--no-checkout','--no-tags',q.prev+'/ci10',root);
for(const [name,value] of [['core.autocrlf','false'],['core.longpaths','true'],['core.hooksPath',q.root+'/no-hooks']])g(root,'config',name,value);
g(root,'remote','set-url','origin',q.url);
g(root,'fetch','--no-tags',q.url,'refs/heads/evidence/director-reviews:refs/archive/w15','refs/heads/integration/in05-p1:refs/archive/in05','refs/heads/candidate/ci10-in06-c1:refs/archive/ci10');
for(const [id,sha] of [['w15',q.ev],['in05',q.base],['ci10',q.ci]])a.equal(g(root,'rev-parse','refs/archive/'+id),sha);
const cat=(id,path)=>raw(root,['cat-file','blob',id+':'+path]), dir='EVIDENCE/director/wave-15/v1/', proof=n=>JSON.parse(cat(q.ev,dir+n));
a.equal(plan.files.length,99);for(const row of plan.files)a.equal(sha(cat(q.ev,row.path)),row.sha256,row.path);
const source=proof('source-authority.json');
for(const row of source.authority)a.equal(sha(cat(row.commit,row.path)),row.sha256,row.path);
const m=proof('IN06-C1-manifest.json'), t=proof('CI10-tooling-manifest.json'), ci=proof('CI10-verified.json');
a.equal(m.base,q.base);a.equal(m.candidate,q.candidate);a.equal(m.inventory.length,6);
a.deepEqual(g(root,'rev-list','--parents','-n1',q.candidate).split(' '),[q.candidate,...m.ancestry.map(x=>x.head)]);
for(const row of m.ancestry)a.equal(g(root,'rev-parse',row.head+'~2'),q.base);
a.equal(t.commit,q.ci);a.equal(t.source,q.candidate);
a.deepEqual(g(root,'rev-list','--parents','-n1',t.inherited).split(' '),[t.inherited,q.candidate,t.previousTooling]);
a.equal(g(root,'rev-parse',q.ci+'^'),t.inherited);
for(const [parent,head,report,patchName] of [[q.base,q.candidate,m,'IN06-C1.patch'],[q.base,m.ancestry[0].head,m.ancestry[0],'PI08-I01.patch'],[q.base,m.ancestry[1].head,m.ancestry[1],'FL-I02.patch'],[t.inherited,q.ci,t,'CI10-tooling.patch']]){
 const rows=report.inventory;
 a.deepEqual(g(root,'diff','--name-only',parent,head).split(/\r?\n/).sort(),rows.map(x=>x.path).sort());
 for(const row of rows)a.equal(sha(cat(head,row.path)),row.sha256,row.path);
 const patch=cat(q.ev,dir+patchName);
 if(report.patchSHA256)a.equal(sha(patch),report.patchSHA256);
 const target=e(patchName);fs.writeFileSync(target,patch,{flag:'wx'});
 const env={GIT_INDEX_FILE:p.join(q.root,'tmp',patchName+'.index')};
 for(const args of [['read-tree',parent],['apply','--cached','--check',target],['apply','--cached',target],['write-tree']]){
  const result=raw(root,args,env).toString().trim();
  if(args[0]==='write-tree')a.equal(result,g(root,'rev-parse',head+'^{tree}'));
 }
}
for(const dir of ['src','public','package.json','package-lock.json','index.html'])
 for(const id of [q.candidate,q.ci])a.equal(g(root,'rev-parse',id+':'+dir),g(root,'rev-parse',q.base+':'+dir),dir);
a.equal(ci.verdict,'PASS');a.equal(ci.candidate,q.candidate);a.equal(ci.tooling,q.ci);a.equal(ci.build.files,541);
a.equal(ci.build.crossPlatformIdentical,true);a.equal(ci.build.productionReferenceIdentical,true);
a.equal(Object.values(ci.counts).reduce((x,y)=>x+y),389);a.equal(ci.c01.windows.assertions,18);a.equal(ci.c01.linux.assertions,18);
a.equal(ci.ordinary.physicalTraceExact,true);a.equal(ci.foundation.gateRepetitions,10);
const build=read(old,'CI10-local','summary.json').buildFiles;a.equal(build.length,541);
for(const row of build)a.equal(sha(fs.readFileSync(p.join(old,'IN06-production',row.path))),row.sha256,row.path);
const archive=proof('hosted-archive-manifest.json').archived;a.equal(archive.length,12);
for(const item of archive){
 const from=p.join(old,'hosted-archive',item.group,item.filename), dest=e('hosted-archive',item.group,item.filename);
 const data=fs.readFileSync(from);a.equal(sha(data),item.sha256);a.equal(data.length,item.bytes);
 fs.mkdirSync(p.dirname(dest),{recursive:true});fs.writeFileSync(dest,data,{flag:'wx'});
}
for(const name of ['CX01-baseline.mjs','CX01-timeline.json','MP10-manifest.json','PF11-qualification.json','Wave15-fixture-witnesses.json','Architecture-inventory.md'])
 a.ok(cat(q.ev,dir+name).length>0);
const work=[];
for(const [name,commit] of [['review',q.candidate],['cx02',q.base],['friction',q.base],['planar',q.base],['audit',q.base],['ci10',q.ci],['publication',q.ev]]){
 const path=p.join(q.root,name);
 g(root,'worktree','add','--quiet','--detach',path,commit);
 a.equal(g(path,'rev-parse','HEAD'),commit);a.equal(g(path,'status','--porcelain=v1','-uall'),'');
 if(['review','cx02','ci10'].includes(name))for(const dep of ['node_modules','BLOB_BOT_SERIES1/node_modules'])
  fs.symlinkSync(p.join(q.prev,'ci10',dep),p.join(path,dep),'junction');
 work.push({name,commit,clean:true});
}
const result={verdict:'PASS',baseline:q.base,candidate:q.candidate,tooling:q.ci,evidence:q.ev,fileCount:99,
 anchoredManifest:m,toolingManifest:t,releaseArchives:archive,before,local,original:{head:protection.originalHead,index,clean:true},
 main:protection.main,connection61:protection.connection61,recoveryFiles:91,buildCount:541,work};
fs.writeFileSync(e('preflight.json'),j(result),{flag:'wx'});console.log(JSON.stringify({verdict:'PASS',candidate:m.candidate,tree:m.tree,verifiedEvidence:99,reviewedPatches:4,archives:archive.length}));
