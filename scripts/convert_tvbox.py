#!/usr/bin/env python3
"""Convert TVBox public XML/JSON interface definitions into standalone GuoApp modules."""
# SPDX-License-Identifier: GPL-3.0-only
import argparse
import collections
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
REPO = "xoman9/modules"
SOURCE_REPO = "shichuanenhui/TvBox"
SOURCE_COMMIT = "244c9d86055f93ad73cd8590030932f0c5f79e0e"
SOURCE_BLOB = "e3b70aee00a7745f0ae0989d1a44081f43090ada"
SOURCE_URL = f"https://raw.githubusercontent.com/{SOURCE_REPO}/{SOURCE_COMMIT}/jav.json"
VERSION = "1.0.0"
FILES = ("manifest.json", "main.js")


def git(*args, data=None):
    return subprocess.run(["git", *args], cwd=ROOT, input=data, check=True,
                          stdout=subprocess.PIPE).stdout.decode().strip()


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def strip_json_comments(text):
    return re.sub(r'("(?:\\.|[^"\\])*")|//[^\r\n]*|/\*[\s\S]*?\*/',
                  lambda match: match.group(1) or "", text)


def source_data(path):
    if path:
        data = path.read_bytes()
    else:
        req = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "xoman9-module-converter"})
        with urllib.request.urlopen(req, timeout=30) as response:
            data = response.read(1024 * 1024 + 1)
    if len(data) > 1024 * 1024:
        raise ValueError("Source config exceeds 1 MiB")
    blob = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
    if blob != SOURCE_BLOB:
        raise ValueError(f"Unexpected source Git blob: {blob}")
    return json.loads(strip_json_comments(data.decode("utf-8-sig")))["sites"]


def endpoint(site):
    original = str(site.get("api", "")).strip()
    parsed = urllib.parse.urlsplit(original)
    if parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username or parsed.password or parsed.fragment:
        raise ValueError("Not a supported HTTP(S) API")
    query = urllib.parse.parse_qsl(parsed.query, keep_blank_values=True)
    fixed = [(k, v) for k, v in query if k.lower() != "ac"]
    base = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc.lower(), parsed.path, urllib.parse.urlencode(fixed), ""))
    # The known TVBox CMS routes with/without a final slash and ac=list are the same interface.
    # Keep the original URL spelling in the generated module; only the comparison key is normalized.
    normalized = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc.lower(),
                                         parsed.path.rstrip("/") or "/", urllib.parse.urlencode(sorted(fixed)), ""))
    legacy = any(k.lower() == "ac" and v == "videolist" for k, v in query) or "/inc/sapi.php" in parsed.path
    return base, normalized, parsed.hostname.lower(), legacy


def clean_name(name, host):
    name = str(name or "").replace("🔞", "").replace("💞", "").strip(" *┃|")
    return name or host


def truthy_flag(value):
    return value not in (0, False, "0", "false", "False")


def file_tag(tag, folder, origin):
    entries = []
    for name in sorted((*FILES, "LICENSE")):
        blob = git("hash-object", "-w", str(folder / name))
        entries.append(f"100644 blob {blob}\t{name}\n")
    tree = git("mktree", data="".join(entries).encode())
    exists = subprocess.run(["git", "show-ref", "--verify", "--quiet", "refs/tags/"+tag], cwd=ROOT).returncode == 0
    if exists:
        if git("rev-parse", tag+"^{tree}") != tree:
            raise RuntimeError(f"Refusing to overwrite {tag}")
    else:
        commit = git("commit-tree", tree, "-m", f"Generated GuoApp catalog adapter: {origin}")
        git("tag", tag, commit)
    return "refs/tags/"+tag


def build(sites, stage, adapter, checker, license_path):
    groups = collections.OrderedDict()
    report_rows = []
    for i, site in enumerate(sites, 1):
        row = {"row": i, "key": site.get("key"), "name": site.get("name"), "type": site.get("type")}
        report_rows.append(row)
        kind = site.get("type")
        if kind == 3:
            row.update(status="unsupported", reason="TVBox Java/JAR spider; GuoApp only runs JavaScript")
            continue
        if kind not in (0, 1):
            row.update(status="unsupported", reason="Unknown TVBox interface type")
            continue
        try:
            base, normalized, host, legacy = endpoint(site)
        except ValueError as exc:
            row.update(status="unsupported", reason=str(exc))
            continue
        groups.setdefault((kind, normalized), []).append((site, row, base, host, legacy))
    index = []
    names = set()
    refs = []
    summaries = []
    modules_dir = stage / "modules2"
    modules_dir.mkdir()
    for (kind, normalized), variants in groups.items():
        # Prefer a definition without an external parser; never invoke a parser/JAR.
        primary = next((v for v in variants if not v[0].get("playUrl")), variants[0])
        site, _, base, hostname, _ = primary
        digest = hashlib.sha256(f"{kind}|{normalized}".encode()).hexdigest()[:8]
        slug = re.sub(r"[^a-z0-9]+", "-", hostname.removeprefix("www.")).strip("-")[:18]
        mid = f"jav-{slug}-{digest}"
        medium = "XML" if kind == 0 else "JSON"
        name = clean_name(site.get("name"), hostname) + " · " + medium
        if name in names:
            name += f" ({hostname}-{digest[:4]})"
        names.add(name)
        searchable = any(truthy_flag(v[0].get("searchable", 1)) for v in variants)
        filterable = any(truthy_flag(v[0].get("filterable", 1)) for v in variants)
        config = {"endpoint": base, "type": kind, "legacy": any(v[4] for v in variants),
                  "searchable": searchable, "filterable": filterable}
        parser_present = any(v[0].get("playUrl") for v in variants)
        manifest = {"id": mid, "name": name, "version": VERSION,
                    "description": f"TVBox {medium} 採集接口 · 分類與目錄 · 直接媒體",
                    "runtime": "js", "api": 1, "adult": True,
                    "hosts": [hostname], "capabilities": ["search"] if searchable else [],
                    "allowEmptyCatalog": True}
        folder = modules_dir / mid
        folder.mkdir()
        m = json_bytes(manifest)
        code = ("const CONFIG = " + json.dumps(config, ensure_ascii=False, indent=2) + ";\n" + adapter).encode("utf-8")
        errors = checker.problems(m, code, repo=mid, tag="v"+VERSION)
        if errors:
            raise RuntimeError(f"{mid}: {errors}")
        (folder / "manifest.json").write_bytes(m)
        (folder / "main.js").write_bytes(code)
        shutil.copy2(license_path, folder / "LICENSE")
        tag = f"module-{mid}-api1-v{VERSION}"
        hashes = {f: hashlib.sha256((folder / f).read_bytes()).hexdigest() for f in FILES}
        index.append({k: manifest[k] for k in ("id", "name", "version", "description", "api", "adult")} |
                     {"repo": REPO, "tag": tag, "sha256": hashes})
        refs.append((tag, folder, f"{SOURCE_REPO}@{SOURCE_COMMIT}:{primary[1]['row']}"))
        summaries.append({"id": mid, "name": name, "type": kind, "source_count": len(variants),
                          "external_parser_omitted": parser_present, "tag": tag})
        for v in variants:
            row = v[1]
            row.update(status="converted" if v is primary else "duplicate", module=mid,
                       parser_omitted=bool(v[0].get("playUrl")))
        print(f"Validated {mid}: {len(variants)} input rows", flush=True)
    ordered = sorted(index, key=lambda x:x["id"])
    assert len(ordered) == len({e["id"] for e in ordered})
    (stage / "index2.json").write_bytes(json_bytes({"format": 1, "modules": ordered}))
    counts = collections.Counter(row["status"] for row in report_rows)
    report = {"source": SOURCE_URL, "source_commit": SOURCE_COMMIT, "source_blob_sha": SOURCE_BLOB,
              "total": len(sites), "modules": len(index), "status_counts": dict(counts),
              "input_type_counts": dict(collections.Counter(str(s.get("type")) for s in sites)),
              "modules_generated": summaries, "rows": report_rows,
              "notes": ["No TVBox Java/JAR execution or external parser services.",
                        "Converted modules marked adult=true as this is the JAV collection.",
                        "Offline schema and adapter tests only; remote catalog/playback not verified."]}
    (stage / "index2-report.json").write_bytes(json_bytes(report))
    print(json.dumps({k: report[k] for k in ("total","modules","status_counts","input_type_counts")}, ensure_ascii=False))
    return refs


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-file", type=Path)
    parser.add_argument("--check-only", action="store_true")
    parser.add_argument("--publish", action="store_true")
    parser.add_argument("--adapter", type=Path, default=ROOT/"scripts"/"tvbox_adapter.js")
    parser.add_argument("--checker", type=Path, default=ROOT/"upstream"/"shared"/"scripts")
    parser.add_argument("--license", type=Path, default=ROOT/"LICENSE")
    args = parser.parse_args()
    if args.check_only == args.publish:
        parser.error("Choose exactly one of --check-only or --publish")
    sys.path.insert(0, str(args.checker))
    import check_module as checker
    if args.publish:
        for name in ("index2.json", "index2-report.json", "modules2"):
            if (ROOT / name).exists():
                raise RuntimeError(f"Refusing to overwrite existing {name}")
    sites = source_data(args.source_file)
    adapter = args.adapter.read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp)
        refs = build(sites, stage, adapter, checker, args.license)
        if args.check_only:
            return
        refnames = [file_tag(tag, folder, origin) for tag, folder, origin in refs]
        for name in ("index2.json", "index2-report.json", "modules2"):
            shutil.move(str(stage / name), ROOT / name)
        git("add", "index2.json", "index2-report.json", "modules2")
        git("commit", "-m", f"Generate {len(refnames)} TVBox XML/JSON catalog modules and index2")
        git("push", "--atomic", "origin", "HEAD:refs/heads/main", *refnames)
        print(f"Published {len(refnames)} new module tags; original index.json unchanged.")


if __name__ == "__main__":
    main()
