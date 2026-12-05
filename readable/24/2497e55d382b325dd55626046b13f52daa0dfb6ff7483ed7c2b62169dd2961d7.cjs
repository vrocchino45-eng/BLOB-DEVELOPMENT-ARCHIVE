const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","base":"1d4e4c649723a10288dc18accd99a60cbaeb9d5a","prior":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","ci":"d0985452c018af0cda3d7f6093aeb452e85c303f","ev":"d23a42d95e132fb9b86380501524f2e7aac3405e","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const root=q.root, e=p.join(root,'evidence'),g=p.join(root,'sources'),read=n=>JSON.parse(fs.readFileSync(p.join(e,n)));
const git=(cwd,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',cwd,...args],{encoding:'utf8',windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']}).trimEnd();
const refs=()=>Object.fromEntries(git(g,'ls-remote','--refs',q.url).split(/\r?\n/).filter(Boolean).map(x=>x.split('\t').reverse()));
const pre=read('preflight.json'), ref='refs/heads/integration/in05-p1';
a.equal(pre.verdict,'PASS');a.equal(pre.source,q.base);a.deepEqual(refs(),pre.before);a.equal(pre.before[ref],undefined);
const original=process.cwd();
a.equal(git(original,'status','--porcelain=v1','-uall'),'');a.equal(c.createHash('sha256').update(fs.readFileSync(p.join(original,'.git','index'))).digest('hex'),pre.original.index);
git(g,'-c','push.followTags=false','push','--porcelain',q.url,q.base+':'+ref);
const expected={...pre.before,[ref]:q.base};a.deepEqual(refs(),expected);
git(g,'fetch','--no-tags',q.url,ref);a.equal(git(g,'rev-parse','FETCH_HEAD'),q.base);
const write=(n,x)=>fs.writeFileSync(p.join(e,n),JSON.stringify(x,null,2)+'\n',{flag:'wx'});
write('IN05-P1-promotion.json',{verdict:'PASS',branch:'integration/in05-p1',commit:q.base,previous:q.prior,
 tree:pre.tree,ci09:q.ci,priorEvidence:q.ev,inventory:pre.manifest.inventory,productionOutputsVerified:541,
 journeyProbe:pre.journeyProbe,protected:pre.protected,expected});
console.log(JSON.stringify({promoted:q.base,tree:pre.tree}));
const dirs=[['in05','integration/in05-p1'],['attachment','experiment/pi08-i01'],['topology','experiment/fl-i02'],['support','audit/pi07-n02'],
 ['structure','audit/fe-s01'],['cx01','audit/cx01-a'],['mp10','review/mp10'],['architecture','audit/architecture-wave15'],['pf11','audit/pf11'],['publication','local/wave15-evidence']];
const rows=[];
for(const [name,branch] of dirs){
 const path=p.join(root,name), h=name==='publication'?q.ev:q.base;
 git(g,'worktree','add','--quiet','-b',branch,path,h);
 a.equal(git(path,'rev-parse','HEAD'),h);a.equal(git(path,'status','--porcelain=v1','-uall'),'');
 if(['in05','cx01','pf11'].includes(name))for(const dep of ['node_modules','BLOB_BOT_SERIES1/node_modules'])
  fs.symlinkSync(p.join(q.prev,'ci09',dep),p.join(path,dep),'junction');
 rows.push({name,branch,head:h,clean:true});
}
write('Isolation-manifest.json',rows);console.log(JSON.stringify({isolated:rows.length}));