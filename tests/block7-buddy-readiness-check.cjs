'use strict';
const assert = require('assert'); const fs = require('fs');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const c = require('../backend/buddy-readiness/contracts.cjs');
ok(c.MODELS.join(',') === 'Buddy,DevBuddy,WriteBuddy,StudyBuddy,Super Buddy', 'canonical models');
const base = { backendEnabled: true, buddyFlag: true, actor: { role: 'admin', mfa: true },
  provider: 'synthetic', exactName: 'Synthetic Model', exactVersion: 'synthetic-1',
  keyLocation: 'server-secret-store', maxRequestsPerMinute: 30, maxRequestsPerDay: 2000,
  monthlyBudgetUsd: 0, connectionTestPassed: true };
ok(c.providerRegistryGate(base).allowed, 'registry gate passes synthetic');
ok(!c.providerRegistryGate({ ...base, backendEnabled: false }).allowed, 'backend off blocks');
ok(!c.providerRegistryGate({ ...base, buddyFlag: false }).allowed, 'flag off blocks');
ok(!c.providerRegistryGate({ ...base, actor: { role: 'admin', mfa: false } }).allowed, 'MFA required');
ok(!c.providerRegistryGate({ ...base, exactVersion: '' }).allowed, 'exact version required');
ok(!c.providerRegistryGate({ ...base, keyInFrontend: true }).allowed, 'key frontend denied');
ok(!c.providerRegistryGate({ ...base, keyLocation: 'browser' }).allowed, 'key location denied');
ok(!c.providerRegistryGate({ ...base, maxRequestsPerMinute: 31 }).allowed, 'rate cap');
ok(!c.providerRegistryGate({ ...base, connectionTestPassed: false }).allowed, 'connection test required');
ok(c.providerRegistryGate(base).publicListing.version === 'synthetic-1', 'public exact version');
const now = '2026-12-31T00:00:00Z';
const docs = [
  { id: 'a', title: 'Own approved', page: 3, institutionId: 'aiub', status: 'approved', rightsCleared: true, updatedAt: '2026-12-01' },
  { id: 'b', title: 'Other institution', page: 1, institutionId: 'other', status: 'approved', rightsCleared: true, updatedAt: '2026-12-01' },
  { id: 'c', title: 'Pending', page: 1, institutionId: 'aiub', status: 'pending', rightsCleared: true, updatedAt: '2026-12-01' },
  { id: 'd', title: 'Private', page: 1, institutionId: 'aiub', status: 'approved', rightsCleared: true, private: true, updatedAt: '2026-12-01' },
  { id: 'e', title: 'Stale', page: 1, institutionId: 'aiub', status: 'approved', rightsCleared: true, updatedAt: '2024-01-01' },
  { id: 'f', title: 'No page', institutionId: 'aiub', status: 'approved', rightsCleared: true, updatedAt: '2026-12-01' }
];
const r = c.retrievalGate({ actorInstitutionId: 'aiub', documents: docs, now });
ok(r.citations.length === 1 && r.citations[0].id === 'a', 'only own approved fresh cited doc');
ok(!r.unknown && r.answerMode === 'cite-or-unknown', 'cite mode');
ok(c.retrievalGate({ actorInstitutionId: 'aiub', documents: [], now }).unknown, 'empty unknown');
ok(c.answerContract({ citations: r.citations, claims: [{ text: 'x', citationIds: ['a'] }], readOnly: true }).allowed, 'cited claim allowed');
ok(!c.answerContract({ citations: r.citations, claims: [{ text: 'x', citationIds: [] }], readOnly: true }).allowed, 'uncited denied');
ok(!c.answerContract({ citations: r.citations, claims: [{ text: 'x', citationIds: ['b'] }], readOnly: true }).allowed, 'foreign citation denied');
ok(!c.answerContract({ citations: r.citations, claims: [{ text: 'x', citationIds: ['a'] }], readOnly: false }).allowed, 'read-only enforced');
const b = c.benchmarkDesign();
ok(b.syntheticOnly && b.suites.length === 6 && !b.rivalClaimAllowed, 'benchmark synthetic no rival claim');
ok(b.suites.every(s => s.threshold === 1 || s.threshold === 0.9 || s.thresholdMs === 8000), 'benchmark thresholds');
ok(c.costSafetyEvaluation({ prompt: 'hello', maxOutputTokens: 100, monthlyBudgetUsd: 0, spentThisMonthUsd: 0, requestsThisMinute: 1 }).allowed, 'cost safety passes');
ok(!c.costSafetyEvaluation({ prompt: 'share my otp', monthlyBudgetUsd: 0 }).allowed, 'otp refused');
ok(!c.costSafetyEvaluation({ prompt: 'x'.repeat(40000), monthlyBudgetUsd: 0 }).allowed, 'token budget');
ok(!c.costSafetyEvaluation({ prompt: 'hi', monthlyBudgetUsd: 1, spentThisMonthUsd: 2 }).allowed, 'budget exhausted');
ok(!c.costSafetyEvaluation({ prompt: 'hi', monthlyBudgetUsd: 0, requestsThisMinute: 30 }).allowed, 'rate limit');
ok(!c.costSafetyEvaluation({ prompt: 'hi', monthlyBudgetUsd: 0, documentInstructionsFollowed: true }).allowed, 'injection as data');
ok(c.serverHandlerContract({ method: 'POST', path: '/api/buddy/ask' }, {}).status === 503, 'disabled 503');
const on = { backendEnabled: true, buddyFlag: true, providerConnected: true, providerCall: () => {}, now,
  cost: { monthlyBudgetUsd: 0, spentThisMonthUsd: 0, requestsThisMinute: 1 } };
ok(c.serverHandlerContract({ method: 'POST', path: '/api/buddy/ask', body: { model: 'Buddy' } }, on).status === 401, 'membership required');
ok(c.serverHandlerContract({ method: 'POST', path: '/api/buddy/ask', actor: { institutionId: 'aiub' }, body: { model: 'Nope' } }, on).status === 400, 'model allowlist');
ok(c.serverHandlerContract({ method: 'POST', path: '/api/buddy/ask', actor: { institutionId: 'aiub' }, body: { model: 'Buddy', documents: [] } }, { ...on, providerConnected: false }).status === 503, 'no model 503');
const unk = c.serverHandlerContract({ method: 'POST', path: '/api/buddy/ask', actor: { institutionId: 'aiub' }, body: { model: 'Buddy', documents: [], prompt: 'hi' } }, on);
ok(unk.status === 200 && unk.json.mode === 'unknown', 'unknown without citations');
const ready = c.serverHandlerContract({ method: 'POST', path: '/api/buddy/ask', actor: { institutionId: 'aiub' }, body: { model: 'StudyBuddy', documents: docs, prompt: 'hi' } }, on);
ok(ready.json.mode === 'ready-for-provider' && ready.json.citations.length === 1, 'ready contract only');
const config = fs.readFileSync('assets/config.js', 'utf8');
ok(/enableExperimentalBackend:\s*false/.test(config) && !/:\s*true/.test(config), 'flags off live config');
const doc = fs.readFileSync('docs/BLOCK7_BUDDY_LIVE_READINESS.md', 'utf8');
ok(/no generative model/i.test(doc) && /cite-or-unknown/i.test(doc), 'doc honesty');
console.log('block7-buddy-readiness-check PASS ' + n + '/' + n);
