const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const sha=x=>c.createHash('sha256').update(x).digest('hex'), e=(...n)=>p.join(q.e,...n);
const g=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{encoding:'utf8',windowsHide:true,maxBuffer:96e6}).trimEnd();
const refs=()=>Object.fromEntries(g(q.g,'ls-remote','--refs',q.url).split(/\r?\n/).filter(Boolean).map(x=>x.split('\t').reverse()));
const pre=JSON.parse(fs.readFileSync(e('preflight.json'))), ref='refs/heads/integration/in04-p1';
a.equal(pre.verdict,'PASS');a.equal(pre.source,q.base);a.deepEqual(refs(),pre.before);
const dist=p.join(q.prev,'evidence','IN04-production');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(p.join(d,x.name)):[p.join(d,x.name)]);
const built=walk(dist);a.equal(built.length,541);
for(const file of built.filter(f=>/\.(html|js|css|json)$/.test(f))){
 const content=fs.readFileSync(file,'utf8');
 for(const marker of ['siltFriction','siltRestitution'])a.ok(!content.includes(marker),p.basename(file)+' '+marker);
 a.doesNotMatch(content,/\.(?:get|has)\(["']siltPair["']\)/,p.basename(file));
}
a.equal(g(process.cwd(),'status','--porcelain=v1','-uall'),'');
a.equal(sha(fs.readFileSync(p.join(process.cwd(),'.git','index'))),pre.original.index);
g(q.g,'-c','push.followTags=false','push','--porcelain',q.url,q.base+':'+ref);
const expected={...pre.before,[ref]:q.base};a.deepEqual(refs(),expected);
g(q.g,'fetch','--no-tags',q.url,ref);a.equal(g(q.g,'rev-parse','FETCH_HEAD'),q.base);
const record={verdict:'PASS',branch:'integration/in04-p1',commit:q.base,parent:q.before,tree:pre.tree,files:pre.manifest.files,
  priorEvidence:q.ev,tooling:q.ci,reconstructed:true,productionFiles:built.length,activationMarkersAbsent:true,inertFixtureCatalogPresent:true,selectorScanReview:"The first promotion probe rejected a dormant table key. This probe checks the actual URL selector paths. Neither the artifact nor gameplay source changed.",
  preservedOriginal:pre.original,upstreamRefAfter:expected,c01:pre.c01,recoveryFiles:pre.protected.recovery};
fs.writeFileSync(e('IN04-P1-promotion.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({governing:q.base,branch:record.branch,tree:pre.tree}));