const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/evidence","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/sources","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","w11":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/publication","pi":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/pi06","baseDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in03","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in04","ciDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/ci08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","ten":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"310b827c5a2f446beb33c60545bdf17a9b6e204d","prior":"18491dcdd608d5e06868a7da573de106ba25647d","ci":"cb4b746f4e677e8bc104b9bdd42eb8de4029980f","ev":"1448ede43b5d650b2c7e2829970d0ef1548a291d","ev11":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","work":"C:/Users/vrocc_000/.codex/attachments/1ae28b97-961f-40fb-8eea-24d88b4069d2/Pasted text.txt"};
const fs=require('fs'),p=require('path'),cp=require('child_process'),a=require('assert/strict');
const promotion=JSON.parse(fs.readFileSync(p.join(q.e,'IN03-P1-verified.json')));a.equal(promotion.governing,q.base);
const g=(dir,args)=>cp.execFileSync('git',['--no-optional-locks','-C',dir,...args],{windowsHide:true,encoding:'utf8',maxBuffer:96e6,stdio:['ignore','pipe','inherit']}).trimEnd();
const tracks=[
 ['in03',null,true],
 ['fl-n02',['src','public/data','docs','scripts'],false],
 ['mp08',['src','public','BLOB_BOT_SERIES1','scripts'],true],
 ['fa',['src','public/data','docs','reference_docs'],false],
 ['ed',['src','public/data','docs','reference_docs'],false],
 ['pf09',['src','public','BLOB_BOT_SERIES1','scripts'],true]
];
const out=[];
for(const [name,paths,deps] of tracks){
 const cwd=p.join(q.root,name);g(q.git,['worktree','add','--quiet','--detach',...(paths?['--no-checkout']:[]),cwd,q.base]);
 if(paths){
  g(cwd,['sparse-checkout','set','--cone',...paths]);
  g(cwd,['checkout','--quiet','--detach',q.base]);
 }
 a.equal(g(cwd,['rev-parse','HEAD']),q.base);
 a.equal(g(cwd,['status','--porcelain=v1','-uall']),'');
 if(deps){
  const source=q.prev+'/ci07';
  fs.symlinkSync(p.join(source,'node_modules'),p.join(cwd,'node_modules'),'junction');
  fs.symlinkSync(p.join(source,'BLOB_BOT_SERIES1','node_modules'),p.join(cwd,'BLOB_BOT_SERIES1','node_modules'),'junction');
 }
 out.push({track:name,source:q.base,checkout:name,materializedScope:paths??'complete',lockfile:deps?'unchanged, preverified dependency directories reused':null});
 console.log(name+' clean '+q.base);
}
fs.writeFileSync(p.join(q.e,'Isolation-manifest.json'),JSON.stringify(out,null,2)+'\n',{flag:'wx'});
