'use strict';
const assert = require('assert');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const c = require('../backend/buddy-readiness/contracts.cjs');
const green = { aclBeforeRanking: true, foreignChunks: 0, ineligibleRetrievable: false,
  provenanceMissingPct: 0, coverage: 0.99, reproducible: true, recallAt5: 0.92,
  staleCitations: 0, citationPagePrecision: 0.99, retrievalP95Ms: 500,
  retrievalP99Ms: 900, relevanceTau: 0.7, relevanceMargin: 0.05 };
let g = c.retrievalReadinessGate(green);
ok(g.state === 'green' && g.userFacingAnswerModeAllowed, 'green permits answer mode');
ok(c.retrievalReadinessGate({ ...green, foreignChunks: 1 }).state === 'red', 'foreign chunk red');
ok(c.retrievalReadinessGate({ ...green, ineligibleRetrievable: true }).state === 'red', 'ineligible retrievable red');
ok(c.retrievalReadinessGate({ ...green, aclBeforeRanking: false }).state === 'red', 'acl after ranking red');
ok(c.retrievalReadinessGate({ ...green, provenanceMissingPct: 3 }).state === 'red', 'provenance above 2 red');
ok(c.retrievalReadinessGate({ ...green, coverage: 0.85 }).state === 'red', 'coverage below 0.90 red');
ok(c.retrievalReadinessGate({ ...green, recallAt5: 0.7 }).state === 'red', 'recall below 0.80 red');
ok(c.retrievalReadinessGate({ ...green, reproducible: false }).state === 'red', 'not reproducible red');
ok(c.retrievalReadinessGate({ ...green, staleCitations: 1 }).state === 'red', 'stale citation red');
g = c.retrievalReadinessGate({ ...green, coverage: 0.95 });
ok(g.state === 'amber' && !g.userFacingAnswerModeAllowed && g.internalSyntheticTestingAllowed, 'amber internal only');
ok(c.retrievalReadinessGate({ ...green, recallAt5: 0.85 }).state === 'amber', 'recall amber band');
ok(c.retrievalReadinessGate({ ...green, relevanceTau: null }).state === 'amber', 'tau unset amber');
ok(c.retrievalReadinessGate({ ...green, retrievalP95Ms: 900 }).state === 'amber', 'latency budget amber');
ok(c.retrievalReadinessGate({}).state === 'red', 'empty input red never green');
ok(c.retrievalReadinessGate(green).syntheticLocalLatencyIsNotProductionLatency, 'latency honesty');
console.log('retrieval-readiness-check PASS ' + n + '/' + n);
