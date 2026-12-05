(function(){
 const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process'),a=require('node:assert/strict'),c=require('node:crypto');
 const [root,original,readback,phase]=process.argv.slice(2);
 const e=p.join(root,'evidence'), pub=p.join(root,'publication'), dir='EVIDENCE/director/wave-15/v3';
 const remoteEvidence='refs/heads/evidence/director-reviews';
 const utf=(dir,file)=>fs.readFileSync(p.join(dir,file),'utf8').replace(/^\uFEFF/,'');
 const read=(dir,file)=>JSON.parse(utf(dir,file));
 const sha=bytes=>c.createHash('sha256').update(bytes).digest('hex');
 const hash=(dir,file)=>sha(fs.readFileSync(p.join(dir,file)));
 const raw=(dir,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',dir,...args],{maxBuffer:64*1024*1024});
 const git=(dir,...args)=>raw(dir,...args).toString().trimEnd();
 const refMap=(s,separator)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(row=>row.split(separator).reverse()));
 const pre=read(e,'preflight.json'), plan=read(e,'hosted-commit.json'), status=read(e,'hosted-results.json');
 const fresh=read(pub,dir+'/index.json');
 const commit=git(pub,'rev-parse','HEAD'), expected=phase==='after'?commit:pre.v2;
 const expectedRefs={...pre.remote,[remoteEvidence]:expected,[pre.labRef]:plan.commit};
 a.deepEqual(refMap(git(pub,'ls-remote','--refs','origin'),'\t'),expectedRefs);
 a.equal(git(original,'rev-parse','HEAD'),pre.original.head);
 a.equal(git(original,'branch','--show-current'),pre.original.branch);
 a.equal(hash(original,'.git/index'),pre.original.index);
 a.equal(git(original,'status','--porcelain=v1','-uall'),pre.original.status);
 const skipCodex=map=>Object.fromEntries(Object.entries(map).filter(([k])=>!k.startsWith('refs/codex/turn-diffs/')));
 const localNow=skipCodex(refMap(git(original,'for-each-ref','--format=%(objectname) %(refname)'),' '));
 const localExpected=skipCodex(pre.original.refs);
 const trackerChanges=[];
 const tracker='refs/remotes/origin/'+plan.branch;
 if(localNow[tracker]!==undefined&&localExpected[tracker]===undefined){
  a.equal(localNow[tracker],plan.commit);
  localExpected[tracker]=plan.commit;
  trackerChanges.push(tracker);
 }
 const evidenceTracker='refs/remotes/origin/evidence/director-reviews';
 if(phase==='after'&&localNow[evidenceTracker]===commit&&localExpected[evidenceTracker]===pre.v2){
  localExpected[evidenceTracker]=commit;
  trackerChanges.push(evidenceTracker);
 }
 const otherChanges=Object.keys({...localNow,...localExpected}).filter(ref=>localNow[ref]!==localExpected[ref]);
 a.deepEqual(otherChanges,[],'Unexpected original local refs');
 const archive='E:/BLOB-GIT01/recovery', inv=read(archive,'inventory.json');
 a.equal(inv.files.length,91);
 for(const row of inv.files)a.equal(hash(archive,'files/'+row.path),row.sha256,row.path);
 a.equal(hash(archive,inv.bundle.file),inv.bundle.sha256);
 for(const artifact of status.archives)a.equal(hash(p.join(root,'hosted-archive','attempt-'+status.run.attempt),artifact.filename),artifact.sha256);
 for(const doc of fresh.documents){
  const rel=dir+'/'+doc.name, bytes=fs.readFileSync(p.join(readback,rel));
  a.equal(bytes.length,doc.bytes,rel);a.equal(sha(bytes),doc.sha256,rel);
  if(!doc.name.endsWith('.md'))continue;
  for(const m of bytes.toString('utf8').matchAll(/\]\(([^()]+)\)/g)){
   const dest=m[1].split('#')[0];
   if(dest&&!dest.startsWith('https://'))a.ok(fs.existsSync(p.resolve(readback,dir,p.dirname(doc.name),dest)),dest);
  }
 }
 a.equal(hash(readback,dir+'/index.json'),hash(pub,dir+'/index.json'));
 if(phase==='after'){
  a.equal(git(readback,'rev-parse','HEAD'),commit);
  a.equal(git(readback,'rev-parse','HEAD^'),pre.v2);
  a.deepEqual(git(readback,'diff','--name-only',pre.v2,commit).split(/\r?\n/).sort(),
    [...fresh.documents.map(x=>dir+'/'+x.name),dir+'/index.json'].sort());
 }
 const result={phase,commit,previousEvidence:pre.v2,qualification:plan.commit,evidenceFiles:fresh.documents.length+1,
  originalCheckout:pre.original.head,originalIndexIdentical:true,observedAllowedRemoteTrackers:trackerChanges,recoveryFiles:inv.files.length,
  oldRemoteRefCount:Object.keys(pre.remote).length,soleExistingRemoteRefChange:phase==='after'?remoteEvidence:null,
  main:expectedRefs['refs/heads/main'],connection61:expectedRefs['refs/heads/CONNECTION-61'],IN05:pre.baseline,IN06:pre.in06,CI10:pre.ci};
 fs.writeFileSync(p.join(e,'publication-'+phase+'.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result));
})();
