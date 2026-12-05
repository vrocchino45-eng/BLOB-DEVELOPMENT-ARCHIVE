const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07","oldEvidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/evidence","baseline":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/baseline","w6":"E:/BLOB-PARALLEL-CONVERGENCE-WAVE-06","ciBase":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/ci02","base":"462f1278ea069b41b4c0216335f4bb9363ee38af","pi03":"1c86d1f5a2466e218bc667d4a969a24d2be08797","dl":"bd8622941baac6fc74cc09f47438d205862bb053","prior":"0814d8ef20bb38e353cf73647cfe48571f90848e","ci07":"2b22593937f3b90af2fb8476a6426b6da0d7a5c8","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE","evidence":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/evidence","ui":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ui","ci":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","publication":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/publication","tmp":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/tmp","npm-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/npm-cache","browser-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/browser-cache","vite-cache":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/vite-cache","ci02":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","checkpoints":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-08/ci","in01":"2b22593937f3b90af2fb8476a6426b6da0d7a5c8"};

const fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),cp=require('node:child_process'),c=require('node:crypto');
const sha=b=>c.createHash('sha256').update(b).digest('hex');
const write=(name,value)=>fs.writeFileSync(p.join(q.evidence,name),JSON.stringify(value,null,2)+'\n',{flag:'wx'});
const read=name=>JSON.parse(fs.readFileSync(p.join(q.evidence,name),'utf8'));
const git=(root,...args)=>cp.execFileSync('git',['--no-optional-locks','-C',root,...args],{encoding:'utf8',windowsHide:true,maxBuffer:32e6}).trimEnd();
const parse=x=>Object.fromEntries(x.split(/\r?\n/).filter(Boolean).map(line=>line.split('\t').reverse()));
const branch=read('CI03-candidate.json');
const ref='refs/heads/'+branch.branch;
const initial=parse(fs.readFileSync(p.join(q.evidence,'remote-before.txt'),'utf8').trim());
const before=parse(git(q.ci02,'ls-remote','--refs',q.url));
a.deepEqual(before,initial);
a.ok(!before[ref]);
a.equal(git(q.ci02,'rev-parse','HEAD'),branch.head);
a.equal(git(q.ci02,'rev-parse','HEAD^'),q.in01);
a.equal(git(q.ci02,'status','--porcelain','-uall'),'');
for(const file of branch.files)a.equal(sha(fs.readFileSync(p.join(q.ci02,file.path))),file.sha256);
const patch=cp.execFileSync('git',['-C',q.ci02,'diff','--binary','HEAD^','HEAD'],{windowsHide:true});
fs.writeFileSync(p.join(q.evidence,'CI03-I1.patch'),patch,{flag:'wx'});
const creds=cp.spawnSync('git',['credential','fill'],{input:'protocol=https\nhost=github.com\npath='+q.repo+'.git\n\n',
 encoding:'utf8',windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'}});
const token=creds.stdout?.split(/\r?\n/).find(line=>line.startsWith('password='))?.slice(9);
a.ok(token&&creds.status===0,'Configured GitHub authorization is unavailable');
const headers={Authorization:'Bearer '+token,'User-Agent':'BLOB-CI03',Accept:'application/vnd.github+json'};
const endpoint='https://api.github.com/repos/'+q.repo;
async function api(path){const r=await fetch(endpoint+path,{headers});a.ok(r.ok,'CI03 GitHub HTTP '+r.status);return r.json();}
async function fetchArtifact(path){
 const r=await fetch(endpoint+path,{headers,redirect:'manual'});
 a.equal(r.status,302);
 const location=new URL(r.headers.get('location'));a.equal(location.protocol,'https:');
 const f=await fetch(location);a.equal(f.status,200);
 const data=Buffer.from(await f.arrayBuffer()); return data;
}
async function main(){
 git(q.ci02,'-c','push.followTags=false','push','--porcelain',q.url,branch.head+':'+ref);
 a.deepEqual(parse(git(q.ci02,'ls-remote','--refs',q.url)),{...before,[ref]:branch.head});
 git(q.checkpoints,'fetch','--no-tags','--depth=2',q.url,ref);
 a.equal(git(q.checkpoints,'rev-parse','FETCH_HEAD'),branch.head);
 write('CI03-publication.json',{...branch,freshFetch:true,exactParent:q.in01,patchSHA256:sha(patch),preservedRefs:Object.keys(before).length});
 console.log('Published exact CI03 candidate '+branch.head);
 let run, status;
 for(let i=0;i<100;i++){
  const queue=await api('/actions/runs?event=push&branch='+encodeURIComponent(branch.branch)+'&per_page=25');
  run=queue.workflow_runs.find(x=>x.head_sha===branch.head&&x.path.startsWith('.github/workflows/blob-ci03.yml'));
  const next=run?.status??'waiting'; if(next!==status){status=next;console.log(next);}
  if(status==='completed')break;await new Promise(r=>setTimeout(r,9000));
 }
 a.equal(status,'completed','Hosted CI03 execution incomplete');
 const job=(await api('/actions/runs/'+run.id+'/jobs')).jobs.find(x=>x.name==='node-verification');
 const asset=(await api('/actions/runs/'+run.id+'/artifacts')).artifacts.find(x=>x.name.startsWith('blob-ci03-'));
 a.ok(asset,'CI03 artifact is unavailable');
 const bytes=await fetchArtifact('/actions/artifacts/'+asset.id+'/zip');
 a.equal(sha(bytes),asset.digest.replace(/^sha256:/,''));
 a.equal(bytes.length,asset.size_in_bytes);
 fs.writeFileSync(p.join(q.evidence,'CI03-hosted-artifact.zip'),bytes,{flag:'wx'});
 const result={candidate:branch.head,sourceCheckoutSha:run.head_sha,trigger:'push',hosted:{id:run.id,url:run.html_url,
  conclusion:run.conclusion,runner:job?.labels??[],steps:job?.steps?.map(x=>({name:x.name,conclusion:x.conclusion}))??[]},
  artifact:{id:asset.id,url:run.html_url+'/artifacts/'+asset.id,sha256:sha(bytes),bytes:bytes.length,
   createdAt:asset.created_at,expiresAt:asset.expires_at,retentionDays:14}};
 write('CI03-hosted-run.json',result);console.log(JSON.stringify(result));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});

