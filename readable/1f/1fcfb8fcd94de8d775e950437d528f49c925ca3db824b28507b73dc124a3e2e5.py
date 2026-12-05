"""Read-only DEV-01 prototype. Emits planning/evidence JSON, with no Git writes."""
from pathlib import Path, PurePosixPath
from fnmatch import fnmatchcase
import argparse
import hashlib
import json
import subprocess
import time

SCRATCH_PREFIX = "refs/codex/turn-diffs/"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))

def git(repo, *args):
    return subprocess.check_output(
        ["git", "--no-optional-locks", "-C", str(repo), *args]
    )

def github_refs(data):
    entries = {}
    for line in data.splitlines():
        if not line.strip():
            continue
        value, name = line.split()
        if name in entries or not name.startswith("refs/"):
            raise ValueError("invalid or duplicate ref")
        if len(value) != 40 or any(c not in "0123456789abcdef" for c in value):
            raise ValueError("invalid ref object")
        entries[name] = value
    return entries

def snapshot(repo):
    index = git(repo, "rev-parse", "--path-format=absolute", "--git-path", "index").decode().strip()
    return {
        "head": git(repo, "rev-parse", "HEAD").decode().strip(),
        "tree": git(repo, "rev-parse", "HEAD^{tree}").decode().strip(),
        "indexSHA256": digest(Path(index).read_bytes()),
        "statusSHA256": digest(git(repo, "status", "--porcelain=v1", "-uall", "-z")),
        "refs": {ref: value for ref, value in github_refs(
            git(repo, "for-each-ref", "--format=%(objectname) %(refname)").decode()
        ).items() if not ref.startswith(SCRATCH_PREFIX)},
    }

def verify(before, after):
    differences = [key for key in ("head","tree","indexSHA256","statusSHA256","refs")
                   if before[key] != after[key]]
    return {"passed": not differences, "differences": differences, "refCount": len(before["refs"])}

def verify_remote(before, after, allowed_additions):
    collisions = set(before) & set(allowed_additions)
    expected = {**before, **allowed_additions}
    changed = sorted(key for key in set(expected) | set(after) if expected.get(key) != after.get(key))
    return {"passed": not collisions and not changed, "collisions": sorted(collisions),
            "unexpectedRefChanges": changed, "originalRefCount": len(before)}

def relative_path(path):
    pure = PurePosixPath(path)
    if not path or pure.is_absolute() or ".." in pure.parts or "\\" in path or ":" in path or str(pure) != path:
        raise ValueError("invalid repository-relative path")
    return path

def allowed(path, patterns):
    return any(PurePosixPath(path).full_match(pattern, case_sensitive=True) for pattern in patterns)

def scope(paths, permit, deny):
    normalized = [relative_path(path) for path in paths]
    forbidden = sorted(path for path in normalized if not allowed(path, permit) or allowed(path, deny))
    return {"passed": not forbidden, "paths": sorted(set(normalized)), "outsideScope": forbidden}

def select(paths, metadata, gate, order_required=()):
    checks = set(metadata["gates"][gate]) | set(order_required)
    tags = set()
    unknown = []
    for path in sorted(set(relative_path(path) for path in paths)):
        matches = [rule for rule in metadata["rules"] if allowed(path, rule["paths"])]
        if not matches:
            unknown.append(path)
        for rule in matches:
            tags.add(rule["tag"])
            checks.update(rule["checks"])
    if unknown:
        checks.add(metadata["unknownDependency"])
    return {"gate":gate,"tags":sorted(tags),"checks":sorted(checks),"unknownPaths":unknown,
            "executionStatus":"planned", "requiresReview":bool(unknown)}

def carry_forward(receipt, dependency_key, required):
    # No network, shell evaluation or trust transfer. Exact origin and evidence
    # review are separate. A match permits only the particular historic claim.
    return {"eligible": receipt.get("dependencyKey") == dependency_key
            and sorted(receipt.get("coverage", [])) == sorted(required),
            "classification":"carried-forward", "countsAsFresh":False}

def inventory(folder, paths):
    result = []
    base = Path(folder).resolve()
    for text in sorted(set(paths)):
        path = (base / relative_path(text)).resolve()
        if not path.is_relative_to(base) or not path.is_file():
            raise ValueError("artifact absent or outside package")
        data = path.read_bytes()
        result.append({"path":text,"bytes":len(data),"sha256":digest(data)})
    return result

def main():
    ps = argparse.ArgumentParser()
    subparsers = ps.add_subparsers(dest="command", required=True)
    p = subparsers.add_parser("snapshot")
    p.add_argument("repo")
    p = subparsers.add_parser("verify")
    p.add_argument("receipt")
    p.add_argument("repo")
    p = subparsers.add_parser("verify-remote")
    for arg in ("before","after","additions"):
        p.add_argument(arg)
    p = subparsers.add_parser("scope")
    p.add_argument("input")
    p = subparsers.add_parser("select")
    p.add_argument("rules")
    p.add_argument("input")
    p = subparsers.add_parser("inventory")
    p.add_argument("root")
    p.add_argument("list")
    args = ps.parse_args()
    start = time.perf_counter_ns()
    if args.command == "snapshot":
        result = snapshot(args.repo)
    elif args.command == "verify":
        prior = load(args.receipt)
        result = verify(prior["result"], snapshot(args.repo))
    elif args.command == "verify-remote":
        texts = [Path(p).read_text(encoding="utf-8-sig") for p in (args.before,args.after)]
        result = verify_remote(*[github_refs(text) for text in texts], load(args.additions))
    elif args.command == "scope":
        value = load(args.input)
        result = scope(value["changed"],value["allow"],value["deny"])
    elif args.command == "select":
        value = load(args.input)
        result = select(value["changed"],load(args.rules),value["gate"],value.get("required",[]))
    else:
        result = inventory(args.root,load(args.list))
    print(json.dumps({"result":result,"elapsedMs":(time.perf_counter_ns()-start)/1_000_000},indent=2))
    if isinstance(result,dict) and result.get("passed") is False:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
