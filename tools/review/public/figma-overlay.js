(() => {
  if (window.__fgRevMounted) return;
  window.__fgRevMounted = true;

  const normalizePage = p => {
    let clean = p.replace(/^\/__preview/, '') || '/';
    if (clean === '/') return '/index.html';
    if (clean === '/archive') return '/archive.html';
    return clean;
  };
  const currentPage = normalizePage(location.pathname);

  let mode = 'browse'; // 'browse' | 'comment' | 'edit'
  let token = '';
  let brief = null;
  let state = { version: 1, comments: [], answers: {} };
  let hoveredEl = null;
  let activePopover = null;
  let editingEl = null;
  let editingOrigText = '';
  let drawerOpen = false;
  let pinsHidden = false;

  const style = document.createElement('style');
  style.textContent = `
    .fg-rev-ui, .fg-rev-ui * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif; }
    .fg-rev-bar {
      position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 2147483647;
      display: flex; align-items: center; gap: 4px; padding: 6px;
      background: rgba(16, 17, 16, 0.92); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255,255,255,0.16); border-radius: 999px;
      box-shadow: 0 10px 36px rgba(0,0,0,0.55); color: #f5f5f2;
    }
    .fg-rev-btn {
      appearance: none; border: none; background: transparent; color: #c7cac4;
      font-size: 13px; font-weight: 500; padding: 8px 13px; border-radius: 999px;
      cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;
      transition: background .15s, color .15s;
    }
    .fg-rev-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
    .fg-rev-btn[data-active="true"] { background: #d5edbd; color: #111811; font-weight: 600; }
    .fg-rev-kbd { font-size: 10px; opacity: 0.65; border: 1px solid currentColor; border-radius: 4px; padding: 1px 4px; line-height: 1.1; }
    .fg-rev-sep { width: 1px; height: 18px; background: rgba(255,255,255,0.15); margin: 0 2px; }
    .fg-rev-hover {
      position: fixed; pointer-events: none; z-index: 2147483644;
      border: 2px solid #d5edbd; background: rgba(213, 237, 189, 0.08); border-radius: 4px;
      transition: all 60ms ease;
    }
    .fg-rev-hover.edit-mode { border-color: #93c5fd; background: rgba(147, 197, 253, 0.1); }
    html.fg-rev-mode-comment * { cursor: crosshair !important; }
    html.fg-rev-mode-edit * { cursor: text !important; }
    html.fg-rev-mode-comment .fg-rev-ui *, html.fg-rev-mode-edit .fg-rev-ui * { cursor: auto !important; }
    html.fg-rev-mode-comment .fg-rev-ui button, html.fg-rev-mode-edit .fg-rev-ui button { cursor: pointer !important; }
    .fg-rev-pin {
      position: fixed; z-index: 2147483645; width: 28px; height: 28px; border-radius: 50% 50% 50% 4px;
      background: #d5edbd; color: #111811; border: 2px solid #111811;
      box-shadow: 0 3px 12px rgba(0,0,0,0.5); font-size: 11px; font-weight: 700;
      display: grid; place-items: center; cursor: pointer !important; transform: translate(-4px, -24px);
      transition: transform .12s ease;
    }
    .fg-rev-pin:hover { transform: translate(-4px, -26px) scale(1.1); }
    .fg-rev-pin.edit-pin { background: #93c5fd; color: #0f172a; }
    .fg-rev-pop {
      position: fixed; z-index: 2147483647; width: 320px; max-width: calc(100vw - 24px);
      background: #141514; color: #f5f5f2; border: 1px solid rgba(255,255,255,0.18);
      border-radius: 12px; padding: 12px; box-shadow: 0 16px 48px rgba(0,0,0,0.65);
    }
    .fg-rev-pop-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 11px; color: #a3a8a0; }
    .fg-rev-quote { font-size: 12px; color: #c7cac4; background: rgba(255,255,255,0.05); padding: 6px 8px; border-radius: 6px; margin-bottom: 8px; max-height: 54px; overflow: hidden; text-overflow: ellipsis; }
    .fg-rev-textarea {
      width: 100%; min-height: 76px; resize: vertical; background: #0c0d0c; color: #fff;
      border: 1px solid rgba(255,255,255,0.18); border-radius: 8px; padding: 8px 10px;
      font-size: 13px; line-height: 1.45; outline: none;
    }
    .fg-rev-textarea:focus { border-color: #d5edbd; }
    .fg-rev-actions { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-top: 8px; }
    .fg-rev-select { background: #0c0d0c; color: #d5d8d2; border: 1px solid rgba(255,255,255,0.18); border-radius: 6px; padding: 5px 8px; font-size: 12px; }
    .fg-rev-primary { background: #d5edbd; color: #111811; border: none; border-radius: 7px; padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer; }
    .fg-rev-ghost { background: transparent; color: #a3a8a0; border: 1px solid rgba(255,255,255,0.15); border-radius: 7px; padding: 5px 10px; font-size: 12px; cursor: pointer; }
    .fg-rev-ghost:hover { color: #fff; border-color: rgba(255,255,255,0.35); }
    .fg-rev-drawer {
      position: fixed; top: 0; right: 0; bottom: 0; width: 360px; max-width: 92vw; z-index: 2147483646;
      background: rgba(16, 17, 16, 0.96); backdrop-filter: blur(18px);
      border-left: 1px solid rgba(255,255,255,0.14); color: #f5f5f2;
      display: flex; flex-direction: column; transform: translateX(100%); transition: transform .2s ease;
    }
    .fg-rev-drawer.open { transform: translateX(0); }
    .fg-rev-drawer-head { padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .fg-rev-drawer-body { flex: 1; overflow-y: auto; padding: 12px 16px 84px; display: flex; flex-direction: column; gap: 10px; }
    .fg-rev-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 10px 12px; font-size: 13px; }
    .fg-rev-card-meta { display: flex; justify-content: space-between; font-size: 11px; color: #9aa097; margin-bottom: 6px; }
    .fg-rev-card-text { color: #f0f2ee; white-space: pre-wrap; line-height: 1.45; }
    .fg-rev-pages { width: 100%; background: #0c0d0c; color: #f5f5f2; border: 1px solid rgba(255,255,255,0.16); border-radius: 8px; padding: 7px 10px; font-size: 12px; }
    .fg-rev-edit-ring { outline: 2px solid #93c5fd !important; outline-offset: 4px !important; border-radius: 4px; background: rgba(147, 197, 253, 0.08) !important; }
    .fg-rev-edit-bar {
      position: fixed; z-index: 2147483647; display: flex; align-items: center; gap: 6px; padding: 6px 8px;
      background: #141514; border: 1px solid #93c5fd; border-radius: 999px; box-shadow: 0 8px 28px rgba(0,0,0,0.6);
    }
    .fg-rev-toast {
      position: fixed; top: 16px; left: 50%; transform: translateX(-50%); z-index: 2147483647;
      background: #141514; color: #d5edbd; border: 1px solid rgba(213,237,189,0.4);
      padding: 8px 14px; border-radius: 999px; font-size: 12px; font-weight: 500;
      box-shadow: 0 8px 24px rgba(0,0,0,0.5); opacity: 0; pointer-events: none; transition: opacity .2s;
    }
    .fg-rev-toast.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.className = 'fg-rev-ui';
  document.body.appendChild(root);

  const hoverBox = document.createElement('div');
  hoverBox.className = 'fg-rev-hover';
  hoverBox.hidden = true;
  root.appendChild(hoverBox);

  const pinLayer = document.createElement('div');
  root.appendChild(pinLayer);

  const toast = document.createElement('div');
  toast.className = 'fg-rev-toast';
  root.appendChild(toast);
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  const bar = document.createElement('div');
  bar.className = 'fg-rev-bar';
  bar.innerHTML = `
    <button type="button" class="fg-rev-btn" data-mode="browse" data-active="true">Browse <span class="fg-rev-kbd">Esc</span></button>
    <button type="button" class="fg-rev-btn" data-mode="comment">Comment <span class="fg-rev-kbd">C</span></button>
    <button type="button" class="fg-rev-btn" data-mode="edit">Edit text <span class="fg-rev-kbd">E</span></button>
    <span class="fg-rev-sep"></span>
    <button type="button" class="fg-rev-btn" data-action="pins">Hide pins</button>
    <button type="button" class="fg-rev-btn" data-action="drawer">Notes <span id="fg-rev-count">(0)</span></button>
  `;
  root.appendChild(bar);

  const drawer = document.createElement('aside');
  drawer.className = 'fg-rev-drawer';
  drawer.innerHTML = `
    <div class="fg-rev-drawer-head">
      <strong style="font-size:13px;">Portfolio Notes</strong>
      <div style="display:flex;gap:6px;">
        <a class="fg-rev-ghost" href="/api/export" style="text-decoration:none;">Export .md</a>
        <button type="button" class="fg-rev-ghost" data-action="close-drawer">✕</button>
      </div>
    </div>
    <div style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.1);">
      <select class="fg-rev-pages" id="fg-rev-page-jump" aria-label="Jump to page"></select>
    </div>
    <div class="fg-rev-drawer-body" id="fg-rev-list"></div>
  `;
  root.appendChild(drawer);

  function selectorFor(el) {
    const parts = [];
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      if (node.id) { parts.unshift('#' + CSS.escape(node.id)); break; }
      if (node.dataset?.reviewId) { parts.unshift(`[data-review-id="${CSS.escape(node.dataset.reviewId)}"]`); break; }
      const siblings = [...node.parentElement.children].filter(s => s.tagName === node.tagName);
      parts.unshift(node.tagName.toLowerCase() + (siblings.length > 1 ? `:nth-of-type(${siblings.indexOf(node) + 1})` : ''));
    }
    return parts.join(' > ');
  }

  function pickCandidate(target, forEdit) {
    if (!(target instanceof Element) || target.closest('.fg-rev-ui')) return null;
    if (forEdit) {
      return target.closest('h1,h2,h3,h4,p,figcaption,dd,dt,li,summary,a,button') || null;
    }
    return target.closest('.card,.gallery-item,.proj-hero,.cv-item,.study,h1,h2,h3,p,nav,a,section,header,footer,main') || target;
  }

  function setMode(next) {
    if (editingEl && next !== 'edit') finishInlineEdit(false);
    closePopover();
    mode = next;
    document.documentElement.classList.toggle('fg-rev-mode-comment', mode === 'comment');
    document.documentElement.classList.toggle('fg-rev-mode-edit', mode === 'edit');
    bar.querySelectorAll('[data-mode]').forEach(b => {
      b.dataset.active = String(b.dataset.mode === mode);
    });
    hoverBox.hidden = true;
    hoverBox.classList.toggle('edit-mode', mode === 'edit');
  }

  function closePopover() {
    if (activePopover) { activePopover.remove(); activePopover = null; }
  }

  async function api(route, method = 'GET', payload) {
    const opts = { method, headers: {} };
    if (method !== 'GET') {
      opts.headers['Content-Type'] = 'application/json';
      opts.headers['X-Review-Token'] = token;
      opts.body = JSON.stringify(payload);
    }
    const res = await fetch(route, opts);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || 'Request failed');
    }
    return res.json();
  }

  function pageComments() {
    return (state.comments || []).filter(c => c.page === currentPage && c.status !== 'archived');
  }

  function renderPins() {
    pinLayer.innerHTML = '';
    const openComments = pageComments().filter(c => c.status === 'open');
    const allOpen = (state.comments || []).filter(c => c.status === 'open');
    const countEl = document.getElementById('fg-rev-count');
    if (countEl) countEl.textContent = `(${openComments.length}/${allOpen.length})`;

    if (pinsHidden) return;
    openComments.forEach((c, idx) => {
      let target = null;
      if (c.anchor?.selector) {
        try { target = document.querySelector(c.anchor.selector); } catch {}
      }
      if (!target) return;
      const r = target.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width || !r.height) return;
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'fg-rev-pin' + (c.category === 'correction' ? ' edit-pin' : '');
      pin.textContent = String(idx + 1);
      pin.title = c.text.slice(0, 120);
      pin.style.left = Math.max(8, Math.min(innerWidth - 36, r.left + 12)) + 'px';
      pin.style.top = Math.max(32, Math.min(innerHeight - 64, r.top + 12)) + 'px';
      pin.addEventListener('click', e => {
        e.stopPropagation();
        openExistingComment(c, parseInt(pin.style.left, 10), parseInt(pin.style.top, 10));
      });
      pinLayer.appendChild(pin);
    });
  }

  function renderDrawer() {
    const list = document.getElementById('fg-rev-list');
    if (!list) return;
    const items = pageComments();
    const otherCount = (state.comments || []).filter(c => c.page !== currentPage && c.status === 'open').length;
    if (!items.length) {
      list.innerHTML = `<div style="color:#8f958c;font-size:13px;padding:12px 0;">No notes on this page yet. Press <strong>C</strong> to drop a pin or <strong>E</strong> to edit text inline.${otherCount ? `<br><br>${otherCount} open note(s) on other pages.` : ''}</div>`;
      return;
    }
    list.innerHTML = '';
    items.forEach((c, idx) => {
      const card = document.createElement('div');
      card.className = 'fg-rev-card';
      card.innerHTML = `
        <div class="fg-rev-card-meta">
          <span>#${idx + 1} · ${c.category} · ${c.status}</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="fg-rev-ghost" data-act="toggle" style="padding:2px 7px;font-size:11px;">${c.status === 'open' ? 'Resolve' : 'Reopen'}</button>
            <button type="button" class="fg-rev-ghost" data-act="archive" style="padding:2px 7px;font-size:11px;">Archive</button>
          </div>
        </div>
        ${c.anchor?.quote ? `<div class="fg-rev-quote">${c.anchor.quote.slice(0, 140).replace(/</g, '&lt;')}</div>` : ''}
        <div class="fg-rev-card-text"></div>
      `;
      card.querySelector('.fg-rev-card-text').textContent = c.text;
      card.querySelector('[data-act="toggle"]').addEventListener('click', async () => {
        await updateComment(c.id, { status: c.status === 'open' ? 'resolved' : 'open' });
      });
      card.querySelector('[data-act="archive"]').addEventListener('click', async () => {
        await updateComment(c.id, { status: 'archived' });
      });
      card.addEventListener('click', e => {
        if (e.target.closest('button') || !c.anchor?.selector) return;
        try {
          const el = document.querySelector(c.anchor.selector);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch {}
      });
      list.appendChild(card);
    });
  }

  async function updateComment(id, patch) {
    const updated = await api('/api/comments/' + id, 'PATCH', patch);
    const idx = state.comments.findIndex(c => c.id === id);
    if (idx >= 0) state.comments[idx] = updated;
    renderPins();
    renderDrawer();
    showToast('Updated note');
  }

  function positionPop(pop, x, y) {
    const left = Math.max(12, Math.min(innerWidth - 332, x + 12));
    const top = Math.max(12, Math.min(innerHeight - 250, y + 12));
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  function openNewComment(el, x, y) {
    closePopover();
    const quote = (el.innerText || el.getAttribute('alt') || '').trim().replace(/\s+/g, ' ').slice(0, 220);
    const selector = selectorFor(el);
    const pop = document.createElement('div');
    pop.className = 'fg-rev-pop';
    pop.innerHTML = `
      <div class="fg-rev-pop-head">
        <span>New pin · ${el.tagName.toLowerCase()}</span>
        <button type="button" class="fg-rev-ghost" data-close style="padding:2px 6px;">✕</button>
      </div>
      ${quote ? `<div class="fg-rev-quote"></div>` : ''}
      <textarea class="fg-rev-textarea" placeholder="Leave a comment… (Cmd+Enter to save)"></textarea>
      <div class="fg-rev-actions">
        <select class="fg-rev-select">
          <option value="design">Design</option>
          <option value="correction">Copy / Fix</option>
          <option value="asset">Asset / Media</option>
          <option value="context">Context</option>
        </select>
        <div style="display:flex;gap:6px;">
          <button type="button" class="fg-rev-ghost" data-close>Cancel</button>
          <button type="button" class="fg-rev-primary" data-save>Post</button>
        </div>
      </div>
    `;
    if (quote) pop.querySelector('.fg-rev-quote').textContent = quote;
    root.appendChild(pop);
    positionPop(pop, x, y);
    activePopover = pop;

    const ta = pop.querySelector('textarea');
    const sel = pop.querySelector('select');
    ta.focus();

    const save = async () => {
      const text = ta.value.trim();
      if (!text) return;
      try {
        const created = await api('/api/comments', 'POST', {
          page: currentPage,
          text,
          category: sel.value,
          anchor: {
            selector,
            quote,
            label: el.tagName.toLowerCase(),
            viewportWidth: innerWidth,
            scrollRatio: document.documentElement.scrollHeight ? scrollY / document.documentElement.scrollHeight : 0,
          },
        });
        state.comments.push(created);
        closePopover();
        renderPins();
        renderDrawer();
        showToast('Comment saved');
      } catch (err) {
        showToast(err.message);
      }
    };

    pop.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closePopover));
    pop.querySelector('[data-save]').addEventListener('click', save);
    ta.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); save(); }
      if (e.key === 'Escape') { e.preventDefault(); closePopover(); }
    });
  }

  function openExistingComment(c, x, y) {
    closePopover();
    const pop = document.createElement('div');
    pop.className = 'fg-rev-pop';
    pop.innerHTML = `
      <div class="fg-rev-pop-head">
        <span>${c.category} · ${c.status}</span>
        <button type="button" class="fg-rev-ghost" data-close style="padding:2px 6px;">✕</button>
      </div>
      ${c.anchor?.quote ? `<div class="fg-rev-quote"></div>` : ''}
      <textarea class="fg-rev-textarea"></textarea>
      <div class="fg-rev-actions">
        <button type="button" class="fg-rev-ghost" data-resolve>Resolve</button>
        <div style="display:flex;gap:6px;">
          <button type="button" class="fg-rev-ghost" data-archive>Archive</button>
          <button type="button" class="fg-rev-primary" data-save>Save</button>
        </div>
      </div>
    `;
    if (c.anchor?.quote) pop.querySelector('.fg-rev-quote').textContent = c.anchor.quote;
    const ta = pop.querySelector('textarea');
    ta.value = c.text;
    root.appendChild(pop);
    positionPop(pop, x, y);
    activePopover = pop;

    pop.querySelector('[data-close]').addEventListener('click', closePopover);
    pop.querySelector('[data-save]').addEventListener('click', async () => {
      if (!ta.value.trim()) return;
      await updateComment(c.id, { text: ta.value.trim() });
      closePopover();
    });
    pop.querySelector('[data-resolve]').addEventListener('click', async () => {
      await updateComment(c.id, { status: 'resolved' });
      closePopover();
    });
    pop.querySelector('[data-archive]').addEventListener('click', async () => {
      await updateComment(c.id, { status: 'archived' });
      closePopover();
    });
  }

  let editBar = null;
  function startInlineEdit(el) {
    if (editingEl === el) return;
    if (editingEl) finishInlineEdit(false);
    editingEl = el;
    editingOrigText = el.innerText;
    el.contentEditable = 'true';
    el.classList.add('fg-rev-edit-ring');
    el.focus();

    editBar = document.createElement('div');
    editBar.className = 'fg-rev-edit-bar';
    editBar.innerHTML = `
      <span style="font-size:11px;color:#93c5fd;padding:0 6px;">Editing text</span>
      <button type="button" class="fg-rev-ghost" data-cancel style="padding:4px 9px;">Revert</button>
      <button type="button" class="fg-rev-primary" data-save style="padding:4px 10px;background:#93c5fd;color:#0f172a;">Save edit</button>
    `;
    const r = el.getBoundingClientRect();
    editBar.style.left = Math.max(12, Math.min(innerWidth - 240, r.left)) + 'px';
    editBar.style.top = Math.max(12, r.top - 44) + 'px';
    root.appendChild(editBar);

    editBar.querySelector('[data-cancel]').addEventListener('click', () => finishInlineEdit(false));
    editBar.querySelector('[data-save]').addEventListener('click', () => finishInlineEdit(true));
  }

  async function finishInlineEdit(save) {
    if (!editingEl) return;
    const el = editingEl;
    const before = editingOrigText.trim();
    const after = el.innerText.trim();
    el.contentEditable = 'false';
    el.classList.remove('fg-rev-edit-ring');
    if (editBar) { editBar.remove(); editBar = null; }
    editingEl = null;

    if (!save) {
      el.innerText = editingOrigText;
      return;
    }
    if (before === after) {
      showToast('No text change');
      return;
    }
    try {
      const created = await api('/api/comments', 'POST', {
        page: currentPage,
        text: `TEXT EDIT:\nBefore: ${before}\nAfter: ${after}`,
        category: 'correction',
        anchor: {
          selector: selectorFor(el),
          quote: before.slice(0, 220),
          label: `Text edit (${el.tagName.toLowerCase()})`,
          viewportWidth: innerWidth,
          scrollRatio: document.documentElement.scrollHeight ? scrollY / document.documentElement.scrollHeight : 0,
        },
      });
      state.comments.push(created);
      renderPins();
      renderDrawer();
      showToast('Text edit saved');
    } catch (err) {
      showToast(err.message);
    }
  }

  bar.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.mode) setMode(btn.dataset.mode);
    if (btn.dataset.action === 'pins') {
      pinsHidden = !pinsHidden;
      btn.textContent = pinsHidden ? 'Show pins' : 'Hide pins';
      renderPins();
    }
    if (btn.dataset.action === 'drawer') {
      drawerOpen = !drawerOpen;
      drawer.classList.toggle('open', drawerOpen);
    }
  });
  drawer.querySelector('[data-action="close-drawer"]').addEventListener('click', () => {
    drawerOpen = false;
    drawer.classList.remove('open');
  });

  document.addEventListener('mousemove', e => {
    if (mode === 'browse' || activePopover || editingEl) { hoverBox.hidden = true; return; }
    const el = pickCandidate(e.target, mode === 'edit');
    hoveredEl = el;
    if (!el) { hoverBox.hidden = true; return; }
    const r = el.getBoundingClientRect();
    hoverBox.hidden = false;
    Object.assign(hoverBox.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  }, true);

  document.addEventListener('click', e => {
    if (e.target.closest('.fg-rev-ui')) return;
    if (mode === 'browse') return;
    if (editingEl && editingEl.contains(e.target)) return;
    const el = pickCandidate(e.target, mode === 'edit');
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    if (mode === 'comment') openNewComment(el, e.clientX, e.clientY);
    else if (mode === 'edit') startInlineEdit(el);
  }, true);

  document.addEventListener('keydown', e => {
    if (e.target.closest('textarea, input, select') || e.target.isContentEditable) {
      if (e.key === 'Escape' && editingEl) finishInlineEdit(false);
      return;
    }
    if (e.key === 'Escape') setMode('browse');
    else if (e.key.toLowerCase() === 'c' && !e.metaKey && !e.ctrlKey) setMode(mode === 'comment' ? 'browse' : 'comment');
    else if (e.key.toLowerCase() === 'e' && !e.metaKey && !e.ctrlKey) setMode(mode === 'edit' ? 'browse' : 'edit');
  });

  window.addEventListener('scroll', renderPins, { passive: true });
  window.addEventListener('resize', renderPins);

  (async () => {
    try {
      const data = await api('/api/bootstrap');
      token = data.token;
      brief = data.brief;
      state = data.state;

      const jump = document.getElementById('fg-rev-page-jump');
      if (jump && brief?.pages) {
        jump.innerHTML = brief.pages.map(p =>
          `<option value="${p.path}" ${p.path === currentPage ? 'selected' : ''}>${p.group} — ${p.title}</option>`
        ).join('');
        jump.addEventListener('change', () => { location.href = jump.value; });
      }
      renderPins();
      renderDrawer();
    } catch (err) {
      console.error('Review overlay bootstrap failed:', err);
    }
  })();
})();
