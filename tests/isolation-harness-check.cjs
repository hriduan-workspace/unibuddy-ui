'use strict';
const assert = require('assert');
const path = require('path');
const harness = require('../backend/isolation/harness.cjs');
(async () => {
  let n = 0; const ok = (c, m) => { assert(c, m); n++; };
  const root = path.join(__dirname, '..');
  const cases = harness.loadCases(root);
  ok(cases.length === 35, 'exactly 35 cases');
  ok(new Set(cases.map((c) => c.id)).size === 35, 'unique ids');
  ok(harness.validateCases(cases).length === 0, 'manifest valid');
  ok(cases.every((c) => c.directions.join() === 'A->B,B->A'), 'both directions');
  ok(cases.every((c) => c.positiveControl && c.writeCheck && c.cleanup), 'controls present');
  ok(cases.every((c) => c.status === 'NOT TESTED'), 'all NOT TESTED');

  const dry = await harness.run({ root, env: {} });
  ok(dry.mode === 'dry-run' && dry.notTested === 35, 'dry run reports 35 NOT TESTED');
  ok(dry.verdict === 'NO-GO' && dry.backendConnected === false, 'dry run NO-GO');
  ok(dry.blockers.length >= 7, 'dry run names founder blockers');

  const refused = await harness.run({ root, env: {}, execute: true });
  ok(refused.mode === 'execute-refused' && refused.notTested === 35, 'execute refused without gates');

  const sameDomain = harness.executionBlockers({
    UNIBUDDY_QA_PROJECT_REF: 'qa-example-ref',
    UNIBUDDY_QA_DISPOSABLE_CONFIRMED: 'yes',
    UNIBUDDY_QA_DOMAIN_A: 'a.example.test',
    UNIBUDDY_QA_DOMAIN_B: 'A.example.test',
    UNIBUDDY_QA_PRIVILEGED_FIXTURE_PATH: 'yes',
    UNIBUDDY_QA_TEST_MAIL_CAPTURE: 'yes',
    UNIBUDDY_QA_TEARDOWN_OWNER: 'operator',
    UNIBUDDY_QA_SYNTHETIC_ONLY: 'yes',
    UNIBUDDY_QA_ADAPTER: '/tmp/adapter.cjs'
  });
  ok(sameDomain.some((b) => /distinct/.test(b)), 'same domain blocked');

  const redacted = harness.redact('mail a@b.edu id 23-55770-3 Bearer abc.def password=' + 'sample');
  ok(!/a@b\.edu|23-55770-3|abc\.def|sample/.test(redacted), 'evidence redacted');

  const src = require('fs').readFileSync(
    path.join(root, 'backend', 'isolation', 'harness.cjs'), 'utf8');
  ok(!/fetch\(|https?\.request|supabase\.co/.test(src), 'harness ships no network code');
  ok(!/service_role\s*[:=]\s*['"][^'"]+/.test(src), 'no embedded secret');
  console.log(`isolation-harness: ${n}/${n} checks passed`);
})().catch((err) => { console.error(err); process.exit(1); });
