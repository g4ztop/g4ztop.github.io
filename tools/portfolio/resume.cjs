// Run after npm run generate. Route requests to the local source so links in
// the PDF keep the public origin even before a release goes live.
const { chromium } = require('playwright-core');
const path = require('node:path');
const assert = require('node:assert/strict');

async function renderResume() {
  const root = path.resolve(__dirname, '../..');
  const origin = 'https://mitchellcraft.net';
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  });
  try {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
      if (url.origin !== origin || !file.startsWith(root + path.sep)) return route.abort();
      return route.fulfill({ path: file });
    });
    await page.emulateMedia({ media: 'print' });
    await page.goto(origin + '/about.html');
    await page.evaluate(async () => {
      document.title = 'Mitchell Craft — Résumé';
      await document.fonts.ready;
    });
    assert(await page.locator('.about-bio').isHidden(), 'Missing print styles');
    const target = await page.locator('a[download]').getAttribute('href');
    assert.match(target, /^media\/portfolio\/Mitchell-Craft-Resume-\d{4}-\d{2}\.pdf$/);
    await page.pdf({path: path.join(root, target), format: 'Letter', tagged: true});
    console.log('Saved ' + target);
  } finally {
    await browser.close();
  }
}

renderResume().catch(error => { console.error(error); process.exitCode = 1; });
