(function(){
 const fs=require('node:fs'),p=require('node:path'),h=require('node:crypto'),a=require('node:assert/strict');
 const [root,prev]=process.argv.slice(2), e=p.join(root,'evidence'), o=p.join(prev,'evidence');
 const j=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
 const sha=f=>h.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 const expected=j(p.join(o,'CI10-local/summary.json')).buildFiles;
 const old=p.join(o,'IN06-production'), out=p.join(e,'IN06-direct-build/dist');
 const names=actual=>fs.readdirSync(actual,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>p.relative(actual,p.join(x.parentPath,x.name)).replaceAll('\\','/'));
 const list=new Set(expected.map(x=>x.path));
 const actual=new Set(names(out)), archive=new Set(names(old));
 const differences=expected.filter(x=>!actual.has(x.path)||sha(p.join(out,x.path))!==x.sha256).map(x=>x.path);
 const summary={pinnedCount:expected.length,actualCount:actual.size,archiveCount:archive.size,
  oldExtra:[...archive].filter(x=>!list.has(x)),newExtra:[...actual].filter(x=>!list.has(x)),differences,
  byteParity:differences.length===0&&actual.size===expected.length};
 fs.writeFileSync(p.join(e,'IN06-direct-build/byte-parity.json'),JSON.stringify(summary,null,2)+'\n');
 console.log(JSON.stringify(summary,null,2));
})();
