document.addEventListener('DOMContentLoaded', () => {

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Start with native poster controls. Playing, scrolling or leaving a clip
  // never opts a visitor into another video, even after closing the viewer.
  const players = [...document.querySelectorAll('main video')];
  const films = document.querySelectorAll('main iframe[src^="https://www.youtube.com/embed/"]');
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

  // Without scripting both images remain fully visible.
  const range = document.querySelector('#wind-slider');
  if (range) {
    const section = range.closest('.compare');
    range.parentElement.hidden = false;
    section.classList.add('interactive');
    const update = () => {
      section.style.setProperty('--reveal', range.value + '%');
      range.setAttribute('aria-valuetext', range.value + '% of the second study');
    };
    range.addEventListener('input', update);
    update();
  }

  // ─── Lazy-load images ───────────────────────────────────────────
  const images = document.querySelectorAll('.card-img img, .proj-hero img, .proj-gallery img, .ig-item img');

  const imgObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.addEventListener('load', () => img.classList.add('loaded'));
      img.addEventListener('error', () => {
        img.classList.add('image-unavailable');
      });
      // Trigger load (src already set in HTML; this handles cached images too)
      if (img.complete && img.naturalWidth) {
        img.classList.add('loaded');
      }
      imgObserver.unobserve(img);
    });
  }, { rootMargin: '200px' });

  images.forEach(img => imgObserver.observe(img));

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
      <button class="lightbox-close" aria-label="Close">&times;</button>
      <button class="lightbox-nav lightbox-prev" aria-label="Previous">&#8592;</button>
      <div class="lightbox-stage"></div>
      <button class="lightbox-nav lightbox-next" aria-label="Next">&#8594;</button>
      <div class="lightbox-count"></div>
      <a class="lightbox-link" target="_blank" rel="noopener" hidden>View on Instagram &#8599;</a>`;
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

    // Build the navigation list from the current filter.
    const open = (source, trigger) => {
      galleryMedia = allMedia.filter(el => !el.closest('[hidden]'));
      single = galleryMedia.length < 2;
      overlay.querySelectorAll('.lightbox-nav').forEach(btn => { btn.hidden = single; });
      lastFocus = trigger;
      pauseVideos();
      show(galleryMedia.indexOf(source));
      overlay.hidden = false;
      document.body.classList.add('lightbox-open');
      document.querySelectorAll('body > nav:not(.mobile-menu), body > main, body > footer, body > .mobile-header, body > .skip-work').forEach(el => { el.inert = true; });
      overlay.querySelector('.lightbox-close').focus();
    };

    const close = () => {
      overlay.hidden = true;
      document.body.classList.remove('lightbox-open');
      document.querySelectorAll('body > nav:not(.mobile-menu), body > main, body > footer, body > .mobile-header, body > .skip-work').forEach(el => { el.inert = false; });
      stage.replaceChildren();
      if (lastFocus) lastFocus.focus({preventScroll:true});
    };

    allMedia.forEach(el => {
      // A clipped figure may be entirely invisible. Keep both controls outside it.
      if (el.closest('.compare.interactive')) {
        const section = el.closest('.compare');
        const index = [...section.querySelectorAll('.proj-gallery img')].indexOf(el);
        const button = section.querySelectorAll('.compare-control button')[index];
        button.setAttribute('aria-label', 'Expand ' + button.textContent.trim() + ' ' + el.alt);
        button.addEventListener('click', () => open(el, button));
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
      else if (!e.target.closest('.lightbox-stage')) close();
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

  // ─── Mobile burger menu ─────────────────────────────────────────
  const burger     = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (burger && mobileMenu) {
    const setMenu = isOpen => {
      burger.classList.toggle('open', isOpen);
      mobileMenu.classList.toggle('open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      burger.setAttribute('aria-controls', 'mobileMenu');
      mobileMenu.inert = !isOpen;
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    };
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

});
