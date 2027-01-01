// Start `npm run dev` first. Requires Playwright + Chromium.
const { chromium } = require('playwright');
const assert = require('assert/strict');

const base = process.env.BASE_URL || 'http://127.0.0.1:8765';
const executablePath = process.env.CHROMIUM_PATH || '/usr/local/bin/chromium';

async function count(page) {
  const text = await page.locator('#courseCount').innerText();
  return Number(text.match(/[\d,]+/)[0].replaceAll(',', ''));
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
  try {
    for (const [name, width, height] of [['phone', 390, 844], ['small-phone', 320, 700], ['desktop', 1365, 900]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}/courses.html`, { waitUntil: 'load' });
      await page.locator('.catalogue-controls').scrollIntoViewIfNeeded();

      const layout = await page.evaluate(() => {
        const search = document.querySelector('#courseSearch').getBoundingClientRect();
        const labels = [...document.querySelectorAll('.catalogue-filter-row > label')];
        const boxes = labels.map(label => label.getBoundingClientRect());
        return {
          searchBottom: search.bottom,
          filterTop: Math.min(...boxes.map(box => box.top)),
          tops: boxes.map(box => Math.round(box.top)),
          labels: labels.map(label => label.childNodes[0].textContent.trim()),
          overflow: document.documentElement.scrollWidth - innerWidth
        };
      });
      assert(layout.searchBottom <= layout.filterTop + 1, `${name}: search must be above filters`);
      assert.equal(new Set(layout.tops).size, 1, `${name}: four dropdowns must share one row: ${layout.tops}`);
      assert.deepEqual(layout.labels, ['Faculty', 'Department', 'Semester', 'Sort by']);
      assert(layout.overflow <= 1, `${name}: horizontal overflow ${layout.overflow}px`);
      assert.deepEqual(errors, [], `${name}: page errors`);
      await page.close();
      console.log(`${name}: search above four-dropdown row PASS`);
    }

    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/courses.html`, { waitUntil: 'load' });
    const optionValues = selector => page.locator(`${selector} option`).evaluateAll(options => options.map(option => option.value));
    const initial = await count(page);
    assert(initial > 1000, 'all-university catalogue should load');
    assert((await optionValues('#universityFilter')).includes('aiub'));
    await page.selectOption('#universityFilter', 'aiub');
    assert(await count(page) > 1000, 'AIUB catalogue should load');

    assert((await optionValues('#departmentFilter')).includes('Electrical & Electronic Engineering (EEE)'));
    assert((await optionValues('#semesterFilter')).includes('1'));
    assert((await optionValues('#semesterFilter')).includes('Elective'));

    await page.selectOption('#facultyFilter', 'Faculty of Engineering');
    const engineeringDepartments = await optionValues('#departmentFilter');
    assert(engineeringDepartments.includes('Electrical & Electronic Engineering (EEE)'));
    assert(!engineeringDepartments.includes('Department of Computer Science'), 'department options must follow faculty');

    await page.selectOption('#departmentFilter', 'Electrical & Electronic Engineering (EEE)');
    await page.selectOption('#semesterFilter', '1');
    const filtered = await count(page);
    assert(filtered > 0 && filtered < initial, `department + semester filter count ${filtered}`);
    const meta = await page.locator('.course-card .course-meta').allTextContents();
    assert(meta.length > 0 && meta.every(text => text.includes('Electrical & Electronic Engineering (EEE)') && text.includes('Semester 1')));

    await page.selectOption('#facultyFilter', 'Faculty of Business Administration');
    assert.equal(await page.locator('#departmentFilter').inputValue(), '', 'incompatible department must reset');
    await page.selectOption('#semesterFilter', '');
    await page.selectOption('#departmentFilter', '__pending');
    assert(await count(page) > 0, 'pending department filter should return records');
    const pendingMeta = await page.locator('.course-card .course-meta').allTextContents();
    assert(pendingMeta.every(text => text.includes('Department pending')));

    await page.selectOption('#facultyFilter', '');
    await page.selectOption('#departmentFilter', '');
    await page.selectOption('#semesterFilter', 'Elective');
    assert(await count(page) > 0, 'elective semester filter should return records');
    const electiveMeta = await page.locator('.course-card .course-meta').allTextContents();
    assert(electiveMeta.every(text => text.includes('Elective')));

    await page.selectOption('#semesterFilter', '');
    await page.selectOption('#sortBy', 'code');
    const codes = (await page.locator('.course-card .badge').allTextContents()).map(text => text.trim());
    assert.deepEqual(codes, [...codes].sort((a, b) => a.localeCompare(b)), 'course-code sort');

    // Exercise the visible custom dropdown, not only the native select.
    const departmentBox = page.locator('#departmentFilter').locator('..');
    await departmentBox.locator('[role="combobox"]').click();
    const departmentOption = departmentBox.locator('[role="option"]', { hasText: 'Department of Computer Science' });
    await departmentOption.scrollIntoViewIfNeeded();
    await departmentOption.click();
    assert.equal(await page.locator('#departmentFilter').inputValue(), 'Department of Computer Science');
    assert(await count(page) > 0);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('faculty/department/semester/sort functional filters PASS');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
