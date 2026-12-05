from concurrent.futures import ThreadPoolExecutor
from pathlib import Path, PurePosixPath
import hashlib
import json
import subprocess
import sys
import urllib.request

root, original = (Path(arg).resolve() for arg in sys.argv[1:3])
evidence = root / 'evidence'
publication = root / 'publication'
previous = root.parent / 'BLOB-PARALLEL-DEVELOPMENT-WAVE-15-V12'
repo_name = 'vrocchino45-eng/BLOB-HOST-CORE'
url = f'https://github.com/{repo_name}.git'
destination = 'refs/heads/evidence/director-reviews'
authorized = '6cb116943138ff9cb52d37af51c9c9f700fa0b58'
parent = 'f59042c109e19eb7b81d180f94515647419f7ec9'
manifest_hash = '39d7da92740b790fa7174cf5b62f62c7a98e9259398ef638473e6e937d137f1b'
prefix = 'EVIDENCE/director/wave-15/v13/'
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

receipt_path = evidence / 'PUBLICATION-RECEIPT.json'
require(not receipt_path.exists(), 'A v13 publication receipt already exists. Stop before pushing again.')
local_receipt = read(evidence / 'LOCAL-EVIDENCE-RECEIPT.json')
require((local_receipt['commit'], local_receipt['parent'], local_receipt['localDocumentsVerified'],
         local_receipt['indexSHA256']) == (authorized, parent, 18, manifest_hash), 'Local receipt does not match the authorization.')
require(git(publication, 'remote', 'get-url', '--push', '--all', 'origin').decode().splitlines() == [url],
        'Unexpected push destination.')
require(git(publication, 'remote', 'get-url', '--all', 'origin').decode().splitlines() == [url],
        'Unexpected origin fetch address.')
require(git(publication, 'rev-parse', 'HEAD').decode().strip() == authorized, 'Unexpected publication checkout HEAD.')
require(not git(publication, 'status', '--porcelain=v1', '-uall'), 'Publication checkout is dirty.')
require(git(publication, 'rev-list', '--parents', '-n', '1', authorized).decode().split() == [authorized, parent],
        'The authorized commit does not have the exact single parent.')
index = (evidence / 'v13/index.json').read_bytes()
require(sha(index) == manifest_hash, 'Local manifest hash differs from the verified manifest.')
package = json.loads(index)
require(package['version'] == 13 and package['parentEvidence'] == parent and package['evidenceOnly'] is True,
        'Unexpected evidence version, scope, or ancestry.')
entries = {row['path']: row for row in package['documents']}
require(len(package['documents']) == len(entries) == 17 and 'index.json' not in entries, 'Unexpected manifest inventory.')
entries['index.json'] = {'path': 'index.json', 'bytes': len(index), 'sha256': manifest_hash}
for name in entries:
    relative_path = PurePosixPath(name)
    require(not relative_path.is_absolute() and all(part not in ('.', '..') for part in relative_path.parts)
            and '\\' not in name and relative_path.as_posix() == name, f'Invalid evidence path: {name}')
expected = sorted(('A', prefix + name) for name in entries)
actual = sorted(tuple(line.split('\t')) for line in
                git(publication, 'diff', '--name-status', '--no-renames', parent, authorized, '--').decode().splitlines())
require(actual == expected, 'Changed paths differ from the exact 18 evidence additions.')
for name, row in entries.items():
    content = git(publication, 'cat-file', 'blob', authorized + ':' + prefix + name)
    require(len(content) == row['bytes'] and sha(content) == row['sha256']
            and content == (evidence / 'v13' / name).read_bytes(), f'Local bytes or Git blob differ: {name}')
git(publication, '-c', 'core.whitespace=cr-at-eol', 'diff', '--check', parent, authorized, '--')
local_before = refs((evidence / 'original-refs-before.txt').read_bytes())
remote_before = refs((evidence / 'remote-before.txt').read_bytes())
require(remote_before.get(destination) == parent, 'The recorded v12 remote parent does not match.')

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
        ('V12', 'fl-i02', candidates['fl-i02']['candidate']), ('V12', 'publication', parent),
        ('V13', 'pi08', candidates['pi08']['candidate']),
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

before = preservation()
current_remote = remote_refs()
require(current_remote.get(destination) == parent, 'Remote evidence branch diverged. Stop before push.')
require(current_remote == remote_before, 'Remote protected refs differ from the preserved inventory. Stop before push.')
print('Preflight verified exact single-parent SHA and 18 evidence-only additions. Remote matches v12.', flush=True)
push = git(publication, '-c', 'remote.origin.mirror=false', 'push', '--porcelain', '--no-follow-tags',
           'origin', authorized + ':' + destination).decode()
print(push, flush=True)
published = {**remote_before, destination: authorized}
require(remote_refs() == published, 'Post-push refs differ from the single authorized ref update.')
save(evidence / 'v13-push-result.json', {'commit': authorized, 'parent': parent, 'destination': destination,
                                       'repository': repo_name, 'porcelain': push.splitlines()})

def download(item):
    name, row = item
    request = urllib.request.Request(
        f'https://raw.githubusercontent.com/{repo_name}/{authorized}/{prefix}{name}',
        headers={'User-Agent': 'BLOB-W15v13-post-publication-verification', 'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(request, timeout=30) as response:
        content = response.read()
    require(len(content) == row['bytes'] and sha(content) == row['sha256'],
            f'Fresh GitHub verification failed: {name}')
    require(content == git(publication, 'cat-file', 'blob', authorized + ':' + prefix + name),
            f'GitHub bytes differ from the committed blob: {name}')
    return dict(path=prefix + name, bytes=len(content), sha256=sha(content))

with ThreadPoolExecutor(max_workers=6) as pool:
    files = list(pool.map(download, sorted(entries.items())))
after = preservation()
require(after == before and remote_refs() == published, 'Post-publication preservation comparison failed.')
receipt = {
    'verdict': 'PUBLISHED_AND_VERIFIED', 'repository': repo_name, 'remoteRef': destination,
    'publishedCommit': authorized, 'parent': parent, 'publicationMode': 'single normal non-forced push',
    'manifestSHA256': manifest_hash, 'confirmedRemoteCommit': published[destination],
    'freshGitHubFilesVerified': len(files), 'files': files, 'otherRemoteRefsUnchanged': True,
    'candidateBranchesPublished': False, 'runtimeAndTestSourcesChanged': False, 'integrationOrPromotion': False,
    'preservation': after,
}
save(receipt_path, receipt)
print(json.dumps({key: value for key, value in receipt.items() if key != 'files'}, indent=2))

