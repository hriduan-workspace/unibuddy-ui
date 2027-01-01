'use strict';
const assert = require('assert'); const fs = require('fs');
const c = require('../backend/unistudio/contracts.cjs');
let n = 0; const ok = (cond, m) => { assert(cond, m); n++; };
const s = { signedIn: true, userId: 'u1', universityId: 'uni-a' };
// 1. UniStudio and Integrity pages honest device-only wording.
ok(/Accounts, uploads and publishing are not connected yet/.test(fs.readFileSync('earn.html', 'utf8')), 'UniStudio not connected');
ok(/Similarity is evidence, not proof/.test(fs.readFileSync('integrity.html', 'utf8')), 'similarity evidence wording');
ok(/signal is never a verdict/.test(fs.readFileSync('integrity.html', 'utf8')), 'signal never verdict wording');
ok(/Needs isolation proof, licence review and calibration before launch/.test(fs.readFileSync('integrity.html', 'utf8')), 'Tier 2 gate wording');
// 2. Draft versioning by field name, merge and conflict.
const draft = { authorId: 'u1', format: 'notes', version: 3, changedSinceBase: ['title'] };
ok(c.draftSaveDecision(draft, { authorId: 'u1', baseVersion: 3, fields: { title: 'New' } }).nextVersion === 4, 'save next version');
const merge = c.draftSaveDecision(draft, { authorId: 'u1', baseVersion: 2, fields: { topic: 'Trees' } });
ok(merge.allowed && merge.merged === true, 'different field merges');
const conflict = c.draftSaveDecision(draft, { authorId: 'u1', baseVersion: 2, fields: { title: 'Other' } });
ok(!conflict.allowed && conflict.conflictFields.join(',') === 'title', 'same field conflict named');
ok(!c.draftSaveDecision(draft, { authorId: 'u2', baseVersion: 3, fields: { title: 'X' } }).allowed, 'non author save denied');
ok(!c.draftSaveDecision(draft, { authorId: 'u1', baseVersion: 3, fields: {} }).allowed, 'empty save denied');
// 3. Course picker own university catalogue only.
ok(c.coursePickerDecision(s, { id: 'c1', code: 'EEE101', universityId: 'uni-a' }, 'Mid').allowed, 'own course picked');
ok(!c.coursePickerDecision(s, { id: 'c2', code: 'EEE101', universityId: 'uni-b' }, 'Mid').allowed, 'other university course denied');
ok(!c.coursePickerDecision(s, { code: 'EEE101', universityId: 'uni-a' }, 'Mid').allowed, 'free text course denied');
ok(!c.coursePickerDecision(s, { id: 'c1', code: 'EEE101', universityId: 'uni-a' }, 'Quiz').allowed, 'assessment denied');
// 4. Visibility and rights mapping.
ok(c.visibilityRightsDecision({ format: 'video', visibility: 'public', rightsChoice: 'own' }).allowed, 'video public allowed');
ok(c.visibilityRightsDecision({ format: 'announcement', visibility: 'public', rightsChoice: 'own' }).allowed, 'announcement public allowed');
ok(!c.visibilityRightsDecision({ format: 'notes', visibility: 'public', rightsChoice: 'own' }).allowed, 'notes public denied');
ok(c.visibilityRightsDecision({ format: 'notes', rightsChoice: 'own' }).visibility === 'university', 'university safe default');
ok(!c.visibilityRightsDecision({ format: 'books', visibility: 'university', rightsChoice: 'own' }).allowed, 'books hosted denied');
ok(c.visibilityRightsDecision({ format: 'books', visibility: 'university', rightsChoice: 'link_only' }).allowed, 'books link only');
ok(!c.visibilityRightsDecision({ format: 'video', visibility: 'public', rightsChoice: 'own', courseId: 'c1' }).allowed, 'public course file denied');
ok(!c.visibilityRightsDecision({ format: 'slides', visibility: 'university', rightsChoice: 'unknown' }).allowed, 'unclear rights denied');
// 5. Publish lifecycle transitions and gates.
const item = { id: 'i1', authorId: 'u1', universityId: 'uni-a', state: 'draft' };
ok(c.lifecycleTransition(s, item, 'in_review', {}).allowed, 'draft to review');
ok(!c.lifecycleTransition(s, item, 'published', { rightsPassed: true, visibilityPassed: true, reviewPassed: true }).allowed, 'draft cannot skip review');
const review = { ...item, state: 'in_review' };
ok(c.lifecycleTransition(s, review, 'published', { rightsPassed: true, visibilityPassed: true, reviewPassed: true }).allowed, 'review to published with checks');
ok(!c.lifecycleTransition(s, review, 'published', { rightsPassed: false, visibilityPassed: true, reviewPassed: true }).allowed, 'publish needs rights');
ok(!c.lifecycleTransition(s, review, 'published', { rightsPassed: true, visibilityPassed: true, reviewPassed: false }).allowed, 'publish needs review');
ok(c.lifecycleTransition(s, review, 'scheduled', { rightsPassed: true, visibilityPassed: true, reviewPassed: true, publishAt: 200, now: 100 }).allowed, 'schedule future');
ok(!c.lifecycleTransition(s, review, 'scheduled', { rightsPassed: true, visibilityPassed: true, reviewPassed: true, publishAt: 50, now: 100 }).allowed, 'schedule past denied');
ok(!c.lifecycleTransition(s, { ...item, state: 'removed' }, 'draft', {}).allowed, 'removed terminal for creator');
ok(!c.lifecycleTransition(s, { ...item, authorId: 'u2' }, 'in_review', {}).allowed, 'non author transition denied');
ok(Object.keys(c.TABLE_PROPOSALS).length === 3, 'video announcement draft table proposals');
// 6. Integrity corpus licence register.
ok(!c.corpusAdmissionDecision({ kind: 'own_university_student_work', consent: false, isolationProven: true }).admitted, 'student work needs consent');
ok(!c.corpusAdmissionDecision({ kind: 'own_university_student_work', consent: true, isolationProven: false }).admitted, 'student work needs isolation');
ok(c.corpusAdmissionDecision({ kind: 'own_university_student_work', consent: true, isolationProven: true }).scope === 'own_university_only', 'student work own university only');
ok(!c.corpusAdmissionDecision({ kind: 'open_access' }).admitted, 'open source needs licence record');
ok(c.corpusAdmissionDecision({ kind: 'open_access', licence: 'CC BY 4.0' }).admitted, 'licensed open source admitted');
ok(c.corpusAdmissionDecision({ kind: 'paywalled' }).reason === 'metadata_only', 'paywalled metadata only');
// 7. Calibration gate and result wording, signal never verdict.
ok(!c.calibrationGate({ syntheticOnly: true, bangladeshiEnglishCovered: false, falsePositiveRate: 0.02, falseNegativeRate: 0.1, humanReviewPath: true }).ready, 'calibration needs Bangladeshi English coverage');
ok(!c.calibrationGate({ syntheticOnly: true, bangladeshiEnglishCovered: true, humanReviewPath: true }).ready, 'calibration needs error rates');
ok(c.calibrationGate({ syntheticOnly: true, bangladeshiEnglishCovered: true, falsePositiveRate: 0.02, falseNegativeRate: 0.1, humanReviewPath: true }).ready, 'calibration ready with rates and review');
ok(!c.integrityResultDecision({ wording: 'This is proof of misconduct', similarityPercent: 40, sources: ['x'] }).allowed, 'verdict wording denied');
ok(!c.integrityResultDecision({ wording: 'Similarity found', similarityPercent: 40, sources: [] }).allowed, 'similarity needs sources');
ok(!c.integrityResultDecision({ wording: 'AI signal', aiSignal: 'high' }).allowed, 'AI signal needs error rate');
const result = c.integrityResultDecision({ wording: 'Similarity evidence for review', similarityPercent: 40, sources: ['source-a'], aiSignal: 'low', falsePositiveRate: 0.02 });
ok(result.allowed && result.label === 'evidence_for_human_review' && result.appealAvailable, 'evidence label with appeal');
console.log(`unistudio-contracts: ${n}/${n} checks passed`);
