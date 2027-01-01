const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const projects = require('./content/projects.json');
const media = require('./tools/portfolio/media.json');

const base = 'https://mitchellcraft.net/';
const email = 'mitchell.a.craft@gmail.com';
const lastMod = '2027-01-01';
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const write = (file, data) => fs.writeFileSync(path.join(__dirname, file), data.replace(/[ \t]+$/gm, '').trimEnd() + '\n');
const assetVersion = crypto.createHash('sha256').update(read('style.css')).update(read('script.js'))
  .update(read('webgl-fx.js')).digest('hex').slice(0, 10);
const number = n => String(n).padStart(2, '0');
const person = { '@type': 'Person', '@id': base + '#person', name: 'Mitchell Craft', url: base };
const dimCache = new Map();

function readImageDimensions(filePath) {
  if (dimCache.has(filePath)) return dimCache.get(filePath);
  let dims = null;
  try {
    const buf = fs.readFileSync(filePath);
    if (buf.length >= 24 && buf.toString('ascii', 0, 8) === '\x89PNG\r\n\x1a\n') {
      dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (buf.length >= 10 && (buf.toString('ascii', 0, 6) === 'GIF87a' || buf.toString('ascii', 0, 6) === 'GIF89a')) {
      dims = { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    } else if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buf.length >= 30) {
        const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        dims = { width: w, height: h };
      } else if (chunk === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
        const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
        const w = 1 + (((b1 & 0x3f) << 8) | b0);
        const h = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
        dims = { width: w, height: h };
      } else if (chunk === 'VP8 ' && buf.length >= 30 && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
        const w = buf.readUInt16LE(26) & 0x3fff;
        const h = buf.readUInt16LE(28) & 0x3fff;
        dims = { width: w, height: h };
      }
    } else if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 4 < buf.length) {
        if (buf[offset] !== 0xff) { offset++; continue; }
        while (offset < buf.length && buf[offset] === 0xff) offset++;
        if (offset >= buf.length) break;
        const marker = buf[offset++];
        if (marker === 0xd9 || marker === 0xda) break;
        if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue;
        if (offset + 2 > buf.length) break;
        const len = buf.readUInt16BE(offset);
        const isSof = (marker >= 0xc0 && marker <= 0xc3) ||
                      (marker >= 0xc5 && marker <= 0xc7) ||
                      (marker >= 0xc9 && marker <= 0xcb) ||
                      (marker >= 0xcd && marker <= 0xcf);
        if (isSof && offset + 7 < buf.length) {
          const h = buf.readUInt16BE(offset + 3);
          const w = buf.readUInt16BE(offset + 5);
          dims = { width: w, height: h };
          break;
        }
        offset += len;
      }
    }
  } catch (_) {
    dims = null;
  }
  dimCache.set(filePath, dims);
  return dims;
}

function imgDimAttrs(relSrc) {
  if (!relSrc || /^https?:\/\//i.test(relSrc)) return '';
  const clean = relSrc.replace(/^\.\.\//, '').replace(/^\//, '');
  const dims = readImageDimensions(path.join(__dirname, clean));
  return dims && dims.width > 0 && dims.height > 0
    ? ` width="${dims.width}" height="${dims.height}"`
    : '';
}

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

const html = escapeHtml;
function shell({ route, title, description, image, imageAlt, schema, body }) {
  const work = route === 'work.html';
  const links = `<ul>
      <li><a href="/work.html"${work ? ' class="nav-active" aria-current="page"' : ''}>Work</a></li>
      <li><a href="/about.html">About</a></li>
      <li><a href="/archive">Archive</a></li>
    </ul>`;
  const imageFile = path.join(__dirname, image);
  const ogDims = readImageDimensions(imageFile);
  const imageUrl = base + image + '?v=' + crypto.createHash('sha256').update(fs.readFileSync(imageFile)).digest('hex').slice(0,10);
  if (schema.image) schema.image = imageUrl;
  const document = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${html(title)}</title>
  <meta name="description" content="${html(description)}">
  <link rel="canonical" href="${base + route}">
  <meta property="og:title" content="${html(title)}">
  <meta property="og:description" content="${html(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${base + route}">
  <meta property="og:image" content="${imageUrl}">${ogDims ? `\n  <meta property="og:image:width" content="${ogDims.width}">\n  <meta property="og:image:height" content="${ogDims.height}">` : ''}${imageAlt ? `\n  <meta property="og:image:alt" content="${html(imageAlt)}">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="preload" href="/media/flower-field/fonts/SpaceGrotesk-Variable.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="/style.css?v=${assetVersion}">
  <script type="application/ld+json">
${JSON.stringify({'@context':'https://schema.org', ...schema}, null, 2).replace(/</g, '\\u003c')}
  </script>
</head>
<body id="top" class="${work ? 'work-page' : 'project-page'}">
  <a class="skip-work" href="#media">Skip to ${work ? 'work' : 'media'}</a>
  <a class="skip-work" href="#contact">Skip to contact</a>
  <nav class="nav-desktop" aria-label="Main">
    <a class="wordmark" href="/">Mitchell Craft</a>
    ${links}
  </nav>
  <header class="mobile-header">
    <a class="mobile-site-name" href="/">Mitchell Craft</a>
    <button class="burger" id="burger" aria-label="Toggle menu" aria-expanded="false" aria-controls="mobileMenu">
      <span></span><span></span><span></span>
    </button>
  </header>
  <nav class="mobile-menu" id="mobileMenu" aria-label="Mobile">${links}</nav>
  <main>
${body}
  </main>
  <footer class="site-footer" id="contact">
    <a href="mailto:${email}">${email}</a>
    <a href="https://www.linkedin.com/in/mitchell-c-1a5757141/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a href="https://github.com/g4ztop" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a href="https://www.instagram.com/murchellcruft/" target="_blank" rel="noopener noreferrer">Instagram</a>
    <a href="#top">Back to top ↑</a>
  </footer>
  <script src="/script.js?v=${assetVersion}"></script>${work ? `\n  <script src="/webgl-fx.js?v=${assetVersion}"></script>` : ''}
</body>
</html>`;
  // Keep assets relative for the local review workshop and static mirrors.
  return document.replace(/(src|poster|href)="\/(media\/|style\.css|script\.js|webgl-fx\.js|work\.html|about\.html)/g,
    (_, attr, file) => attr + '="' + (work ? '' : '../') + file);
}

function card(project, index) {
  const { small, large, width, height, version } = media[project.card];
  const size = index < 2 ? '50vw' : index < 6 ? '25vw' : '33vw';
  const tracks = (project.tracks || []).join(' ');

  return `      <article class="card" data-review-id="card-${project.slug}" data-tracks="${html(tracks)}">
        <a href="projects/${project.slug}.html">
          <div class="card-img">
            <img src="${small}?v=${version}" srcset="${small}?v=${version} 640w, ${large}?v=${version} 1280w" sizes="(max-width:600px) 100vw, (max-width:900px) 50vw, ${size}"
              width="${width}" height="${height}" alt="" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
          </div>
          <div class="card-info">
            <p class="card-meta">${html(project.role)} · ${html(project.year)}</p>
            <h3>${html(project.title)} <span aria-hidden="true">→</span></h3>
            <p>${html(project.cardSub)}</p>
          </div>
        </a>
      </article>`;
}

function workPage() {
  const cards = projects.map(card);
  const title = 'Selected Work — Mitchell Craft';
  const description = 'Selected projects by Mitchell Craft, from YouTube Effect Maker and Blender tools for games to runway installations for Miu Miu and Elena Velez.';
  return shell({
    route: 'work.html', title, description, image: 'media/portfolio/work-social.jpg',
    imageAlt: 'Selected work collage from Mitchell Craft’s portfolio',
    schema: { '@type':'CollectionPage', name:title, description, url:base + 'work.html', author:person,
      mainEntity: { '@type':'ItemList', numberOfItems: projects.length, itemListElement: projects.map((p,i) =>
        ({ '@type':'ListItem', position:i+1, name:p.title, url:base+'projects/'+p.slug+'.html' })) } },
    body: `    <header class="work-intro" data-review-id="home-hero">
      <h1 id="selected-work-title">Selected work</h1>
      <div class="work-bio">
        <a href="mailto:${email}">Email me ↗</a>
        <a href="/about.html">About &amp; Résumé →</a>
      </div>
    </header>
    <div class="work-filters" role="group" aria-label="Filter projects by discipline" hidden>
      <button type="button" class="work-filter-btn" data-track="all" aria-pressed="true">All (${projects.length})</button>
      <button type="button" class="work-filter-btn" data-track="ai" aria-pressed="false">AI &amp; Tools</button>
      <button type="button" class="work-filter-btn" data-track="games" aria-pressed="false">Games &amp; Real-Time</button>
      <button type="button" class="work-filter-btn" data-track="vfx" aria-pressed="false">VFX &amp; Fashion</button>
    </div>
    <section class="collection" id="media" aria-labelledby="selected-work-title" data-review-id="selected-work">
      <h2 class="visually-hidden">Projects</h2>
      <p class="filter-count" aria-live="polite"></p>
      <div class="work-grid">
${cards.slice(0,6).join('\n')}
      </div>
    </section>
    <section class="collection" data-review-id="more-work" aria-labelledby="more-work-title">
      <div class="section-heading"><h2 id="more-work-title">More work</h2></div>
      <div class="work-grid more">
${cards.slice(6).join('\n')}
      </div>
    </section>
    <section class="practice" data-review-id="current-practice" aria-labelledby="practice-title">
      <div class="section-heading"><h2 id="practice-title">Personal studies</h2><a href="/archive">Archive →</a></div>
      ${require('./content/studies.cjs').strip()}
    </section>`
  });
}

function references(links) {
  if (!links?.length) return '';
  return `<div class="proj-links">${links.map(({label,url}) => {
    const remote = url.startsWith('https://');
    return `<a href="${html(url)}"${remote ? ' target="_blank" rel="noopener noreferrer"' : ''}>${html(label)} ${remote ? '↗' : '→'}</a>`;
  }).join('\n      ')}</div>`;
}

function figure({src, caption, category, alt, focus, link}, hero = false) {
  const video = /\.(webm|mp4)$/i.test(src);
  const info = media[src];
  let tag;
  let badgeClass = 'tpl-cat';
  if (video) {
    if (!info?.poster) throw Error('Missing poster for ' + src);
    const { poster, width, height, silent } = info;
    const track = poster.replace('/posters/', '/captions/').replace('.webp','.vtt');
    const hasVtt = fs.existsSync(path.join(__dirname, track));
    const cc = hasVtt
      ? `<track kind="captions" srclang="en" label="English" src="/${track}" default>` : '';
    const aria = `Video: ${caption}`;
    tag = `<video src="/${src}" poster="/${poster}" width="${width}" height="${height}" aria-label="${html(aria)}" playsinline muted controls preload="none">${cc}</video>`;
    if (silent) {
      category = 'Silent';
    } else if (hasVtt) {
      category = category || 'Audio · CC';
      badgeClass = 'tpl-cat audio-badge';
    } else {
      category = category || 'Sound';
      badgeClass = 'tpl-cat audio-badge';
    }
  } else {
    const imgAlt = alt || (caption.includes(' · ') ? caption.split(' · ').slice(1).join(' · ') : caption);
    tag = `<img src="/${src}" alt="${html(imgAlt)}"${imgDimAttrs(src)} ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
  }
  const markers = focus === 'jump'
    ? '<span class="jump-marker takeoff" aria-hidden="true">1</span><span class="jump-marker landing" aria-hidden="true">2</span>' : '';
  return `<figure class="${hero ? 'proj-hero' : 'gallery-item'}">
        <div class="${hero ? 'hero-frame' : 'media-frame'}${focus ? ' focus-' + focus : ''}">${tag}${markers}</div>
        <figcaption class="media-caption">${html(caption)}${category ? `<span class="${badgeClass}">${html(category)}</span>` : ''}</figcaption>${link ? references([link]) : ''}
      </figure>`;
}

function gallery({id, title, detail, layout = '', items, steps, links}, p) {
  const heading = `<header><h2 id="${id}-title">${html(title)}</h2><p>${html(detail)}</p></header>`;
  if (steps) {
    return `<section id="${id}" class="study" aria-labelledby="${id}-title">${heading}
      <ol class="handoff">${steps.map(([name, task]) => `<li><h3>${html(name)}</h3>${html(task)}</li>`).join('')}</ol>
    </section>`;
  }
  const grid = list => `<div class="proj-gallery count-${list.length}">
      ${list.map(item => figure(item)).join('\n      ')}
      </div>`;
  if (layout.startsWith('disclosure')) {
    return `<details class="study ${layout}" id="${id}"><summary>${html(title)}</summary>
      <p>${html(detail)}</p>${grid(items)}</details>`;
  }
  const content = layout === 'templates'
    ? `${grid(p.templates.slice(0,4))}
       <details><summary>Explore the other ${p.templates.length - 4 + p.otherTemplates.split(' · ').length} templates</summary>
        ${grid(p.templates.slice(4))}
        <p>${html(p.otherTemplates)}</p>
       </details>`
    : grid(items);
  return `<section id="${id}" class="study ${layout}" aria-labelledby="${id}-title">
      ${heading}
      ${content}
      ${references(links)}
    </section>`;
}

function films(p) {
  if (!p.youtube) return '';
  return `<section class="study" id="film" aria-labelledby="film-title">
      <header><h2 id="film-title">${p.youtube.length > 1 ? 'Films' : 'Watch the film'}</h2></header>
      <div class="proj-gallery count-${p.youtube.length}">
        ${p.youtube.map(id => {
          const match = p.links.find(l => l.url.includes(id));
          const label = match ? match.label : p.title;
          const watchUrl = match ? match.url : `https://www.youtube.com/watch?v=${id}`;
          const src = `https://www.youtube.com/embed/${id}?playsinline=1&amp;rel=0&amp;enablejsapi=1&amp;origin=${encodeURIComponent(new URL(base).origin)}${p.youtubeStart ? '&amp;start=' + p.youtubeStart : ''}`;
          return `<figure class="gallery-item"><div class="media-frame film">
            <iframe src="${src}" title="${html(p.title + ' · ' + label)}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
          </div><figcaption class="media-caption">${html(label)}<a class="film-fallback" href="${html(watchUrl)}" target="_blank" rel="noopener noreferrer">YouTube ↗</a></figcaption></figure>`;
        }).join('\n        ')}
      </div>
    </section>`;
}

function projectPage(p, index) {
  const route = 'projects/' + p.slug + '.html';
  const image = media[p.card].social;
  const name = [p.title, p.subtitle].filter(Boolean).join(' — ');
  const docTitle = (p.pageTitle || name) + ' — Mitchell Craft';
  const sections = p.sections.map(section =>
    (section.id === p.filmBefore ? films(p) + '\n    ' : '') + gallery(section, p));
  if (!p.filmBefore) sections.push(films(p));
  const jump = p.jump || [];
  const previous = projects.at(index-1);
  const next = projects[(index+1) % projects.length];
  const credits = {
    Role: p.role,
    Team: p.team,
    Company: p.company,
    Client: p.client,
    Production: p.production,
    Collaborator: p.collaborator,
    Director: p.director,
    Studio: p.studio,
    Venue: p.venue,
    Exhibition: p.exhibition,
    Recognition: p.recognition
  };
  const dateCreated = p.schemaDate || (/^\d{4}$/.test(p.year) ? p.year : undefined);
  const embeddedIds = new Set(p.youtube || []);
  const noteLinks = (p.links || []).filter(l => ![...embeddedIds].some(id => l.url.includes(id)));
  const heroSquare = p.heroLayout === 'square' ? ' square-hero' : '';
  const quickLink = p.slug === 'megan' ? references([p.links[0]]) : '';
  return shell({route, title: docTitle, description: p.metaDescription, image,
    imageAlt: `${p.title} — ${p.cardSub}`,
    schema: { '@type':'CreativeWork', name, url:base+route, description:p.metaDescription, image:base+image,
      creator:person, dateCreated, keywords:p.tags.join(', ') },
    body: `    <header class="project-head" data-review-id="case-overview">
      <div class="project-line"><a href="/work.html#media">← Work</a><span>${number(index+1)} / ${number(projects.length)}</span></div>
      <div class="project-titles">
        <div><p class="index-label">${html(p.year)} <span> / </span> ${html(p.role)}</p>
        <h1>${html(p.title)}</h1>${p.subtitle ? `<p class="subtitle">${html(p.subtitle)}</p>` : ''}</div>
        <p class="case-deck">${html(p.lead)}</p>
      </div>
      ${jump.length ? `<nav class="jump-links" aria-label="In this project">${jump.map(label=>`<a href="#${label.toLowerCase()}">${html(({Building:'Building in the game', Making:'Make with AI'})[label] || label)} ↓</a>`).join('')}</nav>` : ''}
    </header>
    <div id="media" class="feature${heroSquare}">
      ${figure(p.hero, true)}
      ${quickLink}
    </div>
    <div class="project-notes">
      <dl>${Object.entries(credits).filter(([,v])=>v).map(([key,value])=>`<div><dt>${key}</dt><dd>${html(value)}</dd></div>`).join('')}</dl>
      <div>${p.text.split('\n\n').map(t=>`<p>${html(t)}</p>`).join('\n      ')}
      ${references(noteLinks)}</div>
    </div>
    ${sections.join('\n    ')}
    <nav class="proj-nav" aria-label="Other projects">
      <a href="${previous.slug}.html"><span>← Previous</span>${html(previous.title)}</a>
      <a href="mailto:${email}">Contact Mitchell ↗</a>
      <a href="${next.slug}.html"><span>Next →</span>${html(next.title)}</a>
    </nav>`
  });
}

for (const [i,p] of projects.entries()) write('projects/'+p.slug+'.html', projectPage(p,i));
write('work.html', workPage());

// Sync shared asset version across static pages.
for (const file of ['about.html','404.html','archive.html']) {
  const before = read(file);
  const after = before.replace(/(href|src)="(\/?(?:style\.css|script\.js))(\?v=[^"]*)?"/g,
    (_, attr, asset) => `${attr}="${asset}?v=${assetVersion}"`);
  if (after !== before) write(file, after);
}
const routes = ['', 'work.html', 'about.html', 'archive', ...projects.map(p=>'projects/'+p.slug+'.html')];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(r=>`  <url><loc>${base+r}</loc><lastmod>${lastMod}</lastmod></url>`).join('\n')}
</urlset>`);
console.log('Generated Work and '+projects.length+' case studies (v=' + assetVersion + ').');
