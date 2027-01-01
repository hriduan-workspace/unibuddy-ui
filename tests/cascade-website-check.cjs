const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const planning = require('../assets/planning-preview.js');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

assert.equal(planning.plan(planning.SCENARIOS.calculate.question).step, 1);
assert.equal(planning.plan(planning.SCENARIOS.document.question).step, 2);
assert.equal(planning.plan(planning.SCENARIOS.code.question).model, 'DevBuddy');
assert.equal(planning.plan(planning.SCENARIOS.writing.question).model, 'WriteBuddy');
const hard = planning.plan(planning.SCENARIOS.research.question);
assert.equal(hard.step, 4);
assert.equal(hard.verifier, true);
assert.deepEqual(hard.usedSteps, [0, 4, 5]);
const unsafe = planning.plan(planning.SCENARIOS.unsafe.question);
assert.equal(unsafe.step, 0);
assert.equal('cacheable' in unsafe, false);
assert.equal('relativeCost' in unsafe, false);
assert.equal('maxContextTokens' in unsafe, false);
assert.equal(unsafe.backendConnected, false);
assert.match(unsafe.claim, /benchmark/);

for (const p of ['index.html','ai.html','assets/update.js','assets/site-polish.css','assets/planning-preview.js']) {
  assert.equal(read(p), read('public/' + p), p + ' root/public sync');
}
const ai = read('ai.html');
assert.match(ai, /id="planningForm"/);
assert.match(ai, /assets\/planning-preview\.js\?v=20261228-phase1final/);
assert.match(ai, /Chat not connected yet/);
assert.match(ai, /placeholder="Ask Buddy… " disabled/);
assert.equal((ai.match(/data-buddy-model=/g) || []).length, 4);
const home = read('index.html');
assert.match(home, /All-in-one, designed to reduce copies/);
assert.match(home, /accounts, uploads, downloads and live AI are not connected/);
const update = read('assets/update.js');
assert.match(update, /ubAllInOneStrip/);
assert.match(update, /smoothfix/);
assert.doesNotMatch(update, /smooth60/);
for (const page of ['welcome','library','courses','community','messages','videos','alumni','saved','upload','dashboard','help']) {
  assert.match(update, new RegExp("'" + page + "'"), page + ' shared strip');
}
assert.match(read('assets/config.js'), /enableExperimentalBackend: false/);
assert.doesNotMatch(ai + home, /beats (ChatGPT|Gemini|Claude|DeepSeek)|production-ready/i);
console.log('planning-website PASS');

assert.doesNotMatch(ai, /Failure review|Planning layers|Stop at step|cascade|data-layer/i);
assert.match(ai, /How Buddy plans an answer/);
assert.doesNotMatch(read('assets/planning-preview.js'), /cascade|data-layer|relativeCost|maxContextTokens|cacheable/i);
console.log('planning public-summary PASS');
