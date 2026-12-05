from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib, json, subprocess, sys, urllib.request

root, original = (Path(arg).resolve() for arg in sys.argv[1:3])
evidence = root / 'evidence'
prior = root.parent / 'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V15'
previous = root.parent / 'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V12'
publication = prior / 'publication'
repo_name = 'vrocchino45-eng/BLOB-HOST-CORE'
url = f'https://github.com/{repo_name}.git'
destination = 'refs/heads/evidence/director-reviews'
parent = '482570e03bbd50341e61552e4dbcf23065bbeb9d'
v14 = '94629eb53393b90115da6b73ba50e270b71dfafe'
v13 = '6cb116943138ff9cb52d37af51c9c9f700fa0b58'
v12 = 'f59042c109e19eb7b81d180f94515647419f7ec9'

def require(condition, reason):
    if not condition:
        raise RuntimeError(reason)

def git(path, *args):
    return subprocess.check_output(['git', '--no-optional-locks', '-C', str(path), *args])

def sha(data):
    return hashlib.sha256(data).hexdigest()

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def refs(data):
    return {name: oid for oid, name in (line.split() for line in data.decode('utf-8-sig').splitlines() if line)}

def remote_refs():
    return refs(git(publication, 'ls-remote', '--refs', url))

def save(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_bytes((json.dumps(data, indent=2) + '\n').encode('utf-8'))
    temp.replace(path)

local_before = refs((evidence / 'original-refs-before.txt').read_bytes())
receipt = read(prior / 'evidence/PUBLICATION-RECEIPT.json')
require(receipt['publishedCommit'] == parent
        and receipt['verdict'] == 'PUBLISHED_AND_VERIFIED' and receipt['freshGitHubFilesVerified'] == 17,
        'Invalid prior publication receipt.')
require(git(publication, 'rev-list', '--parents', '-n', '1', parent).decode().split() == [parent, v14],
        'Unexpected published v15 ancestry.')
prior_index = (prior / 'evidence/v15/index.json').read_bytes()
require(sha(prior_index) == receipt['manifestSHA256'], 'Prior published manifest hash mismatch.')
package = json.loads(prior_index)

def preservation():
    state = refs(git(original, 'for-each-ref', '--format=%(objectname) %(refname)'))
    tool_generated = 'refs/codex/turn-diffs/'
    require({key: value for key, value in state.items() if not key.startswith(tool_generated)}
            == {key: value for key, value in local_before.items() if not key.startswith(tool_generated)},
            'Original checkout refs differ from the preservation record.')
    require(git(original, 'rev-parse', 'HEAD').decode().strip()
            == (evidence / 'original-head-before.txt').read_text().strip(), 'Original checkout HEAD changed.')
    require(git(original, 'branch', '--show-current').decode().strip() == 'feature/f1-flow-silt-circuit',
            'Original checkout branch changed.')
    require(not git(original, 'status', '--porcelain=v1', '-uall'), 'Original checkout is dirty.')
    require(sha((original / '.git/index').read_bytes()) == (evidence / 'original-index-before.txt').read_text().strip(),
            'Original index changed.')
    history = read(previous / 'evidence/v12/PRESERVATION.json')
    candidates = package['candidates']
    require(candidates['pi08']['candidate'] == '982934a9d2ec076436297a2d67cadd1564f06a09'
            and candidates['fl-i02']['candidate'] == 'dfaa970efa3900b58e2c142c206b76586dd34eee'
            and history['v10FLI02'] == '6445ed49828ad4ae18d5c398a02c2f1452263b73', 'Candidate identity differs.')
    worktrees = [
        ('V7', 'candidate', history['v7']), ('V8', 'candidate', history['v8']),
        ('V10', 'pi08', history['v10PI08']), ('V10', 'fl-i02', history['v10FLI02']),
        ('V11', 'pi08', history['v11Diagnostic']), ('V12', 'pi08', candidates['pi08']['candidate']),
        ('V12', 'fl-i02', candidates['fl-i02']['candidate']), ('V12', 'publication', v12),
        ('V13', 'pi08', candidates['pi08']['candidate']), ('V13', 'publication', v13),
        ('V14', 'pi08', candidates['pi08']['candidate']), ('V14', 'publication', v14),
        ('V15', 'publication', parent), ('V16', 'fl-i02', candidates['fl-i02']['candidate']),
    ]
    for version, scope, revision in worktrees:
        path = root.parent / ('BLOB-PARALLEL-DEVELOPMENT-WAVE-15-' + version) / scope
        require(git(path, 'rev-parse', 'HEAD').decode().strip() == revision
                and not git(path, 'status', '--porcelain=v1', '-uall'), f'Protected checkout changed: {version}/{scope}')
    for scope, record in candidates.items():
        path = previous / scope
        objects = git(path, 'rev-parse', 'HEAD', 'HEAD^', 'HEAD^{tree}').decode().split()
        require(objects == [record['candidate'], record['parent'], record['tree']], f'Candidate lineage changed: {scope}')
        for filename, digest in record['sourceSHA256'].items():
            require(sha(git(path, 'cat-file', 'blob', record['candidate'] + ':' + filename)) == digest
                    and sha((path / filename).read_bytes()) == digest, f'Candidate source changed: {scope}/{filename}')
    admission = history['IN06']
    v7 = root.parent / 'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V7/candidate'
    require(git(v7, 'rev-parse', admission['isolatedOnly'] + '^{tree}').decode().strip() == admission['tree'],
            'Registered IN06 isolation candidate tree changed.')
    archive = Path('E:/BLOB-GIT01/recovery')
    inventory = read(archive / 'inventory.json')
    require(len(inventory['files']) == 91 and len({row['path'] for row in inventory['files']}) == 91,
            'Recovery manifest does not contain exactly 91 files.')
    for row in inventory['files']:
        require(sha((archive / 'files' / row['path']).read_bytes()) == row['sha256'],
                f'Recovery file hash mismatch: {row["path"]}')
    bundle = inventory['bundle']
    require(sha((archive / bundle['file']).read_bytes()) == bundle['sha256'], 'Recovery bundle hash changed.')
    return {'originalCheckoutClean': True, 'originalIndexUnchanged': True, 'protectedLocalRefsUnchanged': True,
            'checkedWorktrees': len(worktrees), 'verifiedRecoveryFiles': 91, 'recoveryBundleVerified': True,
            'candidates': {scope: data['candidate'] for scope, data in candidates.items()},
            'FLI02V10': history['v10FLI02'], 'IN06': admission['isolatedOnly'],
            'IN06Status': 'isolated-only', 'M01': 'unqualified', 'wave16': 'unopened'}

def retrieve(commit, path):
    req = urllib.request.Request(f'https://raw.githubusercontent.com/{repo_name}/{commit}/{path}',
        headers={'User-Agent': 'BLOB-W15v16-evidence', 'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()

def verify_previous():
    preserved_remote = read(prior / 'evidence/remote-before.json')
    require(remote_refs() == {**preserved_remote, destination: parent}, 'Existing remote refs differ from v15 receipt.')
    state = preservation()
    def check(row):
        data = retrieve(parent, row['path'])
        require(len(data) == row['bytes'] and sha(data) == row['sha256']
            and data == git(publication, 'cat-file', 'blob', parent + ':' + row['path']),
            f'Fresh v15 readback mismatch: {row["path"]}')
    with ThreadPoolExecutor(max_workers=6) as executor:
        list(executor.map(check, receipt['files']))
    carried_docs = ['v12/fl-i02/CALIBRATION.json', 'v12/fl-i02/RESULTS.json',
        'v12/fl-i02/CANDIDATE-MANIFEST.json', 'v12/fl-i02/REGRESSIONS.json',
        'v11/fl-i02/BOUNDED-ADMISSION.json', 'v13/fl-i02/BOUNDED-ADMISSION.json',
        'v13/pi08/REGRESSIONS.json', 'v12/pi08/BROWSER.json', 'v14/pi08/CIRCULATION-RESULTS.json',
        'v14/fl-i02/REGULATOR-SPEC.md']
    linked = {}
    for name in carried_docs:
        path = 'EVIDENCE/director/wave-15/' + name
        data = retrieve(parent, path)
        require(data == git(publication, 'cat-file', 'blob', parent + ':' + path), f'Prior linked evidence mismatch: {path}')
        linked[path] = sha(data)
    save(evidence / 'remote-before.json', {**preserved_remote, destination: parent})
    save(evidence / 'v16/PRESERVATION.json', {'sourceEvidence': parent, 'verifiedV15Files': 17,
        'carriedForwardEnergyEvidenceVerified': linked, 'preflight': state, 'candidateLineage': package['candidates'],
        'promotedBaseline': False, 'integratedTracks': False})
    print('Fresh v15 readback 17/17 and ten linked records matched, exact candidates and 91 recovery files verified.')

if __name__ == '__main__':
    verify_previous()
