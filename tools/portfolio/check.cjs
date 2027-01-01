// Run from the site root. Network checks are opt-in so the local build works offline.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const projects = require('../../content/projects.json');
const media = require('./media.json');
const cardVersion = require('./card-version.cjs');
const base = 'https://mitchellcraft.net/';
const text = file => fs.readFileSync(file, 'utf8');
const external = new Set();
const urls = ['index.html', 'work.html', 'about.html', 'archive.html', '404.html',
  ...projects.map(p => 'projects/' + p.slug + '.html')];
const unique = list => new Set(list).size === list.length;
assert(unique(urls), 'Repeated project slug');
assert.equal((text('work.html').match(/<article class="card"/g) || []).length, projects.length);
const videos = new Set();
for (const file of urls) {
  const doc = text(file);
  const route = file === 'archive.html' ? 'archive' : file === 'index.html' ? '' : file;
  const source = base + route;
  if (file !== '404.html') {
    assert(doc.includes('rel="canonical" href="' + source + '"'), file + ' canonical');
    assert(text('sitemap.xml').includes('<loc>' + source + '</loc>'), file + ' sitemap');
  }
  assert.equal((doc.match(/<h1\b/g) || []).length, 1, file + ' must have one h1');
  const ids = [...doc.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert(unique(ids), file + ' duplicate IDs');
  for (const [,ld] of doc.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
    const data = JSON.parse(ld);
    if (data.dateCreated) assert.match(data.dateCreated, /^\d{4}(-\d\d-\d\d)?$/);
  }
  for (const [,tag] of doc.matchAll(/<(video\s[^>]+)>/g)) {
    assert(tag.includes('poster=') && tag.includes('preload="none"') && tag.includes('aria-label='), file + ' video');
    const path = new URL(tag.match(/\ssrc="([^"]+)"/)[1], source).pathname.slice(1);
    const info = media[path];
    assert(info && tag.includes('width="' + info.width + '" height="' + info.height + '"'), path);
    videos.add(path);
  }
  for (const [,href] of doc.matchAll(/<a\s[^>]*?\bhref="(https?:[^"]+)"/gi)) {
    const u = new URL(href.replaceAll('&amp;', '&'));
    if (u.origin === new URL(base).origin || (u.hostname.endsWith('instagram.com') && u.pathname.startsWith('/p/'))) continue;
    external.add(u.href);
  }
  for (const [,href] of doc.matchAll(/(?:\s(?:href|poster|src)|property="og:image" content)="([^"]+)"/g)) {
    const u = new URL(href.replaceAll('&amp;','&'), source);
    if (u.protocol === 'mailto:') continue;
    if (u.origin !== new URL(base).origin) continue;
    let target = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
    if (target === 'archive') target = 'archive.html';
    assert(fs.existsSync(target), file + ' missing ' + href);
    if (u.hash && u.hash !== '#top') assert(text(target).includes('id="'+u.hash.slice(1)+'"'), file+' missing '+href);
  }
}
for (const [key,item] of Object.entries(media)) {
  if (item.poster) assert(videos.has(key), 'Unreferenced clip ' + key);
  else assert(fs.existsSync(item.small) && fs.existsSync(item.large), 'Missing responsive art for ' + key);
}
const archive = require('../../content/archive-items.json');
assert(archive.every(row=>row.alt?.trim()) && unique(archive.map(row=>row.base)), 'Archive records');
assert.equal((text('archive.html').match(/data-post="/g) || []).length, archive.length);
for (const p of projects) {
  assert(text('work.html').includes('href="projects/'+p.slug+'.html"'), p.title);
  const art = media[p.card];
  const detail = text('projects/' + p.slug + '.html');
  const preview = detail.match(/property="og:image" content="([^"]+)"/)[1];
  assert.equal(new URL(preview).pathname, '/' + art.social);
  assert(detail.includes('"image": "' + preview + '"'), 'Outdated schema image for ' + p.slug);
  assert.equal(art.version, cardVersion(art), 'Rebuild responsive and social images together for ' + p.slug);
  assert(text('work.html').includes(art.small + '?v=' + art.version + ' 640w, ' +
    art.large + '?v=' + art.version + ' 1280w'), 'Missing work images for ' + p.slug);
  for (const {url} of p.links || []) if (url.startsWith('https://')) external.add(new URL(url).href);
}
console.log(urls.length, 'portfolio pages,', videos.size, 'videos,', archive.length, 'archive items checked.');

const titles = {
  '16306496': /get started with effect maker/i,
  '19013941': /make with ai/i,
  '1141260': /1000 deaths/i,
  '1138640': /hometopia/i,
  '2568730': /void climber/i,
  'V8d6T4rRZ1U': /miu miu/i,
  'DOZNRoL0310': /cobra/i,
  '2TjcPpasesA': /amEN!/i,
  'JGETVhesGkw': /behind.the.scenes/i,
  'IFcZWVEDKXw': /dustin brown/i,
  'tgtT9IaCOmU': /effect maker/i,
  'HgMMMktXVLw': /moncler/i,
  'highsnobiety.com': /salehe bembury/i,
  'hypebeast.com': /salehe bembury/i,
  'vmagazine.com': /elena velez/i,
  'culturabologna.it': /reality or not/i,
  'lefresnoy.net': /reality or not/i,
  'miumiu.com': /fall.*winter 2024/i,
  'culturedmag.com': /miu miu/i,
  'ophelia.company': /elena velez/i,
  '800748537': /elena velez/i,
};
const community = projects.find(p=>p.slug==='effectmaker').sections.find(s=>s.id==='community');
for (const {url,label} of [...community.links,...community.items.flatMap(item=>item.link || [])])
  titles[url] = new RegExp(label.replace(/^Try /, ''),'i');
async function checkLink(url) {
  try {
    const res = await fetch(url,{signal:AbortSignal.timeout(18000)});
    const type = res.headers.get('content-type') || '';
    if ([403,429,999].includes(res.status)) return console.warn('REVIEW', res.status, url);
    assert(res.ok && type.includes('text/html'), res.status+' '+type);
    const title = (await res.text()).match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim() || '';
    if (/checking your browser|just a moment|captcha/i.test(title)) return console.warn('REVIEW', title, url);
    assert(title && !/sign in|log in|page not found|^404/i.test(title), 'Unexpected title '+title);
    for (const [part,expected] of Object.entries(titles)) {
      if (!url.includes(part)) continue;
      assert(expected.test(title), 'Unexpected title '+title);
      if (url.includes('/app/')) assert(res.url.includes('/app/'+part+'/'), 'Steam app changed');
    }
    console.log('OK', title.slice(0,80), res.url);
  } catch (e) {
    console.error('FAIL', url, e.cause?.code || e.message);
    process.exitCode = 1;
  }
}
async function run() {
  const queue = [...external];
  while (queue.length) await Promise.all(queue.splice(0,4).map(checkLink));
}
if (process.argv.includes('--external')) run();
