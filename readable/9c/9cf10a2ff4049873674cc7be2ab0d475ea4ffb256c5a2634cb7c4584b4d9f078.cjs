(function(){
 const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process');
 const a=require('node:assert/strict'),c=require('node:crypto'),[root,source,from,phase]=process.argv.slice(2);
 const d='EVIDENCE/director/wave-15/v2', branch='refs/heads/evidence/director-reviews';
 const e=p.join(root,'evidence'), pub=p.join(root,'publication');
 const file=(cwd,f)=>fs.readFileSync(p.join(cwd,f));
 const json=(cwd,f)=>JSON.parse(file(cwd,f).toString('utf8').replace(/^\uFEFF/,''));
 const sha=b=>c.createHash('sha256').update(b).digest('hex');
 const r=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{maxBuffer:64e6});
 const g=(cwd,...args)=>r(cwd,...args).toString('utf8').trimEnd();
 const map=(s,delim)=>Object.fromEntries(s.split(/\r?\n/).filter(Boolean).map(v=>v.split(delim).reverse()));
 const pre=json(e,'preflight.json'), draft=json(pub,d+'/index.json');
 const prior=pre.evidence;
 const current=g(pub,'rev-parse','HEAD');
 const target=phase==='before'?prior:current;
 const url=g(pub,'remote','get-url','origin');
 a.equal(url,'https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git');
 a.deepEqual(map(g(pub,'ls-remote','--refs',url),'\t'),{...pre.before,[branch]:target});
 a.equal(g(source,'rev-parse','HEAD'),pre.original.head);
 a.equal(sha(file(source,'.git/index')),pre.original.index);
 a.equal(g(source,'status','--porcelain=v1','-uall'),'');
 const unchangedLocal=refs=>Object.fromEntries(Object.entries(refs).filter(([k])=>!k.startsWith('refs/codex/turn-diffs/')));
 a.deepEqual(unchangedLocal(map(g(source,'for-each-ref','--format=%(objectname) %(refname)'),' ')),unchangedLocal(pre.local));
 const archive='E:/BLOB-GIT01/recovery', inv=json(archive,'inventory.json');
 a.equal(inv.files.length,91);
 for(const f of inv.files)a.equal(sha(file(archive,'files/'+f.path)),f.sha256,f.path);
 a.equal(sha(file(archive,inv.bundle.file)),inv.bundle.sha256);
 for(const doc of draft.documents){
  const name=d+'/'+doc.name, data=file(from,name);
  a.equal(sha(data),doc.sha256,doc.name);a.equal(data.length,doc.bytes);
  if(doc.name.endsWith('.md')){
   for(const m of data.toString().matchAll(/\]\(([^()]+)\)/g)){
    const dest=m[1].split('#')[0];
    if(dest&&!dest.startsWith('https://'))a.ok(fs.existsSync(p.resolve(from,d,p.dirname(doc.name),dest)),dest);
   }
  }
 }
 a.equal(sha(file(from,d+'/index.json')),sha(file(pub,d+'/index.json')));
 if(phase==='after'){
  a.equal(g(from,'rev-parse','HEAD'),current);a.equal(g(from,'rev-parse','HEAD^'),prior);
  a.deepEqual(g(from,'diff','--name-only',prior,current).split(/\r?\n/).sort(),
   [...draft.documents.map(x=>d+'/'+x.name),d+'/index.json'].sort());
 }
 const proof={phase,commit:current,previousEvidence:prior,files:draft.documents.length+1,localCheckout:pre.original.head,
  main:pre.main,connection61:pre.connection61,recoveryFiles:inv.files.length,remoteRefs:Object.keys(pre.before).length,
  exactCandidate:g(pub,'rev-parse',pre.candidate),ci10:g(pub,'rev-parse',pre.tooling)};
 fs.writeFileSync(p.join(e,'publication-'+phase+'.json'),JSON.stringify(proof,null,2)+'\n');
 console.log(JSON.stringify(proof));
})();
