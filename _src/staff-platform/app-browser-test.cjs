// Load the built app with its real document policy. Serve local assets only.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => {
      if (/content security policy/i.test(m.text())) errors.push(m.text().slice(0,180));
    });
    await page.route('**/*', route => {
      const u = new URL(route.request().url());
      const file = path.join('app', path.basename(u.pathname));
      if (u.origin !== 'https://fixture.invalid' || !fs.existsSync(file) || !fs.statSync(file).isFile())
        return route.abort();
      return route.fulfill({path:file});
    });
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:800});
      await page.goto('https://fixture.invalid/app/index.html');
      await page.waitForSelector('#auth:not([hidden]) #submit',{timeout:5000});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
      assert.equal(await page.evaluate(()=>typeof window.sessionControls?.mount),'function');
      assert.equal(await page.evaluate(()=>document.querySelector('meta[name=referrer]').content),'no-referrer');
      assert.deepEqual(errors,[]);
    }
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1});
