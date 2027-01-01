'use strict';
const assert = require('assert'); const fs = require('fs'); const vm = require('vm');
const c = require('../backend/accounts/contracts.cjs');
(async () => {
  let n = 0; const ok = (cond, m) => { assert(cond, m); n++; };
  // 1. Auth forms disabled in raw HTML, root and public, honest wording.
  for (const page of ['login.html', 'signup.html', 'reset-password.html']) {
    for (const dir of ['', 'public/']) {
      const html = fs.readFileSync(dir + page, 'utf8');
      const inputs = html.match(/<input[^>]*>/gi) || [];
      ok(inputs.length > 0 && inputs.every(i => /disabled/.test(i)), `${dir}${page} inputs disabled`);
    }
  }
  for (const page of ['verify-email.html', 'account.html']) {
    ok(!/<input/i.test(fs.readFileSync(page, 'utf8')), `${page} no inputs`);
  }
  ok(/not connected/i.test(fs.readFileSync('account.html', 'utf8')), 'account honest wording');
  // 2. Session restore: absent/expired signed out, never fabricated.
  ok(c.restoreSession(null).signedIn === false, 'absent session');
  ok(c.restoreSession({ userId: 'u1', universityId: 'uni-a', expiresAt: 1000 }, 2000).signedIn === false, 'expired session');
  const s = c.restoreSession({ userId: 'u1', universityId: 'uni-a', expiresAt: 3000 }, 2000);
  ok(s.signedIn && s.universityId === 'uni-a', 'valid session university from session');
  // 3. Membership true-active only; every break denies.
  const good = { status: 'active', emailConfirmed: true };
  ok(c.membershipAllows(good), 'true-active allows');
  for (const bad of [{ status: 'pending', emailConfirmed: true }, { status: 'rejected', emailConfirmed: true },
    { status: 'suspended', emailConfirmed: true }, { status: 'active', emailConfirmed: false },
    { status: 'active', emailConfirmed: true, domainRevoked: true },
    { status: 'active', emailConfirmed: true, universitySuspended: true },
    { status: 'active', emailConfirmed: true, userSuspended: true }, null]) {
    ok(!c.membershipAllows(bad), 'membership break denies');
  }
  // 4. Own profile only, both directions.
  ok(c.profileAccess(s, { userId: 'u1', universityId: 'uni-a' }).allowed, 'own profile');
  ok(!c.profileAccess(s, { userId: 'u2', universityId: 'uni-a' }).allowed, 'other user same university denied');
  ok(!c.profileAccess(s, { userId: 'u1', universityId: 'uni-b' }).allowed, 'other university denied');
  // 5. Export own only, redacted, audited.
  let audited = null;
  const ex = c.buildExport(s, [
    { userId: 'u1', universityId: 'uni-a', kind: 'note', note: 'mail a@b.com id 23-55770-3' },
    { userId: 'u2', universityId: 'uni-a', kind: 'note', note: 'other' },
    { userId: 'u1', universityId: 'uni-b', kind: 'note', note: 'elsewhere' }], e => { audited = e; });
  ok(ex.status === 200 && ex.rows.length === 1, 'export own only');
  ok(ex.rows[0].note.includes('[email]') && ex.rows[0].note.includes('[student-id]'), 'export redacted');
  ok(audited && audited.type === 'account_export', 'export audited');
  ok(c.buildExport({ signedIn: false }, [], null).status === 401, 'export signed out 401');
  // 6. Deletion held 503 with workflow design, no silent delete.
  const del = c.deletionRequest(s);
  ok(del.status === 503 && del.workflow.length === 5, 'deletion held');
  // 7. Admin MFA plus least privilege; client role alone never enough.
  ok(!c.adminAllows({ ...s, role: 'admin' }, 'users').allowed, 'client role denied');
  ok(!c.adminAllows({ ...s, mfaVerified: true, adminScopes: ['reports'] }, 'users').allowed, 'least privilege');
  ok(c.adminAllows({ ...s, mfaVerified: true, adminScopes: ['users'] }, 'users').allowed, 'mfa plus scope allows');
  // 8. Browser client zero network while flags off.
  let fetches = 0;
  const sandbox = { sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { origin: 'https://example.test' }, fetch: async () => { fetches++; throw new Error('network'); },
    CustomEvent: class {}, crypto: require('crypto').webcrypto, URL, URLSearchParams, Blob, FormData, File: class {} };
  sandbox.window = sandbox;
  sandbox.window.UniBuddy_CONFIG = { enableExperimentalBackend: false, supabaseUrl: '', supabaseAnonKey: '', features: { auth: false, membershipRequest: false } };
  sandbox.window.dispatchEvent = () => {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('assets/backend-client.js', 'utf8'), sandbox);
  const api = sandbox.window.UniBuddy_API;
  for (const call of [() => api.auth.signIn({ email: 'a@b.c', password: 'x' }),
                      () => api.auth.signUp({ email: 'a@b.c', password: 'x', fullName: 'Synthetic' }),
                      () => api.auth.sendPasswordReset('a@b.c')]) {
    let threw = false; try { await call(); } catch { threw = true; } ok(threw, 'auth call blocked while off');
  }
  ok(fetches === 0, 'zero network while off');
  console.log(`accounts-contracts: ${n}/${n} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });
