const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","prom":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/governing","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/publication","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","git01":"E:/BLOB-GIT01","base":"18491dcdd608d5e06868a7da573de106ba25647d","prior":"462f1278ea069b41b4c0216335f4bb9363ee38af","tools":"85b2b2732321646d0b9eed9fc159b72b87dff790","ev10":"c1a2cc3cde583a46ee3f3d135f637f6a60edc716","ui04":"d2236ace722f9d3449035c0125bc5d493c983934","ui03":"c68944ae723976273d5f2577c4d6c48d529c7362","ui3":"133c979aa0fd420eeede40d51df55c7bda668663","pi04":"18c891838a1e8710e32c550b936341e42466cbe1","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","work":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/in02","physics":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/pi05","uip":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04","uic":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04-on-in02","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ci06","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache"};
const fs=require('node:fs'),p=require('node:path'),c=require('node:crypto'),cp=require('node:child_process'),a=require('node:assert/strict');
const read=(...args)=>JSON.parse(fs.readFileSync(p.join(...args)));
const sha=x=>c.createHash('sha256').update(x).digest('hex');
const f=x=>p.join(q.e,x), original=q.w10+'/evidence/wave10-published/fresh-remote/EVIDENCE/director/wave-10/v1';
const manifest=read(original,'UI04-I1-manifest.json'), promotion=read(q.e,'IN02-P1-verified.json');
const raw=(root,args,env)=>cp.execFileSync('git',['--no-optional-locks','-C',root,...args],{env:{...process.env,...env},maxBuffer:96e6,windowsHide:true,stdio:['ignore','pipe','inherit']});
const git=(root,...args)=>raw(root,args).toString().trimEnd();
const list=x=>x.trim().split(/\r?\n/).filter(Boolean);
const json=(name,x)=>fs.writeFileSync(f(name),JSON.stringify(x,null,2)+'\n',{flag:'wx'});
const paths=manifest.files.map(x=>x.path).sort(), patch=p.join(original,'UI04-I1.patch');
a.equal(promotion.governing,q.base);a.equal(manifest.commit,q.ui04);a.equal(manifest.base,q.ui03);
a.equal(sha(fs.readFileSync(patch)),manifest.patchSHA256);
function confirm(root,check){for(const row of manifest.files)a.equal(sha(raw(root,['cat-file','blob',check+':'+row.path])),row.sha256,row.path);}
if(process.argv[2]==='prepare'){
 a.equal(git(q.uip,'rev-parse','HEAD'),q.ui04);a.equal(git(q.uip,'rev-parse','HEAD^'),q.ui03);
 a.deepEqual(list(git(q.uip,'diff','--name-only',q.ui03,q.ui04)).sort(),paths);
 const env={GIT_INDEX_FILE:p.join(q.root,'tmp','ui04-reconstructed.index')};
 raw(q.uip,['read-tree',q.ui03],env);
 raw(q.uip,['-c','core.whitespace=cr-at-eol','apply','--cached','--check',patch],env);
 raw(q.uip,['-c','core.whitespace=cr-at-eol','apply','--cached',patch],env);
 a.equal(raw(q.uip,['write-tree'],env).toString().trim(),git(q.uip,'rev-parse',q.ui04+'^{tree}'));
 confirm(q.uip,'HEAD');
 a.equal(git(q.uic,'rev-parse','HEAD'),q.base);a.equal(git(q.uic,'status','--porcelain=v1','-uall'),'');
 git(q.uic,'-c','core.whitespace=cr-at-eol','apply','--index','--check',patch);
 git(q.uic,'-c','core.whitespace=cr-at-eol','apply','--index',patch);
 a.deepEqual(list(git(q.uic,'diff','--cached','--name-only')).sort(),paths);
 confirm(q.uic,'');
 git(q.uic,'-c','core.hooksPath='+q.root+'/no-hooks','commit','-m','test(ui04): verify source compatibility on IN02');
 const compatibility=git(q.uic,'rev-parse','HEAD');confirm(q.uic,'HEAD');
 json('UI04-preflight.json',{candidate:q.ui04,base:q.ui03,compatibility,compatibilityBase:q.base,exactPatchTreeMatch:true,files:manifest.files});
 console.log(JSON.stringify({candidate:q.ui04,compatibility}));
}else{
 const proof=read(q.e,'UI04-preflight.json');
 a.equal(git(q.uip,'status','--porcelain=v1','-uall'),'');a.equal(git(q.uic,'status','--porcelain=v1','-uall'),'');
 for(const test of ['UI04-P1-exact.tap','UI04-P1-IN02.tap']){
  const output=fs.readFileSync(f(test),'utf8');a.match(output,/^# pass 45\r?$/m);a.match(output,/^# fail 0\r?$/m);
 }
 const observed=read(q.e,'UI04-IN02-parity.json'), expected=read(q.w10,'evidence','parity-D.json');
 a.equal(observed.source,proof.compatibility);a.deepEqual(observed.observations,expected.observations);
 const browser=read(q.e,'ui04-browser','UI04-browser.json');a.equal(browser.verdict,'PASS');
 a.equal(browser.active.owner.receiverId,browser.active.model.actualRecipient);
 const refs=x=>Object.fromEntries(list(x).map(line=>line.split('\t').reverse()));
 const remote=()=>refs(git(q.uip,'ls-remote','--refs',q.url));
 const before=promotion.expectedRemote;
 a.deepEqual(remote(),before);
 const dest='refs/heads/candidate/ui04-p1';a.equal(before[dest],undefined);
 git(q.uip,'-c','push.followTags=false','push','--porcelain',q.url,q.ui04+':'+dest);
 git(q.uip,'fetch','--no-tags',q.url,dest);a.equal(git(q.uip,'rev-parse','FETCH_HEAD'),q.ui04);
 a.deepEqual(remote(),{...before,[dest]:q.ui04});
 json('UI04-P1-qualification.json',{...proof,verdict:'PASS',publishedBranch:'candidate/ui04-p1',freshFetch:true,exactTests:45,IN02CompatibilityTests:45,
  browser:'PASS',ordinaryParity:'exact measured physical and receiver state',knownStates:'Same-step accepted/retarget/missing/stale/mode interruption/remount and owner fallback',
  scope:'Independent UI04 candidate. Governing IN02 has no UI04 overlay.'});
 console.log(JSON.stringify({publish:q.ui04,axis:'45+45, browser and IN02 owner parity'}));
}
