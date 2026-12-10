// Main overlay panel: full-chrome theme slots (header/subbar/row/footer), 1-col & 2-col grids, batch dock

const catalogPanel = (() => {
  let rootEl = null;
  let refs = {};
  let isOpen = false;
  let isBatch = false;
  let isSearchOpen = false;
  let rangeMode = false;
  let rangeStart = null;
  let activeTab = '__all__';
  let floorFilter = 'all';
  let searchQuery = '';
  let currentMesId = null;
  let cachedIndex = null;
  let renderedItems = [];
  let renderToken = 0;
  let searchTimer = null;
  const activeFilters = { bm: false, img: false, tts: false, cm: false, mc: false };
  let filterCounts = { bm: 0, img: 0, tts: 0, cm: 0, mc: 0 };
  let anchorSettleToken = 0;
  let anchorUserScrolled = false;
  let userScrolledSinceOpen = false;
  // Where the list was showing when the panel last closed. SillyTavern reports the
  // reading floor from the rendered chat, so once the visible floors are hidden it
  // answers null — this is the only thing left to reopen at the same place.
  let lastTopAnchor = null;
  let lastFocus = null;
  let flagObserver = null;
  let flagObserverCleanupRegistered = false;
  let flagRefreshTimer = 0;
  let flagLastRefresh = 0;
  let flagRefreshPasses = 0;
  let comicWarmRetried = false;
  let bookmarkMap = new Map();
  let floorFlags = new Map();
  let currentChar = { name: '目录', avatarUrl: '' };
  // Where the reader was when the panel opened, plus the chat offset that answer
  // belongs to. Closing the panel without the chat having moved reuses it instead of
  // asking the DOM again (see close()).
  let openedReadingId = null;
  let openedChatTop = null;
  const selectedIds = new Set();
  const rowByMesId = new Map();
  let dockRaf = 0;

  // virtual window state
  let vMode = false;
  let vOffsets = null;
  let vAvg = 66;
  let vGap = 8;
  let vCols = 1;
  let vLines = 0;
  let vStart = -1;
  let vEnd = -1;
  let vScrollRaf = 0;
  const vHeights = new Map();
  const fillers = { top: null, bottom: null };

  const CHUNK_SIZE = 120;
  // Above this many rows only a window is rendered. Below it the whole list stays
  // in the DOM (cheaper to reason about, and small lists do not need it).
  const VIRTUAL_THRESHOLD = 150;
  const V_BUFFER = 6;
  // How many late-decoration passes one open does. Most late marks arrive through their
  // own channels — the chat MutationObserver below, 段评's event, 相册's warm-up — and
  // these passes only cover sources with no event (ST-iPhonie's voiced set, a slow paint
  // wave). Measured cost: ~1ms per pass at 3000 floors (~6ms at 6x throttle), so two is
  // the useful half of "catch it a beat later" without paying for a timer chain.
  const FLAG_REFRESH_PASSES = 2;

  const raf = typeof host.requestAnimationFrame === 'function'
    ? (cb) => host.requestAnimationFrame(cb)
    : (cb) => host.setTimeout(cb, 16);

  function buildDefaultHeaderHtml(theme, prefs, totalCount) {
    const badgeHtml = typeof theme?.renderBadge === 'function' ? theme.renderBadge(currentChar, prefs) : '';
    const isCat = prefs.viewMode !== 'floors';
    return `
      <div class="stc-header-left">
        ${badgeHtml ? `<div class="stc-theme-badge">${badgeHtml}</div>` : ''}
        <div class="stc-seg" role="tablist">
          <button type="button" class="stc-seg-btn ${isCat ? 'is-active' : ''}" data-view="catalog">目录</button>
          <button type="button" class="stc-seg-btn ${!isCat ? 'is-active' : ''}" data-view="floors">楼层</button>
        </div>
        <span class="stc-count-badge" data-ref="count">${totalCount}</span>
      </div>
      <div class="stc-header-right">
        <button type="button" class="stc-icon-btn ${isSearchOpen || searchQuery ? 'is-active' : ''}" data-act="toggle-search" title="搜索">
          <i class="fa-solid fa-magnifying-glass"></i>
        </button>
        <button type="button" class="stc-icon-btn ${isBatch ? 'is-active' : ''}" data-act="toggle-batch" title="多选">
          <i class="fa-solid fa-list-check"></i>
        </button>
        <div class="stc-tool-group" data-ref="toolGroup">
          <div class="stc-tool-extras">
            <button type="button" class="stc-icon-btn" data-tool="density" title="切换形态">
              <i class="fa-solid ${prefs.density === 'compact' ? 'fa-grip-lines' : 'fa-bars-staggered'}"></i>
            </button>
            <button type="button" class="stc-icon-btn" data-tool="sort" title="切换排序">
              <i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i>
            </button>
            <button type="button" class="stc-icon-btn" data-tool="settings" title="设置">
              <i class="fa-solid fa-sliders"></i>
            </button>
            <button type="button" class="stc-icon-btn" data-tool="refresh" title="刷新并检查更新">
              <i class="fa-solid fa-arrows-rotate"></i>
            </button>
          </div>
          <button type="button" class="stc-icon-btn" data-tool="toggle-extras" title="更多工具">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          <button type="button" class="stc-icon-btn" data-act="close" title="关闭">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>
    `;
  }

  function ensureMounted() {
    if (rootEl && doc.body.contains(rootEl)) return rootEl;

    const existing = doc.getElementById(ROOT_ID);
    if (existing) existing.remove();

    rootEl = doc.createElement('div');
    rootEl.id = ROOT_ID;
    stopOverlayBubble(rootEl);

    rootEl.innerHTML = `
      <div class="stc-backdrop" data-act="close"></div>
      <div class="stc-shell" role="dialog" aria-modal="true" tabindex="-1">
        <div class="stc-hero-bg-slot" data-ref="heroSlot"></div>
        <div class="stc-header" data-ref="header"></div>
        <div class="stc-subbar-slot" data-ref="subbarSlot"></div>

        <div class="stc-controls" data-ref="controls">
          <div class="stc-search-row" data-ref="searchRow">
            <div class="stc-search-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" class="stc-search-input" data-ref="search" placeholder="搜索标题、楼层或正文" />
              <button type="button" class="stc-search-clear" data-ref="searchClear" aria-label="清空">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
          <div class="stc-tabs-row" data-ref="tabsRow"></div>
        </div>

        <div class="stc-list" data-ref="list"></div>
        <div class="stc-footer-slot" data-ref="footerSlot"></div>

        <div class="stc-batch-dock" data-ref="batchDock">
          <div class="stc-dock-top">
            <span class="stc-dock-count" data-ref="dockCount" role="status" aria-live="polite">已选 0</span>
            <div class="stc-dock-helpers">
              <button type="button" class="stc-btn stc-btn-xs" data-batch="scope" data-ref="scopeBtn">整章</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="all">全选</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="invert">反选</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="range" data-ref="rangeBtn">连选</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="clear">清空</button>
              <button type="button" class="stc-btn stc-btn-xs stc-btn-primary" data-act="exit-batch">完成</button>
            </div>
          </div>
          <div class="stc-dock-ops">
            <button type="button" class="stc-btn" data-op="tab"><i class="fa-regular fa-folder"></i> 归类</button>
            <button type="button" class="stc-btn" data-op="hide"><i class="fa-regular fa-eye-slash"></i> 隐藏</button>
            <button type="button" class="stc-btn" data-op="show"><i class="fa-regular fa-eye"></i> 显示</button>
            <button type="button" class="stc-btn stc-btn-danger" data-op="delete"><i class="fa-regular fa-trash-can"></i> 删除</button>
          </div>
        </div>

        <div class="stc-drawer-mask" data-ref="drawerMask"></div>
        <div class="stc-drawer" data-ref="drawer"></div>
      </div>
    `;

    refs = {
      heroSlot: rootEl.querySelector('[data-ref="heroSlot"]'),
      header: rootEl.querySelector('[data-ref="header"]'),
      subbarSlot: rootEl.querySelector('[data-ref="subbarSlot"]'),
      controls: rootEl.querySelector('[data-ref="controls"]'),
      searchRow: rootEl.querySelector('[data-ref="searchRow"]'),
      search: rootEl.querySelector('[data-ref="search"]'),
      searchClear: rootEl.querySelector('[data-ref="searchClear"]'),
      tabsRow: rootEl.querySelector('[data-ref="tabsRow"]'),
      list: rootEl.querySelector('[data-ref="list"]'),
      footerSlot: rootEl.querySelector('[data-ref="footerSlot"]'),
      dockCount: rootEl.querySelector('[data-ref="dockCount"]'),
      scopeBtn: rootEl.querySelector('[data-ref="scopeBtn"]'),
      rangeBtn: rootEl.querySelector('[data-ref="rangeBtn"]'),
      drawerMask: rootEl.querySelector('[data-ref="drawerMask"]'),
      drawer: rootEl.querySelector('[data-ref="drawer"]'),
    };

    bindPanelEvents();
    doc.body.appendChild(rootEl);
    addCleanup(() => {
      const node = doc.getElementById(ROOT_ID);
      if (node) node.remove();
      rootEl = null;
      isOpen = false;
    });

    return rootEl;
  }

  function buildChromeCtx() {
    const prefs = store.get();
    const totalItems = renderedItems.length;
    const totalFloors = cachedIndex?.totalFloors || 0;
    const totalWords = (cachedIndex?.catalogItems || []).reduce((acc, it) => acc + (it.charCount || 0), 0);
    const progressPct = totalFloors > 1 && currentMesId != null
      ? Math.min(100, Math.max(0, Math.round(((currentMesId + 1) / totalFloors) * 100)))
      : 0;
    return {
      prefs,
      charMeta: currentChar,
      totalItems,
      totalFloors,
      totalWords,
      progressPct,
      isBatch,
      isSearchOpen: isSearchOpen || searchQuery.length > 0,
    };
  }

  function renderThemeChrome() {
    if (!rootEl) return;
    const prefs = store.get();
    const theme = themeEngine.apply(rootEl, prefs);
    const chromeCtx = buildChromeCtx();

    // Hero slot
    const heroHtml = typeof theme?.renderHero === 'function' ? theme.renderHero(chromeCtx) : '';
    refs.heroSlot.innerHTML = heroHtml || '';
    refs.heroSlot.style.display = heroHtml ? '' : 'none';

    // Header slot (custom or default)
    if (typeof theme?.renderHeader === 'function') {
      const customHeader = theme.renderHeader(chromeCtx);
      refs.header.innerHTML = customHeader || '';
      refs.header.style.display = customHeader ? '' : 'none';
    } else {
      refs.header.style.display = '';
      refs.header.innerHTML = buildDefaultHeaderHtml(theme, prefs, chromeCtx.totalItems);
    }

    // Subbar slot
    const subbarHtml = typeof theme?.renderSubbar === 'function' ? theme.renderSubbar(chromeCtx) : '';
    refs.subbarSlot.innerHTML = subbarHtml || '';
    refs.subbarSlot.style.display = subbarHtml ? '' : 'none';

    // Footer slot
    const footerHtml = typeof theme?.renderFooter === 'function' ? theme.renderFooter(chromeCtx) : '';
    refs.footerSlot.innerHTML = footerHtml || '';
    refs.footerSlot.style.display = footerHtml ? '' : 'none';

    // Grid vs List layout class
    refs.list.classList.toggle('is-grid-2', Boolean(theme?.gridLayout === 2 && prefs.density !== 'compact'));
  }

  function collapseToolbar() {
    const tg = rootEl?.querySelector('[data-ref="toolGroup"]');
    if (!tg) return;
    tg.classList.remove('is-expanded');
    const icon = tg.querySelector('[data-tool="toggle-extras"] i');
    if (icon) icon.className = 'fa-solid fa-chevron-left';
  }

  function openDrawer() {
    collapseToolbar();
    refs.drawer.innerHTML = buildSettingsDrawerHtml(store.get());
    refs.drawerMask.classList.add('is-open');
    refs.drawer.classList.add('is-open');
  }

  function closeDrawer() {
    refs.drawerMask?.classList.remove('is-open');
    refs.drawer?.classList.remove('is-open');
  }

  // Target id arrays are precomputed once per item per render (see prepareItemTargets),
  // so a selection toggle never has to rebuild ranges in the hot path.
  function getItemTargetIds(item) {
    return item.__targets || item.__selfIds || [item.mesId];
  }

  function prepareItemTargets(items, prefs) {
    const chapterScope = prefs.viewMode === 'catalog' && prefs.chapterSelectScope === 'chapter';
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.__selfIds) {
        if (item.endMesId > item.mesId) {
          const ids = [];
          for (let k = item.mesId; k <= item.endMesId; k++) ids.push(k);
          item.__selfIds = ids;
        } else {
          item.__selfIds = [item.mesId];
        }
      }
      if (chapterScope && !item.isToolCall) {
        if (!item.__chapterIds) {
          if (item.chapterEndId > item.chapterStartId) {
            const ids = [];
            for (let k = item.chapterStartId; k <= item.chapterEndId; k++) ids.push(k);
            item.__chapterIds = ids;
          } else {
            item.__chapterIds = item.__selfIds;
          }
        }
        item.__targets = item.__chapterIds;
      } else {
        item.__targets = item.__selfIds;
      }
    }
  }

  function getRowSelectionState(item) {
    const ids = getItemTargetIds(item);
    if (ids.length === 1) return selectedIds.has(ids[0]) ? 'all' : 'none';
    let hits = 0;
    for (let i = 0; i < ids.length; i++) {
      if (selectedIds.has(ids[i])) hits++;
    }
    if (hits === 0) return 'none';
    if (hits === ids.length) return 'all';
    return 'partial';
  }

  function paintRowSelection(row, item) {
    if (!row || !item || !row.isConnected) return;
    const selState = isBatch ? getRowSelectionState(item) : 'none';
    const isStartStr = (isBatch && rangeMode && rangeStart === item.mesId) ? '1' : '0';
    if (row.dataset.selState === selState && row.dataset.isStart === isStartStr) return;

    if (row.dataset.isStart !== isStartStr) {
      row.dataset.isStart = isStartStr;
      row.classList.toggle('is-range-start', isStartStr === '1');
    }

    if (row.dataset.selState !== selState) {
      row.dataset.selState = selState;
      row.classList.toggle('is-selected', selState === 'all');
      row.classList.toggle('is-partial', selState === 'partial');
    }
  }

  function syncDockChrome() {
    if (!rootEl) return;
    const prefs = store.get();
    const isCatalog = prefs.viewMode === 'catalog';

    rootEl.classList.toggle('is-batch', isBatch);
    rootEl.querySelectorAll('[data-act="toggle-batch"]').forEach((b) => b.classList.toggle('is-active', isBatch));
    refs.rangeBtn.classList.toggle('is-active', rangeMode);
    refs.scopeBtn.style.display = isCatalog ? '' : 'none';
    refs.scopeBtn.textContent = prefs.chapterSelectScope === 'chapter' ? '整章' : '单楼';
    refs.scopeBtn.classList.toggle('is-active', prefs.chapterSelectScope === 'chapter');
    const label = `已选 ${selectedIds.size}`;
    if (refs.dockCount.textContent !== label) refs.dockCount.textContent = label;
  }

  function paintAllRows() {
    if (!rootEl) return;
    const kids = refs.list.children;
    for (let i = 0; i < kids.length; i++) {
      const row = kids[i];
      if (!row.classList.contains('stc-row')) continue;
      const item = renderedItems[Number(row.dataset.itemIdx)];
      if (item) paintRowSelection(row, item);
    }
  }

  function scheduleDockSync() {
    if (dockRaf) return;
    dockRaf = raf(() => {
      dockRaf = 0;
      syncDockChrome();
    });
  }

  // only: single-row fast path ({ row, item }) — avoids an O(N) walk on every tap
  function patchSelectionUI(opts = {}) {
    if (!rootEl) return;
    scheduleDockSync();
    if (opts.only) {
      paintRowSelection(opts.only.row, opts.only.item);
      return;
    }
    paintAllRows();
  }

  // Extensions decorate floors asynchronously (and ST lazy-loads old ones), so a
  // single scan at open only sees the tail. Watch the chat for new marks and
  // re-index, otherwise the badges and their counts stay permanently partial.
  const FLAG_MARK_SELECTOR = '[data-sttts-action],[data-sttts-line],[data-sttts-bar],[data-bbi-slot]';

  function isFlagMarkNode(node) {
    if (!node || node.nodeType !== 1) return false;
    try {
      if (node.matches && node.matches(FLAG_MARK_SELECTOR)) return true;
      return Boolean(node.querySelector && node.querySelector(FLAG_MARK_SELECTOR));
    } catch {
      return false;
    }
  }

  function sameFlagMap(a, b) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) {
      const other = b.get(k);
      if (!other) return false;
      // Compare every kind generically: naming image/voice here meant a late 段评
      // mark was treated as "nothing changed" and never repainted.
      for (const kind in v) if (!other[kind]) return false;
      for (const kind in other) if (!v[kind]) return false;
    }
    return true;
  }

  // 相册 keeps its 画卷 directory out of memory until asked. Newer builds answer
  // `ensureScrollWorks()`; ask on open so the marks are there a beat later instead of
  // after the user has opened the album. A `false` answer means "cannot read right now"
  // (drawing in progress, or the last save failed), so it is retried once — never in a
  // loop, and the directory is never cleared. Older builds have nothing to ask; the
  // refresh passes below cover them and the settings line says why comics may be missing.
  function warmUpComicSource() {
    const pending = ensureAlbumLoaded();
    if (!pending) return;
    pending.then((ok) => {
      if (!isOpen || lifecycle.disposed) return;
      if (ok) {
        invalidateComicCache();
        scheduleFlagRefresh(true);
        return;
      }
      if (comicWarmRetried) return;
      comicWarmRetried = true;
      host.setTimeout(() => {
        if (isOpen && !lifecycle.disposed) warmUpComicSource();
      }, 2500);
    });
  }

  function scheduleFlagRefresh(force) {
    if (!isOpen || lifecycle.disposed || flagRefreshTimer) return;
    if (!force && flagRefreshPasses >= FLAG_REFRESH_PASSES) return;
    const delay = Math.max(120, 500 - (Date.now() - flagLastRefresh));
    flagRefreshTimer = host.setTimeout(() => {
      flagRefreshTimer = 0;
      if (!isOpen || lifecycle.disposed) return;
      const tPass = stcPerf.now();
      flagRefreshPasses += 1;
      flagLastRefresh = Date.now();
      invalidateFloorFlagCache();
      // Cheap guard: plenty of DOM churn (waveform bars, redraws) does not change
      // which floors carry marks, and re-rendering for those would be pure waste.
      const next = collectFloorFlags(getSTContext()?.chat || [], rememberedForChat(String(getSTContext()?.chatId || 'default')));
      const changed = !sameFlagMap(floorFlags, next);
      if (changed) renderList({ preserveScroll: true });
      stcPerf.log('flagRefresh', tPass, `pass ${flagRefreshPasses} ${changed ? 'changed' : 'same'} ${next.size} flags`);
      // Extensions and their stores finish loading at different times (相册 reads the
      // 画卷 directory on demand, ST paints history in pages), so further passes are
      // scheduled regardless of whether this one changed anything — otherwise a late
      // source would never be noticed while the panel is open.
      if (flagRefreshPasses < FLAG_REFRESH_PASSES) {
        host.setTimeout(() => {
          if (isOpen && !lifecycle.disposed) scheduleFlagRefresh();
        }, 1000);
      }
    }, delay);
  }

  function bindFloorFlagObserver() {
    const chatEl = doc.getElementById('chat');
    if (!chatEl || typeof host.MutationObserver !== 'function') return;
    if (flagObserver) {
      try { flagObserver.disconnect(); } catch {}
    }
    flagObserver = new host.MutationObserver((records) => {
      if (!isOpen) return;
      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        if (rec.type !== 'childList') continue;
        for (let j = 0; j < rec.addedNodes.length; j++) {
          if (isFlagMarkNode(rec.addedNodes[j])) { scheduleFlagRefresh(); return; }
        }
        for (let j = 0; j < rec.removedNodes.length; j++) {
          if (isFlagMarkNode(rec.removedNodes[j])) { scheduleFlagRefresh(); return; }
        }
      }
    });
    flagObserver.observe(chatEl, { childList: true, subtree: true });
    // Registered once for the whole runtime: re-opening the panel used to push a
    // fresh cleanup closure every time, so the cleanup list grew without bound.
    if (!flagObserverCleanupRegistered) {
      flagObserverCleanupRegistered = true;
      addCleanup(() => {
        if (flagObserver) {
          try { flagObserver.disconnect(); } catch {}
          flagObserver = null;
        }
      });
    }
  }

  // The strip is rebuilt from state on every render — cheap (measured ~0.02ms) and it
  // keeps one source of truth — but the nodes are new ones, so keyboard focus would
  // fall back to <body>. Carry it across by which control it was.
  const FOCUS_ATTRS = ['data-filter', 'data-tab', 'data-floor-filter', 'data-act', 'data-tool', 'data-resume', 'data-tab-add', 'data-filter-clear'];

  function focusKeyOf(el) {
    if (!el || !el.getAttribute) return null;
    for (const attr of FOCUS_ATTRS) {
      if (el.hasAttribute(attr)) return [attr, el.getAttribute(attr)];
    }
    return null;
  }

  function renderTabsRow() {
    const focusKey = refs.tabsRow.contains(doc.activeElement) ? focusKeyOf(doc.activeElement) : null;
    const prefs = store.get();
    const searchVisible = isSearchOpen || searchQuery.length > 0;
    refs.searchRow.classList.toggle('is-open', searchVisible);
    rootEl.querySelectorAll('[data-act="toggle-search"]').forEach((b) => b.classList.toggle('is-active', searchVisible));

    refs.tabsRow.classList.remove('is-hidden');
    refs.controls.classList.remove('is-empty');

    const tools = buildTabToolsHtml();
    const wrap = (inner) => `<div class="stc-tabs-scroll">${inner}</div>${tools}`;

    if (prefs.viewMode === 'floors') {
      const filters = [
        { id: 'all', label: '全部' },
        { id: 'ai', label: '角色' },
        { id: 'user', label: '用户' },
        { id: 'hidden', label: '已隐藏' },
      ];
      refs.tabsRow.innerHTML = wrap(filters.map((f) => `
        <button type="button" class="stc-tab-pill ${floorFilter === f.id ? 'is-active' : ''}" data-floor-filter="${f.id}">
          ${f.label}
        </button>
      `).join(''));
      restoreTabFocus(focusKey);
      return;
    }

    const tabs = cachedIndex?.tabs || [];
    if (activeTab !== '__all__' && activeTab !== '__uncat__' && !tabs.includes(activeTab)) {
      activeTab = '__all__';
    }

    const pills = [
      `<button type="button" class="stc-tab-pill ${activeTab === '__all__' ? 'is-active' : ''}" data-tab="__all__">全部</button>`,
      ...tabs.map((t) => `<button type="button" class="stc-tab-pill ${activeTab === t ? 'is-active' : ''}" data-tab="${escapeHtml(t)}">${escapeHtml(t)}</button>`),
      tabs.length ? `<button type="button" class="stc-tab-pill ${activeTab === '__uncat__' ? 'is-active' : ''}" data-tab="__uncat__">未分组</button>` : '',
      `<button type="button" class="stc-tab-pill stc-tab-add" data-tab-add title="新建分组"><i class="fa-solid fa-plus"></i></button>`,
    ];
    refs.tabsRow.innerHTML = wrap(pills.join(''));
    restoreTabFocus(focusKey);
  }

  function restoreTabFocus(key) {
    if (!key) return;
    const [attr, value] = key;
    const next = value === null || value === ''
      ? refs.tabsRow.querySelector(`[${attr}]`)
      : refs.tabsRow.querySelector(`[${attr}="${value.replace(/["\\]/g, '\\$&')}"]`);
    try { next?.focus({ preventScroll: true }); } catch {}
  }

  // Compact tool cluster pinned to the right of the tab strip: icon-only filter
  // toggles (书签/有图/有音) and the resume shortcut, so the panel keeps one
  // control row instead of stacking three.
  function buildTabToolsHtml() {
    const defs = [
      { id: 'bm', icon: 'fa-solid fa-bookmark', label: '书签' },
      { id: 'img', icon: 'fa-regular fa-image', label: '有图' },
      { id: 'tts', icon: 'fa-solid fa-volume-high', label: '有音' },
      { id: 'cm', icon: 'fa-regular fa-comment', label: '段评' },
      { id: 'mc', icon: 'fa-regular fa-images', label: '漫画' },
    ];

    const chips = defs
      .filter((d) => activeFilters[d.id] || filterCounts[d.id] > 0)
      .map((d) => {
        const on = Boolean(activeFilters[d.id]);
        const count = filterCounts[d.id];
        return `<button type="button" class="stc-tool ${on ? 'is-on' : ''}" data-filter="${d.id}" title="${d.label} ${count}" aria-pressed="${on ? 'true' : 'false'}">
          <i class="${d.icon}"></i>
          ${count > 0 ? `<b class="stc-tool-n">${count}</b>` : ''}
        </button>`;
      })
      .join('');

    const ctx = getSTContext();
    const progress = getReadingProgress(String(ctx?.chatId || 'default'));
    const showResume = Boolean(progress) && Number(progress.mesId) !== Number(currentMesId);
    const resume = showResume
      ? `<button type="button" class="stc-tool stc-tool-resume" data-resume="${progress.mesId}" title="上次读到 #${progress.mesId}"><i class="fa-solid fa-clock-rotate-left"></i><b class="stc-tool-n">${progress.mesId}</b></button>`
      : '';

    const clear = Object.values(activeFilters).some(Boolean)
      ? '<button type="button" class="stc-tool is-clear" data-filter-clear="1" title="清除筛选"><i class="fa-solid fa-xmark"></i></button>'
      : '';

    if (!chips && !resume && !clear) return '';
    return `<div class="stc-tab-tools">${resume}${chips}${clear}</div>`;
  }

  function buildFilterPredicate(filters) {
    const bm = filters.bm;
    const img = filters.img;
    const tts = filters.tts;
    const cm = filters.cm;
    const mc = filters.mc;
    if (!bm && !img && !tts && !cm && !mc) return null;
    return (it) => {
      if (bm && !it.__bookmarked) return false;
      if (img && !it.__flags?.image) return false;
      if (tts && !it.__flags?.voice) return false;
      if (cm && !it.__flags?.comment) return false;
      if (mc && !it.__flags?.comic) return false;
      return true;
    };
  }

  // Per-floor markers are built here in a few skins-friendly shapes; each theme
  // decides where they sit and how they look.
  function buildMarksHtml(item) {
    const marks = [];
    const note = String(item.__bmNote || '').trim();
    if (item.__bookmarked) {
      marks.push({
        kind: 'bm',
        icon: 'fa-solid fa-bookmark',
        title: note ? `书签 · ${note}` : '已加书签',
      });
    }
    const f = item.__flags;
    if (f?.image) marks.push({ kind: 'img', icon: f.image.icon, title: f.image.label || '本楼有生图' });
    if (f?.voice) marks.push({ kind: 'tts', icon: f.voice.icon, title: f.voice.label || '本楼有语音' });
    if (f?.comment) marks.push({ kind: 'cm', icon: f.comment.icon, title: f.comment.label || '本楼有段评' });
    if (f?.comic) {
      marks.push({ kind: 'mc', icon: f.comic.icon, title: item.kind === 'catalog' ? '本章有漫画' : (f.comic.label || '本楼有漫画') });
    }
    if (marks.length === 0) return '';

    const badges = marks
      .map((m) => `<span class="stc-mk is-${m.kind}" title="${escapeHtml(m.title)}"><i class="${m.icon}"></i></span>`)
      .join('');

    // The note rides in the same row as the badges instead of taking a line of its
    // own: it is a flex sibling, so the badges keep their width and the text takes
    // whatever is left — long notes ellipsise, short rows simply show less.
    if (!note) return `<span class="stc-mks">${badges}</span>`;
    const shown = note.length > 120 ? `${note.slice(0, 120)}…` : note;
    return `<span class="stc-mks has-note">${badges}<span class="stc-bm-note" title="${escapeHtml(note)}">${escapeHtml(shown)}</span></span>`;
  }

  function createRowElement(item, itemIdx, q, theme, density, prefsNow) {
    prefsNow = prefsNow || store.get();
    const showHiddenMark = Boolean(item.isHidden) && (item.kind === 'floor' || prefsNow.showHiddenInCatalog !== false);
    const displayItem = showHiddenMark === Boolean(item.isHidden) ? item : { ...item, isHidden: false };

    const row = doc.createElement('div');
    const isCurrent = currentMesId != null && currentMesId >= item.chapterStartId && currentMesId <= item.chapterEndId;
    const selState = isBatch ? getRowSelectionState(item) : 'none';
    const isStart = isBatch && rangeMode && rangeStart === item.mesId;

    row.className = [
      'stc-row',
      isCurrent ? 'is-current' : '',
      showHiddenMark ? 'is-hidden-msg' : '',
      selState === 'all' ? 'is-selected' : '',
      selState === 'partial' ? 'is-partial' : '',
      isStart ? 'is-range-start' : '',
    ].filter(Boolean).join(' ');
    row.dataset.itemIdx = String(itemIdx);
    row.dataset.mesId = String(item.mesId);
    row.dataset.selState = selState;
    row.dataset.isStart = isStart ? '1' : '0';

    const floorLabel = item.endMesId > item.mesId ? `#${item.mesId}-${item.endMesId}` : `#${item.mesId}`;
    const prefixStyle = prefsNow.chapterPrefixStyle || 'none';
    const chPrefix = item.kind === 'catalog' && !item.isToolCall
      ? formatChapterPrefix(prefixStyle, item.chapterIndex, item.title)
      : '';
    const displayTitleText = chPrefix ? `${chPrefix}${item.title}` : item.title;
    const titleHtml = q ? highlightQueryHtml(displayTitleText, q) : escapeHtml(displayTitleText);
    // The tick / dash glyph is drawn by CSS from data-sel-state, so painting a
    // selection never rewrites innerHTML (that parse was the cost of 全选).
    const checkInner = '';
    const marksHtml = buildMarksHtml(item);

    let snippetsHtml = '';
    if (q) {
      const hits = extractSnippets(item.fullText, q, 30);
      if (hits.length > 0) {
        const renderHit = (h) => `
          <div class="stc-snippet-item">
            <span class="stc-snippet-text">${highlightQueryHtml(h.snippet, q)}</span>
            <button type="button" class="stc-snippet-go" data-go-mes="${item.mesId}" data-go-char="${h.charIndex}" data-go-len="${item.fullText.length}">定位</button>
          </div>
        `;
        const primaryHtml = hits.slice(0, 3).map(renderHit).join('');
        const extraHits = hits.slice(3);
        const extraHtml = extraHits.length > 0
          ? `<div class="stc-snippets-extra">${extraHits.map(renderHit).join('')}</div><button type="button" class="stc-snippets-toggle" data-act="toggle-snippets" data-extra-count="${extraHits.length}">展开其余 ${extraHits.length} 处</button>`
          : '';
        snippetsHtml = `<div class="stc-snippets">${primaryHtml}${extraHtml}</div>`;
      }
    }

    if (density !== 'compact' && typeof theme?.renderRow === 'function') {
      row.innerHTML = theme.renderRow({
        item: displayItem,
        itemIdx,
        orderNum: itemIdx + 1,
        floorLabel,
        titleHtml,
        checkInner,
        isCurrent,
        snippetsHtml,
        charMeta: currentChar,
        marksHtml: marksHtml,
      });
      return row;
    }

    const chips = [];
    chips.push(`<span class="stc-meta-chip stc-meta-floor">${floorLabel}</span>`);
    if (item.charCount > 0) chips.push(`<span class="stc-meta-chip">${item.charCount} 字</span>`);
    if (isCurrent) chips.push('<span class="stc-meta-chip is-accent">当前</span>');
    if (item.kind === 'floor') {
      chips.push(`<span class="stc-meta-chip">${escapeHtml(item.name)}</span>`);
    } else if (item.isToolCall) {
      chips.push('<span class="stc-meta-chip"><i class="fa-solid fa-wrench"></i> 工具</span>');
    }
    if (item.tab) chips.push(`<span class="stc-meta-chip">${escapeHtml(item.tab)}</span>`);
    if (showHiddenMark) chips.push('<span class="stc-meta-chip is-hidden-tag">已隐藏</span>');
    if (marksHtml) chips.push(marksHtml);

    row.innerHTML = `
      <div class="stc-row-main">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-row-body">
          <div class="stc-row-title-line">
            <span class="stc-row-title">${titleHtml}</span>
          </div>
          <div class="stc-row-meta">${chips.join('')}</div>
        </div>
        <div class="stc-row-right">
          <span class="stc-floor-num-compact">${floorLabel}</span>
          <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
            <i class="fa-solid fa-ellipsis"></i>
          </button>
        </div>
      </div>
      ${snippetsHtml}
    `;
    return row;
  }

  function renderList({ preserveScroll = false, scrollToCurrent = false } = {}) {
    if (!rootEl) return;
    const tStart = stcPerf.now();
    const ctx = getSTContext();
    const prefs = store.get();
    const theme = themeEngine.get(prefs.themeId);
    cachedIndex = buildChatIndex(ctx, prefs);
    stcPerf.log('buildChatIndex', tStart, `${ctx?.chat?.length || 0} msgs`);

    const source = prefs.viewMode === 'floors' ? cachedIndex.floorItems : cachedIndex.catalogItems;
    const chatId = String(ctx?.chatId || 'default');
    bookmarkMap = getBookmarkMap(chatId);
    const rememberedFlags = rememberedForChat(chatId);
    floorFlags = prefs.showFloorFlags === false
      ? new Map()
      : collectFloorFlags(ctx?.chat || [], rememberedFlags);
    if (prefs.showFloorFlags !== false) rememberFlagsForChat(chatId, floorFlags);
    stcPerf.log('collectFloorFlags', tStart, `${floorFlags.size} flags`);

    // Stamp bookmarks/flags onto the cached items first so the tab filter, the
    // filter counts and the row markers all work off the same pass.
    const bmIds = bookmarkMap.size ? new Set(bookmarkMap.keys()) : null;
    for (let i = 0; i < source.length; i++) {
      const it = source[i];
      let marked = false;
      if (bmIds) {
        const start = Math.min(it.mesId, it.endMesId, it.chapterStartId);
        const end = Math.max(it.endMesId, it.chapterEndId, it.mesId);
        for (let k = start; k <= end; k++) {
          if (bmIds.has(k)) { marked = true; break; }
        }
      }
      it.__bookmarked = marked;
      it.__flags = floorFlags.get(it.mesId) || null;
      it.__bmNote = marked ? (bookmarkMap.get(it.mesId)?.note || '') : '';

      // A 目录 row covers a whole chapter, so its comic mark asks whether any floor of
      // it has a comic, not just the chapter's first floor.
      if (it.kind === 'catalog' && it.chapterEndId > it.chapterStartId) {
        if (!it.__flags?.comic && comicInRange(it.chapterStartId, it.chapterEndId)) {
          const provider = listFloorFlagProviders().find((p) => p.kind === 'comic');
          if (provider) it.__flags = Object.assign({}, it.__flags, { comic: provider });
        }
      }
    }

    // Only pay for lowercased full-text search when a query is actually typed.
    if (searchQuery.trim()) ensureSearchText(source);

    const baseItems = filterItems(source, {
      query: searchQuery,
      activeTab: prefs.viewMode === 'catalog' ? activeTab : '__all__',
      floorFilter: prefs.viewMode === 'floors' ? floorFilter : 'all',
      sortOrder: prefs.sortOrder,
    });

    // Counts follow the tab/search scope, so the chips never advertise floors
    // that the current view cannot show anyway.
    const counts = { bm: 0, img: 0, tts: 0, cm: 0, mc: 0 };
    for (let i = 0; i < baseItems.length; i++) {
      const it = baseItems[i];
      if (it.__bookmarked) counts.bm++;
      if (it.__flags?.image) counts.img++;
      if (it.__flags?.voice) counts.tts++;
      if (it.__flags?.comment) counts.cm++;
      if (it.__flags?.comic) counts.mc++;
    }
    filterCounts = counts;

    const predicate = buildFilterPredicate(activeFilters);
    renderedItems = predicate ? baseItems.filter(predicate) : baseItems;
    stcPerf.log('filterItems', tStart, `${baseItems.length} -> ${renderedItems.length}`);

    prepareItemTargets(renderedItems, prefs);

    renderThemeChrome();
    renderTabsRow();

    const anchor = preserveScroll ? captureListAnchor() : null;
    const prevScroll = preserveScroll ? refs.list.scrollTop : 0;
    anchorUserScrolled = false;
    renderToken += 1;
    const token = renderToken;
    rowByMesId.clear();
    refs.list.scrollTop = 0;
    refs.list.innerHTML = '';

    if (renderedItems.length === 0) {
      const emptyMsg = !cachedIndex.regexValid
        ? '正则表达式无效'
        : (searchQuery.trim()
          ? '无匹配结果'
          : (activeFilters.bm || activeFilters.img || activeFilters.tts || activeFilters.cm || activeFilters.mc ? '没有符合筛选的楼层' : '暂无内容'));
      refs.list.innerHTML = `<div class="stc-empty"><i class="fa-regular fa-folder-open"></i><span>${emptyMsg}</span></div>`;
      syncDockChrome();
      return;
    }

    const q = searchQuery.trim();
    const total = renderedItems.length;
    const density = prefs.density || 'card';
    const ratio = normalizeAnchorPercent(prefs.scrollAnchor) / 100;
    let anchorRestored = false;
    let positioned = false;

    // Two-column skins (小红书 / ChatHub / Pica) virtualise by grid line: items at
    // 2i and 2i+1 share one line whose height is the taller of the two.
    vCols = (theme?.gridLayout === 2 && density !== 'compact') ? 2 : 1;
    vMode = total > VIRTUAL_THRESHOLD;
    refs.list.classList.toggle('is-virtual', vMode);

    if (vMode) {
      vAvg = vCols === 2 ? 210 : (density === 'compact' ? 46 : 66);
      vGap = vCols === 2 ? 10 : (density === 'compact' ? 0 : 8);
      vStart = -1;
      vEnd = -1;
      fillers.top = doc.createElement('div');
      fillers.top.className = 'stc-vpad';
      fillers.bottom = doc.createElement('div');
      fillers.bottom.className = 'stc-vpad';
      refs.list.appendChild(fillers.top);
      refs.list.appendChild(fillers.bottom);
      vUpdateOffsets();

      // Size the pads from the estimate *before* scrolling. An empty bottom pad leaves
      // the list only one screen tall, so a scrollTop into the middle of a long chat
      // would clamp to 0 — the window then painted the top floors and the settle pass
      // had to jump to the real target, which read as the list "loading then moving".
      fillers.top.style.height = `${vOffsets[0]}px`;
      fillers.bottom.style.height = `${vOffsets[vLines]}px`;

      let targetIdx = scrollToCurrent && currentMesId != null ? findCurrentIndex() : -1;
      if (targetIdx >= 0) {
        const line = Math.floor(targetIdx / vCols);
        refs.list.scrollTop = Math.max(0, vOffsets[line] - refs.list.clientHeight * ratio);
      } else if (anchor) {
        const idx = vIndexOfMes(anchor.mesId);
        if (idx >= 0) refs.list.scrollTop = Math.max(0, vOffsets[Math.floor(idx / vCols)] - anchor.offset);
        else refs.list.scrollTop = prevScroll;
      } else {
        refs.list.scrollTop = 0;
      }

      vRenderWindow(true);

      if (targetIdx >= 0) {
        // Heights are estimates until the first window is measured, so settle once.
        // Not forced: the corrected offsets usually land on the very same window, and
        // rebuilding it would throw away ~15 freshly built rows for nothing.
        raf(() => {
          if (token !== renderToken || !vMode) return;
          const idx = findCurrentIndex();
          if (idx < 0) return;
          refs.list.scrollTop = Math.max(0, vOffsets[Math.floor(idx / vCols)] - refs.list.clientHeight * ratio);
          vRenderWindow(false);
        });
      }
      stcPerf.log('renderList(virtual)', tStart, `${total} items / ${vEnd - vStart} rows`);
      syncDockChrome();
      return;
    }

    const appendChunk = (startIdx) => {
      if (token !== renderToken || lifecycle.disposed) return;
      const frag = doc.createDocumentFragment();
      const endIdx = Math.min(total, startIdx + CHUNK_SIZE);
      for (let i = startIdx; i < endIdx; i++) {
        const item = renderedItems[i];
        const row = createRowElement(item, i, q, theme, density, prefs);
        rowByMesId.set(item.mesId, row);
        frag.appendChild(row);
      }
      refs.list.appendChild(frag);

      if (anchor && !anchorRestored && restoreListAnchor(anchor)) anchorRestored = true;

      // Jump as soon as the current row exists instead of waiting for the last chunk —
      // otherwise long chats flash the top of the list before settling.
      if (scrollToCurrent && !positioned && currentMesId != null) {
        if (refs.list.querySelector('.stc-row.is-current')) {
          positioned = true;
          anchorToCurrent(ratio);
        }
      }

      if (endIdx < total) {
        host.setTimeout(() => appendChunk(endIdx), 0);
      } else {
        const restored = anchor ? restoreListAnchor(anchor) : false;
        if (scrollToCurrent && currentMesId != null && !positioned) anchorToCurrent(ratio);
        else if (preserveScroll && !restored) refs.list.scrollTop = prevScroll;
        stcPerf.log('renderList', tStart, `${total} rows`);
      }
    };

    appendChunk(0);
    syncDockChrome();
  }

  // ——— Virtual window ———
  // Long chats keep only the visible slice in the DOM, so opening (or painting a
  // whole-list selection) costs O(viewport) instead of O(floors).
  function vUpdateOffsets() {
    const n = renderedItems.length;
    const lines = Math.max(1, Math.ceil(n / vCols));
    const offs = new Float64Array(lines + 1);
    let acc = 0;
    for (let line = 0; line < lines; line++) {
      offs[line] = acc;
      let h = 0;
      for (let c = 0; c < vCols; c++) {
        const idx = line * vCols + c;
        if (idx >= n) break;
        h = Math.max(h, vHeights.get(renderedItems[idx].mesId) || vAvg);
      }
      acc += (h || vAvg) + vGap;
    }
    offs[lines] = acc;
    vOffsets = offs;
    vLines = lines;
  }

  function vIndexAt(y) {
    const offs = vOffsets;
    let lo = 0;
    let hi = offs.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (offs[mid] <= y) lo = mid;
      else hi = mid - 1;
    }
    return Math.max(0, Math.min(lo, vLines - 1));
  }

  function vIndexOfMes(mesId) {
    for (let i = 0; i < renderedItems.length; i++) {
      if (renderedItems[i].mesId === mesId) return i;
    }
    return -1;
  }

  function findCurrentIndex() {
    if (currentMesId == null) return -1;
    for (let i = 0; i < renderedItems.length; i++) {
      const it = renderedItems[i];
      if (currentMesId >= it.chapterStartId && currentMesId <= it.chapterEndId) return i;
    }
    let best = -1;
    let bestStart = -Infinity;
    for (let i = 0; i < renderedItems.length; i++) {
      const it = renderedItems[i];
      if (it.chapterStartId <= currentMesId && it.chapterStartId > bestStart) {
        bestStart = it.chapterStartId;
        best = i;
      }
    }
    return best;
  }

  function vRenderWindow(force) {
    if (!vMode || !vOffsets || !fillers.top) return;
    const list = refs.list;
    const total = renderedItems.length;
    const scrollTop = list.scrollTop;
    const startLine = Math.max(0, vIndexAt(scrollTop) - V_BUFFER);
    const endLine = Math.min(vLines, vIndexAt(scrollTop + list.clientHeight) + V_BUFFER + 1);
    const start = startLine * vCols;
    const end = Math.min(total, endLine * vCols);
    if (!force && startLine === vStart && endLine === vEnd) return;

    const prefs = store.get();
    const theme = themeEngine.get(prefs.themeId);
    const q = searchQuery.trim();
    const density = prefs.density || 'card';

    vStart = startLine;
    vEnd = endLine;
    rowByMesId.clear();

    const kids = Array.from(list.children);
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      if (el !== fillers.top && el !== fillers.bottom) el.remove();
    }
    fillers.top.style.height = `${vOffsets[startLine]}px`;
    fillers.bottom.style.height = `${Math.max(0, vOffsets[vLines] - vOffsets[endLine])}px`;

    const frag = doc.createDocumentFragment();
    const created = [];
    for (let i = start; i < end; i++) {
      const item = renderedItems[i];
      const row = createRowElement(item, i, q, theme, density, prefs);
      rowByMesId.set(item.mesId, row);
      frag.appendChild(row);
      created.push(item.mesId, row);
    }
    list.insertBefore(frag, fillers.bottom);

    // Measure real heights; estimates only hold until the first paint. Lines take
    // the taller of their cells, which is what the grid row actually occupies.
    const topPad = vOffsets[startLine];
    let changed = false;
    for (let i = 0; i < created.length; i += 2) {
      const mesId = created[i];
      const row = created[i + 1];
      const h = row.getBoundingClientRect().height;
      if (h > 0 && Math.abs((vHeights.get(mesId) || -1) - h) > 0.5) {
        vHeights.set(mesId, h);
        changed = true;
      }
    }
    if (changed) {
      vUpdateOffsets();
      fillers.top.style.height = `${vOffsets[startLine]}px`;
      fillers.bottom.style.height = `${Math.max(0, vOffsets[vLines] - vOffsets[endLine])}px`;
      const delta = vOffsets[startLine] - topPad;
      if (delta) list.scrollTop = scrollTop + delta;
    }
  }

  function vScheduleWindow() {
    if (vScrollRaf) return;
    vScrollRaf = raf(() => {
      vScrollRaf = 0;
      vRenderWindow(false);
    });
  }

  // ——— Scroll anchoring ———
  // The current floor must land at a stable spot instead of drifting, so we anchor by
  // element rect (not scrollTop) and refine twice: browsers estimate heights for
  // content-visibility:auto rows, so the first measurement can be off by hundreds of px.
  function captureListAnchor() {
    const list = refs.list;
    if (!list) return null;
    const lr = list.getBoundingClientRect();
    const kids = list.children;
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      if (!el.classList || !el.classList.contains('stc-row')) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom > lr.top + 1) {
        return { mesId: Number(el.dataset.mesId), offset: r.top - lr.top };
      }
    }
    return { mesId: null, offset: 0, scrollTop: list.scrollTop };
  }

  function restoreListAnchor(anchor) {
    const list = refs.list;
    if (!list || !anchor) return false;
    if (anchor.mesId == null || Number.isNaN(anchor.mesId)) {
      list.scrollTop = anchor.scrollTop || 0;
      return true;
    }
    const el = rowByMesId.get(anchor.mesId);
    if (!el || !el.isConnected) return false;
    const lr = list.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const delta = (r.top - lr.top) - anchor.offset;
    if (Math.abs(delta) > 0.5) list.scrollTop += delta;
    return true;
  }

  // The floor at the top of the chat view may be a user message or fall between
  // chapters, so fall back to the nearest catalogue row at or above it.
  function findCurrentRow() {
    const list = refs.list;
    if (!list) return null;
    const exact = list.querySelector('.stc-row.is-current');
    if (exact) return exact;
    if (currentMesId == null) return null;

    let best = null;
    let bestStart = -Infinity;
    for (let i = 0; i < renderedItems.length; i++) {
      const it = renderedItems[i];
      if (it.chapterStartId > currentMesId) continue;
      if (it.chapterStartId > bestStart) {
        bestStart = it.chapterStartId;
        best = it;
      }
    }
    return best ? rowByMesId.get(best.mesId) || null : null;
  }

  function anchorToCurrent(ratio) {
    const list = refs.list;
    if (!list || currentMesId == null) return;

    if (vMode) {
      const idx = findCurrentIndex();
      if (idx < 0) return;
      vUpdateOffsets();
      const line = Math.floor(idx / vCols);
      list.scrollTop = Math.max(0, vOffsets[line] - list.clientHeight * ratio);
      vRenderWindow(true);
      return;
    }

    const el = findCurrentRow();
    if (!el) return;

    const targetOffset = list.clientHeight * ratio;
    const total = renderedItems.length || 1;
    const idx = Number(el.dataset.itemIdx);
    if (Number.isFinite(idx) && list.scrollHeight > list.clientHeight + 1) {
      list.scrollTop = Math.max(0, (idx / total) * list.scrollHeight - targetOffset);
    }

    // Settle over several frames: rows are appended in chunks and each append can
    // still move layout, so one measurement is never enough. Any user gesture
    // cancels the loop so the panel never yanks the list out from under them.
    const token = ++anchorSettleToken;
    const settle = (pass) => {
      if (token !== anchorSettleToken || anchorUserScrolled) return;
      if (!el.isConnected || !list.isConnected) return;
      const lr = list.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const delta = (r.top - lr.top) - targetOffset;
      if (Math.abs(delta) < 1.5 || pass >= 8) return;
      list.scrollTop += delta;
      raf(() => settle(pass + 1));
    };
    raf(() => settle(0));
  }

  const {
    handleCreateTab,
    handlePruneEmptyTabs,
    pickTabForIds,
    openRowSheet,
  } = createRowActions({
    getCachedIndex: () => cachedIndex,
    getActiveTab: () => activeTab,
    setActiveTab: (val) => { activeTab = val; },
    getItemTargetIds,
    closePanel: close,
    renderList,
    startRangeFrom: (item) => {
      isBatch = true;
      rangeMode = true;
      rangeStart = item.mesId;
      getItemTargetIds(item).forEach((id) => selectedIds.add(id));
      patchSelectionUI();
      notify('info', `起点 #${item.mesId}，请点击终点`);
    },
    getBookmark: (mesId) => bookmarkMap.get(Number(mesId)) || null,
    toggleBookmark: (mesId) => {
      const chatId = String(getSTContext()?.chatId || 'default');
      return toggleChatBookmark(chatId, mesId);
    },
    saveBookmarkNote: (mesId, note) => {
      const chatId = String(getSTContext()?.chatId || 'default');
      return setBookmarkNote(chatId, mesId, note);
    },
    onMessagesDeleted: (ids) => {
      const chatId = String(getSTContext()?.chatId || 'default');
      remapChatBookmarks(chatId, ids);
    },
  });

  function toggleRowSelection(item, shiftKey, row) {
    if (rangeMode) {
      if (rangeStart === null) {
        rangeStart = item.mesId;
        getItemTargetIds(item).forEach((id) => selectedIds.add(id));
        notify('info', `起点 #${item.mesId}，请点击终点`);
      } else {
        const a = Math.min(rangeStart, item.mesId);
        const b = Math.max(rangeStart, item.endMesId);
        for (let k = a; k <= b; k++) selectedIds.add(k);
        rangeStart = null;
        rangeMode = false;
      }
      patchSelectionUI();
      return;
    }

    if (shiftKey && rangeStart !== null) {
      const a = Math.min(rangeStart, item.mesId);
      const b = Math.max(rangeStart, item.endMesId);
      for (let k = a; k <= b; k++) selectedIds.add(k);
      rangeStart = item.mesId;
      patchSelectionUI();
      return;
    }

    const ids = getItemTargetIds(item);
    let allSelected = true;
    for (let i = 0; i < ids.length; i++) {
      if (!selectedIds.has(ids[i])) { allSelected = false; break; }
    }
    if (allSelected) {
      ids.forEach((id) => selectedIds.delete(id));
    } else {
      ids.forEach((id) => selectedIds.add(id));
    }
    rangeStart = item.mesId;
    // Only this row changed — no full-list walk.
    patchSelectionUI({ only: { row, item } });
  }

  function bindPanelEvents() {
    // Modal focus handling: Tab stays inside the dialog and closing returns the
    // caret to whatever had it before, which screen-reader users rely on.
    const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    rootEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !isOpen) return;
      const nodes = Array.from(rootEl.querySelectorAll(FOCUSABLE))
        .filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = doc.activeElement;
      if (!rootEl.contains(active)) {
        e.preventDefault();
        first.focus();
        return;
      }
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // Any real gesture on the list wins over the pending scroll-anchor settle loop.
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => {
      refs.list.addEventListener(type, () => {
        anchorUserScrolled = true;
        userScrolledSinceOpen = true;
      }, { passive: true });
    });
    refs.list.addEventListener('scroll', () => {
      if (vMode) vScheduleWindow();
    }, { passive: true });

    // Rotation / keyboard resize changes the viewport, which changes the window.
    onHostEvent(host, 'resize', () => {
      if (isOpen && vMode) vRenderWindow(true);
    });

    // Capture-phase image fallback replaces inline image error handlers across all themes
    rootEl.addEventListener('error', (e) => {
      if (e.target && e.target.tagName === 'IMG') {
        e.target.style.display = 'none';
      }
    }, true);

    // Unified delegated chrome action handler (works identically across every custom theme header/subbar/footer!)
    rootEl.addEventListener('click', async (e) => {
      if (!e.target.closest('[data-ref="toolGroup"]')) {
        collapseToolbar();
      }

      const actEl = e.target.closest('[data-act]');
      if (actEl) {
        const act = actEl.dataset.act;
        if (act === 'close') {
          close();
          return;
        }
        if (act === 'toggle-search') {
          isSearchOpen = !isSearchOpen;
          if (!isSearchOpen && searchQuery) {
            searchQuery = '';
            refs.search.value = '';
            refs.searchClear.classList.remove('is-visible');
            renderList();
          } else {
            renderTabsRow();
            if (isSearchOpen) {
              host.setTimeout(() => { try { refs.search.focus(); } catch {} }, 30);
            }
          }
          return;
        }
        if (act === 'toggle-batch') {
          isBatch = !isBatch;
          if (!isBatch) {
            rangeMode = false;
            rangeStart = null;
          }
          patchSelectionUI();
          return;
        }
        if (act === 'exit-batch') {
          isBatch = false;
          rangeMode = false;
          rangeStart = null;
          patchSelectionUI();
          return;
        }
        if (act === 'toggle-view') {
          const next = store.get().viewMode === 'floors' ? 'catalog' : 'floors';
          store.update({ viewMode: next });
          renderList({ scrollToCurrent: true });
          return;
        }
      }

      const viewEl = e.target.closest('[data-view]');
      if (viewEl) {
        const view = viewEl.dataset.view;
        if (store.get().viewMode !== view) {
          store.update({ viewMode: view });
          renderList({ scrollToCurrent: true });
        }
        return;
      }

      const toolEl = e.target.closest('[data-tool]');
      if (toolEl) {
        const tool = toolEl.dataset.tool;
        if (tool === 'toggle-extras') {
          const tg = rootEl.querySelector('[data-ref="toolGroup"]');
          if (tg) {
            const expanded = tg.classList.toggle('is-expanded');
            const icon = toolEl.querySelector('i');
            if (icon) icon.className = expanded ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left';
          }
        } else if (tool === 'density') {
          const next = store.get().density === 'compact' ? 'card' : 'compact';
          store.update({ density: next });
          renderList({ preserveScroll: true });
          collapseToolbar();
        } else if (tool === 'sort') {
          const next = store.get().sortOrder === 'asc' ? 'desc' : 'asc';
          store.update({ sortOrder: next });
          renderList();
          collapseToolbar();
        } else if (tool === 'settings') {
          openDrawer();
        } else if (tool === 'refresh') {
          toolEl.classList.add('is-spinning');
          invalidateParseCache();
          currentMesId = getCurrentReadingMesId();
          renderList({ preserveScroll: true });
          await checkAndHotReload({
            silent: false,
            onAfterCheck: () => toolEl.classList.remove('is-spinning'),
          });
          toolEl.classList.remove('is-spinning');
          collapseToolbar();
        }
      }
    });

    refs.search.addEventListener('input', () => {
      const val = refs.search.value;
      refs.searchClear.classList.toggle('is-visible', val.length > 0);
      host.clearTimeout(searchTimer);
      searchTimer = host.setTimeout(() => {
        searchQuery = val;
        renderList();
      }, 120);
    });

    refs.searchClear.addEventListener('click', () => {
      refs.search.value = '';
      refs.searchClear.classList.remove('is-visible');
      searchQuery = '';
      renderList();
      refs.search.focus();
    });

    refs.tabsRow.addEventListener('click', (e) => {
      const clearBtn = e.target.closest('[data-filter-clear]');
      if (clearBtn) {
        for (const key of Object.keys(activeFilters)) activeFilters[key] = false;
        renderList({ preserveScroll: false });
        return;
      }
      const chip = e.target.closest('[data-filter]');
      if (chip) {
        const key = chip.dataset.filter;
        if (key in activeFilters) {
          activeFilters[key] = !activeFilters[key];
          renderList({ preserveScroll: false });
        }
        return;
      }
      const resumeBtn = e.target.closest('[data-resume]');
      if (resumeBtn) {
        const mesId = Number(resumeBtn.dataset.resume);
        close();
        if (!Number.isNaN(mesId)) jumpToMessage(mesId);
        return;
      }
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        activeTab = tabBtn.dataset.tab;
        renderList();
        return;
      }
      const addBtn = e.target.closest('[data-tab-add]');
      if (addBtn) {
        handleCreateTab();
        return;
      }
      const filterBtn = e.target.closest('[data-floor-filter]');
      if (filterBtn) {
        floorFilter = filterBtn.dataset.floorFilter;
        renderList();
      }
    });

    refs.list.addEventListener('click', async (e) => {
      const toggleSnipBtn = e.target.closest('[data-act="toggle-snippets"]');
      if (toggleSnipBtn) {
        e.stopPropagation();
        const box = toggleSnipBtn.closest('.stc-snippets');
        if (box) {
          const expanded = box.classList.toggle('is-expanded');
          const n = toggleSnipBtn.dataset.extraCount || '';
          toggleSnipBtn.textContent = expanded ? '收起' : `展开其余 ${n} 处`;
        }
        return;
      }

      const goBtn = e.target.closest('[data-go-mes]');
      if (goBtn) {
        e.stopPropagation();
        const mesId = Number(goBtn.dataset.goMes);
        const charIndex = Number(goBtn.dataset.goChar || 0);
        const totalLength = Number(goBtn.dataset.goLen || 0);
        const q = searchQuery.trim();
        const itemsSnap = renderedItems.slice();
        close();
        if (q) {
          await findBar.open({
            query: q,
            items: itemsSnap,
            targetMesId: mesId,
            targetCharIndex: charIndex,
            reopenCatalog: () => open(),
          });
        } else {
          await jumpToMessage(mesId, { charIndex, totalLength });
        }
        return;
      }

      const moreBtn = e.target.closest('[data-more-idx]');
      if (moreBtn) {
        e.stopPropagation();
        const item = renderedItems[Number(moreBtn.dataset.moreIdx)];
        if (item) openRowSheet(item);
        return;
      }

      const row = e.target.closest('.stc-row');
      if (!row) return;
      const item = renderedItems[Number(row.dataset.itemIdx)];
      if (!item) return;

      if (isBatch) {
        toggleRowSelection(item, e.shiftKey, row);
      } else {
        close();
        await jumpToMessage(item.mesId);
      }
    });

    refs.list.addEventListener('contextmenu', (e) => {
      if (isBatch) return;
      const row = e.target.closest('.stc-row');
      if (!row) return;
      const item = renderedItems[Number(row.dataset.itemIdx)];
      if (!item) return;
      e.preventDefault();
      e.stopPropagation();
      openRowSheet(item);
    });

    rootEl.querySelector('[data-ref="batchDock"]').addEventListener('click', async (e) => {
      const helper = e.target.closest('[data-batch]');
      if (helper) {
        const act = helper.dataset.batch;
        if (act === 'scope') {
          const next = store.get().chapterSelectScope === 'chapter' ? 'single' : 'chapter';
          store.update({ chapterSelectScope: next });
          // Target ranges just changed for every item — rebuild once, then repaint.
          prepareItemTargets(renderedItems, store.get());
          patchSelectionUI();
        } else if (act === 'all') {
          renderedItems.forEach((it) => getItemTargetIds(it).forEach((id) => selectedIds.add(id)));
          patchSelectionUI();
        } else if (act === 'invert') {
          renderedItems.forEach((it) => {
            const ids = getItemTargetIds(it);
            const allIn = ids.every((id) => selectedIds.has(id));
            if (allIn) ids.forEach((id) => selectedIds.delete(id));
            else ids.forEach((id) => selectedIds.add(id));
          });
          patchSelectionUI();
        } else if (act === 'range') {
          rangeMode = !rangeMode;
          rangeStart = null;
          patchSelectionUI();
          if (rangeMode) notify('info', '请依次点击起点和终点');
        } else if (act === 'clear') {
          selectedIds.clear();
          rangeStart = null;
          rangeMode = false;
          patchSelectionUI();
        }
        return;
      }

      const opBtn = e.target.closest('[data-op]');
      if (!opBtn) return;
      const op = opBtn.dataset.op;
      const ids = Array.from(selectedIds).sort((a, b) => a - b);
      if (!ids.length) {
        notify('info', '请先选择楼层');
        return;
      }

      if (op === 'tab') {
        await pickTabForIds(ids);
      } else if (op === 'hide') {
        const tOp = stcPerf.now();
        const n = await setMessagesHiddenBatch(ids, false);
        stcPerf.log('hideBatch', tOp, `${n}/${ids.length}`);
        if (n > 0) notify('success', `已隐藏 ${n} 条`);
        renderList({ preserveScroll: true });
      } else if (op === 'show') {
        const tOp = stcPerf.now();
        const n = await setMessagesHiddenBatch(ids, true);
        stcPerf.log('unhideBatch', tOp, `${n}/${ids.length}`);
        if (n > 0) notify('success', `已显示 ${n} 条`);
        renderList({ preserveScroll: true });
      } else if (op === 'delete') {
        const ok = await openConfirmDialog({
          title: '批量删除',
          message: `确定永久删除选中的 ${ids.length} 条消息吗？`,
          confirmText: `删除 ${ids.length} 条`,
          danger: true,
        });
        if (!ok) return;
        const n = await deleteMessagesBatch(ids);
        const chatId = String(getSTContext()?.chatId || 'default');
        remapChatBookmarks(chatId, ids);
        selectedIds.clear();
        rangeStart = null;
        rangeMode = false;
        notify('success', `已删除 ${n} 条`);
        renderList({ preserveScroll: false });
      }
    });

    refs.drawerMask.addEventListener('click', closeDrawer);
    bindSettingsDrawerEvents(refs.drawer, {
      closeDrawer,
      onDataChanged: () => renderList({ preserveScroll: true }),
      onThemeChanged: () => renderList({ preserveScroll: true }),
      onAnchorChanged: (pct) => {
        anchorUserScrolled = false;
        if (currentMesId != null) anchorToCurrent(normalizeAnchorPercent(pct) / 100);
      },
      onEntryChanged: () => syncHostEntries(),
      onCreateTab: handleCreateTab,
      onPruneEmptyTabs: handlePruneEmptyTabs,
    });

    // 段评 (2.2.0+) says when its floors change, so a batch of comments lands without
    // polling. 'ready' covers the case where our first scan ran before it started.
    const onDuanpingChange = () => {
      invalidateDuanpingCache();
      if (isOpen) scheduleFlagRefresh();
    };
    onHostEvent(host, 'duanping:floors-changed', onDuanpingChange);
    onHostEvent(host, 'duanping:ready', onDuanpingChange);

    // 柏宝绘 paints comic floors in its own time; 'ready' means its API object exists
    // now, so the first scan of a session can pick it up without reopening.
    const onComicChange = () => {
      invalidateComicCache();
      if (isOpen) scheduleFlagRefresh();
    };
    onHostEvent(host, 'st-baibai-image:ready', onComicChange);
    onHostEvent(host, 'st-baibai-image:comic-changed', onComicChange);
    // The 画卷 directory lives in 相册, which loads on its own schedule.
    onHostEvent(host, 'st-baibai-album:ready', onComicChange);

    onHostEvent(doc, 'keydown', (e) => {
      if (!isOpen || e.key !== 'Escape') return;
      if (rootEl.querySelector('.stc-sub-overlay')) return;
      e.preventDefault();
      e.stopPropagation();
      if (refs.drawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        close();
      }
    }, true);
  }

  function open(opts = {}) {
    const tOpen = stcPerf.now();
    const ctx = getSTContext();
    if (!ctx?.chat?.length) {
      notify('info', '当前暂无消息');
      return;
    }

    ensureMounted();
    currentChar = getCurrentCharMeta();
    lastFocus = doc.activeElement;

    if (opts.viewMode === 'catalog' || opts.viewMode === 'floors') {
      store.update({ viewMode: opts.viewMode });
    }
    if (opts.mode === 'batch') {
      isBatch = true;
      selectedIds.clear();
      if (opts.mesId != null && !Number.isNaN(Number(opts.mesId))) {
        selectedIds.add(Number(opts.mesId));
      }
    } else if (opts.mode === 'browse') {
      isBatch = false;
    }

    currentMesId = opts.mesId != null ? Number(opts.mesId) : getCurrentReadingMesId();
    // SillyTavern answers "which floor am I reading" from the rendered chat. Hide the
    // floors around the reading position (or catch the chat mid-render) and it answers
    // null — which used to send the list to the top. Fall back to the saved reading
    // progress, then to wherever the list was the last time it settled.
    if (currentMesId == null) {
      const savedProgress = getReadingProgress(String(ctx?.chatId || 'default'));
      const savedId = Number(savedProgress?.mesId);
      if (Number.isFinite(savedId)) currentMesId = savedId;
    }
    if (currentMesId == null && lastTopAnchor && Number.isFinite(lastTopAnchor.mesId)) {
      currentMesId = lastTopAnchor.mesId;
    }

    // Remember the answer together with the chat offset it was derived from, so a
    // plain close (or a tap that jumps away) does not have to measure the chat again.
    openedReadingId = currentMesId;
    openedChatTop = doc.getElementById('chat')?.scrollTop ?? null;

    // Open the shell first: the entrance transform would otherwise skew every
    // measurement taken while positioning the current row.
    isOpen = true;
    rootEl.classList.add('is-open');
    void rootEl.offsetWidth;
    const shell = rootEl.querySelector('.stc-shell');
    if (shell) {
      try { shell.focus({ preventScroll: true }); } catch {}
    }

    userScrolledSinceOpen = false;
    flagRefreshPasses = 0;
    comicWarmRetried = false;
    bindFloorFlagObserver();
    // A fresh open must not inherit a flag snapshot taken up to two seconds ago.
    invalidateFloorFlagCache();
    invalidateIphonieVoiceCache();
    invalidateDuanpingCache();
    invalidateComicCache();
    stcPerf.log('open(pre-render)', tOpen);
    renderList({ scrollToCurrent: true });
    stcPerf.log('open(total)', tOpen);
    warmUpComicSource();

    // Extensions often finish decorating a beat after the panel opens.
    host.setTimeout(() => {
      if (isOpen && !lifecycle.disposed) scheduleFlagRefresh();
    }, 700);

    const chatId = String(ctx?.chatId || 'default');
    syncTTMeta(chatId).then((meta) => {
      if (!meta || !isOpen || lifecycle.disposed) return;
      invalidateParseCache();
      // A late TT-meta refresh must not strand the list at the top when it lands
      // before the opening anchor has settled.
      if (userScrolledSinceOpen) renderList({ preserveScroll: true });
      else renderList({ scrollToCurrent: true });
    });
  }

  function close() {
    if (!rootEl || !isOpen) return;
    const tClose = stcPerf.now();
    isOpen = false;

    // One measurement, taken while the list is still laid out: the top row is the
    // fallback for the next open when SillyTavern cannot name a reading floor.
    const seen = captureListAnchor();
    if (seen && Number.isFinite(seen.mesId)) lastTopAnchor = seen;
    stcPerf.log('close(anchor)', tClose);

    // Where the reader is now. If the chat has not moved since the panel opened, the
    // answer from open() is still exact — and asking the DOM again would force a
    // style/layout pass that used to sit between the tap and the jump.
    const ctx = getSTContext();
    const chatEl = doc.getElementById('chat');
    const chatTop = chatEl ? chatEl.scrollTop : null;
    const readingId = openedReadingId != null && chatTop != null && chatTop === openedChatTop
      ? openedReadingId
      : (getCurrentReadingMesId() ?? (lastTopAnchor ? lastTopAnchor.mesId : null));
    stcPerf.log('close(readingId)', tClose, String(readingId));

    closeDrawer();
    collapseToolbar();
    rootEl.classList.remove('is-open');
    stcPerf.log('close(teardown)', tClose);

    if (ctx && readingId != null) {
      setReadingProgress(String(ctx?.chatId || 'default'), readingId);
    }

    if (lastFocus && lastFocus.isConnected) {
      try { lastFocus.focus({ preventScroll: true }); } catch {}
    }
    lastFocus = null;
    stcPerf.log('close(total)', tClose);
  }

  function toggle(opts = {}) {
    if (isOpen) close();
    else open(opts);
  }

  function openBatch(initialMesId) {
    open({
      mode: 'batch',
      viewMode: 'floors',
      mesId: initialMesId,
    });
  }

  return { open, close, toggle, openBatch, isOpen: () => isOpen };
})();
