(function(){
 const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process'),c=require('node:crypto'),a=require('node:assert/strict');
 const [root,prior,source,baseline,in06,v2,ci]=process.argv.slice(2);
 const repo=p.join(root,'qualification'), ev=p.join(root,'evidence'), tmp=p.join(root,'tmp');
 const url='https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git',labRef='refs/heads/candidate/w15-v3-qualification';
 const sha=b=>c.createHash('sha256').update(b).digest('hex');
 const json=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
 const raw=(dir,args,env={})=>cp.execFileSync('git',['--no-optional-locks','-C',dir,...args],{env:{...process.env,...env},maxBuffer:128e6});
 const git=(dir,...args)=>raw(dir,args).toString('utf8').trimEnd();
 const parseRefs=(s,sep)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(row=>row.split(sep).reverse()));
 const original={head:git(source,'rev-parse','HEAD'),branch:git(source,'branch','--show-current'),
  index:sha(fs.readFileSync(p.join(source,'.git/index'))),status:git(source,'status','--porcelain=v1','-uall'),
  refs:parseRefs(git(source,'for-each-ref','--format=%(objectname) %(refname)'),' ')};
 a.equal(original.head,'d7517ee78361bed2c50dc726472b9a2aa099331a');a.equal(original.status,'');
 a.ok(!fs.existsSync(repo),'Refusing to overwrite qualification clone');
 for(const d of [ev,tmp,p.join(root,'windows')]) fs.mkdirSync(d,{recursive:true});
 const remote=parseRefs(git(source,'ls-remote','--refs',url),'\t');
 a.equal(remote['refs/heads/integration/in05-p1'],baseline);
 a.equal(remote['refs/heads/evidence/director-reviews'],v2);
 a.equal(remote['refs/heads/candidate/ci10-in06-c1'],ci);
 a.equal(remote['refs/heads/integration/in06-p1'],undefined);
 a.equal(remote[labRef],undefined);
 a.equal(remote['refs/heads/CONNECTION-61'],'26e8cda5e8237252a822cba271849076252da1da');
 git(root,'clone','--quiet','--shared','--no-checkout','--no-tags',p.join(prior,'sources'),repo);
 for(const [k,v] of [['core.autocrlf','false'],['core.longpaths','true'],['core.hooksPath',p.join(root,'no-hooks')]])git(repo,'config',k,v);
 git(repo,'remote','set-url','origin',url);
 git(repo,'fetch','--no-tags',url,'refs/heads/evidence/director-reviews:refs/archive/w15v2','refs/heads/integration/in05-p1:refs/archive/in05','refs/heads/candidate/ci10-in06-c1:refs/archive/ci10');
 a.equal(git(repo,'rev-parse','refs/archive/w15v2'),v2);
 a.equal(git(repo,'rev-parse','refs/archive/in05'),baseline);
 a.equal(git(repo,'rev-parse','refs/archive/ci10'),ci);
 git(repo,'checkout','--quiet','--detach',v2);
 git(repo,'merge-base','--is-ancestor',baseline,in06);git(repo,'merge-base','--is-ancestor',in06,ci);
 const cat=(commit,rel)=>raw(repo,['cat-file','blob',commit+':'+rel]);
 const d2='EVIDENCE/director/wave-15/v2/',d1='EVIDENCE/director/wave-15/v1/';
 const v2index=JSON.parse(cat(v2,d2+'index.json'));a.equal(v2index.documents.length,27);
 for(const r of v2index.documents){const b=cat(v2,d2+r.name);a.equal(sha(b),r.sha256,r.name);a.equal(b.length,r.bytes);}
 const pinned=JSON.parse(cat(v2,d2+'results/gates.json'));
 a.equal(pinned.windows.build.pinnedCount,541);a.equal(pinned.windows.build.actualCount,541);a.equal(pinned.windows.build.byteParity,true);
 const m=JSON.parse(cat(v2,d1+'IN06-C1-manifest.json'));
 const files=git(repo,'diff','--name-only',baseline,in06).split(/\r?\n/).sort();
 a.equal(m.candidate,in06);a.equal(m.base,baseline);a.equal(files.length,6);a.deepEqual(files,[...m.inventory.map(x=>x.path)].sort());
 const rows=m.inventory.map(row=>{
  const b=cat(in06,row.path);a.equal(sha(b),row.sha256,row.path);
  return {...row,blob:git(repo,'rev-parse',in06+':'+row.path),bytes:b.length};
 });
 const tree=git(repo,'rev-parse',in06+'^{tree}');a.equal(tree,m.tree);
 const patch=cat(v2,d1+'IN06-C1.patch');a.equal(sha(patch),m.patchSHA256);
 const patchFile=p.join(ev,'IN06-exact.patch');fs.writeFileSync(patchFile,patch,{flag:'wx'});
 const patchEnv={GIT_INDEX_FILE:p.join(tmp,'in06-verify-index')};
 for(const args of [['read-tree',baseline],['apply','--cached','--check',patchFile],['apply','--cached',patchFile],['write-tree']]){
  const value=raw(repo,args,patchEnv).toString().trim();
  if(args[0]==='write-tree')a.equal(value,tree);
 }
 const unchanged={};
 for(const key of ['src','public','package.json','package-lock.json','index.html']){
  const object=git(repo,'rev-parse',baseline+':'+key);
  a.equal(git(repo,'rev-parse',in06+':'+key),object);
  a.equal(git(repo,'rev-parse',ci+':'+key),object);unchanged[key]=object;
 }
 const recoveryRoot='E:/BLOB-GIT01/recovery';
 const inv=JSON.parse(fs.readFileSync(p.join(recoveryRoot,'inventory.json'),'utf8').replace(/^\uFEFF/,''));
 a.equal(inv.files.length,91);
 for(const row of inv.files)a.equal(sha(fs.readFileSync(p.join(recoveryRoot,'files',row.path))),row.sha256,row.path);
 a.equal(sha(fs.readFileSync(p.join(recoveryRoot,inv.bundle.file))),inv.bundle.sha256);
 json(p.join(ev,'IN06-DIRECTOR-ADMISSION.json'),{disposition:'awaiting-director',baseline,candidate:in06,tooling:ci,
  evidence:v2,tree,parents:git(repo,'rev-list','--parents','-n1',in06).split(' ').slice(1),patchSHA256:m.patchSHA256,
  reconstructedTreeMatches:true,files:rows,unchanged,sourceScope:'Six previously qualified experimental files only'});
 json(p.join(ev,'preflight.json'),{baseline,in06,v2,ci,labRef,remote,original,archiveFileCount:91,evidenceFiles:28});
 console.log(JSON.stringify({verdict:'PASS',baseline,in06,tree,v2,ci,files:rows.length,remoteRefs:Object.keys(remote).length,archiveFileCount:91}));
})();
