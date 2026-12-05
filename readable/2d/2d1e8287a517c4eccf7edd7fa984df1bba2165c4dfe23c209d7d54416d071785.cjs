const fs=require('node:fs'),p=require('node:path'),c=require('node:crypto'),cp=require('node:child_process'),a=require('node:assert/strict');
const root=p.resolve(process.argv[2]), e=p.join(root,'evidence');
const plan=JSON.parse(fs.readFileSync(p.join(e,'hosted-commit.json'),'utf8'));
const name='vrocchino45-eng/BLOB-HOST-CORE', base='https://api.github.com/repos/'+name;
const credential=cp.spawnSync('git',['credential','fill'],{cwd:p.join(root,'qualification'),
 input:'protocol=https\nhost=github.com\npath='+name+'.git\n\n',encoding:'utf8',windowsHide:true,
 env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'}});
const token=credential.stdout?.split(/\r?\n/).find(line=>line.startsWith('password='))?.slice(9);
a.ok(credential.status===0&&token,'Existing repository API access unavailable');
const headers={Authorization:'Bearer '+token,'User-Agent':'BLOB-W15-v3-Qualification','Accept':'application/vnd.github+json'};
async function get(url,binary=false){
 const r=await fetch(url,{headers,signal:AbortSignal.timeout(40000)});
 if(!r.ok)throw new Error(r.status+' '+new URL(url).pathname);
 return binary?Buffer.from(await r.arrayBuffer()):r.json();
}
const write=(name,val)=>fs.writeFileSync(p.join(e,name),JSON.stringify(val,null,2)+'\n');
const read=(archive,member)=>JSON.parse(cp.execFileSync('tar',['-xOf',archive,member],{encoding:'utf8',maxBuffer:16*1024*1024}));
async function inspect(){
 const runs=await get(base+'/actions/workflows/blob-wave15-v3.yml/runs?head_sha='+plan.commit+'&event=push');
 const match=runs.workflow_runs.find(x=>x.head_sha===plan.commit&&x.head_branch===plan.branch);
 if(!match){console.log(JSON.stringify({status:'awaiting-run',source:plan.commit}));return;}
 const run={id:match.id,attempt:match.run_attempt,source:match.head_sha,branch:match.head_branch,
  status:match.status,conclusion:match.conclusion,url:match.html_url};
 let jobs=(await get(base+'/actions/runs/'+run.id+'/attempts/'+run.attempt+'/jobs')).jobs.map(job=>({
  name:job.name,id:job.id,status:job.status,conclusion:job.conclusion,url:job.html_url,
  steps:job.steps.map(({name,status,conclusion})=>({name,status,conclusion}))}));
 const state={run,jobs};write('hosted-status.json',state);
 console.log(JSON.stringify({run,jobs:jobs.map(({name,status,conclusion})=>({name,status,conclusion}))}));
 if(run.status!=='completed')return;
 const dir=p.join(root,'hosted-archive','attempt-'+run.attempt);
 fs.mkdirSync(dir,{recursive:true});
 const items=(await get(base+'/actions/runs/'+run.id+'/artifacts')).artifacts;
 const archives=[];
 for(const artifact of items){
  if(artifact.expired || !['blob-w15v3-v2-fixtures','blob-w15v3-v2-cx02-browser'].includes(artifact.name))continue;
  const file=artifact.name+'-'+artifact.id+'.zip', dest=p.join(dir,file);
  const data=fs.existsSync(dest)?fs.readFileSync(dest):await get(artifact.archive_download_url,true);
  const sha256=c.createHash('sha256').update(data).digest('hex');
  a.equal(data.length,artifact.size_in_bytes);
  if(artifact.digest)a.equal(artifact.digest,'sha256:'+sha256,artifact.name);
  if(!fs.existsSync(dest))fs.writeFileSync(dest,data,{flag:'wx'});
  const listing=cp.execFileSync('tar',['-tf',dest],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
  const member=artifact.name.endsWith('fixtures')?'deterministic.json':'browser.json';
  const witness=listing.find(name=>name===member||name.endsWith('/'+member));
  const report=witness?read(dest,witness):null;
  if(report)a.equal(report.workflowRevision,plan.commit,member);
  archives.push({name:artifact.name,id:artifact.id,filename:file,sha256,bytes:data.length,expiresAt:artifact.expires_at,
   url:run.url+'/artifacts/'+artifact.id,listing,report});
 }
 write('hosted-results.json',{run,jobs,archives,access:'GitHub Actions artifacts require GitHub access. Retention is 14 days; the checksummed ZIPs are archived locally.'});
 console.log(JSON.stringify({source:plan.commit,conclusion:run.conclusion,archives:archives.map(x=>({name:x.name,sha256:x.sha256,result:x.report?.verdict??null,passed:x.report?.passed??null,samples:x.report?.samples??null}))}));
}
inspect().catch(error=>{console.error(error.message);process.exitCode=1;});
