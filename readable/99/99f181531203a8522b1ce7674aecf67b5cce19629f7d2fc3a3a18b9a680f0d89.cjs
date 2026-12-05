
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {execFileSync,spawnSync}=require('node:child_process'),{createHash}=require('node:crypto');
const [root,out,baseRepo,baseEvidence,base]=process.argv.slice(2);
const read=(dir,file)=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8').replace(/^\uFEFF/,''));
const save=(file,record)=>fs.writeFileSync(path.join(out,file),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const hash=file=>sha(fs.readFileSync(file));
const args=(cwd,...cmd)=>['--no-optional-locks','-c','safe.directory='+cwd.replaceAll('\\','/'),'-C',cwd,...cmd];
const raw=(cwd,...cmd)=>execFileSync('git',args(cwd,...cmd),{windowsHide:true,maxBuffer:8e6});
const git=(cwd,...cmd)=>raw(cwd,...cmd).toString('utf8').trimEnd();
const pre=read(out,'preflight-manifest.json'),post=read(out,'protected-verification.json');
assert.deepEqual(post,pre);
const prod='src/routes/GraveMemoryRouteSystem.js',test='scripts/testCH03GraveRecoilSettling.mjs';
assert.deepEqual(pre.allowedFiles,[prod,test]);
assert.equal(git(root,'rev-parse','HEAD'),base);
assert.equal(git(root,'branch','--show-current'),'');
assert.equal(git(root,'config','--local','--get','core.autocrlf'),'false');
assert.equal(git(root,'diff','--cached','--name-only'),'');
assert.deepEqual(git(root,'status','--porcelain=v1','--untracked-files=all').split(/\r?\n/),[' M '+prod,'?? '+test]);
git(root,'-c','core.whitespace=cr-at-eol','diff','--check');
const before=raw(root,'show',base+':'+prod);
assert.equal(hash(path.join(baseRepo,prod)),sha(before));
assert.equal(fs.existsSync(path.join(baseRepo,test)),false);
const files=[prod,test].map(file=>({
 path:file,change:file===prod?'modify':'add',
 beforeSha256:file===prod?sha(before):null,
 afterSha256:hash(path.join(root,file)),
 rawGitBlob:git(root,'hash-object','--no-filters','--',file),
 bytes:fs.statSync(path.join(root,file)).size
}));
const status=read(out,'native-and-parity-status.json');
assert.equal(status.length,2);assert.ok(status.every(row=>row.exit===0&&row.signal===null));
const run=read(out,'native-results.json');
assert.equal(run.base,base);
assert.equal(run.focused.pass,29);
assert.equal(run.maintained.pass,210);
assert.equal(run.supplemental.length,9);
assert.equal(run.mountedHub,18);
assert.ok(run.supplemental.every(check=>check.exit===0));
assert.equal(run.build.exit,0);
assert.equal(run.build.files,541);
assert.equal(run.build.unchangedStaticFiles,536);
const comparison=read(out,'matched-grave-parity.json');
assert.equal(comparison.cases.length,28);
const positive=comparison.cases.filter(row=>row.redirected>1e-12);
assert.deepEqual(positive.map(row=>row.id),['deep_knot','clipped']);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,a+' versus '+b);
close(positive[0].baselineRemoved,.02415);
close(positive[0].redirected,.00225);
close(positive[0].candidateRemoved,.02640);
assert.equal(positive[0].traceAfter,1);
const receipt=read(out,'receipt-regression.json');
assert.equal(receipt.matchedCH02P1,true);
assert.deepEqual(receipt.state,read(baseEvidence,'receipt-regression.json').state);
assert.equal(receipt.state.summary.passed,18);
assert.equal(receipt.state.summary.failed,0);

const extra=spawnSync('git',args(root,'diff','--no-index','--no-ext-diff','--binary','--','/dev/null',test),{windowsHide:true,maxBuffer:8e6});
assert.equal(extra.status,1);
const patch=Buffer.concat([raw(root,'diff','--no-ext-diff','--binary',base,'--',prod),extra.stdout]);
const patchFile=path.join(out,'ch03-i1-only.patch');
fs.writeFileSync(patchFile,patch,{flag:'wx'});
git(baseRepo,'-c','core.autocrlf=false','-c','core.whitespace=cr-at-eol','apply','--check','--whitespace=error',patchFile);
const checkRoot=path.join(out,'patch-proof');
fs.mkdirSync(path.dirname(path.join(checkRoot,prod)),{recursive:true});
fs.writeFileSync(path.join(checkRoot,prod),before,{flag:'wx'});
execFileSync('git',['--no-optional-locks','-c','core.autocrlf=false','-c','core.whitespace=cr-at-eol','apply','--whitespace=error',patchFile],{cwd:checkRoot,windowsHide:true});
for(const row of files) assert.equal(hash(path.join(checkRoot,row.path)),row.afterSha256,row.path);

const data=read(root,'public/data/routes/graveMemoryRouteCircuit_HC010B.json').interaction;
const floorProof={
 stepSeconds:.05,recoilRate:data.recoveryPerSecond,traceRate:data.traceRecoveryPerSecond,
 existingEarnedMultiplier:1.15,actualNativeTraceApplied:0,
 earnedTracePortionAtFullTrace:.05*data.traceRecoveryPerSecond*(1.15-1),
 nativeRecoil:positive[0].baselineRemoved,redirectedRecoil:positive[0].redirected,totalRecoil:positive[0].candidateRemoved,
 maximumAppliedAfterNative:positive[1].redirected,traceAfter:positive[0].traceAfter,
 budgetOwner:'GraveMemoryRouteSystem.updateInteractions',
 multiplierOwner:'coreGraveRecoveryCoupling',
 invariants:['Trace must start full so the native clamp applies zero trace gain.',
  'coreContributing requires the earned factor to beat the authenticated-world factor.',
  'B5 can emit a witness only when the authenticated-world factor beats the earned factor.',
  'Native recovery and the B5 comparison are performed before residual recoil settling.',
  'The existing zero floor clips discarded capacity against actual recoil remaining.']
};
close(floorProof.earnedTracePortionAtFullTrace,positive[0].redirected);
save('recovery-budget-proof.json',floorProof);
const older=read(baseEvidence,'baseline-exceptions.json');
save('baseline-exceptions.json',{reproduced:run.historical,inheritedNotRerun:older.inheritedNotRerun,
 newMaterialFailures:[],executionNotes:['The first focused fixture omitted authored spawn data. It was corrected to load the production recipe set.',
  'The historical Grave II scripts stop at frozen audio hashes on both baseline and candidate. The focused suite resolves real Grave II and consumes the accepted outcome through Silt.']});
const proofFiles=['preflight-manifest.json','protected-verification.json','recovery-budget-proof.json','matched-grave-parity.json',
 'native-results.json','receipt-regression.json','build-comparison.json','baseline-exceptions.json'];
const verdict='READY FOR CH03 INTEGRATION REVIEW';
const manifest={base,checkout:root,detached:true,files,staged:[],committed:false,patch:'ch03-i1-only.patch',
 patchSha256:sha(patch),patchAppliesToCH02P1:true,reconstructedFileHashesMatch:true,
 gates:{focused:29,maintained:210,supplemental:9,mountedHub:18,neutralCH02P1Comparisons:26,
 matchedRecoilComparisons:28,receipt:18,productionBuild:true,noNewMaterialRegressions:true},
 evidence:proofFiles.map(name=>({name,sha256:hash(path.join(out,name))})),verdict};
save('integration-manifest.json',manifest);
console.log(JSON.stringify({files,patchSha256:manifest.patchSha256,gates:manifest.gates,verdict}));
