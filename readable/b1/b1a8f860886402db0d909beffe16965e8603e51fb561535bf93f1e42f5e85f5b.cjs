const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"}, dirs={"In04":"integration/in04-p1","pi07":"audit/pi07-n01","pi08":"audit/pi08-n01","flow":"experiment/fl-i01","topology":"audit/fl-n03","mp09":"audit/mp09-visual-lock","architecture":"audit/lp-le-wave14","pf10":"audit/pf10","publication":"local/wave14-evidence"};
const fs=require('fs'),path=require('path'),a=require('assert/strict'),cp=require('child_process');
const git=(dir,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',dir,...args],{windowsHide:true,maxBuffer:96e6,encoding:'utf8',stdio:['ignore','pipe','inherit']}).trimEnd();
const promotion=JSON.parse(fs.readFileSync(path.join(q.e,'IN04-P1-promotion.json')));a.equal(promotion.commit,q.base);
const reports=[];
for(const [name,branch] of Object.entries(dirs)){
 const target=path.join(q.root,name.toLowerCase()), head=name==='publication'?q.ev:q.base;
 git(q.g,'worktree','add','--quiet','-b',branch,target,head);
 a.equal(git(target,'rev-parse','HEAD'),head);
 a.equal(git(target,'status','--porcelain=v1','-uall'),'');
 if(['In04','mp09','pf10'].includes(name))for(const dep of ['node_modules','BLOB_BOT_SERIES1/node_modules']){
  const source=path.join(q.prev,'in04',dep);
  a.ok(fs.statSync(source).isDirectory());
  fs.symlinkSync(source,path.join(target,dep),'junction');
 }
 reports.push({worktree:name.toLowerCase(),branch,source:head,clean:true});
}
fs.writeFileSync(path.join(q.e,'Isolation-manifest.json'),JSON.stringify(reports,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(reports));