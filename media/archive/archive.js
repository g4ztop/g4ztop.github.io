(() => {
  const tools = document.querySelector('.archive-tools');
  const filter = tools.querySelector('.archive-filter');
  const jump = tools.querySelector('.archive-jump');
  const links = [...tools.querySelectorAll('.archive-years a')];
  const headings = links.map(link => document.getElementById(link.hash.slice(1)));
  const images = [...document.querySelectorAll('.ig-item')].filter(tile => !tile.querySelector('.ig-play'));
  const url = new URL(location.href);
  let active = -1;

  function currentYear() {
    const threshold = tools.getBoundingClientRect().bottom + 10;
    for (let i = headings.length - 1; i > 0; i--) {
      if (headings[i].getBoundingClientRect().top <= threshold) return i;
    }
    return 0;
  }

  function updateYear() {
    const index = currentYear();
    if (index === active) return;
    links[active]?.removeAttribute('aria-current');
    links[index].setAttribute('aria-current', 'location');
    jump.value = headings[index].id;
    active = index;
  }

  function setFilter(videos) {
    document.body.classList.toggle('videos-only', videos);
    for (const tile of images) tile.hidden = videos;
    for (const button of filter.children) {
      button.setAttribute('aria-pressed', String((button.dataset.show === 'videos') === videos));
    }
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
    if (inGallery) next.hash = heading.id;
    if (location.protocol !== 'file:') history.replaceState(history.state, '', next);
    if (inGallery) heading.scrollIntoView({ behavior: 'instant' });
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
  setFilter(url.searchParams.get('media') === 'videos');
  jump.hidden = false;
  filter.hidden = false;
  tools.classList.add('ready');
  updateYear();
  addEventListener('scroll', updateYear, { passive: true });
  addEventListener('resize', updateYear);
})();
