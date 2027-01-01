(() => {
  const tools = document.querySelector('.archive-tools');
  if (!tools) return;
  const filter = tools.querySelector('.archive-filter');
  const jump = tools.querySelector('.archive-jump');
  const links = [...tools.querySelectorAll('.archive-years a')];
  const sections = [...document.querySelectorAll('.archive-year')];
  const headings = links.map(link => document.getElementById(link.hash.slice(1)));
  const images = [...document.querySelectorAll('.ig-item')].filter(tile => !tile.querySelector('.ig-play'));
  const url = new URL(location.href);
  let active = -1;
  let rafId = 0;

  // Store default year counts so toggling Videos / All stays exact
  sections.forEach(section => {
    const span = section.querySelector('h2 span');
    if (span) span.dataset.allText = span.textContent;
  });

  function visibleIndices() {
    return headings.map((h, i) => (h && !h.closest('[hidden]') ? i : -1)).filter(i => i >= 0);
  }

  function currentYear() {
    const visible = visibleIndices();
    if (!visible.length) return 0;
    const threshold = tools.getBoundingClientRect().bottom + 10;
    for (let k = visible.length - 1; k > 0; k--) {
      const idx = visible[k];
      if (headings[idx].getBoundingClientRect().top <= threshold) return idx;
    }
    return visible[0];
  }

  function updateYear() {
    rafId = 0;
    const index = currentYear();
    if (index === active) return;
    links[active]?.removeAttribute('aria-current');
    links[index]?.setAttribute('aria-current', 'location');
    if (headings[index]) jump.value = headings[index].id;
    active = index;
  }

  function scheduleUpdate() {
    if (!rafId) rafId = requestAnimationFrame(updateYear);
  }

  function setFilter(videos) {
    document.body.classList.toggle('videos-only', videos);
    for (const tile of images) tile.hidden = videos;

    sections.forEach((section, i) => {
      const videoCount = section.querySelectorAll('.ig-item:not([hidden])').length;
      const isEmpty = videos && videoCount === 0;
      section.hidden = isEmpty;
      if (links[i]) links[i].hidden = isEmpty;
      const opt = jump.options[i];
      if (opt) opt.hidden = isEmpty;
      const span = section.querySelector('h2 span');
      if (span) {
        span.textContent = videos
          ? `${videoCount} ${videoCount === 1 ? 'video' : 'videos'}`
          : (span.dataset.allText || span.textContent);
      }
    });

    for (const button of filter.children) {
      button.setAttribute('aria-pressed', String((button.dataset.show === 'videos') === videos));
    }
    active = -1;
  }

  filter.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const videos = button.dataset.show === 'videos';
    const heading = headings[currentYear()];
    const inGallery = document.querySelector('.archive-intro').getBoundingClientRect().bottom <= 0;
    setFilter(videos);
    const next = new URL(location.href);
    if (videos) next.searchParams.set('media', 'videos');
    else next.searchParams.delete('media');
    const targetHeading = (heading && !heading.closest('[hidden]')) ? heading : headings[currentYear()];
    if (inGallery && targetHeading) next.hash = targetHeading.id;
    if (location.protocol !== 'file:') history.replaceState(history.state, '', next);
    if (inGallery && targetHeading) targetHeading.scrollIntoView({ behavior: 'instant' });
    updateYear();
  });

  jump.addEventListener('change', () => {
    if (jump.value) location.hash = jump.value;
  });

  // A browser can restore an earlier year jump without reloading this document.
  addEventListener('popstate', () => {
    setFilter(new URL(location.href).searchParams.get('media') === 'videos');
    updateYear();
  });
  const revealStudy = () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.id === 'field') target.open = true;
    if (target?.classList.contains('ig-item') && target.hidden) {
      setFilter(false);
      const next = new URL(location.href);
      next.searchParams.delete('media');
      history.replaceState(history.state, '', next);
    }
    if (target?.id === 'field' || target?.classList.contains('ig-item')) target.scrollIntoView();
  };
  addEventListener('hashchange', revealStudy);
  setFilter(url.searchParams.get('media') === 'videos');
  jump.hidden = false;
  filter.hidden = false;
  tools.classList.add('ready');
  revealStudy();
  updateYear();
  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate, { passive: true });
})();
