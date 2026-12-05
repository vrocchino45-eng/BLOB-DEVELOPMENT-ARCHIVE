const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","work":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/in02","prom":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/governing","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/publication","physics":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/pi05","uip":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04","uic":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ui04-on-in02","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/ci06","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","base":"18491dcdd608d5e06868a7da573de106ba25647d","prior":"462f1278ea069b41b4c0216335f4bb9363ee38af","tools":"85b2b2732321646d0b9eed9fc159b72b87dff790","ev10":"c1a2cc3cde583a46ee3f3d135f637f6a60edc716","evProm":"6af248e189942b9cace5123ee4f0c54ec9fa736b","ui04":"d2236ace722f9d3449035c0125bc5d493c983934","ui03":"c68944ae723976273d5f2577c4d6c48d529c7362","ui3":"133c979aa0fd420eeede40d51df55c7bda668663","pi04":"18c891838a1e8710e32c550b936341e42466cbe1","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git"};
const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process'),c=require('node:crypto'),a=require('node:assert/strict');
const e=(...x)=>p.join(q.e,...x), read=(...x)=>JSON.parse(fs.readFileSync(e(...x)));
const h=x=>c.createHash('sha256').update(x).digest('hex');
const raw=(...args)=>cp.execFileSync('git',['--no-optional-locks','-C',q.physics,...args],{windowsHide:true,maxBuffer:64e6,stdio:['ignore','pipe','inherit']});
const git=(...args)=>raw(...args).toString().trimEnd();
const expected=['scripts/testPI05Restitution.mjs','src/contact/SiltPairMomentum.js','src/contact/SiltTrajectoryMemory.js','src/contact/siltPairRestitutionAdmission.json','src/main.js'].sort();
const list=x=>x.split(/\r?\n/).filter(Boolean);
if(process.argv[2]==='commit'){
 a.equal(git('rev-parse','HEAD'),q.base);
 a.match(fs.readFileSync(e('PI05-initial.tap'),'utf8'),/^# pass 33\r?$/m);
 a.match(fs.readFileSync(e('PI05-repeat.tap'),'utf8'),/^# pass 1\r?$/m);
 a.deepEqual(list(git('status','--porcelain=v1','-uall')).map(x=>x.slice(3)).sort(),expected);
 raw('add','--',...expected);
 raw('-c','core.whitespace=cr-at-eol','diff','--cached','--check','--',...expected);
 a.deepEqual(list(git('diff','--cached','--name-only')).sort(),expected);
 raw('-c','core.hooksPath='+q.root+'/no-hooks','commit','-m','feat(pi05): admit scoped restitution in the existing Silt pair owner');
 const head=git('rev-parse','HEAD');a.equal(git('rev-parse','HEAD^'),q.base);
 const patch=raw('diff','--binary',q.base,head);
 fs.writeFileSync(e('PI05-I1.patch'),patch,{flag:'wx'});
 const paths=expected.map(path=>({path,sha256:h(raw('cat-file','blob','HEAD:'+path))}));
 fs.writeFileSync(e('PI05-I1-manifest.json'),JSON.stringify({candidate:head,base:q.base,branch:'candidate/pi05-i1',
  files:paths,patchSHA256:h(patch),developmentOnly:true,coefficientFixtures:[0,.5,1],nativeSolver:'SiltTrajectoryMemory'},null,2)+'\n',{flag:'wx'});
 console.log(head);
}else{
 const pin=read('PI05-I1-manifest.json'), result=read('PI05-mounted.json');
 a.equal(result.source,pin.candidate);a.equal(git('rev-parse','HEAD'),pin.candidate);
 a.equal(git('status','--porcelain=v1','-uall'),'');
 a.match(fs.readFileSync(e('PI05-focused.tap'),'utf8'),/^# pass 19\r?$/m);
 a.match(fs.readFileSync(e('PI04-legacy.tap'),'utf8'),/^# pass 15\r?$/m);
 a.match(fs.readFileSync(e('PI05-ordinary-boot.tap'),'utf8'),/^# pass 3\r?$/m);
 a.deepEqual(read('PI04-legacy-mounted.json'),JSON.parse(fs.readFileSync(p.join(q.w10,'evidence','CI05-local-final','mounted.json'))));
 a.deepEqual(result.mounted.map(x=>x.events.length),[1,1,1,1,1,1,0,2,2]);
 const dist=fs.readdirSync(e('pi05-build'),{recursive:true,withFileTypes:true}).filter(x=>x.isFile());
 a.equal(dist.length,541);
 const entry=dist.find(x=>/^index-.*\.js$/.test(x.name));a.ok(entry);
 const js=fs.readFileSync(p.join(entry.parentPath,entry.name),'utf8');
 a.ok(!/\.get\(["']silt(?:Pair|Restitution)["']\)/.test(js));
 const stmt={verdict:'PASS',candidate:pin.candidate,base:q.base,legacyPI04ExactTrace:true,pi05Checks:19,pi04Checks:15,ordinaryBootChecks:3,
  mountedCases:result.mounted.map(x=>({id:x.id,events:x.events.length,retrievals:x.retrievals?.length??0,separation:x.gap??null})),
  production:{outputs:541,legacyAndNewQuerySelectorsCompiledOut:true}};
 fs.writeFileSync(e('PI05-qualification.json'),JSON.stringify(stmt,null,2)+'\n',{flag:'wx'}); console.log(JSON.stringify(stmt));
}
