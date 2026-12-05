
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const [root,out,i1,baseEvidence,mode]=process.argv.slice(2);
const read=(dir,file)=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8').replace(/^\uFEFF/,''));
const save=(file,value)=>fs.writeFileSync(path.join(out,file),JSON.stringify(value,null,2)+'\n',{flag:'wx'});
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const git=(...args)=>execFileSync('git',['--no-optional-locks','-c','safe.directory='+root.replaceAll('\\','/'),'-C',root,...args],{windowsHide:true,encoding:'utf8'}).trimEnd();
const pre=read(out,'preflight-manifest.json');
const {base,files,patchSha256}=pre;
const expectedStage=files.map(row=>(row.change==='add'?'A':'M')+'\t'+row.path).sort();
const status=()=>git('status','--porcelain=v1','--untracked-files=all').split(/\r?\n/).filter(Boolean);
const message='feat(ch03): settle residual Grave recoil with earned trace capacity';
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-12,actual+' versus '+expected);
assert.equal(hash(pre.patch),patchSha256);
assert.equal(hash(path.join(i1,'integration-manifest.json')),pre.approvedManifestSha256);
for(const row of files){
 assert.equal(hash(path.join(root,row.path)),row.afterSha256,row.path);
 assert.equal(git('hash-object','--no-filters','--',row.path),row.rawGitBlob,row.path);
}
function verifyCandidate(){
 assert.equal(git('rev-parse','HEAD'),base);
 assert.equal(git('branch','--show-current'),'');
 assert.deepEqual(status(),pre.expectedStatus);
 assert.equal(git('diff','--cached','--name-only'),'');
 git('-c','core.whitespace=cr-at-eol','diff','--check');
}
function verifyProtected(when){
 const baseline=read(out,'protected-preflight.json');
 assert.deepEqual(read(out,'protected-'+when+'.json'),baseline);
 assert.deepEqual(read(out,'i1-'+when+'.json'),pre);
 return baseline;
}
if(mode==='gate'){
 verifyCandidate();
 verifyProtected('prepromotion');
 const independent=read(out,'independent-run-status.json');
 assert.equal(independent.length,4);
 assert.ok(independent.every(row=>row.exit===0&&row.signal===null));
 const run=read(out,'native-results.json'),accepted=read(i1,'native-results.json');
 assert.equal(run.base,base);
 const headBefore=read(out,'applied-source-verification.json');
 assert.equal(headBefore.head,base);assert.equal(headBefore.files,2);assert.equal(headBefore.patchSha256,patchSha256);
 for(const key of ['focused','maintained','supplemental','mountedHub','historical']) assert.deepEqual(run[key],accepted[key],key);
 assert.equal(run.focused.pass,29);assert.equal(run.maintained.pass,210);assert.equal(run.maintained.fail,0);assert.equal(run.maintained.skipped,0);
 assert.equal(run.supplemental.length,9);
 assert.ok(run.supplemental.every(row=>row.exit===0));
 assert.equal(run.mountedHub,18);
 assert.equal(run.historical.length,5);
 assert.ok(run.historical.every(row=>row.status==='reproduced_ch02_p1_exception'));
 assert.equal(run.build.exit,0);
 assert.equal(run.build.files,541);
 assert.equal(run.build.unchangedStaticFiles,536);
 assert.equal(run.build.matchedCH02ScriptRoles,true);
 assert.deepEqual(run.build.generatedScripts,accepted.build.generatedScripts);
 // The generated roles and hashes match the approved build. Verify the rebuilt entry, too.
 assert.equal(hash(path.join(out,'dist-verified','index.html')),hash(path.join(i1,'dist-verified','index.html')));
 const comparison=read(out,'matched-grave-parity.json');
 assert.deepEqual(comparison,read(i1,'matched-grave-parity.json'));
 assert.equal(comparison.cases.length,28);
 assert.equal(comparison.cases.filter(row=>Math.abs(row.redirected)<1e-12).length,26);
 close(comparison.remount.candidate[0].removed,.02415);
 close(comparison.remount.candidate[1].removed,.02640);
 const proof=read(out,'authenticated-recovery-proof.json');
 assert.equal(proof.base,base);
 assert.deepEqual(proof.checks.map(row=>row.earned),[true,false]);
 const [earned,world]=proof.checks;
 close(earned.baseline.recoilRemoved,.02415);
 close(earned.additionalSettling,.00225);
 close(earned.candidate.recoilRemoved,.02640);
 close(earned.candidate.reserveAfter,.5992625814728121);
 assert.equal(earned.candidate.traceAfter,1);
 assert.equal(earned.candidate.traceNativeApplied,0);
 assert.ok(earned.candidate.coreMultiplier>earned.candidate.worldMultiplier);
 assert.equal(earned.candidate.worldWitness,null);
 assert.equal(world.additionalSettling,0);
 assert.ok(world.candidate.worldMultiplier>world.candidate.coreMultiplier);
 assert.deepEqual(world.candidate.worldWitness,world.baseline.worldWitness);
 assert.ok(world.candidate.worldWitness);
 for(const row of [earned,world]){
  assert.equal(row.baseline.reserveAfter,row.candidate.reserveAfter);
  assert.equal(row.exactReserveAndWitnessParity,true);
  assert.equal(row.exactResolutionAndProgressionParity,true);
  assert.equal(row.candidate.material,8);
 }
 const receipt=read(out,'receipt-regression.json');
 assert.equal(receipt.matchedCH02P1,true);
 assert.equal(receipt.state.summary.passed,18);
 assert.equal(receipt.state.summary.failed,0);
 assert.deepEqual(receipt.state,read(i1,'receipt-regression.json').state);
 assert.deepEqual(receipt.state,read(baseEvidence,'receipt-regression.json').state);
 assert.deepEqual(receipt.state.counts,{initialMass:8,finalMass:8,initialReceipts:0,host:1,vascular:1,grave:1,returned:1});

 const inherited=read(i1,'baseline-exceptions.json');
 save('baseline-exceptions.json',{reproduced:run.historical,inheritedNotRerun:inherited.inheritedNotRerun,
  newMaterialFailures:[],unexecuted:['Physical controller Experience pass','Historical assertions behind the five known setup failures'],
  note:'Real Grave II resolution, authenticated C2, and Silt return behavior were exercised by the maintained and focused gates.'});
 const report={
  readiness:'passed',parent:base,files,patchSha256,approvedManifestSha256:pre.approvedManifestSha256,
  results:{focused:29,maintained:210,supplemental:9,mountedHub:18,matchedGrave:28,neutralFallback:26,
   authenticatedBranches:2,receipt:18,buildFiles:541,staticFilesIdenticalToCH02P1:536,generatedBuildMatchesCH03I1:true},
  checks:{exactNeutralFallback:true,freshRemount:true,fixedCatchUpParity:true,unchangedProgressionAndPermissions:true,
   exactReceiptLineage:true,unchangedMaterial:true,noBudgetDoubleSpending:true,unchangedB5WitnessAndReserve:true},
  matchedRecovery:{step:.05,recoilNative:earned.baseline.recoilRemoved,additional:earned.additionalSettling,
   recoilTotal:earned.candidate.recoilRemoved,trace:earned.candidate.traceAfter,reserve:earned.candidate.reserveAfter,
   earnedFactor:earned.candidate.coreMultiplier,worldFactor:earned.candidate.worldMultiplier,traceNativeApplied:earned.candidate.traceNativeApplied},
  artifacts:['preflight-manifest.json','matched-grave-parity.json','authenticated-recovery-proof.json','native-results.json',
   'receipt-regression.json','build-comparison.json','baseline-exceptions.json','protected-prepromotion.json']
    .map(name=>({name,sha256:hash(path.join(out,name))})),newMaterialRegressions:0};
 save('integration-manifest.json',report);
 console.log(JSON.stringify({gate:report.readiness,results:report.results,matchedRecovery:report.matchedRecovery}));
}else if(mode==='commit'){
 verifyCandidate();
 verifyProtected('prepromotion');
 const gate=read(out,'integration-manifest.json');
 assert.equal(gate.readiness,'passed');
 assert.equal(gate.newMaterialRegressions,0);
 for(const row of gate.artifacts) assert.equal(hash(path.join(out,row.name)),row.sha256,row.name);
 assert.equal(git('for-each-ref','--format=%(refname)','refs/heads/integration/ch03-p1'),'');
 assert.ok(git('config','--get','user.name')&&git('config','--get','user.email'));
 git('switch','-c','integration/ch03-p1');
 git('add','--',...files.map(row=>row.path));
 assert.deepEqual(git('diff','--cached','--name-status').split(/\r?\n/).sort(),expectedStage);
 for(const row of files) assert.equal(git('rev-parse',':'+row.path),row.rawGitBlob);
 git('-c','core.whitespace=cr-at-eol','diff','--cached','--check');
 git('commit','-m',message);
 console.log(JSON.stringify({commit:git('rev-parse','HEAD')}));
}else if(mode==='completed'){
 const protectedStatus=verifyProtected('postpromotion');
 assert.equal(git('branch','--show-current'),'integration/ch03-p1');
 assert.equal(git('show','-s','--format=%P','HEAD'),base);
 assert.equal(git('show','-s','--format=%s','HEAD'),message);
 assert.deepEqual(git('diff-tree','--no-commit-id','--name-status','-r','HEAD').split(/\r?\n/).sort(),expectedStage);
 assert.deepEqual(status(),[]);
 for(const row of files) assert.equal(git('rev-parse','HEAD:'+row.path),row.rawGitBlob);
 const verified=read(out,'committed-source-verification.json');
 const commit=git('rev-parse','HEAD');
 assert.equal(verified.head,commit);
 assert.equal(verified.mode,'committed');
 assert.equal(verified.files,2);
 const gate=read(out,'integration-manifest.json');
 save('promotion-manifest.json',{branch:'integration/ch03-p1',parent:base,commit,tree:git('rev-parse','HEAD^{tree}'),message,
  checkout:root,files,changedFiles:expectedStage,patchSha256,integrationManifestSha256:hash(path.join(out,'integration-manifest.json')),
  results:gate.results,baselineExceptions:'baseline-exceptions.json',protectedStatus,
  committedBlobsAndCheckoutBytesMatchCH03I1:true,clean:true,pushed:false,merged:false});
 console.log(JSON.stringify({branch:'integration/ch03-p1',commit,parent:base,clean:true,files,protectedCheckouts:protectedStatus.historical.protected}));
}
