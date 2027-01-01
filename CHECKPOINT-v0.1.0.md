# UniBuddy website checkpoint v0.1.0 — 1 January 2027

Local only. Nothing pushed. Nothing deployed. Nothing uploaded.

## What this is
Exact live platform UI preserved from the UniBuddy repository clone at commit
1ba0f255f71cd3a18c73c76a581f25422b2f8a00 (31 Dec 2026 13:35 Dhaka), live build
uni145 at last check. Structure, content, modules and behaviour unchanged.
Hriduan will update the UI later.

## Honest state
Backend disabled. All feature flags false. No real login, uploads, payments,
native apps or live generative Buddy. 35 isolation cases NOT TESTED.
NO-GO production.

## Clean route aliases added locally
- /catalogue/ opens Academic Catalogue
- /unidrive/ opens UniDrive
- /unichat/ opens UniChat
- /universe/ opens UniVerse
- /unistudio/ opens UniStudio
- /unischolar/ opens UniScholar
- /buddy/ opens Buddy
Live route names inside the platform are unchanged.

## Tests
Static checkpoint tests: 30 passed, 0 failed. Local serve check: home, all
seven alias routes, seven live module pages, 404, robots and sitemap all
returned HTTP 200. Internal link crawl clean. CSP and security headers present
in _headers. Theme rules and media queries present in shipped CSS.

## Known gaps
- No screenshot verification across phone to TV widths in both themes yet.
- Alias routes redirect to live pages instead of serving content at the alias.
- Buddy model files and archive excluded from this website checkpoint ZIP.
- Interlink network footer not added, because it would alter the live UI
  without approval.
- Custom domain Not stated. Canonical host decision pending.

## Approval gate
No push to unibuddy-ui and no deployment before Hriduan approves this update.
