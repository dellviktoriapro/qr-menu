const { chromium } = require('playwright'),
  fs = require('fs'),
  assert = require('assert');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--disable-gpu'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 810 },
    });
    const requests = [];
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.stack));
    const info = {
      name: 'Летняя веранда',
      start: '00:00',
      end: '00:00',
      address: 'Mũi Né',
      icons: ['chef', 'coffee'],
      about: 'Лёгкие завтраки на берегу моря',
      wifi: 'Guest',
      password: 'Test',
    };
    const skin = {
      base: '#f2f6f1',
      mode: 'gradient',
      second: '#b1cec3',
      band: 'right',
      button: '#214d43',
    };
    await page.route('**/*', (r) => {
      const u = new URL(r.request().url()),
        file = decodeURI(u.pathname.slice(1));
      if (file.includes('rpc/')) {
        const fn = file.split('/').pop();
        if (fn === 'rp_web_submit') {
          requests.push(r.request().postDataJSON());
          return requests.length === 1
            ? r.abort()
            : r.fulfill({ json: { ok: true } });
        }
        return r.fulfill({
          json:
            {
              rp_menu_profile: { info, zone: 'Asia/Ho_Chi_Minh' },
              rp_menu_skin: { skin },
              rp_menu_features: { online: true, enabled: true },
              rp_web_menu: {
                items: [
                  'Салат с авокадо',
                  'Филе с овощами',
                  'Паста с креветками',
                  'Ризотто',
                ].map((ru, i) => ({
                  id: i + 1,
                  names: { ru },
                  price: 110000,
                  key: 'demo|От шефа|' + i,
                  station: 'kitchen',
                })),
              },
            }[fn] || {},
        });
      }
      return file && fs.existsSync(file) && fs.statSync(file).isFile()
        ? r.fulfill({ path: file })
        : r.abort();
    });
    await page.goto('https://fixture.invalid/menu/index.html?cafe=demo', {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForSelector('article');
    await page.waitForSelector('.shop-state');
    await page.locator('article button').nth(1).click();

    await page.click('#showCart');
    await page.fill('input[name=phone]', '+84901234567');
    await page.click('#send');
    await page.waitForFunction(() =>
      document
        .querySelector('#status')
        .textContent.includes('Нет подтверждения'),
    );
    await page.reload();
    await page.waitForFunction(() =>
      document.querySelector('#showCart').textContent.includes('110'),
    );
    await page.click('#showCart');
    await page.click('#send');
    await page.waitForSelector('#success');
    assert.equal(requests.length, 2);
    assert.deepStrictEqual(requests[0], requests[1]);
    assert.equal(
      await page.evaluate(() => sessionStorage.getItem('menu-order:demo')),
      null,
    );
    for (const name of ['sun-sea', 'chez-oanh']) {
      await page.goto('https://fixture.invalid/' + name + '/index.html', {
        waitUntil: 'domcontentloaded',
      });

      await page.waitForSelector('.menu-details', { state: 'attached' });
      await page.evaluate(() =>
        document.querySelector('#gateOpts button')?.click(),
      );
      await page.waitForSelector('#open');
      console.log(
        name,
        await page.locator('header h1').innerText(),
        await page.locator('#open').innerText(),
        errors,
      );
      assert.deepStrictEqual(errors, []);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
