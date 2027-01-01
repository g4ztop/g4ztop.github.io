document.addEventListener('DOMContentLoaded', () => {

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ─── Work discipline filter ─────────────────────────────────────
  const filterBar = document.querySelector('.work-filters');
  if (filterBar) {
    filterBar.hidden = false;
    const buttons = [...filterBar.querySelectorAll('button[data-track]')];
    const cards = [...document.querySelectorAll('.collection .card')];
    const [primary, more] = document.querySelectorAll('.collection .work-grid');
    const originalGrid = new Map(cards.map(card => [card, card.parentElement]));
    const leads = {ai: ['effectmaker', 'ai-art-control', 'procedural'], games: ['voidclimber', 'hometopia', '1000deaths'], vfx: ['miumiu', 'moncler', 'megan']};
    const applyTrack = (track, updateUrl = false) => {
      const filtered = track !== 'all';
      for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset.track === track));
      primary.classList.toggle('filtered', filtered);
      more.closest('.collection').hidden = filtered;
      // Reorder the actual links so keyboard and screen reader order match the grid.
      const priority = (leads[track] || []).map(slug => cards.find(c => c.dataset.reviewId === 'card-' + slug));
      for (const card of new Set([...priority.filter(Boolean), ...cards])) {
        card.hidden = filtered && !card.dataset.tracks.split(' ').includes(track);
        const anchor = card.querySelector('a');
        anchor.search = filtered ? '?track=' + track : '';
        (filtered ? primary : originalGrid.get(card)).append(card);
      }
      document.querySelector('.filter-count').textContent = cards.filter(c => !c.hidden).length + ' projects';
      if (updateUrl && location.protocol !== 'file:') {
        const next = new URL(location.href);
        if (filtered) next.searchParams.set('track', track);
        else next.searchParams.delete('track');
        next.hash = '';
        history.replaceState(history.state, '', next);
      }
    };

    filterBar.addEventListener('click', e => {
      const btn = e.target.closest('button[data-track]');
      if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
      applyTrack(btn.dataset.track, true);
    });

    const initial = new URL(location.href).searchParams.get('track');
    if (initial && buttons.some(b => b.dataset.track === initial)) {
      applyTrack(initial, false);
    }
  }

  const track = new URL(location.href).searchParams.get('track');
  if (document.body.classList.contains('project-page') && ['games', 'ai', 'vfx'].includes(track)) {
    document.querySelectorAll('a[href$="work.html"], .project-line a').forEach(link => {
      link.search = '?track=' + track;
    });
  }
  // Preserve old deep links after moving the drill study.
  if (location.pathname.endsWith('/ai-art-control.html') && location.hash === '#topoform') {
    location.replace('procedural.html' + location.search + '#topoform');
  }

  // ─── YouTube origin sync for localhost/staging previews ─────────
  const films = document.querySelectorAll('main iframe[src^="https://www.youtube.com/embed/"]');
  if (location.protocol.startsWith('http')) {
    for (const film of films) {
      try {
        const u = new URL(film.src);
        if (u.searchParams.get('origin') !== location.origin) {
          u.searchParams.set('origin', location.origin);
          film.src = u.toString();
        }
      } catch (_) {}
    }
  }

  // Start with native poster controls. Playing, scrolling or leaving a clip
  // never opts a visitor into another video, even after closing the viewer.
  const players = [...document.querySelectorAll('main video')];
  function pauseVideos(except) {
    // Send the command only to the embedded players, never the new lightbox.
    for (const film of films) {
      film.contentWindow?.postMessage(JSON.stringify({event: 'command', func: 'pauseVideo', args: []}), 'https://www.youtube.com');
    }
    for (const video of players) if (video !== except && !video.paused) video.pause();
  }
  for (const video of players) {
    // Avoid showing an empty timeline over the still while preload is off.
    const play = document.createElement('button');
    play.className = 'play-clip';
    play.type = 'button';
    play.setAttribute('aria-label', 'Play ' + video.getAttribute('aria-label'));
    play.innerHTML = '<span aria-hidden="true">▶</span>';
    video.controls = false;
    video.after(play);
    play.addEventListener('click', () => {
      video.controls = true;
      play.hidden = true;
      video.focus({preventScroll: true});
      video.play().catch(() => { video.controls = true; });
    });
    video.addEventListener('play', () => {
      play.hidden = true;
      video.controls = true;
      pauseVideos(video);
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) document.querySelectorAll('video').forEach(video => video.pause());
  });
  if ('IntersectionObserver' in window) {
    const visible = new IntersectionObserver(entries => {
      for (const entry of entries) if (!entry.isIntersecting) entry.target.pause();
    });
    players.forEach(video => visible.observe(video));
  }

  // Generic progressive-enhancement compare slider with direct pointer drag.
  document.querySelectorAll('.compare').forEach(section => {
    const range = section.querySelector('input[type="range"]');
    if (!range) return;
    range.parentElement.hidden = false;
    section.classList.add('interactive');
    const update = () => {
      section.style.setProperty('--reveal', range.value + '%');
      range.setAttribute('aria-valuetext', range.value + '% of the second study');
    };
    range.addEventListener('input', update);
    const gallery = section.querySelector('.proj-gallery');
    if (gallery) {
      let dragging = false;
      const setFromPointer = e => {
        const rect = gallery.getBoundingClientRect();
        const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
        range.value = String(pct);
        update();
      };
      gallery.addEventListener('pointerdown', e => {
        dragging = true;
        gallery.setPointerCapture?.(e.pointerId);
        setFromPointer(e);
      });
      gallery.addEventListener('pointermove', e => { if (dragging) setFromPointer(e); });
      gallery.addEventListener('pointerup', () => { dragging = false; });
      gallery.addEventListener('pointercancel', () => { dragging = false; });
    }
    update();
  });

  // ─── Image error fallback marker ────────────────────────────────
  document.querySelectorAll('.card-img img, .proj-hero img, .proj-gallery img, .ig-item img').forEach(img => {
    img.addEventListener('error', () => img.classList.add('image-unavailable'));
  });

  // ─── Mobile burger menu ─────────────────────────────────────────
  const burger     = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  let closeMobileMenu = () => {};

  if (burger && mobileMenu) {
    const setMenu = isOpen => {
      burger.classList.toggle('open', isOpen);
      mobileMenu.classList.toggle('open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      burger.setAttribute('aria-controls', 'mobileMenu');
      mobileMenu.inert = !isOpen;
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    };
    closeMobileMenu = () => setMenu(false);
    setMenu(false);
    document.body.classList.add('menu-ready');
    burger.addEventListener('click', () => {
      setMenu(!burger.classList.contains('open'));
    });

    // Close menu when a link is tapped
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        setMenu(false);
      });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && burger.classList.contains('open')) { setMenu(false); burger.focus(); }
    });
  }

  // ─── Gallery lightbox ───────────────────────────────────────────
  const allMedia = Array.from(
    document.querySelectorAll(
      '.proj-hero img, .proj-hero video, .proj-gallery img, .proj-gallery video, .proj-gallery iframe, .ig-item img'
    )
  );

  if (allMedia.length) {
    let galleryMedia = allMedia;
    const overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Media viewer');
    overlay.hidden = true;
    overlay.innerHTML = `
      <button class="lightbox-close" type="button" aria-label="Close">&times;</button>
      <button class="lightbox-nav lightbox-prev" type="button" aria-label="Previous">&#8592;</button>
      <div class="lightbox-stage"></div>
      <button class="lightbox-nav lightbox-next" type="button" aria-label="Next">&#8594;</button>
      <div class="lightbox-count"></div>
      <a class="lightbox-link" target="_blank" rel="noopener noreferrer" hidden>View on Instagram &#8599;</a>`;
    document.body.appendChild(overlay);

    const stage  = overlay.querySelector('.lightbox-stage');
    const count  = overlay.querySelector('.lightbox-count');
    const link   = overlay.querySelector('.lightbox-link');
    let single;
    let current  = 0;
    let lastFocus = null;

    // Preserve the selected shot without playing audio during gallery navigation.
    const embedSrc = src => {
      const url = new URL(src, location.href);
      url.searchParams.set('autoplay', '0');
      url.searchParams.set('rel', '0');
      url.searchParams.delete('mute');
      if (location.protocol.startsWith('http')) url.searchParams.set('origin', location.origin);
      return url.toString();
    };

    const buildMedia = source => {
      const tag = source.tagName.toLowerCase();

      if (tag === 'video') {
        const video = source.cloneNode(true);
        video.muted = source.muted;
        video.preload = 'none';
        video.controls = true;
        video.autoplay = false;
        video.loop = false;
        video.playsInline = true;
        return video;
      }

      if (tag === 'iframe') {
        const frame = document.createElement('div');
        frame.className = 'lightbox-frame';
        const embed = document.createElement('iframe');
        embed.src = embedSrc(source.src);
        embed.title = source.title || 'Video';
        embed.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        embed.allowFullscreen = true;
        frame.appendChild(embed);
        return frame;
      }

      // Archive posters stand in for a video; play that instead of the still
      if (source.dataset.video) {
        const video = document.createElement('video');
        video.src = source.dataset.video;
        video.setAttribute('aria-label', source.alt);
        video.autoplay = !reducedMotion.matches && !navigator.connection?.saveData;
        video.preload = 'none';
        video.muted = true;
        video.poster = source.currentSrc || source.src;
        video.controls = true;
        video.loop = false;
        video.playsInline = true;
        return video;
      }

      const img = document.createElement('img');
      img.src = source.currentSrc || source.src;
      img.alt = source.alt || '';
      return img;
    };

    const show = i => {
      current = (i + galleryMedia.length) % galleryMedia.length;
      const source = galleryMedia[current];
      stage.replaceChildren(buildMedia(source));
      overlay.setAttribute('aria-label', source.alt || source.title || source.getAttribute('aria-label') || 'Media viewer');
      count.textContent = single ? '' : `${current + 1} / ${galleryMedia.length}`;

      // Archive items carry the post they came from
      const post = source.dataset.post;
      link.hidden = !post;
      if (post) link.href = post;
    };

    const backgroundNodes = () => document.querySelectorAll('body > nav, body > main, body > footer, body > .mobile-header, body > .skip-work');

    // Build the navigation list from the current filter.
    const open = (source, trigger) => {
      closeMobileMenu();
      galleryMedia = allMedia.filter(el => !el.closest('[hidden], details:not([open])'));
      single = galleryMedia.length < 2;
      overlay.querySelectorAll('.lightbox-nav').forEach(btn => { btn.hidden = single; });
      lastFocus = trigger;
      pauseVideos();
      show(galleryMedia.indexOf(source));
      overlay.hidden = false;
      document.body.classList.add('lightbox-open');
      backgroundNodes().forEach(el => { el.inert = true; });
      overlay.querySelector('.lightbox-close').focus();
    };

    const close = () => {
      overlay.hidden = true;
      document.body.classList.remove('lightbox-open');
      backgroundNodes().forEach(el => { el.inert = false; });
      if (mobileMenu) mobileMenu.inert = !mobileMenu.classList.contains('open');
      stage.replaceChildren();
      if (lastFocus) lastFocus.focus({preventScroll:true});
    };

    allMedia.forEach(el => {
      // A clipped figure may be entirely invisible. Keep both controls outside it.
      if (el.closest('.compare.interactive')) {
        const section = el.closest('.compare');
        const index = [...section.querySelectorAll('.proj-gallery img')].indexOf(el);
        const button = section.querySelectorAll('.compare-control button')[index];
        if (button) {
          button.setAttribute('aria-label', 'Expand ' + button.textContent.trim() + ' ' + el.alt);
          button.addEventListener('click', () => open(el, button));
        }
        return;
      }
      if (['iframe', 'video'].includes(el.tagName.toLowerCase())) {
        // An iframe swallows its own clicks, so give embeds an expand button
        const button = document.createElement('button');
        button.className = 'expand-media';
        button.type = 'button';
        button.setAttribute('aria-label', 'Expand ' + (el.title || el.getAttribute('aria-label') || 'video'));
        button.innerHTML = '&#10530;';
        button.addEventListener('click', () => open(el, button));
        (el.closest('figure') || el.parentNode).appendChild(button);
        return;
      }
      el.classList.add('zoomable');
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `Expand ${el.alt || 'media'}`);
      el.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(el, el); }
      });
      el.addEventListener('click', () => open(el, el));
    });

    overlay.addEventListener('click', e => {
      if (e.target.closest('.lightbox-next')) show(current + 1);
      else if (e.target.closest('.lightbox-prev')) show(current - 1);
      else if (e.target.closest('.lightbox-close')) close();
      else if (!e.target.closest('.lightbox-stage, .lightbox-link, .lightbox-count')) close();
    });

    document.addEventListener('keydown', e => {
      if (overlay.hidden) return;
      if (e.key === 'Tab') {
        const focusable = [...overlay.querySelectorAll('button, a, video[controls], iframe')].filter(el => !el.hidden && el.getClientRects().length);
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if (e.key === 'Escape') close();
      else if (e.target.matches('video')) return;
      else if (e.key === 'ArrowRight' && !single) show(current + 1);
      else if (e.key === 'ArrowLeft' && !single) show(current - 1);
    });
  }

});
