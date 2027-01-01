'use strict';
const assert = require('assert'); const fs = require('fs'); const vm = require('vm');
const c = require('../backend/storage/contracts.cjs');
(async () => {
  let n = 0; const ok = (cond, m) => { assert(cond, m); n++; };
  const s = { signedIn: true, userId: 'u1', universityId: 'uni-a' };
  // 1. UniDrive and upload pages honest and closed in raw HTML.
  ok(/Not connected yet/.test(fs.readFileSync('library.html', 'utf8')), 'UniDrive honest wording');
  ok(!/<input/i.test(fs.readFileSync('upload.html', 'utf8')), 'upload no inputs');
  const libButtons = fs.readFileSync('library.html', 'utf8').match(/<button[^>]*title="Not connected yet"[^>]*>/gi) || [];
  ok(libButtons.length > 0 && libButtons.every(b => /disabled/.test(b)), 'UniDrive folder buttons disabled');
  // 2. Approved list: own university approved only, no storage path leak.
  const list = c.approvedFileList(s, [
    { id: 'f1', universityId: 'uni-a', status: 'approved', title: 'Notes', storagePath: 'uni-a/u1/f1/notes.pdf' },
    { id: 'f2', universityId: 'uni-b', status: 'approved', title: 'Elsewhere' },
    { id: 'f3', universityId: 'uni-a', status: 'pending', title: 'Pending' },
    { id: 'f4', universityId: 'uni-a', status: 'quarantined', title: 'Held' },
    { id: 'f5', universityId: 'uni-a', status: 'withdrawn', title: 'Gone' }]);
  ok(list.status === 200 && list.files.length === 1 && list.files[0].id === 'f1', 'approved own-university only');
  ok(!('storagePath' in list.files[0]), 'list never leaks storage path');
  ok(c.approvedFileList({ signedIn: false }, []).status === 401, 'list signed out 401');
  // 3. Upload admission: rights, Books link only, type and size.
  const pdf = { type: 'application/pdf', size: 1024 };
  const base = { universityId: 'uni-a', assessment: 'Mid', resourceType: 'Handwritten', rightsChoice: 'own', file: pdf };
  ok(c.uploadAdmission(s, base).allowed, 'own handwritten pdf admitted pending');
  ok(!c.uploadAdmission(s, { ...base, universityId: 'uni-b' }).allowed, 'other university denied');
  ok(!c.uploadAdmission(s, { ...base, rightsChoice: 'unknown' }).allowed, 'unclear rights never hosted');
  ok(!c.uploadAdmission(s, { ...base, resourceType: 'Books' }).allowed, 'books hosted denied');
  ok(c.uploadAdmission(s, { ...base, resourceType: 'Books', rightsChoice: 'link_only', file: null, externalUrl: 'https://example.test/book' }).allowed, 'books https link admitted');
  ok(!c.uploadAdmission(s, { ...base, rightsChoice: 'link_only', externalUrl: 'http://example.test/x' }).allowed, 'link http denied');
  ok(!c.uploadAdmission(s, { ...base, rightsChoice: 'link_only', externalUrl: 'https://example.test/x' }).allowed, 'link with file denied');
  ok(!c.uploadAdmission(s, { ...base, file: { type: 'application/x-msdownload', size: 10 } }).allowed, 'executable type denied');
  ok(!c.uploadAdmission(s, { ...base, file: { type: 'application/pdf', size: c.MAX_FILE_BYTES + 1 } }).allowed, 'oversize denied');
  // 4. Quota and batch abuse caps.
  ok(c.batchAdmission({ usedBytes: 0, quotaBytes: 1000, uploadsToday: 0, dailyUploadCap: 5 }, { files: [{ size: 100 }] }).allowed, 'batch inside caps');
  ok(!c.batchAdmission({}, { files: Array.from({ length: c.MAX_BATCH_FILES + 1 }, () => ({ size: 1 })) }).allowed, 'batch count cap');
  ok(!c.batchAdmission({}, { files: [{ size: c.MAX_BATCH_BYTES + 1 }] }).allowed, 'batch bytes cap');
  ok(!c.batchAdmission({ usedBytes: 950, quotaBytes: 1000 }, { files: [{ size: 100 }] }).allowed, 'quota cap');
  ok(!c.batchAdmission({ uploadsToday: 5, dailyUploadCap: 5 }, { files: [{ size: 1 }] }).allowed, 'daily cap');
  // 5. Scan and rights review gate approval; quarantine holds.
  ok(c.reviewDecision({ hash:'h1', scanAttestation:{scanner:'synthetic',verdict:'clean',at:1,objectHash:'h1'}, lane: 'green', rightsReview: 'approved' }).status === 'approved', 'clean plus rights approved');
  ok(c.reviewDecision({ scanStatus: 'infected', lane: 'green', rightsReview: 'approved' }).status === 'quarantined', 'infected quarantined');
  ok(c.reviewDecision({ scanStatus: 'unknown', lane: 'green', rightsReview: 'approved' }).status === 'quarantined', 'unscanned quarantined');
  ok(c.reviewDecision({ hash:'h1', scanAttestation:{scanner:'synthetic',verdict:'clean',at:1,objectHash:'h1'}, lane: 'amber', rightsReview: 'pending' }).status === 'pending', 'amber waits human rights review');
  ok(c.reviewDecision({ hash:'h1', scanAttestation:{scanner:'synthetic',verdict:'clean',at:1,objectHash:'h1'}, lane: 'green', rightsReview: 'rejected' }).status === 'rejected', 'rights rejected');
  // 6. Signed URL cap and boundaries, both directions.
  const course = { scope: 'course', status: 'approved', universityId: 'uni-a', ownerId: 'u2', storagePath: 'uni-a/u2/f1/notes.pdf' };
  ok(c.signedUrlDecision(s, course, 9999).expiresIn === 120, 'signed url capped 120');
  ok(c.signedUrlDecision(s, course, 1).expiresIn === 30, 'signed url floor 30');
  ok(!c.signedUrlDecision(s, { ...course, universityId: 'uni-b', storagePath: 'uni-b/u2/f1/notes.pdf' }).allowed, 'other university file never signed');
  ok(!c.signedUrlDecision(s, { ...course, status: 'withdrawn' }).allowed, 'withdrawn never signed');
  ok(!c.signedUrlDecision(s, { ...course, status: 'quarantined' }).allowed, 'quarantined never signed');
  ok(!c.signedUrlDecision(s, { ...course, storagePath: 'uni-a/../f1/notes.pdf' }).allowed, 'traversal path denied');
  const drive = { scope: 'unidrive', status: 'private', universityId: 'uni-a', ownerId: 'u1', storagePath: 'uni-a/u1/f9/mine.pdf' };
  ok(c.signedUrlDecision(s, drive).allowed, 'own UniDrive file signed');
  ok(!c.signedUrlDecision(s, { ...drive, ownerId: 'u2' }).allowed, 'other student UniDrive denied');
  // 7. Withdraw owner only with object cleanup order.
  const w = c.withdrawPlan(s, { ownerId: 'u1', universityId: 'uni-a', status: 'approved' });
  ok(w.status === 200 && w.steps.join(',') === 'mark_withdrawn,delete_object,verify_object_absent,audit', 'withdraw cleanup order');
  ok(c.withdrawPlan(s, { ownerId: 'u2', universityId: 'uni-a', status: 'approved' }).status === 403, 'withdraw other owner denied');
  // 8. Drive providers held, no browser token; copy verify switch.
  for (const p of c.DRIVE_PROVIDERS) {
    const d = c.driveProviderDecision(p);
    ok(d.status === 503 && d.browserToken === false, `${p} held not connected`);
  }
  ok(c.driveProviderDecision('unknown-drive').status === 400, 'unknown provider denied');
  ok(c.copyVerifySwitch({ checksum: 'a', size: 10 }, { checksum: 'a', size: 10 }).switched, 'verified copy switches');
  const badCopy = c.copyVerifySwitch({ checksum: 'a', size: 10 }, { checksum: 'b', size: 10 });
  ok(!badCopy.switched && badCopy.keepSource && badCopy.quarantineCopy, 'mismatch keeps source quarantines copy');
  // 9. Browser client file calls zero network while flags off.
  let fetches = 0;
  const sandbox = { sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { origin: 'https://example.test' }, fetch: async () => { fetches++; throw new Error('network'); },
    CustomEvent: class {}, crypto: require('crypto').webcrypto, URL, URLSearchParams, Blob, FormData, File: class {} };
  sandbox.window = sandbox;
  sandbox.window.UniBuddy_CONFIG = { enableExperimentalBackend: false, supabaseUrl: '', supabaseAnonKey: '', features: { files: false, unidrive: false } };
  sandbox.window.dispatchEvent = () => {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('assets/backend-client.js', 'utf8'), sandbox);
  const api = sandbox.window.UniBuddy_API;
  for (const call of [() => api.files.list({ universityId: 'x' }),
                      () => api.files.withdraw('x'),
                      () => api.files.signedUrl('a/b/c/d.pdf')]) {
    let threw = false; try { await call(); } catch { threw = true; } ok(threw, 'file call blocked while off');
  }
  ok(fetches === 0, 'zero network while off');
  console.log(`storage-contracts: ${n}/${n} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });
