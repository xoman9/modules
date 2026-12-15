#!/usr/bin/env python3
"""Publish checked JS replacement modules without changing index.json."""
import collections
import hashlib
import json
import shutil
import sys
from pathlib import Path

from convert_tvbox import ROOT, REPO, file_tag, git, json_bytes

SOURCE = "shichuanenhui/CatVodSpider18@29ae20d8bb83fcc9a294f5b3fafb32382d724f36"
VERSION = "1.0.0"
REPLACEMENTS = {"Hanime": "hanime1", "Miss": "missav"}
REASONS = {
    "豆瓣": "Metadata-only recommendation provider, not a playable source; original client API not verified.",
    "Doll": "Encoded or external playback parser; no verified direct JS replacement.",
    "Eighteen": "Age confirmation and external playback parser; requires verification without automatic gate acceptance.",
    "XMVideo": "Third-party proxy and signed requests; no verified direct JS replacement.",
    "WWRR": "Compressed-response decoding and source compatibility not verified.",
    "J91": "Original source is a third-party host; source and access requirements not verified.",
    "Cg51": "Encrypted thumbnails and content provenance not verified.",
    "XVideos": "Original source is a third-party host, not the named service; access and provenance not verified.",
    "MiMei": "External search API and source compatibility not verified.",
    "ROU223": "Source availability and direct media compatibility not verified.",
    "HiPianZhiBo": "Source availability and direct media compatibility not verified.",
    "JJAiPian": "Source availability and direct media compatibility not verified.",
    "RouVideo": "Content provenance and source compatibility not verified.",
}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def main():
    sys.path.insert(0, str(ROOT/"upstream/shared/scripts"))
    import check_module as checker
    idxpath = ROOT/"index2.json"
    reportpath = ROOT/"index2-report.json"
    idx = json.loads(idxpath.read_text())
    report = json.loads(reportpath.read_text())
    original = json.loads((ROOT/"index.json").read_text())
    if idx["format"] != 1 or len(idx["modules"]) != 36:
        raise RuntimeError("Unexpected index2 baseline; refusing overwrite")
    previous = list(idx["modules"])
    ids = {e["id"] for e in previous}
    manifest = {
        "id": "jable", "name": "Jable", "version": VERSION,
        "description": "CatVod Java 移植 · 公開頁面分類與搜尋 · 僅直接媒體",
        "runtime": "js", "api": 1, "adult": True,
        "hosts": ["jable.tv"], "capabilities": ["search"], "allowEmptyCatalog": True
    }
    folder = ROOT/"modules2/jable"
    if folder.exists() or "jable" in ids:
        raise RuntimeError("Jable module already exists")
    folder.mkdir()
    config = {"base": "https://jable.tv", "host": "jable.tv"}
    code = ("const CONFIG = "+json.dumps(config)+";\n"+(ROOT/"scripts/jar_html_adapter.js").read_text()).encode()
    m = json_bytes(manifest)
    errs = checker.problems(m, code, repo="jable", tag="v"+VERSION)
    if errs:
        raise RuntimeError(errs)
    (folder/"manifest.json").write_bytes(m)
    (folder/"main.js").write_bytes(code)
    shutil.copyfile(ROOT/"scripts/CatVodSpider18-LICENSE", folder/"LICENSE")
    tag = "module-jable-api1-v"+VERSION
    entry = {k:manifest[k] for k in ("id","name","version","description","api","adult")}
    entry.update(repo=REPO,tag=tag,sha256={"manifest.json":sha(m),"main.js":sha(code)})
    idx["modules"].append(entry)
    refs = [file_tag(tag, folder, SOURCE+":Jable.java")]
    summaries = report["modules_generated"]
    summaries.append({"id":"jable","name":"Jable","type":3,"source_count":1,"tag":tag,"origin":SOURCE,
                      "verification":"offline synthetic fixtures; remote source not tested"})
    for original_key, mid in REPLACEMENTS.items():
        old = next(e for e in original["modules"] if e["id"]==mid)
        if mid in ids:
            raise RuntimeError("Duplicate id "+mid)
        for name, digest in old["sha256"].items():
            actual = __import__("subprocess").check_output(["git","show",old["tag"]+":"+name],cwd=ROOT)
            if sha(actual)!=digest:
                raise RuntimeError("Existing replacement hash mismatch "+mid)
        idx["modules"].append(old)
        summaries.append({"id":mid,"name":old["name"],"type":3,"source_count":1,"tag":old["tag"],
                          "origin":"existing native JS module; replacement, not exact Java port"})
    bykey = {"Jable":"jable",**REPLACEMENTS}
    for row in report["rows"]:
        if row["type"] != 3:
            continue
        key = row["key"]
        if key in bykey:
            row.update(status="converted" if key=="Jable" else "reused_js",module=bykey[key])
            row.pop("reason",None)
            row["verification"] = "Offline; no live playback verification"
        else:
            row.update(status="unsupported",reason=REASONS.get(key,"No verified JS replacement"))
    idx["modules"].sort(key=lambda e:e["id"])
    assert len(idx["modules"])==39
    assert len({e["id"] for e in idx["modules"]})==39
    assert all(e in idx["modules"] for e in previous)
    report["modules"] = len(idx["modules"])
    report["status_counts"] = dict(collections.Counter(e["status"] for e in report["rows"]))
    report["notes"].append("Added one MIT-licensed Java source port and two existing JS replacements. No JAR execution or access-gate circumvention. Live access and playback not verified.")
    idxpath.write_bytes(json_bytes(idx))
    reportpath.write_bytes(json_bytes(report))
    git("add","index2.json","index2-report.json","modules2/jable")
    git("commit","-m","Add Jable JS source port and existing JS replacements to index2")
    git("push","--atomic","origin","HEAD:refs/heads/main",*refs)
    print("Published JS-only index2:",len(idx["modules"]),report["status_counts"])

if __name__=="__main__":
    main()
