'use strict';
const assert = require('assert'); const fs = require('fs');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const c = require('../backend/buddy-readiness/contracts.cjs');
const b = c.benchmarkDesign();
ok(b.version === 2 && b.status === 'design-only-untested', 'v2 design only');
ok(b.syntheticOnly && !b.rivalClaimAllowed && !b.heldOutContentInRepo, 'synthetic no rival claim held-out out of repo');
ok(b.models.join(',') === 'Buddy,DevBuddy,WriteBuddy,StudyBuddy,Super Buddy', 'canonical five');
ok(b.sharedCore.length === 8, 'shared core eight dimensions');
for (const m of b.models) ok(Array.isArray(b.specialistDimensions[m]) && b.specialistDimensions[m].length >= 4, 'specialist dimensions ' + m);
ok(b.sizes.sharedCoreUniqueCases === 400 && b.sizes.specialistCasesPerModel === 250
  && b.sizes.crossDomainCases === 200 && b.sizes.developmentCases === 200, 'suite sizes');
ok(b.hypothesis.status === 'untested' && /H1|non-inferiority/.test(b.hypothesis.H1), 'hypothesis untested');
ok(b.contaminationControls.length >= 8, 'contamination controls present');
ok(b.retrievalGates.aclBeforeRanking && b.retrievalGates.relevanceTau === null
  && b.retrievalGates.relevanceMargin === null, 'acl first tau margin unset');
ok(b.heldOutFreshEachRun, 'fresh held-out each run');
const dev = JSON.parse(fs.readFileSync('backend/buddy-readiness/fixtures/development-cases.json', 'utf8'));
ok(dev.count === 200 && dev.cases.length === 200 && dev.syntheticOnly, 'development set 200 synthetic');
ok(new Set(dev.cases.map(x => x.id)).size === 200, 'development ids unique');
ok(dev.cases.every(x => x.set === 'development' && x.syntheticOnly
  && /^Synthetic Institution [ABC]$/.test(x.syntheticInstitution)), 'synthetic institutions only');
const manifest = JSON.parse(fs.readFileSync('backend/buddy-readiness/fixtures/held-out-manifest-format.json', 'utf8'));
ok(manifest.heldOutContentInRepo === false && manifest.manifestFields.includes('contentHashes'), 'held-out manifest format only');
const good = { modelExactName: 'Synthetic', modelExactVersion: 'synthetic-1', promptVersion: 'p1',
  retrievalConfigHash: 'abc', rubricVersion: 'r1', thresholdsLockedBeforeRun: true,
  heldOutManifestHash: 'def', heldOutFresh: true, contaminationScreenPassed: true,
  developmentHeldOutDisjoint: true,
  suites: [{ name: 'cite-or-unknown', denominator: 100, failures: 0, interval95: '[0,0.036]', reportedAs: '0 failures in N' }] };
const rec = c.benchmarkRunRecord(good);
ok(rec.valid && !rec.rivalClaimAllowed && !rec.publicClaimAllowed, 'valid record authorises no claim');
ok(!c.benchmarkRunRecord({ ...good, heldOutFresh: false }).valid, 'stale held-out invalid');
ok(!c.benchmarkRunRecord({ ...good, changedMidRun: true }).valid, 'mid-run change voids');
ok(!c.benchmarkRunRecord({ ...good, suites: [{ name: 'x', failures: 0 }] }).valid, 'denominator and interval required');
ok(!c.benchmarkRunRecord({ ...good, modelExactVersion: '' }).valid, 'exact version required');
const doc = fs.readFileSync('docs/BLOCK6_SUPER_BUDDY_BENCHMARK.md', 'utf8');
ok(/design only/i.test(doc) && /no\s+benchmark has been run/i.test(doc), 'doc honesty');
ok(!/best AI model|best-in-the-world/i.test(doc), 'no best claim in doc');
const config = fs.readFileSync('assets/config.js', 'utf8');
ok(/enableExperimentalBackend:\s*false/.test(config) && !/:\s*true/.test(config), 'flags off');
console.log('block6-super-buddy-benchmark-check PASS ' + n + '/' + n);
