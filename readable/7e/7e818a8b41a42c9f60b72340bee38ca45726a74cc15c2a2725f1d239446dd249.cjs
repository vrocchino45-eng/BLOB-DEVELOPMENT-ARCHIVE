const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-14/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),a=require('assert/strict'),c=require('crypto'),cp=require('child_process');
const g=(dir,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',dir,...args],{encoding:'utf8',windowsHide:true,maxBuffer:8e6,stdio:['ignore','pipe','inherit']}).trimEnd();
const e=(...n)=>p.join(q.e,...n), sha=s=>c.createHash('sha256').update(s).digest('hex');
const json=(name,value)=>fs.writeFileSync(e(name),JSON.stringify(value,null,2)+'\n',{flag:'wx'});
const sections={
 pi07:{docs:['PI07-N01.md'],test:['pi07','pi07-sliding-reference.test.mjs'],sources:['pi07-sliding-reference.mjs','pi07-sliding-reference.test.mjs'],count:7,report:'PI07-N01.tap'},
 pi08:{docs:['PI08-N01.md']},
 topology:{docs:['FL-N03.md'],test:['contracts','fl-n03-reference.test.mjs'],sources:['fl-n03-reference.test.mjs'],count:7,report:'FL-N03.tap'},
 architecture:{docs:["BLOB_Player_Learning_Progression_and_Autonomy_Blueprint_v1.md","BLOB_Living_Systems_and_Ecology_Blueprint_v1.md"]}
};
const commits=[];
for(const [track,config] of Object.entries(sections)){
 const work=p.join(q.root,track);
 a.equal(g(work,'rev-parse','HEAD'),q.base);a.equal(g(work,'status','--porcelain=v1','-uall'),'');
 const target=track==='architecture'?'docs/architecture':'docs/director/wave-14';
 const docPaths=config.docs.map(name=>target+'/'+name);
 fs.mkdirSync(p.join(work,target),{recursive:true});
 for(const [i,name] of config.docs.entries()){
  const body=fs.readFileSync(p.join(q.root,'tmp/contracts',name),'utf8').trimEnd()+'\n';
  fs.writeFileSync(p.join(work,docPaths[i]),body,{flag:'wx'});
  const destination=track==='architecture'?e('architecture',name):e(name);
  fs.mkdirSync(p.dirname(destination),{recursive:true});fs.writeFileSync(destination,body,{flag:'wx'});
 }
 function commit(changes,message){
  g(work,'add','--',...changes);g(work,'diff','--cached','--check');
  a.deepEqual(g(work,'diff','--cached','--name-only').split(/\r?\n/).sort(),[...changes].sort());
  g(work,'commit','-m',message);return g(work,'rev-parse','HEAD');
 }
 const doc=commit(docPaths,'docs(director): record Wave 14 '+track+' architecture');
 let test=null;
 if(config.test){
  const [srcFolder,testName]=config.test, dir='BLOB_BOT_SERIES1/director/numerics/wave-14';
  fs.mkdirSync(p.join(work,dir),{recursive:true});
  for(const name of config.sources){
   const body=fs.readFileSync(p.join(q.root,'tmp',srcFolder,name),'utf8').trimEnd()+'\n';
   fs.writeFileSync(p.join(work,dir,name),body,{flag:'wx'});
   if(!fs.existsSync(e(name)))fs.writeFileSync(e(name),body,{flag:'wx'});
  }
  const output=cp.execFileSync(process.execPath,['--test','--test-reporter=tap',dir+'/'+testName],{cwd:work});
  a.match(output.toString(),new RegExp('^# pass '+config.count+'$','m'));
  fs.writeFileSync(e(config.report),output,{flag:'wx'});
  test=commit(config.sources.map(name=>dir+'/'+name),'test(director): verify '+track+' numerical contract');
 }
 a.equal(g(work,'status','--porcelain=v1','-uall'),'');
 commits.push({track,base:q.base,doc,test,files:docPaths.map(path=>({path,sha256:sha(fs.readFileSync(p.join(work,path)))})),tests:config.count??0});
}
fs.copyFileSync(p.join(q.root,'tmp/contracts/FL-I01.md'),e('FL-I01.md'),fs.constants.COPYFILE_EXCL);
json('Contract-registration.json',{commits,lpLeStatus:'PARTIAL_SOURCE',unavailable:['LP-01–07 consolidated text','LE-01–09 consolidated text','LP-T01–60','LE-T01–80','LP-I01–05','LE laws and conditional fixtures','LO-01–05 specifications'],authoritySearched:['uploaded project work orders','local shared Drive project reference files','retained Wave 12 and Wave 13 evidence','registered FA and ED blueprints']});
console.log(JSON.stringify(commits));