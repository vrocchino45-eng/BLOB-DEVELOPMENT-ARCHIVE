from pathlib import Path
from hashlib import sha256
import gzip, json, re, subprocess, sys
d, w = map(Path,sys.argv[1:])
archive = Path('E:/BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V18/qualification-final/v18/fl-i02')
def h(x): return sha256(x).hexdigest()
def git(*a): return subprocess.check_output(['git','-C',str(d),*a])
base='98e5f416ec057128fd9ce7cd81277c2bd7f36a58'
head, parent, tree=git('rev-parse','HEAD','HEAD^','HEAD^{tree}').decode().split()
assert parent==base
source_paths=['scripts/E03PhysicallyDisconnected.json','scripts/testE03PhysicallyDisconnected.mjs']
assert git('diff','--name-status','HEAD^','HEAD').decode().splitlines()==['A\t'+p for p in source_paths]
row=[]
for p in source_paths:
    b=git('cat-file','blob','HEAD:'+p)
    assert b==(d/p).read_bytes()
    row.append({'path':p,'bytes':len(b),'sha256':h(b)})
patch=git('diff','--no-ext-diff','--full-index','--binary','HEAD^','HEAD')
(w/'CANDIDATE.patch').write_bytes(patch)
r=(w/'NATIVE-CONTROL-TRACE.json').read_bytes()
trace=json.loads(r)
for t in trace['cases'].values():
    assert t['ordinaryGameplay']['before']==t['ordinaryGameplay']['after']
out=gzip.compress(r,mtime=0)
(w/'NATIVE-CONTROL-TRACE.json.gz').write_bytes(out)
assert gzip.decompress(out)==r
qa={}
for name,count in [('E03-REGRESSION.tap',3),('V18-REGRESSION.tap',4),('F1-B5-CH02-REGRESSION.tap',42)]:
    f=(w/name).read_bytes()
    pattern=rb'# pass '+str(count).encode()+rb'\r?\n# fail 0'
    assert re.search(pattern,f),name
    qa[name]={'pass':count,'failure':0,'sha256':h(f)}
def put(p,obj): (w/p).write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
summary={}
for name,a in trace['cases'].items():
    if 'gap' not in a or 'charge' not in a:
        continue
    summary[name]={'charge':a['charge'],'gap':a['gap'],
        'geometryDuringGap':a['geometry']['gap'],
        'inputReasons':sorted(set(z['result'].get('reason','unavailable') for z in a['rows'] if z['name']=='gap input')),
        'outputReasons':sorted(set(z['result'].get('reason','unavailable') for z in a['rows'] if z['name']=='gap output')),
        'maxAbsInputResidualE':max(abs(z['inputResidual']) for z in a['rows']),
        'maxAbsOutputResidualE':max(abs(z['outputResidual']) for z in a['rows'])}
put('MEASUREMENTS.json',{'armResults':summary,'conclusions':trace['conclusions'],'suites':qa,
    'ordinaryGameplayParity':list(trace['cases']),
    'geometryInterruptionReasons':{z['name']:z['result'].get('reason','settled') for z in trace['cases']['physical-interruption-at-settlement']['rows']}})
prior=json.loads((archive/'CANDIDATE-MANIFEST.json').read_bytes())
for a in prior['files']:
    f=(d/a['path']).read_bytes()
    assert h(f)==a['sha256'] and len(f)==a['bytes']
assert h((archive/'CANDIDATE.patch').read_bytes())==prior['patchSHA256']
put('CANDIDATE.json',{'admittedPlanning':'a25efe0a28976b8d3709da36352349a00916f0a0',
    'receiverParent':base,'receiverManifest':prior,'receiverTreeReconstructed':prior['tree'],
    'receiverPatchWhitespace':'133 historical CRLF additions reported by default whitespace checker; reconstructed tree exactly matched',
    'branch':'test/w15-e03-physical-disconnection','commit':head,'tree':tree,'candidateFiles':row,
    'candidatePatchSHA256':h(patch),'receiverSpecSHA256':trace['frozenReceiverSHA256'],'geometrySpecSHA256':trace['designSHA256'],
    'rawTraceSHA256':h(r),'gzipTraceSHA256':h(out),'regressions':qa,'productionFilesChanged':0})
print(head,tree,len(out))
