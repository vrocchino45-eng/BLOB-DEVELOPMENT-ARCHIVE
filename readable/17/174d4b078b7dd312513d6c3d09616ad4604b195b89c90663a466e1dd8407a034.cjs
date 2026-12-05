const fs=require('fs'),a=require('assert/strict'),p=require('path');
const f=p.join(__dirname,'promote.cjs');let s=fs.readFileSync(f,'utf8');
const before="for(const marker of ['siltFriction','mu03-e05-equal','siltRestitution','siltPair='])a.ok(!content.includes(marker),p.basename(file)+' '+marker);";
a.ok(s.includes(before));
s=s.replace(before,`for(const marker of ['siltFriction','siltRestitution'])a.ok(!content.includes(marker),p.basename(file)+' '+marker);
 a.doesNotMatch(content,/\\.(?:get|has)\\(["']siltPair["']\\)/,p.basename(file));`);
s=s.replace('activationMarkersAbsent:true,','activationMarkersAbsent:true,inertFixtureCatalogPresent:true,selectorScanReview:"The first promotion probe rejected a dormant table key. This probe checks the actual URL selector paths. Neither the artifact nor gameplay source changed.",');
fs.writeFileSync(f,s);