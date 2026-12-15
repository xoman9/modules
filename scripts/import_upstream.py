#!/usr/bin/env python3
"""One-time import of GPL-3.0 upstream module sources and independent raw-file tags."""
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
OWNER = "guoapp-modules"
DEST = "xoman9/modules"
FILES = ("manifest.json", "main.js")
SAFE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")


def git(*args, cwd=ROOT, data=None):
    return subprocess.run(["git", *args], cwd=cwd, input=data, check=True,
                          stdout=subprocess.PIPE).stdout.decode().strip()


def safe(value):
    if not isinstance(value, str) or not SAFE.fullmatch(value) or ".." in value:
        raise ValueError(f"Unsafe identifier: {value!r}")
    return value


def clone(repo, ref, dest):
    owner, name = repo.split("/")
    if owner != OWNER:
        raise ValueError(f"Unexpected upstream owner: {repo}")
    if name != ".github":
        safe(name)
    git("clone", "--depth", "1", "--single-branch", "--branch", ref,
        f"https://github.com/{repo}.git", str(dest))
    return git("rev-parse", "HEAD", cwd=dest)


def snapshot(src, dst, require_license=True):
    dst.mkdir(parents=True)
    archive = subprocess.check_output(["git", "archive", "HEAD"], cwd=src)
    subprocess.run(["tar", "-xf", "-", "-C", str(dst)], input=archive, check=True)
    if require_license and not (dst / "LICENSE").is_file():
        raise RuntimeError(f"Missing upstream license: {dst}")


def write_json(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def file_tag(tag, folder, upstream, upstream_sha):
    # Each module tag has the same root-file layout expected by format-1 clients.
    lines = []
    for name in sorted((*FILES, "LICENSE")):
        blob = git("hash-object", "-w", str(folder / name))
        lines.append(f"100644 blob {blob}\t{name}\n")
    tree = git("mktree", data="".join(lines).encode())
    if subprocess.run(["git", "show-ref", "--verify", "--quiet", f"refs/tags/{tag}"],
                      cwd=ROOT).returncode == 0:
        if git("rev-parse", f"{tag}^{{tree}}") != tree:
            raise RuntimeError(f"Refusing to move existing immutable tag {tag}")
    else:
        commit = git("commit-tree", tree, "-m",
                     f"Import {upstream} at {upstream_sha} (GPL-3.0)")
        git("tag", tag, commit)
    return f"refs/tags/{tag}"


def main():
    if (ROOT / "index.json").exists() or (ROOT / "modules").exists():
        raise RuntimeError("An import already exists. Refusing to overwrite local modules.")
    before = git("rev-parse", "HEAD")
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        stage = tmp / "stage"
        stage.mkdir()
        clones = tmp / "clones"
        clones.mkdir()
        upstream = stage / "upstream"
        upstream.mkdir()
        provenance = {}
        for name, folder in (("index", "index"), ("template", "template"), (".github", "shared")):
            repo = f"{OWNER}/{name}"
            src = clones / folder
            sha = clone(repo, "main", src)
            target = upstream / folder
            snapshot(src, target)
            provenance[repo] = {"ref": "main", "commit": sha, "path": f"upstream/{folder}"}
        shutil.copy2(upstream / "index" / "LICENSE", stage / "LICENSE")
        official = json.loads((upstream / "index" / "index.json").read_text(encoding="utf-8"))
        if official.get("format") != 1 or not official.get("modules"):
            raise RuntimeError("Upstream index format not supported or empty")
        declared = set(json.loads((upstream / "index" / "modules.json").read_text(encoding="utf-8"))["repos"])
        indexed = {e["repo"] for e in official["modules"]}
        if indexed != declared:
            raise RuntimeError(f"Index/list mismatch: {sorted(declared ^ indexed)}")
        result, refs, source_records, seen = [], [], [], set()
        main_sources = {}
        # Preserve published versions with distinct API slots, including original code and license.
        for e in official["modules"]:
            mid, old_tag = safe(e["id"]), safe(e["tag"])
            if e["repo"] != f"{OWNER}/{mid}":
                raise RuntimeError(f"Unexpected repository for {mid}")
            api = e["api"]
            if not isinstance(api, int) or api < 1 or (mid, api) in seen:
                raise RuntimeError(f"Duplicate or invalid API slot for {mid}")
            seen.add((mid, api))
            tag = f"module-{mid}-api{api}-{old_tag}"
            src = clones / tag
            sha = clone(e["repo"], old_tag, src)
            target = stage / "modules" / mid / f"api-{api}"
            snapshot(src, target, require_license=False)
            if mid not in main_sources:
                main_src = clones / f"main-{mid}"
                main_sha = clone(e["repo"], "main", main_src)
                main_target = upstream / "modules" / mid
                snapshot(main_src, main_target)
                main_sources[mid] = (main_sha, main_target)
            main_sha, main_target = main_sources[mid]
            license_source = old_tag
            if not (target / "LICENSE").is_file():
                shutil.copy2(main_target / "LICENSE", target / "LICENSE")
                license_source = f"main@{main_sha}"
                print(f"Preserved GPL license from upstream main for {mid} {old_tag}", flush=True)
            for filename in FILES:
                actual = hashlib.sha256((target / filename).read_bytes()).hexdigest()
                if actual != e["sha256"][filename]:
                    raise RuntimeError(f"Upstream SHA-256 mismatch: {mid}/{filename}")
            manifest = json.loads((target / "manifest.json").read_text(encoding="utf-8"))
            for key in ("id", "name", "version", "api", "adult"):
                if manifest[key] != e[key]:
                    raise RuntimeError(f"Manifest/index mismatch: {mid}/{key}")
            refs.append(file_tag(tag, target, e["repo"], sha))
            result.append({**e, "repo": DEST, "tag": tag})
            source_records.append({"id": mid, "api": api, "version": e["version"],
                                   "upstream_repo": e["repo"], "upstream_tag": old_tag,
                                   "upstream_commit": sha, "upstream_main_commit": main_sha,
                                   "license_source": license_source, "mirror_tag": tag,
                                   "path": str(target.relative_to(stage))})
            print(f"Verified {mid} {e['version']} API {api}", flush=True)
        write_json(stage / "index.json", {**official, "modules": result})
        write_json(stage / "modules.json", {"modules": source_records, "upstream": provenance})
        # No partial repository contents are published if any source or checksum fails.
        for item in stage.iterdir():
            destination = ROOT / item.name
            if destination.exists():
                raise RuntimeError(f"Refusing to overwrite {destination}")
            shutil.move(str(item), destination)
        git("add", "LICENSE", "index.json", "modules.json", "modules", "upstream")
        git("commit", "-m", f"Import {len(result)} verified upstream module versions")
        if git("rev-parse", "HEAD^") != before:
            raise RuntimeError("Unexpected local history")
        git("push", "--atomic", "origin", "HEAD:refs/heads/main", *refs)
        print(f"Published {len(result)} verified module versions and {len(refs)} tags.", flush=True)


if __name__ == "__main__":
    main()
