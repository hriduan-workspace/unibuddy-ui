'use strict';
// uni123 My requests device-only gate: page, script and feature guard,
// root and public, plus pure logic both directions. No network is used.
const fs = require('fs');
const assert = require('assert');
let checks = 0;
const ok = (cond, label) => { checks += 1; assert.ok(cond, label); };
const read = p => fs.readFileSync(p, 'utf8');

for (const pre of ['', 'public/']) {
  const page = read(pre + 'request-board.html');
  const js = read(pre + 'assets/my-requests.js');
  const guard = read(pre + 'assets/feature-guard.js');
  ok(page.includes('<title>\n   My requests · UniBuddy') || page.includes('My requests · UniBuddy'), pre + 'title My requests');
  ok(page.includes('assets/my-requests.js?v=20261231-uni143'), pre + 'my-requests script uni143');
  ok(page.includes('assets/study-pages.css'), pre + 'study pages css');
  ok(page.includes('id="ubReqForm"') && page.includes('id="ubReqCourse"') && page.includes('id="ubReqTopic"'), pre + 'form fields');
  ok(page.includes('id="ubReqTerm"') && page.includes('>Mid<') && page.includes('>Final<'), pre + 'Mid Final first');
  for (const type of ['Handwritten', 'Slides', 'Books', 'Links', 'Other', 'Classes']) {
    ok(page.includes('>' + type + '<'), pre + 'type ' + type);
  }
  ok(page.includes('data-req-filter="all"') && page.includes('data-req-filter="open"') && page.includes('data-req-filter="done"'), pre + 'filter tabs');
  ok(/saved on this device only/i.test(page), pre + 'device-only wording');
  ok(/not sent to anyone/i.test(page) && /no other student can see/i.test(page), pre + 'honest not-sent wording');
  ok(/shared request board is not connected/i.test(page), pre + 'shared board not connected');
  ok(!/This feature is not connected yet/.test(page), pre + 'placeholder removed');
  ok(js.includes("ub-my-requests-v1") && js.includes('localStorage'), pre + 'localStorage only');
  ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/.test(js), pre + 'no network calls');
  ok(!guard.includes("'request-board'"), pre + 'feature guard no longer disables My requests');
  ok(page.includes('catalogue-totals.js?v=20261231-uni143') && page.includes('site-ui.js?v=20261231-uni143'), pre + 'build uni143 cache-bust');
}
ok(read('request-board.html') === read('public/request-board.html'), 'root public page identical');
ok(read('assets/my-requests.js') === read('public/assets/my-requests.js'), 'root public script identical');
ok(read('assets/feature-guard.js') === read('public/assets/feature-guard.js'), 'root public guard identical');

const api = require('../assets/my-requests.js');
ok(api.TERMS.join(',') === 'Mid,Final', 'terms order');
ok(api.TYPES.join(',') === 'Handwritten,Slides,Books,Links,Other,Classes', 'types order');
const good = api.makeRequest({ course: ' CSE 1101 ', term: 'Mid', type: 'Slides', topic: ' Loops ' }, 0, 'req-test');
ok(good.ok && good.value.course === 'CSE 1101' && good.value.topic === 'Loops' && good.value.status === 'open', 'create trims and opens');
for (const bad of [
  { course: '', term: 'Mid', type: 'Slides', topic: 'x' },
  { course: 'x', term: 'Semester', type: 'Slides', topic: 'x' },
  { course: 'x', term: 'Final', type: 'Videos', topic: 'x' },
  { course: 'x', term: 'Final', type: 'Books', topic: '  ' }
]) ok(!api.validateRequest(bad).ok, 'invalid rejected ' + JSON.stringify(bad));
const done = api.toggleStatus([good.value], 'req-test');
ok(done[0].status === 'done' && api.filterRequests(done, 'done').length === 1 && api.filterRequests(done, 'open').length === 0, 'done filter');
ok(api.toggleStatus(done, 'req-test')[0].status === 'open', 'reopen');
ok(api.removeRequest(done, 'req-test').length === 0, 'delete');
ok(api.sanitizeList('nope').length === 0 && api.sanitizeList([{ course: 'x' }]).length === 0, 'corrupt storage dropped');
ok(api.sanitizeList([Object.assign({}, good.value, { status: 'weird' })])[0].status === 'open', 'unknown status becomes open');

console.log('my-requests-check ' + checks + '/' + checks + ' PASS');
