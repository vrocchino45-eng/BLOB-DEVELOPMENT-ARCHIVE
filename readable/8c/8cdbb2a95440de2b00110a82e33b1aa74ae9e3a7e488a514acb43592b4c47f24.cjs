const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15/evidence","v":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15/publication","g":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15/sources","base":"3d0f4eef0e9b7f216c953da31189e08ba979fb83","before":"310b827c5a2f446beb33c60545bdf17a9b6e204d","ci":"91d2798b2b98eea87a2850c454a14c1585185773","ev":"b452d7fd3858e53cb93bb20c7bf5de80ff51fcfc","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","repo":"vrocchino45-eng/BLOB-HOST-CORE"};
const fs=require('fs'),p=require('path'),cp=require('child_process'),c=require('crypto'),a=require('assert/strict');
const file=(...names)=>p.join(q.e,...names), read=(...names)=>JSON.parse(fs.readFileSync(file(...names)));
const m=read('CI10-publication.json'), base='https://api.github.com/repos/'+q.repo;
const api=cp.spawnSync('git',['credential','fill'],{input:'protocol=https\nhost=github.com\npath='+q.repo+'.git\n\n',encoding:'utf8',
 windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'}});
const token=api.stdout?.split(/\r?\n/).find(s=>s.startsWith('password='))?.slice(9);
a.ok(api.status===0&&token,'Existing GitHub access unavailable');
const headers={Authorization:'Bearer '+token,'User-Agent':'BLOB-Wave14-Qualification','Accept':'application/vnd.github+json'};
async function get(url, binary=false){
 const r=await fetch(url,{headers});
 if(!r.ok)throw new Error(r.status+' '+new URL(url).pathname);
 return binary?Buffer.from(await r.arrayBuffer()):r.json();
}
async function poll(){
 for(const kind of ['deterministic','chromium']){
  const workflows=await get(base+'/actions/workflows/blob-ci10-'+kind+'.yml/runs?head_sha='+m.commit+'&event=push');
  const run=workflows.workflow_runs.find(row=>row.head_sha===m.commit&&row.head_branch===m.branch);
  if(!run){console.log(kind,'queued/unlisted');continue;}
  console.log(JSON.stringify({kind,id:run.id,attempt:run.run_attempt,status:run.status,conclusion:run.conclusion,url:run.html_url}));
  if(run.status!=='completed')continue;
  const stem='CI10-'+kind+'-attempt-'+run.run_attempt, dst=file('hosted-archive',stem);
  if(fs.existsSync(file(stem+'.json')))continue;
  fs.mkdirSync(dst,{recursive:true});
  const artifacts=[];
  for(const item of (await get(base+'/actions/runs/'+run.id+'/artifacts')).artifacts){
   if(item.expired)continue;
   const bytes=await get(item.archive_download_url,true),
    sha256=c.createHash('sha256').update(bytes).digest('hex'), filename=stem+'-'+item.id+'.zip';
   if(item.digest)a.equal(item.digest,'sha256:'+sha256);
   a.equal(bytes.length,item.size_in_bytes);
   fs.writeFileSync(p.join(dst,filename),bytes,{flag:'wx'});
   const listing=cp.execFileSync('tar',['-tf',p.join(dst,filename)],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
   artifacts.push({id:item.id,filename,listing,sha256,bytes:bytes.length,url:run.html_url+'/artifacts/'+item.id,expiresAt:item.expires_at});
  }
  const jobs=(await get(base+'/actions/runs/'+run.id+'/attempts/'+run.run_attempt+'/jobs')).jobs.map(job=>({
   id:job.id,conclusion:job.conclusion,url:job.html_url,steps:job.steps.map(({name,conclusion})=>({name,conclusion}))}));
  const summary={kind,source:m.commit,run:{id:run.id,url:run.html_url,attempt:run.run_attempt,conclusion:run.conclusion},jobs,artifacts,archive:stem};
  fs.writeFileSync(file(stem+'.json'),JSON.stringify(summary,null,2)+'\n',{flag:'wx'});
 }
}
poll().catch(err=>{console.error(err.message);process.exitCode=1;});