const q={"root":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12","e":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/evidence","prev":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11","pe":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-11/evidence","old":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-09","w10":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-10","base":"18491dcdd608d5e06868a7da573de106ba25647d","pi":"e25cb89a7b5f1c90fd162eb0c8649fa56afefac2","ci":"0ce25cb38a303a63bcb86adb3be6c820fcde182f","ui":"d2236ace722f9d3449035c0125bc5d493c983934","ev":"28505e4489ec1c270722753f6a2c430eeb6b47f2","blue":"dd77f2d813b252e2cbb5f88749d2faaa8e230075","repo":"vrocchino45-eng/BLOB-HOST-CORE","url":"https://github.com/vrocchino45-eng/BLOB-HOST-CORE.git","browsers":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-07/browser-cache","original":"C:/Users/vrocc_000/Documents/GitHub/BLOB-HOST-CORE","attachment":"C:/Users/vrocc_000/.codex/attachments/0926624f-ce65-4fa6-ab21-2123c0ddf6f5/Pasted text.txt","git":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/sources","a":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in02","b":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/pi05","c":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-in02","d":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/in03","u":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ui04-exact","ciWork":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/ci07","pub":"E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-12/publication"},fs=require('node:fs'),p=require('node:path'),a=require('node:assert/strict'),cp=require('node:child_process'),c=require('node:crypto');
const read=name=>JSON.parse(fs.readFileSync(p.join(q.e,name)));
const raw=(...args)=>cp.execFileSync('git',['--no-optional-locks','-C',q.ciWork,...args],{windowsHide:true,maxBuffer:96e6,stdio:['ignore','pipe','inherit']});
const git=(...args)=>raw(...args).toString().trimEnd();
const refs=()=>Object.fromEntries(git('ls-remote','--refs',q.url).split(/\r?\n/).filter(Boolean).map(x=>x.split('\t').reverse()));
const pre=read('preflight.json'),m=read('CI07-tooling-manifest.json'),candidate=read('IN03-C1-manifest.json');
const ref='refs/heads/'+m.branch;
a.equal(git('rev-parse','HEAD'),m.commit);
a.equal(git('rev-parse','HEAD^'),candidate.candidate);
a.equal(git('status','--porcelain=v1','-uall'),'');
a.deepEqual(refs(),pre.remoteRefs);
a.ok(!Object.hasOwn(pre.remoteRefs,ref));
for(const file of m.files){
 const bytes=raw('cat-file','blob',m.commit+':'+file.path);
 a.equal(c.createHash('sha256').update(bytes).digest('hex'),file.sha256,file.path);
}
const push=git('-c','push.followTags=false','push','--porcelain',q.url,m.commit+':'+ref);
a.deepEqual(refs(),{...pre.remoteRefs,[ref]:m.commit});
git('fetch','--no-tags',q.url,ref);
a.equal(git('rev-parse','FETCH_HEAD'),m.commit);
fs.writeFileSync(p.join(q.e,'CI07-publication.json'),JSON.stringify({commit:m.commit,branch:m.branch,source:candidate.candidate,freshFetch:true,
 expected:{...pre.remoteRefs,[ref]:m.commit},push},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({commit:m.commit,branch:m.branch}));
