// Exercise the shipped module and its worker with local files, without a server.
const {chromium} = require('playwright-core');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const origin = 'https://field.test';
const maps = require('../../media/flower-field/assets/optimized/manifest.json').lodTextures;
const policy = require('../../firebase.json').hosting.headers.flatMap(h=>h.headers)
  .find(h=>h.key==='Content-Security-Policy').value;

async function check(browser, mode, width) {
  const context = await browser.newContext({
    viewport:{width,height:width<600?844:800}, isMobile:width<600, hasTouch:width<600,
    reducedMotion:mode==='reduced'?'reduce':'no-preference'
  });
  try {
    const errors = [], files = [];
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = path.resolve(root, decodeURIComponent(url.pathname.slice(1))||'index.html');
      if (url.origin!==origin || !file.startsWith(root+path.sep) || !fs.existsSync(file)) {
        errors.push(url.href);
        return route.abort();
      }
      files.push(file);
      if (mode==='fallback' && file.endsWith('asset-worker.min.js')) return route.abort();
      if (mode==='fallback' && file.includes('field-balanced-0.')) return route.abort();
      return route.fulfill({path:file,headers:{'Content-Security-Policy':policy}});
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', e=>errors.push(e.message));
    await page.addInitScript(mode=>{
      if (mode==='save') Object.defineProperty(navigator,'connection',{value:{saveData:true}});
      if (mode==='no-gl') HTMLCanvasElement.prototype.getContext = ()=>null;
    },mode);
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    const canvas = page.locator('#flower-field');
    const button = page.locator('#motion');
    await page.locator('a.enter-portfolio').click({trial:true});
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    const still = ['save','reduced','no-gl'].includes(mode);
    if (still) {
      await button.waitFor({state:'visible'});
      assert.equal(await canvas.getAttribute('data-state'),mode==='no-gl'?'fallback':'still');
      assert(!files.some(f=>/renderer\.min|\.meshbin|\.ktx2|three\.module/.test(f)));
      assert.equal(await page.locator('.field').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(0, 0, 0)');
      assert.equal(await page.locator('.page').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
      if (mode!=='no-gl') await button.click();
    }
    if (mode!=='no-gl') {
      await page.locator('canvas.ready[data-state="ready"]').waitFor();
      const tier = mode==='save'?'low':'balanced';
      assert.equal((await canvas.getAttribute('data-quality')).toLowerCase(),tier);
      for (const entry of maps[tier]) {
        assert(files.includes(path.join(root,'media/flower-field/assets/optimized',entry.url)),
          'Missing UV-matched texture '+entry.url);
      }
      if (mode==='fallback') {
        const jpeg = maps.high[0].url;
        assert(files.includes(path.join(root,'media/flower-field/assets/optimized',jpeg)),
          'Missing JPEG fallback '+jpeg);
      }
      assert.equal(files.filter(f=>f.includes('/field-'+tier+'-')).length,8);
      assert(!files.some(f=>/\/field-0\.|\.ktx2|basis_transcoder|three\.module\.js/.test(f)));
      if (mode==='auto') {
        const bytes=files.reduce((sum,f)=>sum+fs.statSync(f).size,0);
        assert(bytes<1900000, 'Unexpected startup payload '+bytes);
        assert(files.length<=22, 'Unexpected request count '+files.length);
      }
      assert.equal(await button.innerText(),'Pause motion');
      await button.click();
      assert.equal(await button.innerText(),'Play motion');
      await button.click();
      await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.renderedTime)>0);
    }
    assert.equal(await page.locator('.field').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
    assert(!files.some(f=>/\/(first-(wide|portrait)\.webp|poster\.jpg)$/.test(f)));
    assert.deepEqual(errors,[]);
    console.log(mode, width, files.length, 'requests');
  } finally { await context.close(); }
}

(async()=>{
  const browser = await chromium.launch({
    executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args:['--enable-unsafe-swiftshader']
  });
  try {
    for (const mode of ['auto','reduced','save','no-gl','fallback']) await check(browser,mode,390);
    await check(browser,'auto',1280);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
