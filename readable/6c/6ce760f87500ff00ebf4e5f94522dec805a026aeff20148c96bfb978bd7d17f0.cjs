const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"462f1278ea069b41b4c0216335f4bb9363ee38af","pi03":"1c86d1f5a2466e218bc667d4a969a24d2be08797","dl":"bd8622941baac6fc74cc09f47438d205862bb053","prior":"fca9ae3af6bdbd7a2ed26984091251308c0f591b","uiSha":"c68944ae723976273d5f2577c4d6c48d529c7362","uiRev":"133c979aa0fd420eeede40d51df55c7bda668663","ci03":"c8c9136f4f4d2387a1f02f71c88908f1c5f4a65b","chromium":"bdbabf733c40fa36cbd44b2e9c7eb3472dd7b97d","baseline":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","oldEvidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/evidence","uiOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ui","ciOld":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","pinBrowser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","w7":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","evidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/evidence","runtime":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/runtime","ui":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ui","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci","publication":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/publication","tmp":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/tmp","npm-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/npm-cache","vite-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/vite-cache","architecture":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/architecture","prevPub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence/wave08-published/fresh-remote/EVIDENCE/director/wave-08/v1","ci04":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04","runtimeHead":"18c891838a1e8710e32c550b936341e42466cbe1","ciFinal":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09/ci04-final","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","maint":"2ced7acdb5a3f6a30629c0a824e97890abcc52b8","reg":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","blue":"docs/architecture/universal/BLOB_Universal_Physics_and_Organization_Blueprint_v1.md","ciHead":"e6688a95d3e2bcb04dd098a40743b84764c49307","repoDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/pi04","combined":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/in02","uiWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ui04","pub":"E:/BLOB-DIRECTOR-EVIDENCE-PUBLICATION","dHead":"18491dcdd608d5e06868a7da573de106ba25647d","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/ci05","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10/publication","w3":"E:/BLOB-PARALLEL-CONVERGENCE-WAVE-03","w4":"E:/BLOB-PARALLEL-CONVERGENCE-WAVE-04"};

const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),c=require('node:crypto'),cp=require('node:child_process');
const sha=bytes=>c.createHash('sha256').update(bytes).digest('hex');
const raw=(root,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',root,...args],{windowsHide:true,maxBuffer:96e6});
const git=(root,...args)=>raw(root,...args).toString('utf8').trimEnd();
const parse=value=>Object.fromEntries(value.split(/\r?\n/).filter(Boolean).map(line=>line.split('\t').reverse()));
const jread=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const write=(file,value)=>{fs.mkdirSync(p.dirname(file),{recursive:true});fs.writeFileSync(file,value,{flag:'wx'});};
const json=(file,value)=>write(file,JSON.stringify(value,null,2)+'\n');
const repoUrl='https://github.com/'+q.repo;

const escaped=/\\+/g;
const commonPaths=[
 [q.w4+'/evidence','<wave-04-archive>'],[q.w3+'/evidence','<wave-03-archive>'],
 [q.e,'<wave-05-archive>'],[q.root,'<wave-05-workspace>'],[q.w4,'<wave-04-workspace>'],[q.w3,'<wave-03-workspace>'],
 [q.pub,'<prior-publication-workspace>']
];
function redact(value) {
  // This filter applies to descriptive evidence. Source patches retain their exact bytes.
  return value.replace(/[A-Z]:[\\/][^"'\r\n<>\x60|]*/g,match=>{
    const normalized=match.replace(escaped,'/');
    const [base,label]=commonPaths.find(([base])=>normalized.toLowerCase().startsWith(base.toLowerCase()))??[];
    return base?label+normalized.slice(base.length):'<local-path>';
  }).replace(/file:\/\/\/(?=[<])/g,'');
}
function cleanObject(item) {
  if(typeof item==='string')return redact(item);
  if(Array.isArray(item))return item.map(cleanObject);
  if(item&&typeof item==='object')return Object.fromEntries(Object.entries(item).map(([key,value])=>[redact(key),cleanObject(value)]));
  return item;
}

const wave=process.argv[2];
a.equal(wave,'10');
const ready=jread(p.join(q.e,'wave'+wave+'-prepared.json'));
Object.assign(q,{checkout:q.v,tree:'EVIDENCE/director',work:p.join(q.e,'wave'+wave+'-published'),tag:ready.tag,branch:'evidence/director-reviews'});
const archives={'wave-10':q.e};
const assets=ready.assets, pre={before:ready.before,remoteCount:Object.keys(ready.before).length};
const target='refs/heads/'+q.branch,tag='refs/tags/'+q.tag;
const expected={...pre.before,[target]:ready.head,[tag]:ready.head};
const api='https://api.github.com/repos/'+q.repo;
const store=(name,d)=>json(p.join(q.work,name),d);
fs.mkdirSync(q.work);
async function main(){
 a.equal(git(q.checkout,'rev-parse','HEAD'),ready.head);a.equal(git(q.checkout,'rev-parse','HEAD^'),ready.parent);
 a.equal(git(q.checkout,'status','--porcelain=v1','-uall'),'');
 a.deepEqual(parse(git(q.checkout,'ls-remote','--refs',q.url)),pre.before);
 const saved=new Map(assets.map(row=>{
  const bytes=fs.readFileSync(p.join(archives[row.archive??ready.archive],row.source));a.equal(sha(bytes),row.sha256);a.equal(bytes.length,row.bytes);
  return [row.filename,bytes];
 }));
 const input='protocol=https\nhost=github.com\npath='+q.repo+'.git\n\n';
 const credentials=cp.spawnSync('git',['credential','fill'],{input,encoding:'utf8',windowsHide:true,
  env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'}});
 const token=credentials.stdout?.split(/\r?\n/).find(line=>line.startsWith('password='))?.slice(9);
 a.ok(token&&credentials.status===0,'Existing GitHub credential unavailable');
 const headers={Authorization:'Bearer '+token,'User-Agent':'BLOB-Director-Evidence',Accept:'application/vnd.github+json'};
 async function request(url,method,body,contentType='application/json'){
  const args={method,headers:{...headers,...(body?{'Content-Type':contentType}:{})}};
  if(body)args.body=body;
  const response=await fetch(url,args);
  if(!response.ok)throw Error(method+' '+new URL(url).pathname+' => '+response.status);
  return response.json();
 }
 const check=await fetch(api+'/releases/tags/'+q.tag,{headers});
 a.equal(check.status,404,'Release destination already exists');
 const push=git(q.checkout,'-c','push.followTags=false','push','--porcelain',q.url,ready.head+':'+target);
 fs.writeFileSync(q.work+'/branch-push.log',push+'\n',{flag:'wx'});
 a.deepEqual(parse(git(q.checkout,'ls-remote','--refs',q.url)),{...pre.before,[target]:ready.head});
 const draft=await request(api+'/releases','POST',JSON.stringify({
  tag_name:q.tag,target_commitish:ready.head,name:'Wave '+wave+' Director evidence v1',
  body:'Director and engineering evidence. See the versioned index for build identity, timing limitations, retention and checksums.\n\n[Evidence index](https://github.com/'+q.repo+'/tree/'+ready.head+'/'+q.tree+'/wave-'+wave+'/v1)\n',
  draft:true,prerelease:true,make_latest:'false'
 }));
 a.equal(draft.draft,true);a.equal(draft.tag_name,q.tag);a.equal(draft.target_commitish,ready.head);
 store('draft-release.json',{id:draft.id,tag:q.tag,commit:ready.head});
 const uploads=[];
 for(const asset of assets){
  const upload=new URL(draft.upload_url.split('{')[0]);a.equal(upload.protocol,'https:');a.equal(upload.hostname,'uploads.github.com');
  upload.searchParams.set('name',asset.filename);
  const remote=await request(upload.toString(),'POST',saved.get(asset.filename),asset.filename.endsWith('.mp4')?'video/mp4':'video/webm');
  a.equal(remote.name,asset.filename);a.equal(remote.size,asset.bytes);a.equal(remote.state,'uploaded');
  if(remote.digest)a.equal(remote.digest,'sha256:'+asset.sha256);
  uploads.push({name:remote.name,digest:remote.digest??null,bytes:remote.size});
 }
 const released=await request(api+'/releases/'+draft.id,'PATCH',JSON.stringify({draft:false,prerelease:true,make_latest:'false'}));
 a.equal(released.draft,false);a.equal(released.prerelease,true);a.equal(released.tag_name,q.tag);
 store('release-upload.json',{release:released.html_url,head:ready.head,uploads});
 const verification=p.join(q.work,'fresh-remote');fs.mkdirSync(verification);
 git(verification,'init');git(verification,'config','core.autocrlf','false');
 git(verification,'fetch','--no-tags','--depth=2',q.url,target);
 git(verification,'switch','--detach','FETCH_HEAD');
 a.equal(git(verification,'rev-parse','HEAD'),ready.head);a.equal(git(verification,'rev-parse','HEAD^'),ready.parent);
 a.deepEqual(git(verification,'diff-tree','--no-commit-id','--name-only','-r','HEAD').split(/\r?\n/).sort(),ready.files.map(x=>x.path).sort());
 for(const row of ready.files){
  a.equal(sha(raw(verification,'cat-file','blob','HEAD:'+row.path)),row.sha256);
  a.equal(sha(fs.readFileSync(p.join(verification,row.path))),row.sha256);
 }
 a.equal(git(verification,'status','--porcelain=v1','-uall'),'');
 const file=q.tree+'/README.md';
 const anonymousIndex=await fetch('https://raw.githubusercontent.com/'+q.repo+'/'+ready.head+'/'+file);
 a.ok(anonymousIndex.ok,'Anonymous GitHub index unavailable');
 a.equal(sha(Buffer.from(await anonymousIndex.arrayBuffer())),ready.files.find(row=>row.path===file).sha256);
 const versionPrefix=q.tree+'/wave-'+wave+'/v1/';
 const directIndex=await fetch('https://raw.githubusercontent.com/'+q.repo+'/'+ready.head+'/'+versionPrefix+'index.json');
 a.ok(directIndex.ok);
 a.equal(sha(Buffer.from(await directIndex.arrayBuffer())),ready.files.find(row=>row.path===versionPrefix+'index.json').sha256);
 const directMarkdown=await fetch('https://raw.githubusercontent.com/'+q.repo+'/'+ready.head+'/'+versionPrefix+'README.md');
 a.ok(directMarkdown.ok);
 a.equal(sha(Buffer.from(await directMarkdown.arrayBuffer())),ready.files.find(row=>row.path===versionPrefix+'README.md').sha256);
 const output=p.join(q.work,'asset-downloads');fs.mkdirSync(output);
 const downloads=[];
 for(const asset of assets){
  const response=await fetch(asset.url);
  a.ok(response.ok,'Anonymous release asset download failed: '+asset.filename);
  const bytes=Buffer.from(await response.arrayBuffer());
  a.equal(sha(bytes),asset.sha256);a.equal(bytes.length,asset.bytes);
  fs.writeFileSync(p.join(output,asset.filename),bytes,{flag:'wx'});
  downloads.push({file:asset.filename,sha256:sha(bytes),bytes:bytes.length,anonymousHTTPStatus:response.status,url:asset.url});
 }
 const live=parse(git(verification,'ls-remote','--refs',q.url));a.deepEqual(live,expected);
 const completed={branch:q.branch,head:ready.head,parent:ready.parent,release:released.html_url,releaseTag:q.tag,
  files:ready.files.length,remoteRefsBefore:pre.remoteCount,remoteRefsAfter:Object.keys(live).length,
  protectedRemoteRefsIdentical:true,anonymousIndexHTTPStatus:anonymousIndex.status,downloads,commitBlobParity:true,
  index:'https://github.com/'+q.repo+'/tree/'+ready.head+'/'+q.tree+'/wave-'+wave+'/v1'};
 store('publication-verified.json',completed);
 console.log(JSON.stringify(completed));
}

main().catch(error=>{console.error(error.message);process.exitCode=1;});

