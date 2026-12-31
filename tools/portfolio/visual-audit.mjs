#!/usr/bin/env node
/**
 * Reusable Portfolio Visual + Telemetry Audit Runner (Playwright + axe-core + Lighthouse)
 *
 * Usage:
 *   npm run audit:visual
 *   node tools/portfolio/visual-audit.mjs --pages=index,work,about,effectmaker,ai-art-control
 *   node tools/portfolio/visual-audit.mjs --url=https://mitchellcraft.net --all-slices
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import lighthouse from 'lighthouse';

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, '.review', 'visual-audit');
const CHROME_PATH = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? 'true'];
  })
);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.vtt': 'text/vtt; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

function startStaticServer(rootDir) {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      if (rel === 'archive') rel = 'archive.html';
      let filePath = path.join(rootDir, rel);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function captureSlices(page, outDir, slug, vpName, vpHeight, maxSlices) {
  const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const slices = [];
  const count = Math.min(maxSlices, Math.max(1, Math.ceil(totalHeight / vpHeight)));
  fs.mkdirSync(outDir, { recursive: true });
  for (let i = 0; i < count; i++) {
    const y = i * vpHeight;
    await page.evaluate(top => window.scrollTo(0, top), y);
    await page.waitForTimeout(180);
    const file = path.join(outDir, `${slug}-${vpName}-s${i + 1}.png`);
    await page.screenshot({ path: file, fullPage: false });
    slices.push(path.relative(ROOT, file));
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return { totalHeight, slices };
}

async function runLighthouseOnPort(url, port, formFactor) {
  const config = formFactor === 'desktop'
    ? {
        extends: 'lighthouse:default',
        settings: {
          formFactor: 'desktop',
          screenEmulation: { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false },
          throttlingMethod: 'provided',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        },
      }
    : {
        extends: 'lighthouse:default',
        settings: {
          formFactor: 'mobile',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        },
      };
  const result = await lighthouse(url, { port, output: 'json', logLevel: 'error' }, config);
  const lhr = result.lhr;
  return {
    performance: Math.round((lhr.categories.performance?.score || 0) * 100),
    accessibility: Math.round((lhr.categories.accessibility?.score || 0) * 100),
    bestPractices: Math.round((lhr.categories['best-practices']?.score || 0) * 100),
    seo: Math.round((lhr.categories.seo?.score || 0) * 100),
    lcpMs: Math.round(lhr.audits['largest-contentful-paint']?.numericValue || 0),
    cls: Number((lhr.audits['cumulative-layout-shift']?.numericValue || 0).toFixed(3)),
    tbtMs: Math.round(lhr.audits['total-blocking-time']?.numericValue || 0),
  };
}

async function main() {
  const projects = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/projects.json'), 'utf8'));
  const allPages = [
    { slug: 'index', route: '/' },
    { slug: 'work', route: '/work.html' },
    { slug: 'about', route: '/about.html' },
    { slug: 'archive', route: '/archive' },
    ...projects.map(p => ({ slug: p.slug, route: `/projects/${p.slug}.html` })),
  ];

  const filterSlugs = args.pages ? new Set(args.pages.split(',').map(s => s.trim())) : null;
  const targetPages = filterSlugs ? allPages.filter(p => filterSlugs.has(p.slug)) : allPages;
  const maxSlices = args['all-slices'] === 'true' ? 12 : 2;
  const lhTargets = new Set(
    args.lighthouse === 'all'
      ? targetPages.map(p => p.slug)
      : ['index', 'work', 'about', 'effectmaker', 'ai-art-control']
  );

  fs.mkdirSync(OUT_DIR, { recursive: true });
  let server = null;
  let baseUrl = args.url ? args.url.replace(/\/$/, '') : null;
  if (!baseUrl) {
    const started = await startStaticServer(ROOT);
    server = started.server;
    baseUrl = started.baseUrl;
  }

  const debugPort = 9222 + Math.floor(Math.random() * 500);
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [`--remote-debugging-port=${debugPort}`, '--no-sandbox', '--disable-gpu-sandbox'],
  });

  const viewports = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ];

  const results = [];

  try {
    for (const entry of targetPages) {
      const fullUrl = `${baseUrl}${entry.route}`;
      const pageReport = { slug: entry.slug, route: entry.route, url: fullUrl, viewports: {}, lighthouse: {} };

      for (const vp of viewports) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: vp.name === 'mobile' ? 2 : 1,
        });
        const page = await context.newPage();
        const consoleErrors = [];
        const failedRequests = [];
        page.on('console', msg => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('requestfailed', req => {
          failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
        });

        await page.goto(fullUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
        await page.waitForTimeout(300);

        const domMetrics = await page.evaluate(() => {
          const imgs = [...document.querySelectorAll('img')];
          const brokenImgs = imgs
            .filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('loading') !== 'lazy')
            .map(i => i.getAttribute('src'));
          const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          const h1Count = document.querySelectorAll('h1').length;
          const title = document.title;
          const metaDesc = document.querySelector('meta[name="description"]')?.content || '';
          return {
            title,
            metaDescLen: metaDesc.length,
            h1Count,
            overflowPx,
            imgCount: imgs.length,
            brokenImgs,
            videoCount: document.querySelectorAll('video').length,
            wordCount: (document.body.innerText || '').trim().split(/\s+/).filter(Boolean).length,
          };
        });

        await page.addScriptTag({ content: axeSource });
        const axeRes = await page.evaluate(async () => {
          const r = await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] },
          });
          return r.violations.map(v => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.length,
            help: v.help,
            sampleTarget: v.nodes[0]?.target?.join(' '),
          }));
        });

        const sliceDir = path.join(OUT_DIR, 'slices', entry.slug);
        const { totalHeight, slices } = await captureSlices(page, sliceDir, entry.slug, vp.name, vp.height, maxSlices);

        pageReport.viewports[vp.name] = {
          ...domMetrics,
          totalHeight,
          consoleErrors,
          failedRequests: failedRequests.filter(u => !u.includes('youtube.com')),
          axeViolations: axeRes,
          slices,
        };
        await context.close();
      }

      if (lhTargets.has(entry.slug)) {
        try {
          pageReport.lighthouse.desktop = await runLighthouseOnPort(fullUrl, debugPort, 'desktop');
          pageReport.lighthouse.mobile = await runLighthouseOnPort(fullUrl, debugPort, 'mobile');
        } catch (err) {
          pageReport.lighthouse.error = err.message;
        }
      }

      results.push(pageReport);
      const d = pageReport.viewports.desktop;
      const m = pageReport.viewports.mobile;
      const lh = pageReport.lighthouse.desktop
        ? ` | LH(D): P${pageReport.lighthouse.desktop.performance}/A${pageReport.lighthouse.desktop.accessibility}/BP${pageReport.lighthouse.desktop.bestPractices}/SEO${pageReport.lighthouse.desktop.seo}`
        : '';
      console.log(
        `[audit] ${entry.slug.padEnd(15)} | D: ovf=${d.overflowPx}px axe=${d.axeViolations.length} err=${d.consoleErrors.length} | M: ovf=${m.overflowPx}px axe=${m.axeViolations.length}${lh}`
      );
    }
  } finally {
    await browser.close();
    if (server) server.close();
  }

  const jsonPath = path.join(OUT_DIR, 'audit-summary.json');
  fs.writeFileSync(jsonPath, JSON.stringify({ generatedAt: new Date().toISOString(), baseUrl, pages: results }, null, 2));

  const mdLines = [
    `# Visual & Telemetry Audit Summary (${new Date().toISOString().slice(0, 10)})`,
    '',
    '| Page | Words | Meta | D-Ovf | M-Ovf | D-Axe | M-Axe | Console Err | LH Desktop (P/A/BP/SEO) | LH Mobile (P/A/BP/SEO) |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---|---|',
  ];
  for (const r of results) {
    const d = r.viewports.desktop;
    const m = r.viewports.mobile;
    const lhd = r.lighthouse.desktop
      ? `${r.lighthouse.desktop.performance}/${r.lighthouse.desktop.accessibility}/${r.lighthouse.desktop.bestPractices}/${r.lighthouse.desktop.seo} (CLS ${r.lighthouse.desktop.cls})`
      : '—';
    const lhm = r.lighthouse.mobile
      ? `${r.lighthouse.mobile.performance}/${r.lighthouse.mobile.accessibility}/${r.lighthouse.mobile.bestPractices}/${r.lighthouse.mobile.seo} (CLS ${r.lighthouse.mobile.cls})`
      : '—';
    mdLines.push(
      `| \`${r.slug}\` | ${d.wordCount} | ${d.metaDescLen}c | ${d.overflowPx}px | ${m.overflowPx}px | ${d.axeViolations.length} | ${m.axeViolations.length} | ${d.consoleErrors.length + m.consoleErrors.length} | ${lhd} | ${lhm} |`
    );
  }
  const mdPath = path.join(OUT_DIR, 'audit-summary.md');
  fs.writeFileSync(mdPath, mdLines.join('\n') + '\n');
  console.log(`\nSaved:\n  ${jsonPath}\n  ${mdPath}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
