const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/evidence","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/sources","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","w11":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/publication","pi":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/pi06","baseDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in03","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/in04","ciDir":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-13/ci08","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","ten":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"310b827c5a2f446beb33c60545bdf17a9b6e204d","prior":"18491dcdd608d5e06868a7da573de106ba25647d","ci":"cb4b746f4e677e8bc104b9bdd42eb8de4029980f","ev":"1448ede43b5d650b2c7e2829970d0ef1548a291d","ev11":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browser":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","work":"C:/Users/vrocc_000/.codex/attachments/1ae28b97-961f-40fb-8eea-24d88b4069d2/Pasted text.txt"},fs=require('fs'),p=require('path'),c=require('crypto'),a=require('assert/strict'),cp=require('child_process');
const n=(...x)=>p.join(q.e,...x),j=(...x)=>JSON.parse(fs.readFileSync(n(...x)));
const sha=x=>c.createHash('sha256').update(x).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
const raw=(...args)=>cp.execFileSync('git',['--no-optional-locks','-C',q.pi,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const git=(...args)=>raw(...args).toString().trimEnd();
const split=x=>x.split(/\r?\n/).filter(Boolean).sort();
const files=['src/contact/SiltPairMomentum.js','src/contact/SiltTrajectoryMemory.js','src/contact/siltPairFrictionAdmission.json','src/main.js','scripts/testPI06SiltImpactFriction.mjs'].sort();
const expected=j('IN03-P1-verified.json');a.equal(expected.governing,q.base);
a.equal(git('rev-parse','HEAD'),q.base);
a.match(fs.readFileSync(n('PI06-rerun.tap'),'utf8'),/^# pass 20\r?$/m);
a.match(fs.readFileSync(n('PI06-rerun.tap'),'utf8'),/^# fail 0\r?$/m);
a.deepEqual(split(git('diff','HEAD','--name-only').concat('\n',git('ls-files','--others','--exclude-standard'))),files);
raw('add','--',...files);a.deepEqual(split(git('diff','--cached','--name-only')),files);
raw('diff','--cached','--check');
const manifest=files.map(path=>({path,sha256:sha(raw('cat-file','blob',':'+path))}));
for(const row of manifest)a.equal(sha(fs.readFileSync(p.join(q.pi,row.path))),row.sha256,row.path);
raw('commit','-m','feat(pi06): qualify bounded Silt tangential impact experiment');
const candidate=git('rev-parse','HEAD');a.equal(git('rev-parse','HEAD^'),q.base);
a.equal(git('status','--porcelain=v1','-uall'),'');
const patch=raw('diff','--binary',q.base,candidate);
fs.writeFileSync(n('PI06-I1.patch'),patch,{flag:'wx'});
fs.writeFileSync(n('PI06-I1-manifest.json'),json({base:q.base,candidate,files:manifest,patchSHA256:sha(patch),tree:git('rev-parse','HEAD^{tree}'),
 admission:manifest.find(x=>x.path.endsWith('FrictionAdmission.json')),normalAndCustodyOwners:'unchanged authority',
 scope:'existing two-grain development fixture only'}),{flag:'wx'});
console.log(JSON.stringify({candidate,files:manifest.length}));
