'use strict';
/* Buddy Scholar tools + connected-model registry, 2026-12-28.
   Synthetic only: no real keys, no external AI communication. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };

const tools = require('../assets/buddy-scholar-tools.js');
const client = require('../assets/model-registry.js');
const server = require('../backend/model-registry/registry.cjs');

// Every Buddy model routes to Scholar/Citations by instruction.
ok(tools.routeIntent('StudyBuddy', 'find papers on solar cells').tool === 'scholar.search', 'study search');
ok(tools.routeIntent('WriteBuddy', 'make an APA citation for this').tool === 'cite.generate', 'write cite');
ok(tools.routeIntent('DevBuddy', 'journal article on compilers').tool === 'scholar.search', 'dev search');
ok(tools.routeIntent('Buddy', 'who cited this paper').tool === 'scholar.search', 'buddy cited-by falls back to search');
ok(tools.routeIntent('StudyBuddy', 'who cited this paper').tool === 'scholar.citedBy', 'study cited-by');
ok(tools.routeIntent('StudyBuddy', 'related papers please').tool === 'scholar.related', 'study related');
for (const m of tools.MODELS) ok(tools.CAPABILITIES[m].includes('scholar.search'), m + ' scholar');
ok(tools.routeIntent('Buddy', 'paper').readOnly === true, 'read-only');
ok(tools.routeIntent('Buddy', 'paper').ownUniversityIsolated === true, 'isolation');

// Cite-or-unknown with provenance, licence and retraction flags.
const unknown = tools.formatAnswer([], 'anything');
ok(unknown.status === 'unknown' && /will not invent/.test(unknown.text), 'cite-or-unknown');
const cited = tools.formatAnswer([tools.normaliseWork({
  title: 'Synthetic Paper', authors: ['A Rahman'], year: 2026, venue: 'Journal of Examples',
  doi: '10.0000/example.1', licence: 'CC BY 4.0', integrityFlags: ['retracted']
}, 'Crossref', '2026-12-28')], 'papers');
ok(cited.status === 'cited' && cited.text.includes('Source: Crossref'), 'provenance');
ok(cited.text.includes('Licence: CC BY 4.0'), 'licence shown');
ok(cited.text.includes('Integrity flag: retracted'), 'retraction flag');
const cite = tools.citationFor({ title: 'Synthetic Paper', authors: ['A Rahman'], year: 2026, venue: 'Journal of Examples', doi: '10.0000/example.1' }, 'IEEE');
ok(cite.text.includes('doi: 10.0000/example.1') && cite.invented === false, 'citation generated');
ok(tools.citationFor({ title: 'Only Title' }, 'APA 7').missingFields.length === 3, 'missing fields honest');

// Synthetic Scholar tool calls through injected fetcher.
(async () => {
  const fake = tools.createTools({ fetchJson: async url => {
    if (url.includes('api.crossref.org/works?')) return { message: { items: [{
      DOI: '10.0000/example.1', title: ['Synthetic Paper'],
      author: [{ given: 'A', family: 'Rahman' }], 'container-title': ['Journal of Examples'],
      published: { 'date-parts': [[2026]] }, 'is-referenced-by-count': 3 }] } };
    if (url.includes('filter=cites:')) return { results: [{ id: 'W2', title: 'Citing Paper', publication_year: 2026, doi: 'https://doi.org/10.0000/example.2', cited_by_count: 1 }] };
    throw new Error('unexpected ' + url);
  }});
  const found = await fake.search('StudyBuddy', 'synthetic');
  ok(found.records.length === 1 && found.answer.status === 'cited', 'synthetic search');
  const citing = await fake.citedBy('W1');
  ok(citing.records[0].title === 'Citing Paper', 'synthetic cited-by');

  // Unconnected public scan: zero external model names in shipped pages/assets.
  const banned = ['Chat' + 'GPT', 'Gem' + 'ini', 'Cla' + 'ude', 'Op' + 'us'];
  const roots = ['ai.html', 'admin.html', 'public/ai.html', 'public/admin.html',
    'assets/model-registry.js', 'assets/buddy-scholar-tools.js',
    'public/assets/model-registry.js', 'public/assets/buddy-scholar-tools.js'];
  for (const f of roots) {
    const s = fs.readFileSync(f, 'utf8');
    for (const b of banned) ok(!s.includes(b), f + ' free of external names');
  }
  const ai = fs.readFileSync('ai.html', 'utf8');
  ok(ai === fs.readFileSync('public/ai.html', 'utf8'), 'ai parity');
  for (const m of ['>Buddy<', '>DevBuddy<', '>WriteBuddy<', '>StudyBuddy<']) ok(ai.includes(m), 'buddy model ' + m);
  ok(ai.includes('id="buddy-scholar-tools"'), 'scholar tools panel');
  for (const s of client.SECTIONS) ok(ai.includes('data-model-section="' + s + '"'), 'section ' + s);
  ok((ai.match(/data-model-section-wrap hidden/g) || []).length === 6, 'sections hidden while unconnected');
  const admin = fs.readFileSync('admin.html', 'utf8');
  ok(admin.includes('id="connected-models-admin"') && admin.includes('backend required'), 'admin shell honest');
  ok(!/type="password"/.test(admin.split('connected-models-admin')[1] || ''), 'no key field in admin shell');

  // Client: only connected+enabled with exact name/version appear, placed by capability.
  const placed = client.placement([
    { id: 'm1', displayName: 'Example Model', version: '5.6', connected: true, enabled: true, capabilities: ['code', 'research'] },
    { id: 'm2', displayName: 'Hidden Model', version: '1.0', connected: false, capabilities: ['chat'] },
    { id: 'm3', displayName: 'Off Model', version: '2.0', connected: true, enabled: false, capabilities: ['chat'] }
  ]);
  ok(placed.code.length === 1 && placed.code[0].label === 'Example Model 5.6', 'exact name version in code');
  ok(placed.research.length === 1 && placed.chat.length === 0, 'relevant placement only');

  // Server registry with synthetic provider and in-memory stores.
  const records = new Map(); const secretBox = new Map(); const audits = [];
  const registry = server.createRegistry({
    store: {
      get: async id => records.get(id) || null,
      put: async r => records.set(r.id, r),
      list: async () => [...records.values()],
      remove: async id => records.delete(id)
    },
    secrets: {
      put: async (ref, v) => secretBox.set(ref, server.encryptSecret(v, '11'.repeat(32))),
      get: async ref => server.decryptSecret(secretBox.get(ref), '11'.repeat(32)),
      remove: async ref => secretBox.delete(ref)
    },
    fetchJson: async (url, headers) => {
      assert(headers.Authorization === 'Bearer synthetic-test-key-123', 'key only server to provider');
      return { data: [{ id: 'example-model-5.6' }] };
    },
    audit: e => audits.push(e)
  });
  const adminActor = { id: 'founder', role: 'admin', mfa: true };
  let rejected = false;
  try { await registry.connect({ provider: 'openai', apiKey: 'synthetic-test-key-123' }, { role: 'student' }); }
  catch { rejected = true; }
  ok(rejected, 'non-admin cannot connect');
  ok((await registry.listPublic()).models.length === 0, 'nothing public before connection');
  const connected = await registry.connect(
    { provider: 'openai', apiKey: 'synthetic-test-key-123', capabilities: ['code', 'research'] }, adminActor);
  ok(connected.displayName === 'example-model-5.6' && connected.version === 'example-model-5.6', 'provider exact name version');
  ok(!JSON.stringify(connected).includes('synthetic-test-key'), 'key never returned');
  ok(![...secretBox.values()].join('').includes('synthetic-test-key'), 'key encrypted at rest');
  ok((await registry.listPublic()).models.length === 1, 'public after connection test');
  await registry.setEnabled(connected.id, false, adminActor);
  ok((await registry.listPublic()).models.length === 0, 'disable removes from public');
  await registry.setEnabled(connected.id, true, adminActor);
  ok((await registry.healthCheck(connected.id)).health === 'ok', 'health ok');
  await registry.remove(connected.id, adminActor);
  ok((await registry.listPublic()).models.length === 0 && secretBox.size === 0, 'remove deletes key and listing');
  ok(!JSON.stringify(audits).includes('synthetic-test-key'), 'audit redacted');
  ok(server.redact('Bearer abcdefgh12345678').includes('[redacted]'), 'redact helper');

  // Backend disabled: handler refuses, public page stays Buddy-only.
  const off = server.createHandler(registry, { backendEnabled: false });
  ok((await off({ method: 'GET', path: '/api/models/public' })).status === 503, 'backend disabled honest');

  // No key material patterns in client bundle.
  const bundle = fs.readFileSync('assets/model-registry.js', 'utf8') + fs.readFileSync('assets/buddy-scholar-tools.js', 'utf8');
  ok(!/localStorage/.test(bundle), 'no browser storage for models or keys');
  ok(!/apiKey|Authorization/.test(bundle), 'no key handling in client bundle');

  console.log(`buddy-scholar-provider: ${n}/${n} checks`);
})().catch(err => { console.error(err); process.exit(1); });
