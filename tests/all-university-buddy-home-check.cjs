const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const data = JSON.parse(read('data/universities.json'));
assert.equal(data.length, 14);
let faculties = 0, departments = 0, programs = 0, courses = 0, pending = 0;
for (const u of data.slice(1)) {
  assert.ok((u.faculties || []).length > 0, u.name + ' faculties');
  faculties += u.faculties.length;
  for (const f of u.faculties) {
    departments += (f.departments || []).length;
    const pools = [f.programs || [], ...(f.departments || []).map(d => d.programs || [])];
    for (const pool of pools) for (const p of pool) {
      programs += 1; courses += (p.courses || []).length;
      if (p.courses_status === 'pending-official-curriculum') {
        pending += 1; assert.equal((p.courses || []).length, 0, p.name + ' pending has no guessed courses');
      }
      for (const c of p.courses || []) assert.ok(c.title && (c.source_url || p.courses_source_url || p.source_url), p.name + ' course source');
    }
  }
}
assert.ok(faculties >= 70 && departments >= 179 && programs >= 371 && courses > 1280, 'catalogue totals');
const coursesHtml = read('courses.html');
assert.match(coursesHtml, /id="universityFilter"/);
assert.match(coursesHtml, /All listed universities/);
assert.match(coursesHtml, /data\/universities-static\.js/);
const catalogueJs = read('assets/phase1-catalogue.js');
assert.match(catalogueJs, /UniBuddy_UNIVERSITIES/);
assert.match(catalogueJs, /Department mapping pending/);
assert.match(catalogueJs, /listed across all universities/);
const hierarchy = read('assets/hierarchy.js');
assert.match(hierarchy, /Search courses in this degree/);
assert.match(hierarchy, /courses listed · independent catalogue, not university-confirmed/);
const ai = read('ai.html');
assert.match(ai, /ub-buddy-shell/);
assert.match(ai, /ub-buddy-rail/);
assert.match(ai, /ub-composer/);
assert.match(ai, /How can Buddy help your studies\?/);
assert.equal((ai.match(/data-buddy-model=/g) || []).length, 4);
assert.match(ai, /Chat not connected yet/);
assert.doesNotMatch(ai, /ChatGPT/);
const home = read('index.html');
assert.ok(home.indexOf('hero-title') < home.indexOf('home-catalogue-title'), 'hero before catalogue');
assert.ok(home.indexOf('home-catalogue-title') < home.indexOf('directory-title'), 'catalogue before directory');
assert.match(home, /Search all courses/);
assert.doesNotMatch(home, /Browse the AIUB catalogue|included catalogue focuses on AIUB|Study assistant · demo/);
for (const p of ['index.html','ai.html','courses.html','academic.html','universities.html','assets/site-polish.css','assets/hierarchy.js','assets/phase1-catalogue.js','data/universities.json','data/universities-static.js']) {
  assert.equal(read(p), read('public/' + p), p + ' root/public sync');
}
console.log(`all-university-buddy-home PASS faculties=${faculties} departments=${departments} programs=${programs} courses=${courses} pending=${pending}`);
