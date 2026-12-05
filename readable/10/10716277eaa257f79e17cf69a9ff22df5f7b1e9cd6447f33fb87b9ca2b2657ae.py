from pathlib import Path
import hashlib,json,subprocess,sys
root, drive = (Path(x) for x in sys.argv[1:])
receipt=root/'evidence/registration.json'
data=json.loads(receipt.read_bytes())
names={x['filename'] for x in data['sourceManifestIdentityChecks']}
args=['rg','--files','--hidden','--no-ignore']
for name in sorted(names): args+=['-g',name]
args.append(str(drive))
check=subprocess.run(args,capture_output=True,encoding='utf-8',errors='replace',timeout=55)
hits={}
for raw in check.stdout.splitlines():
    path=Path(raw)
    if path.name in names and path.is_file():
        try:
            content=path.read_bytes()
            fingerprint=hashlib.sha256(content).hexdigest()
            # Report identity and count only. Folder names may contain private context.
            hits.setdefault(path.name,[]).append({'bytes':len(content),'sha256':fingerprint})
        except OSError:
            pass
for row in data['sourceManifestIdentityChecks']:
    found=hits.get(row['filename'],[])
    matching=sum(item['bytes']==row['bytes'] and item['sha256']==row['sha256'] for item in found)
    if found:
        row.pop('actualBytes',None)
        row.pop('actualSHA256',None)
        row.update({'identity':'match' if matching else 'mismatch',
            'sameNameFilesRead':len(found),'matchingCopies':matching, 'distinctFingerprints':[
                dict(zip(('bytes','sha256'), pair)) for pair in sorted({(x['bytes'],x['sha256']) for x in found})]})
    elif row['identity']!='match':
        row['identity']='not located in bounded mounted search'
data['sourceSearch']={'scope':'Exact supplied basenames in mounted Drive by filename and SHA-256 only',
'discoveryExitCode':check.returncode,'discoveryErrors':bool(check.stderr)}
receipt.write_bytes((json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode())
print(json.dumps({'matched':[x['filename'] for x in data['sourceManifestIdentityChecks'] if x['identity']=='match'],
'missing':[x['filename'] for x in data['sourceManifestIdentityChecks'] if x['identity'].startswith('not located')],
'mismatched':[x['filename'] for x in data['sourceManifestIdentityChecks'] if x['identity']=='mismatch'],
'scanErrors':bool(check.stderr)}))
