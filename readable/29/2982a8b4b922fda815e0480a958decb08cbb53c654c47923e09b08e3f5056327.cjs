const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const gdir=p.join(q.root,'sources'),e=(...n)=>p.join(q.root,'evidence',...n), prev=p.join(q.prev,'evidence');
const load=(...x)=>JSON.parse(fs.readFileSync(p.join(...x),'utf8').replace(/^\ufeff/,'')),sha=x=>c.createHash('sha256').update(x).digest('hex');
const b=(cwd,args,env)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{env:{...process.env,...env},windowsHide:true,maxBuffer:128e6,stdio:['ignore','pipe','inherit']});
const g=(cwd,...args)=>b(cwd,args).toString().trimEnd();
const refs=(s,d)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(x=>x.split(d).reverse()));
const save=(file,data)=>fs.writeFileSync(e(file),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const previous=load(prev,'preflight.json'),plan=load(prev,'wave14-prepared.json'),verified=load(prev,'protected-after-publication.json');
const pub=load(prev,'wave14-published','publication-verified.json'), orig=process.cwd(), index=sha(fs.readFileSync(p.join(orig,'.git','index')));
a.equal(g(orig,'status','--porcelain=v1','-uall'),'');a.equal(g(orig,'rev-parse','HEAD'),verified.originalHead);
a.equal(index,previous.original.index);a.equal(verified.verdict,'PASS');a.equal(verified.evidence,q.ev);
const before=refs(g(orig,'ls-remote','--refs',q.url),'\t'),local=refs(g(orig,'for-each-ref','--format=%(objectname) %(refname)'),' ');
a.deepEqual(before,{...plan.before,'refs/heads/evidence/director-reviews':q.ev,['refs/tags/'+plan.tag]:q.ev});
a.equal(before['refs/heads/integration/in04-p1'],q.prior);a.equal(before['refs/heads/integration/in05-p1'],undefined);
a.equal(before['refs/heads/main'],verified.main);a.equal(before['refs/heads/CONNECTION-61'],verified.connection61);
const allowed={'refs/remotes/origin/integration/in04-p1':[q.prior],'refs/remotes/origin/candidate/ci09-in05-c1':[q.ci],
 'refs/remotes/origin/evidence/director-reviews':[q.ev],['refs/tags/'+plan.tag]:[q.ev]};
for(const key of Object.keys({...previous.local,...local}).filter(k=>!k.startsWith('refs/codex/turn-diffs/')&&previous.local[k]!==local[k]))
 a.ok(allowed[key]?.includes(local[key]),key);
const recovery='E:/BLOB-GIT01/recovery',inv=load(recovery,'inventory.json');a.equal(inv.files.length,91);
for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(recovery,'files',row.path))),row.sha256,row.path);
a.equal(sha(fs.readFileSync(p.join(recovery,inv.bundle.file))),inv.bundle.sha256);
g(q.root,'clone','--quiet','--shared','--no-checkout','--no-tags',q.prev+'/ci09',gdir);
for(const [k,v] of [['core.autocrlf','false'],['core.longpaths','true'],['core.hooksPath',q.root+'/no-hooks']])g(gdir,'config',k,v);
g(gdir,'remote','set-url','origin',q.url);
g(gdir,'fetch','--no-tags',q.url,'refs/heads/evidence/director-reviews:refs/archive/wave14','refs/heads/integration/in04-p1:refs/archive/in04','refs/heads/candidate/ci09-in05-c1:refs/archive/ci09','refs/heads/maintenance/git01-reconciliation:refs/archive/maintenance');
for(const [key,commit] of [['wave14',q.ev],['in04',q.prior],['ci09',q.ci]])a.equal(g(gdir,'rev-parse','refs/archive/'+key),commit);
const root='EVIDENCE/director/wave-14/v1/',cat=(h,x)=>b(gdir,['cat-file','blob',h+':'+x]), read=x=>JSON.parse(cat(q.ev,root+x));
a.equal(plan.files.length,104);
for(const row of plan.files)a.equal(sha(cat(q.ev,row.path)),row.sha256,row.path);
for(const row of pub.downloads)a.equal(sha(fs.readFileSync(p.join(prev,'wave14-published','asset-downloads',row.file))),row.sha256,row.file);
const manifest=read('IN05-C1-manifest.json'), ci=read('CI09-verified.json');
a.equal(manifest.candidate,q.base);a.equal(manifest.base,q.prior);a.equal(manifest.inventory.length,4);
a.equal(g(gdir,'rev-parse',q.base+'~2'),q.prior);
a.equal(g(gdir,'rev-parse',q.ci+'^1^1'),q.base);
for(const row of manifest.inventory)a.equal(sha(cat(q.base,row.path)),row.sha256,row.path);
a.deepEqual(g(gdir,'diff','--name-only',q.prior,q.base).split(/\r?\n/).sort(),manifest.inventory.map(x=>x.path).sort());
const patch=cat(q.ev,root+'IN05-C1.patch'), patchPath=e('IN05-reconstructed.patch');
a.equal(sha(patch),manifest.patchSHA256);fs.writeFileSync(patchPath,patch,{flag:'wx'});
const env={GIT_INDEX_FILE:p.join(q.root,'tmp','in05-reconstruction.index')};
b(gdir,['read-tree',q.prior],env);b(gdir,['apply','--cached','--check',patchPath],env);b(gdir,['apply','--cached',patchPath],env);
const tree=b(gdir,['write-tree'],env).toString().trim();a.equal(tree,manifest.tree);a.equal(tree,g(gdir,'rev-parse',q.base+'^{tree}'));
for(const path of ['src','public','package.json','package-lock.json','index.html'])for(const h of [q.base,q.ci])a.equal(g(gdir,'rev-parse',h+':'+path),g(gdir,'rev-parse',q.prior+':'+path),path);
a.equal(ci.verdict,'PASS');a.equal(ci.build.files,541);a.equal(ci.build.windowsLinuxExact,true);a.equal(ci.build.selectorsCompiledOut,true);
a.equal(Object.values(ci.counts).reduce((x,y)=>x+y,0),389);a.equal(ci.supplemental,9);a.equal(ci.ui04,45);
a.equal(ci.c01.windows.assertions,18);a.equal(ci.c01.linux.assertions,18);
const files=load(prev,'CI09-local','summary.json').buildFiles;
a.equal(files.length,541);
for(const row of files)a.equal(sha(fs.readFileSync(p.join(prev,'IN05-production',row.path))),row.sha256,row.path);
const first=read('foundation-journey/summary.json'),retry=read('foundation-journey-retry/summary.json');
a.equal(first.journey.transitions.length,2);a.match(first.journey.message,/totalMass/);
a.equal(retry.verdict,'PASS');a.equal(retry.journey.pass,true);a.equal(retry.movement.pass,true);
const scripts=['foundation-journey.mjs','foundation-journey-retry.mjs'].map(x=>cat(q.ev,root+x).toString());
const old='custody:r.siltPressureRouteSystem.materialIdentity.totalMass()';
const fixed='siltMounted:r.siltPressureRouteSystem.active,custody:r.siltPressureRouteSystem.materialIdentity?.totalMass()??null';
a.ok(scripts[0].includes(old));a.equal(scripts[0].replace(old,fixed),scripts[1]);
const archives=read('hosted-archive-manifest.json').archives;a.equal(archives.length,10);
for(const row of archives){
 const from=p.join(prev,'hosted-archive',row.group,row.filename),to=e('hosted-archive',row.group,row.filename);
 const data=fs.readFileSync(from);a.equal(sha(data),row.sha256);a.equal(data.length,row.bytes);
 fs.mkdirSync(p.dirname(to),{recursive:true});fs.writeFileSync(to,data,{flag:'wx'});
}
const strategy='G:/My Drive/BUILD_STRATEGY_REFERENCE.md';a.equal(sha(fs.readFileSync(strategy)),previous.strategySHA256);
const blueprint='docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md',reg='dd77f2d813b252e2cbb5f88749d2faaa8e230075';
a.equal(sha(cat(reg,blueprint)),previous.universalSHA256);
const authority=[['b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc','docs/architecture/functional/BLOB_Functional_Architecture_and_Living_Machinery_Blueprint_v1.md'],
 ['b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc','docs/architecture/experience/BLOB_Unified_Experience_Architecture_Blueprint_v1.md'],
 ['1448ede43b5d650b2c7e2829970d0ef1548a291d','EVIDENCE/director/wave-12/v1/BLOB_Flow_Engineering_Foundation_v1.md'],
 ...['PI07-N01.md','PI08-N01.md','FL-I01.md','FL-N03.md','MP09-report.md','PF10-report.md','Pass-register.md'].map(x=>[q.ev,root+x]),
 ...['Player_Learning_Progression_and_Autonomy','Living_Systems_and_Ecology'].map(x=>[q.ev,'docs/architecture/BLOB_'+x+'_Blueprint_v1.md'])].map(([commit,path])=>({commit,path,sha256:sha(cat(commit,path))}));
save('preflight.json',{verdict:'PASS',source:q.base,previous:q.prior,tree,tooling:q.ci,priorEvidence:q.ev,evidenceFiles:plan.files.length,
 archives,authority,original:{head:verified.originalHead,index,clean:true},protected:{main:verified.main,connection61:verified.connection61,recovery:91},
 local,before,manifest,journeyProbe:{productionChange:false,scriptsDifferOnlyIn:fixed,priorEndpoint:first.journey.cell,retry:retry.verdict},scenario:ci.scenario});
console.log(JSON.stringify({source:q.base,tree,verifiedEvidence:104,archives:archives.length,journeyProbe:'verified exact correction'}));