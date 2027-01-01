// Local preview only: validates the shared icon reference and motion preference.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/local/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const motion of ['no-preference', 'reduce']) {
      for (const width of [390, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: motion });
        await page.goto('http://127.0.0.1:8765/index.html', { waitUntil: 'load' });
        const state = await page.evaluate(() => {
          const brand = document.querySelector('.site-header .brand-icon img');
          const buddy = document.querySelector('.floating-ai');
          const pseudo = getComputedStyle(buddy, '::before');
          return { src: brand.getAttribute('src'), brandAnimation: getComputedStyle(brand).animationName, buddyAnimation: pseudo.animationName, icon: pseudo.backgroundImage, text: buddy.textContent.trim() };
        });
        assert.equal(state.src, 'assets/brand/unibuddy-icon.svg');
        assert.equal(state.text, 'Buddy');
        assert.match(state.icon, /brand\/unibuddy-icon\.svg/);
        if (motion === 'reduce') {
          assert.equal(state.brandAnimation, 'none');
          assert.equal(state.buddyAnimation, 'none');
        } else {
          assert.equal(state.brandAnimation, 'ub-mark-greeting');
          assert.equal(state.buddyAnimation, 'ub-buddy-greeting');
        }
        await page.close();
      }
    }
    console.log('PASS: 4 home motion/viewport combinations; icon reference and reduced-motion CSS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
