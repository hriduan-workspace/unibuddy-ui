#!/usr/bin/env python3
"""Rewrite every public URL from site.config.json. Internal links stay relative."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(ROOT, "site.config.json")))
base = cfg["base_url"].rstrip("/") + cfg.get("base_path", "/")
KNOWN = ["https://unibuddy-bd.vercel.app/", "https://unibuddy-bd.pages.dev/",
         "https://hriduan-academic.github.io/UniBuddy/",
         "https://rdxsiam717-bot.github.io/unibuddy-ui/", "https://hriduan-workspace.github.io/unibuddy-ui/"]
changed = []
for dp, _, fns in os.walk(ROOT):
    if "/docs" in dp or "/buddy/data" in dp:
        continue
    for fn in fns:
        if not fn.endswith((".html", ".xml", ".txt", ".json", ".webmanifest")):
            continue
        p = os.path.join(dp, fn)
        s = open(p, encoding="utf-8", errors="ignore").read()
        orig = s
        for k in KNOWN:
            if k != base:
                s = re.sub(re.escape(k) + r"(?!assets/)", base, s)
        if s != orig:
            open(p, "w", encoding="utf-8").write(s)
            changed.append(os.path.relpath(p, ROOT))
print("base:", base)
print("changed:", len(changed))
for c in changed:
    print(" ", c)
