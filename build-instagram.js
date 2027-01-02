// node build-instagram.js rebuilds /archive from the public items and labels in content/archive-items.json.
// Set IG_ARCHIVE to an Instaloader posts directory to generate fresh derivatives and refresh that index.
// Add alt text for new images before publishing. The full Instaloader export stays outside the repository.
//
// Source media is far too heavy to publish as-is (1.2 GB, mostly video), so
// every item gets a web-sized derivative in media/instagram/:
//   images  → <base>.webp        (grid + lightbox)
//   videos  → <base>.webp poster + <base>.mp4 (transcoded)
//
// Derivatives are only rebuilt when the source is newer, so re-runs are cheap.

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const ARCHIVE  = process.env.IG_ARCHIVE;
const ITEMS = path.join(__dirname, 'content', 'archive-items.json');
const OUT_DIR  = path.join(__dirname, 'media', 'instagram');
const MANIFEST = path.join(OUT_DIR, 'manifest.json');

// Derivatives build to OUT_DIR locally, but the archive is too large to ship
// via git/GitHub Pages — it's hosted separately in a public GCS bucket, so
// the HTML references it there instead of the local media/instagram/ path.
const MEDIA_BASE = 'https://storage.googleapis.com/mitchellcraft-net-media/instagram';

// 'host' transcodes every clip into the site (heavy — see the README note);
// 'link' ships posters only and sends video items to the Instagram post.
const VIDEO_MODE = process.env.IG_VIDEO === 'link' ? 'link' : 'host';

const IMG_MAX   = 900;  // long edge of the webp derivative
const IMG_Q     = 74;
const VIDEO_MAX = 640;  // long edge of the mp4 derivative
const VIDEO_CRF = 32;
const JOBS      = Math.max(2, Math.min(6, os.cpus().length - 2));

const run = (cmd, args) => new Promise((resolve, reject) => {
  execFile(cmd, args, { maxBuffer: 1 << 24 }, (err, stdout) => {
    if (err) reject(new Error(`${cmd} failed: ${err.message}`));
    else resolve(stdout.trim());
  });
});

// Run tasks with a bounded pool so 600+ conversions don't fork at once
async function pool(items, worker, onProgress) {
  const queue = items.slice();
  let done = 0;
  const results = [];
  await Promise.all(Array.from({ length: JOBS }, async () => {
    while (queue.length) {
      const item = queue.shift();
      results.push(await worker(item));
      if (onProgress) onProgress(++done, items.length);
    }
  }));
  return results;
}

// ─── Scan the archive ─────────────────────────────────────────────────────────
// Instaloader names each media slot <date>_<shortcode>[_<n>]; a video slot has
// both a .jpg (its poster) and a .mp4.
function scanArchive() {
  const slots = new Map();
  for (const file of fs.readdirSync(ARCHIVE)) {
    const m = /^(\d{4}-\d{2}-\d{2})_(\d{2}-\d{2}-\d{2})_(.+)\.(jpg|mp4)$/.exec(file);
    if (!m) continue;
    const [, date, time, rest, ext] = m;
    const base = `${date}_${time}_${rest}`;
    const slot = slots.get(base) || { base, date, shortcode: rest.replace(/_\d+$/, ''), files: {} };
    slot.files[ext] = path.join(ARCHIVE, file);
    slots.set(base, slot);
  }
  return [...slots.values()]
    .filter(s => s.files.jpg)                       // a slot with no poster can't be shown
    .map(s => ({ ...s, isVideo: Boolean(s.files.mp4) }))
    .sort((a, b) => b.base.localeCompare(a.base));  // newest first, as Instagram shows it
}

// ─── Derivatives ──────────────────────────────────────────────────────────────
const isStale = (src, out) =>
  !fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs;

async function probe(file) {
  const out = await run('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', file,
  ]);
  const [w, h] = out.split('x').map(Number);
  return { width: w, height: h };
}

async function buildItem(slot) {
  const poster = path.join(OUT_DIR, `${slot.base}.webp`);
  const video  = path.join(OUT_DIR, `${slot.base}.mp4`);

  // Ratio comes from the video itself when there is one — a poster is
  // occasionally letterboxed relative to its clip.
  const dims = await probe(slot.isVideo ? slot.files.mp4 : slot.files.jpg);

  if (isStale(slot.files.jpg, poster)) {
    // This ffmpeg build has no webp encoder, so images go through cwebp.
    // Cap the long edge, whichever way the image is oriented.
    const jpg = await probe(slot.files.jpg);
    const resize = jpg.width >= jpg.height
      ? (jpg.width > IMG_MAX ? [String(IMG_MAX), '0'] : null)
      : (jpg.height > IMG_MAX ? ['0', String(IMG_MAX)] : null);
    await run('cwebp', [
      '-quiet', '-q', String(IMG_Q),
      ...(resize ? ['-resize', ...resize] : []),
      slot.files.jpg, '-o', poster,
    ]);
    if (!fs.existsSync(poster) || fs.statSync(poster).size === 0) {
      throw new Error(`empty webp for ${slot.base}`);
    }
  }

  if (slot.isVideo && VIDEO_MODE === 'host' && isStale(slot.files.mp4, video)) {
    await run('ffmpeg', [
      '-nostdin', '-v', 'error', '-y', '-i', slot.files.mp4,
      '-vf', `scale='if(gte(iw,ih),min(${VIDEO_MAX},iw),-2)':'if(lt(iw,ih),min(${VIDEO_MAX},ih),-2)'`,
      '-c:v', 'libx264', '-crf', String(VIDEO_CRF), '-preset', 'veryfast',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      '-c:a', 'aac', '-b:a', '96k', video,
    ]);
    if (!fs.existsSync(video) || fs.statSync(video).size === 0) {
      throw new Error(`empty mp4 for ${slot.base}`);
    }
  }

  return {
    base: slot.base,
    width: dims.width,
    height: dims.height,
    isVideo: slot.isVideo,
  };
}

function publicItem(item) {
  const { base, isVideo } = item;
  const code = base.replace(/^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}_/, '');
  return {
    ...item,
    bucket: bucketOf(item),
    date: base.slice(0, 10),
    shortcode: code.replace(/_\d+$/, ''),
    slide: code.match(/_(\d+)$/)?.[1],
    poster: `${MEDIA_BASE}/${base}.webp`,
    video: isVideo && VIDEO_MODE === 'host' ? `${MEDIA_BASE}/${base}.mp4` : null,
  };
}

// ─── Rows of matching aspect ratio ────────────────────────────────────────────
// Instagram crops to a handful of ratios; snap to the nearest so near-identical
// items share a row, and fall back to the measured ratio for anything unusual.
const KNOWN_RATIOS = [0.5625, 0.75, 0.8, 1, 1.25, 1.3333, 1.7778, 1.91];

function bucketOf(item) {
  const ratio = item.width / item.height;
  const near = KNOWN_RATIOS.find(r => Math.abs(ratio - r) / r < 0.04);
  return (near || Math.round(ratio * 50) / 50).toFixed(4);
}

// Fill each row from a look-ahead window so rows stay near-chronological
// instead of being sorted into one block per ratio.
const WINDOW = 60;

function packRows(items) {
  const queue = items.slice();
  const rows = [];
  const leftovers = [];

  while (queue.length) {
    const row = [queue.shift()];
    const bucket = row[0].bucket;
    // Re-check the bound each pass: splice below shrinks the queue
    for (let i = 0; i < Math.min(queue.length, WINDOW) && row.length < 3; i++) {
      if (queue[i].bucket !== bucket) continue;
      row.push(queue.splice(i, 1)[0]);
      i--;
    }
    // A row that can't be filled would leave holes mid-page; hold those items
    // back and pack them together at the end instead.
    if (row.length === 3) rows.push(row);
    else leftovers.push(...row);
  }

  // Sorting by ratio puts the closest shapes next to each other, so a mixed
  // row crops as little as possible.
  leftovers.sort((a, b) => Number(a.bucket) - Number(b.bucket));
  while (leftovers.length) rows.push(leftovers.splice(0, 3));

  return rows;
}

// A row of identical buckets keeps that ratio. A mixed leftover row uses
// sqrt(min * max), which splits the crop evenly between the two extremes
// instead of letting the mean favour whichever shape outnumbers the other.
function rowRatio(row) {
  const ratios = row.map(item => Number(item.bucket));
  const min = Math.min(...ratios);
  const max = Math.max(...ratios);
  return (min === max ? min : Math.sqrt(min * max)).toFixed(4);
}

// ─── HTML ─────────────────────────────────────────────────────────────────────
const crypto = require('node:crypto');
const sharedVersion = crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8'))
  .update(fs.readFileSync(path.join(__dirname, 'script.js'), 'utf8'))
  .update(fs.readFileSync(path.join(__dirname, 'webgl-fx.js'), 'utf8'))
  .digest('hex').slice(0, 10);
const archiveVersion = crypto.createHash('sha256')
  .update(['media/archive/archive.js', 'media/archive/archive.css']
    .map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n'))
  .digest('hex').slice(0, 10);

function renderItem(item) {
  const url = `https://www.instagram.com/p/${item.shortcode}/`;
  const slide = item.slide ? `, slide ${item.slide}` : '';
  const label = `${item.alt} (${item.isVideo ? 'video' : 'image'}${slide}, ${item.date})`
    .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  const badge = item.isVideo ? '\n          <span class="ig-play" aria-hidden="true"></span>' : '';
  const media = `<img src="${item.poster}" alt="${label}" width="${item.width}" height="${item.height}" decoding="async" loading="lazy" data-base="${item.base}" data-post="${url}"` +
    (item.video ? ` data-video="${item.video}">` : '>');

  // Without a hosted clip there is nothing to open, so the poster links out
  if (item.isVideo && !item.video) {
    return `
        <div class="ig-item" id="study-${item.base}">
          <a href="${url}" target="_blank" rel="noopener noreferrer">${media}</a>${badge}
        </div>`;
  }

  return `
        <div class="ig-item" id="study-${item.base}">
          ${media}${badge}
          <noscript><a href="${url}" aria-label="Open on Instagram — ${label}"></a></noscript>
        </div>`;
}

function buildPage(items) {
  const years = [...new Set(items.map(i => i.date.slice(0, 4)))];

  const span = `${Math.min(...years)}–${Math.max(...years)}`;

  const description = `Small landscapes, oversized characters and flowers that move. Mitchell Craft’s personal studies in 3D, animation and type, collected from Instagram, ${span}.`;
  const ogImage = (items[0] && items[0].poster) || 'https://mitchellcraft.net/media/moncler-x-salehe-bembury/images/bg-01-Moncler_SaleheBembury_FW23_0660_VFX_Retouched.webp';

  const grid = years.map(year => {
    const subset = items.filter(item => item.date.startsWith(year));
    const count = subset.filter(item => item.isVideo).length;
    const rows = packRows(subset).map(row => `
      <div class="ig-row" style="--ratio:${rowRatio(row)}">${row.map(renderItem).join('')}
      </div>`).join('');
    return `
    <section class="archive-year" aria-labelledby="year-${year}">
      <h2 id="year-${year}" tabindex="-1">${year}<span>${subset.length} items · ${count} videos</span></h2>
      <div class="ig-grid">${rows}
      </div>
    </section>`;
  }).join('');
  const jumpLinks = years.map(year => `<a href="#year-${year}">${year}</a>`).join('');
  const options = years.map(year => `<option value="year-${year}">${year}</option>`).join('');

  const archiveSchema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Personal studies — Mitchell Craft',
    description,
    url: 'https://mitchellcraft.net/archive',
    author: { '@type': 'Person', '@id': 'https://mitchellcraft.net/#person', name: 'Mitchell Craft', url: 'https://mitchellcraft.net/' },
    mainEntity: { '@type': 'ImageGallery', name: 'Personal studies', numberOfItems: items.length }
  }, null, 2).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark">
  <title>Personal studies — Mitchell Craft</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="https://mitchellcraft.net/archive">
  <meta property="og:title" content="Personal studies — Mitchell Craft">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://mitchellcraft.net/archive">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="stylesheet" href="style.css?v=${sharedVersion}">
  <link rel="stylesheet" href="media/archive/archive.css?v=${archiveVersion}">
  <script type="application/ld+json">
${archiveSchema}
  </script>
</head>
<body id="archive-top" class="archive-page">

  <!-- Desktop Navigation -->
  <nav class="nav-desktop" aria-label="Main">
    <a class="wordmark" href="/">Mitchell Craft</a>
    <ul>
      <li><a href="work.html">Work</a></li>
      <li><a href="about.html">About</a></li>
      <li><a href="/archive" class="nav-active" aria-current="page">Archive</a></li>
    </ul>
  </nav>

  <!-- Mobile Header -->
  <header class="mobile-header">
    <a href="/" class="mobile-site-name">Mitchell Craft</a>
    <button class="burger" id="burger" aria-label="Toggle menu" aria-expanded="false" aria-controls="mobileMenu">
      <span></span>
      <span></span>
      <span></span>
    </button>
  </header>

  <!-- Mobile Menu -->
  <nav class="mobile-menu" id="mobileMenu" aria-label="Mobile">
    <ul>
      <li><a href="work.html">Work</a></li>
      <li><a href="about.html">About</a></li>
      <li><a href="/archive" aria-current="page">Archive</a></li>
    </ul>
  </nav>

  <main>
    <header class="archive-intro">
      <p>${span} <span aria-hidden="true">/</span> <a href="https://www.instagram.com/murchellcruft/" target="_blank" rel="noopener noreferrer">@murchellcruft ↗</a></p>
      <h1>Personal studies</h1>
      <p>Small landscapes, oversized characters and flowers that move. A decade of experiments in 3D, animation and type, collected from Instagram.</p>
      ${require('./content/studies.cjs').strip(true)}
      <details id="field">
        <summary>How I built the flower field</summary>
        <div class="field-study">
          <figure><img src="media/flower-field/specimens.webp" alt="Eight flowers with different blooms, stems and side buds" width="2000" height="1000" loading="lazy">
          <figcaption>Eight Blender models, each with a painted texture.</figcaption></figure>
          <div>
            <p>I started with the bend of a single stem. A bud leaning to one side changes the shape of a flower even at a distance. I made eight variations in Blender and repeated them across the field.</p>
            <p>In the browser, Three.js draws the nearest flowers in detail and uses simpler meshes farther away. A moving focus plane passes through the field as the camera circles it.</p>
            <p>The flowers fade in from black. If you prefer reduced motion, the field waits for you to press Play.</p>
            <a href="/">Visit the field →</a>
          </div>
        </div>
      </details>
    </header>

    <div class="archive-tools">
      <div class="archive-filter" role="group" aria-label="Show media" hidden>
        <button type="button" aria-pressed="true" data-show="all">All</button>
        <button type="button" aria-pressed="false" data-show="videos">Videos</button>
      </div>
      <nav class="archive-years" aria-label="Jump to year">${jumpLinks}</nav>
      <select class="archive-jump" aria-label="Jump to year" hidden>
        ${options}
      </select>
      <a class="archive-top" href="#archive-top" aria-label="Back to top">Top ↑</a>
    </div>
    <a class="archive-skip" href="#archive-end">Skip the gallery</a>
${grid}
    <a id="archive-end" href="#archive-top">Back to top ↑</a>
  </main>

  <!-- Footer -->
  <footer class="site-footer" id="contact">
    <a href="mailto:mitchell.a.craft@gmail.com">mitchell.a.craft@gmail.com</a>
    <a href="https://www.linkedin.com/in/mitchell-c-1a5757141/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a href="https://github.com/g4ztop" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a href="https://www.instagram.com/murchellcruft/" target="_blank" rel="noopener noreferrer">Instagram</a>
    <a href="#archive-top">Back to top ↑</a>
  </footer>

  <script src="media/archive/archive.js?v=${archiveVersion}"></script>
  <script src="script.js?v=${sharedVersion}"></script>
</body>
</html>
`;
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function refreshIndex(existing) {
  if (!fs.existsSync(ARCHIVE)) {
    console.error(`Archive not found: ${ARCHIVE}`);
    process.exit(1);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let slots = scanArchive();

  // instagram-curation.json is written by the curate tool (see curate.js).
  // Removed items always drop out; IG_KEEP_ONLY also drops anything unmarked.
  const curationFile = path.join(__dirname, 'instagram-curation.json');
  if (fs.existsSync(curationFile)) {
    const curation = JSON.parse(fs.readFileSync(curationFile, 'utf8'));
    const remove = new Set(curation.remove || []);
    const keep = new Set(curation.keep || []);
    const before = slots.length;
    slots = slots.filter(s => !remove.has(s.base));
    if (process.env.IG_KEEP_ONLY && keep.size) {
      slots = slots.filter(s => keep.has(s.base));
    }
    console.log(`curation: ${before} → ${slots.length} items (${remove.size} removed, ${keep.size} kept)`);
  }
  console.log(`${slots.length} media items (${slots.filter(s => s.isVideo).length} video) — video mode: ${VIDEO_MODE}, ${JOBS} jobs`);

  let lastTick = 0;
  const items = await pool(slots, buildItem, (done, total) => {
    if (done === total || done - lastTick >= 25) {
      lastTick = done;
      process.stdout.write(`  ${done}/${total}\r`);
    }
  });

  items.sort((a, b) => b.base.localeCompare(a.base));
  const labels = new Map(existing.map(({ base, alt }) => [base, alt]));
  const updated = items.map(item => ({ ...item, alt: labels.get(item.base) || '' }));
  if (!updated.length) throw new Error('No items to publish');
  fs.writeFileSync(MANIFEST, JSON.stringify(updated.map(publicItem), null, 2), 'utf8');
  fs.writeFileSync(ITEMS, '[\n  ' + updated.map(item => JSON.stringify(item)).join(',\n  ') + '\n]\n');
  return updated;
}

(async () => {
  const existing = JSON.parse(fs.readFileSync(ITEMS, 'utf8'));
  const items = ARCHIVE ? await refreshIndex(existing) : existing;
  const missing = items.filter(item => !item.alt.trim());
  if (missing.length) throw new Error(`Add descriptions for ${missing.length} new items to ${ITEMS} and rerun without IG_ARCHIVE.`);
  fs.writeFileSync(path.join(__dirname, 'archive.html'), buildPage(items.map(publicItem)), 'utf8');
  console.log(`✓  archive.html — ${items.length} labeled items`);
})();
