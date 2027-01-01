'use strict';
const assert = require('assert'); const fs = require('fs'); const vm = require('vm');
const { createIntegration } = require('../backend/integration/server.cjs');
(async () => {
  let n = 0; const ok = (c, m) => { assert(c, m); n++; };
  const off = createIntegration();
  let r = await off.handle({ path: '/api/health' });
  ok(r.status === 200 && r.body.backendConnected === false, 'health off');
  ok(Object.values(r.body.features).every(v => v === false), 'features off');
  r = await off.handle({ method: 'POST', path: '/api/buddy/ask', body: { question: 'hi' } });
  ok(r.status === 503, 'buddy off 503');
  const on = createIntegration({ enabled: true, features: { buddy: true, auth: true },
    verifySession: async () => ({ userId: 'u1', universityId: 'uni-a' }),
    fetchApprovedDocs: async () => [
      { universityId: 'uni-a', status: 'approved', rightsCleared: true, title: 'A' },
      { universityId: 'uni-b', status: 'approved', rightsCleared: true, title: 'B' },
      { universityId: 'uni-a', status: 'pending', rightsCleared: true, title: 'C' }],
    buddyHandler: async ({ docs }) => ({ answer: 'from ' + docs.map(d => d.title).join(','), citations: docs.map(d => d.title) }) });
  r = await on.handle({ method: 'POST', path: '/api/buddy/ask', body: { question: 'q', universityId: 'uni-b' } });
  ok(r.status === 200 && r.body.answer === 'from A', 'own university approved only');
  ok(on.redact('mail a@b.com id 23-55770-3').includes('[email]'), 'redact email');
  ok(on.redact('mail a@b.com id 23-55770-3').includes('[student-id]'), 'redact id');
  r = await on.handle({ method: 'POST', path: '/api/account/delete' });
  ok(r.status === 503, 'deletion held');
  // Browser client fails closed with zero fetch while off.
  let fetches = 0;
  const sandbox = { window: {}, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { origin: 'https://example.test' }, fetch: async () => { fetches++; throw new Error('network'); },
    CustomEvent: class {}, crypto: require('crypto').webcrypto, URL, URLSearchParams, Blob, FormData, File: class {} };
  sandbox.window = sandbox; sandbox.window.UniBuddy_CONFIG = { enableExperimentalBackend: false, supabaseUrl: '', supabaseAnonKey: '', features: { auth: false, files: false, universe: false, unichat: false, buddy: false } };
  sandbox.window.dispatchEvent = () => {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('assets/backend-client.js', 'utf8'), sandbox);
  const api = sandbox.window.UniBuddy_API;
  ok(api.configured() === false && api.featureEnabled('auth') === false, 'client off');
  ok(api.status().backendConnected === false, 'client status');
  for (const call of [() => api.auth.signIn({ email: 'a@b.c', password: 'x' }),
                      () => api.community.listPosts('123e4567-e89b-42d3-a456-426614174000'),
                      () => api.messaging.listConversations('123e4567-e89b-42d3-a456-426614174000'),
                      () => api.files.list({ universityId: '123e4567-e89b-42d3-a456-426614174000' }),
                      () => api.buddy.ask('hi')]) {
    let threw = false; try { await call(); } catch { threw = true; } ok(threw, 'call blocked');
  }
  ok(fetches === 0, 'zero network while off');
  const cfg = fs.readFileSync('assets/config.js', 'utf8');
  ok(!/service_role|secret/i.test(cfg.replace(/Never put[^.]*\./, '')), 'no secret in config');
  ok(fs.readFileSync('assets/config.js').equals(fs.readFileSync('public/assets/config.js')), 'config parity');
  ok(fs.readFileSync('assets/backend-client.js').equals(fs.readFileSync('public/assets/backend-client.js')), 'client parity');
  ok(!fs.existsSync('supabase/migrations/202612290005_hardening.sql'), '005 not in deploy path');
  console.log(`integration: ${n}/${n} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });
