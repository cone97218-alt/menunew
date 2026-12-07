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
  let currentChar = { name: '目录', avatarUrl: '' };
  const selectedIds = new Set();

  const CHUNK_SIZE = 120;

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
      <div class="stc-shell" role="dialog" aria-modal="true">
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
            <span class="stc-dock-count" data-ref="dockCount">已选 0</span>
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

  function getItemTargetIds(item) {
    const prefs = store.get();
    if (prefs.viewMode === 'catalog' && prefs.chapterSelectScope === 'chapter' && !item.isToolCall) {
      const ids = [];
      for (let k = item.chapterStartId; k <= item.chapterEndId; k++) ids.push(k);
      return ids;
    }
    if (item.endMesId > item.mesId) {
      const ids = [];
      for (let k = item.mesId; k <= item.endMesId; k++) ids.push(k);
      return ids;
    }
    return [item.mesId];
  }

  function getRowSelectionState(item) {
    const ids = getItemTargetIds(item);
    let hits = 0;
    for (let i = 0; i < ids.length; i++) {
      if (selectedIds.has(ids[i])) hits++;
    }
    if (hits === 0) return 'none';
    if (hits === ids.length) return 'all';
    return 'partial';
  }

  function patchSelectionUI() {
    if (!rootEl) return;
    const prefs = store.get();
    const isCatalog = prefs.viewMode === 'catalog';

    rootEl.classList.toggle('is-batch', isBatch);
    rootEl.querySelectorAll('[data-act="toggle-batch"]').forEach((b) => b.classList.toggle('is-active', isBatch));
    refs.rangeBtn.classList.toggle('is-active', rangeMode);
    refs.scopeBtn.style.display = isCatalog ? '' : 'none';
    refs.scopeBtn.textContent = prefs.chapterSelectScope === 'chapter' ? '整章' : '单楼';
    refs.scopeBtn.classList.toggle('is-active', prefs.chapterSelectScope === 'chapter');
    refs.dockCount.textContent = `已选 ${selectedIds.size}`;

    const rows = refs.list.querySelectorAll('.stc-row');
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const idx = Number(row.dataset.itemIdx);
      const item = renderedItems[idx];
      if (!item) continue;

      const selState = isBatch ? getRowSelectionState(item) : 'none';
      const isStartStr = (isBatch && rangeMode && rangeStart === item.mesId) ? '1' : '0';

      if (row.dataset.selState === selState && row.dataset.isStart === isStartStr) {
        continue;
      }

      if (row.dataset.isStart !== isStartStr) {
        row.dataset.isStart = isStartStr;
        row.classList.toggle('is-range-start', isStartStr === '1');
      }

      if (row.dataset.selState !== selState) {
        row.dataset.selState = selState;
        row.classList.toggle('is-selected', selState === 'all');
        row.classList.toggle('is-partial', selState === 'partial');
        const checkEl = row.querySelector('.stc-check');
        if (checkEl) {
          if (selState === 'all') {
            checkEl.innerHTML = '<i class="fa-solid fa-check"></i>';
          } else if (selState === 'partial') {
            checkEl.innerHTML = '<i class="fa-solid fa-minus"></i>';
          } else {
            checkEl.innerHTML = '';
          }
        }
      }
    }
  }

  function renderTabsRow() {
    const prefs = store.get();
    const searchVisible = isSearchOpen || searchQuery.length > 0;
    refs.searchRow.classList.toggle('is-open', searchVisible);
    rootEl.querySelectorAll('[data-act="toggle-search"]').forEach((b) => b.classList.toggle('is-active', searchVisible));

    if (prefs.viewMode === 'floors') {
      const filters = [
        { id: 'all', label: '全部' },
        { id: 'ai', label: '角色' },
        { id: 'user', label: '用户' },
        { id: 'hidden', label: '已隐藏' },
      ];
      refs.tabsRow.classList.remove('is-hidden');
      refs.tabsRow.innerHTML = filters.map((f) => `
        <button type="button" class="stc-tab-pill ${floorFilter === f.id ? 'is-active' : ''}" data-floor-filter="${f.id}">
          ${f.label}
        </button>
      `).join('');
      refs.controls.classList.remove('is-empty');
      return;
    }

    const tabs = cachedIndex?.tabs || [];
    if (activeTab !== '__all__' && activeTab !== '__uncat__' && !tabs.includes(activeTab)) {
      activeTab = '__all__';
    }

    if (tabs.length === 0) {
      refs.tabsRow.innerHTML = '';
      refs.tabsRow.classList.add('is-hidden');
      refs.controls.classList.toggle('is-empty', !searchVisible);
      return;
    }

    refs.tabsRow.classList.remove('is-hidden');
    refs.controls.classList.remove('is-empty');
    const pills = [
      `<button type="button" class="stc-tab-pill ${activeTab === '__all__' ? 'is-active' : ''}" data-tab="__all__">全部</button>`,
      ...tabs.map((t) => `<button type="button" class="stc-tab-pill ${activeTab === t ? 'is-active' : ''}" data-tab="${escapeHtml(t)}">${escapeHtml(t)}</button>`),
      `<button type="button" class="stc-tab-pill ${activeTab === '__uncat__' ? 'is-active' : ''}" data-tab="__uncat__">未分组</button>`,
      `<button type="button" class="stc-tab-pill stc-tab-add" data-tab-add title="新建分组"><i class="fa-solid fa-plus"></i></button>`,
    ];
    refs.tabsRow.innerHTML = pills.join('');
  }

  function createRowElement(item, itemIdx, q, theme, density) {
    const row = doc.createElement('div');
    const isCurrent = currentMesId != null && currentMesId >= item.chapterStartId && currentMesId <= item.chapterEndId;
    const selState = isBatch ? getRowSelectionState(item) : 'none';
    const isStart = isBatch && rangeMode && rangeStart === item.mesId;

    row.className = [
      'stc-row',
      isCurrent ? 'is-current' : '',
      item.isHidden ? 'is-hidden-msg' : '',
      selState === 'all' ? 'is-selected' : '',
      selState === 'partial' ? 'is-partial' : '',
      isStart ? 'is-range-start' : '',
    ].filter(Boolean).join(' ');
    row.dataset.itemIdx = String(itemIdx);
    row.dataset.mesId = String(item.mesId);

    const floorLabel = item.endMesId > item.mesId ? `#${item.mesId}-${item.endMesId}` : `#${item.mesId}`;
    const prefixStyle = store.get().chapterPrefixStyle || 'none';
    const chPrefix = item.kind === 'catalog' && !item.isToolCall
      ? formatChapterPrefix(prefixStyle, item.chapterIndex, item.title)
      : '';
    const displayTitleText = chPrefix ? `${chPrefix}${item.title}` : item.title;
    const titleHtml = q ? highlightQueryHtml(displayTitleText, q) : escapeHtml(displayTitleText);
    const checkInner = selState === 'all'
      ? '<i class="fa-solid fa-check"></i>'
      : (selState === 'partial' ? '<i class="fa-solid fa-minus"></i>' : '');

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
        item,
        itemIdx,
        orderNum: itemIdx + 1,
        floorLabel,
        titleHtml,
        checkInner,
        isCurrent,
        snippetsHtml,
        charMeta: currentChar,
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
    if (item.isHidden) chips.push('<span class="stc-meta-chip is-hidden-tag">已隐藏</span>');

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
    const ctx = getSTContext();
    const prefs = store.get();
    const theme = themeEngine.get(prefs.themeId);
    cachedIndex = buildChatIndex(ctx, prefs);

    const source = prefs.viewMode === 'floors' ? cachedIndex.floorItems : cachedIndex.catalogItems;
    renderedItems = filterItems(source, {
      query: searchQuery,
      activeTab: prefs.viewMode === 'catalog' ? activeTab : '__all__',
      floorFilter: prefs.viewMode === 'floors' ? floorFilter : 'all',
      sortOrder: prefs.sortOrder,
    });

    renderThemeChrome();
    renderTabsRow();

    const prevScroll = preserveScroll ? refs.list.scrollTop : 0;
    renderToken += 1;
    const token = renderToken;
    refs.list.innerHTML = '';

    if (renderedItems.length === 0) {
      const emptyMsg = !cachedIndex.regexValid
        ? '正则表达式无效'
        : (searchQuery.trim() ? '无匹配结果' : '暂无内容');
      refs.list.innerHTML = `<div class="stc-empty"><i class="fa-regular fa-folder-open"></i><span>${emptyMsg}</span></div>`;
      patchSelectionUI();
      return;
    }

    const q = searchQuery.trim();
    const total = renderedItems.length;
    const density = prefs.density || 'card';

    const appendChunk = (startIdx) => {
      if (token !== renderToken || lifecycle.disposed) return;
      const frag = doc.createDocumentFragment();
      const endIdx = Math.min(total, startIdx + CHUNK_SIZE);
      for (let i = startIdx; i < endIdx; i++) {
        frag.appendChild(createRowElement(renderedItems[i], i, q, theme, density));
      }
      refs.list.appendChild(frag);

      if (startIdx === 0) {
        if (preserveScroll) {
          refs.list.scrollTop = prevScroll;
        } else if (scrollToCurrent && currentMesId != null) {
          const curEl = refs.list.querySelector('.stc-row.is-current');
          if (curEl) curEl.scrollIntoView({ block: 'center' });
        }
      }

      if (endIdx < total) {
        host.setTimeout(() => appendChunk(endIdx), 0);
      } else if (scrollToCurrent && currentMesId != null && !preserveScroll) {
        const curEl = refs.list.querySelector('.stc-row.is-current');
        if (curEl) curEl.scrollIntoView({ block: 'center' });
      }
    };

    appendChunk(0);
    patchSelectionUI();
  }

  async function handleCreateTab() {
    const name = await openPromptDialog({
      title: '新建分组',
      placeholder: '输入分组名称',
      confirmText: '创建',
    });
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    if (trimmed === '全部' || trimmed === '未分组') {
      notify('warning', '该名称不可用');
      return;
    }
    const ctx = getSTContext();
    const chatId = ctx?.chatId || 'default';
    const existing = store.getChatTabs(chatId);
    if (existing.includes(trimmed)) {
      notify('info', '分组已存在');
      return;
    }
    store.setChatTabs(chatId, [...existing, trimmed]);
    invalidateParseCache();
    activeTab = trimmed;
    renderList();
  }

  function handlePruneEmptyTabs() {
    const ctx = getSTContext();
    const chat = ctx?.chat || [];
    const chatId = ctx?.chatId || 'default';
    const used = new Set();
    for (let i = 0; i < chat.length; i++) {
      const t = chat[i]?.extra?.twtMuluTab;
      if (t) used.add(t);
    }
    const current = store.getChatTabs(chatId);
    const kept = current.filter((t) => used.has(t));
    const removed = current.length - kept.length;
    if (removed === 0) {
      notify('info', '没有空分组');
      return;
    }
    store.setChatTabs(chatId, kept);
    if (activeTab !== '__all__' && activeTab !== '__uncat__' && !kept.includes(activeTab)) {
      activeTab = '__all__';
    }
    invalidateParseCache();
    renderList();
    notify('success', `已清理 ${removed} 个空分组`);
  }

  async function pickTabForIds(targetIds) {
    const tabs = cachedIndex?.tabs || [];
    const items = [
      { key: '__clear__', label: '移出分组', icon: 'fa-solid fa-folder-minus' },
      ...tabs.map((t) => ({ key: `tab:${t}`, label: t, icon: 'fa-regular fa-folder' })),
      { key: '__new__', label: '新建分组', icon: 'fa-solid fa-plus' },
    ];
    const choice = await openActionSheet({ title: '归类分组', items });
    if (!choice) return;

    if (choice === '__clear__') {
      await setMessagesTabBatch(targetIds, '');
      notify('success', '已移出分组');
      renderList({ preserveScroll: true });
    } else if (choice === '__new__') {
      const name = await openPromptDialog({ title: '新建分组', placeholder: '输入分组名称', confirmText: '确定' });
      if (!name || !name.trim()) return;
      const trimmed = name.trim();
      const ctx = getSTContext();
      const chatId = ctx?.chatId || 'default';
      store.setChatTabs(chatId, [...store.getChatTabs(chatId), trimmed]);
      await setMessagesTabBatch(targetIds, trimmed);
      notify('success', `已归类至 ${trimmed}`);
      renderList({ preserveScroll: true });
    } else if (choice.startsWith('tab:')) {
      const tabName = choice.slice(4);
      await setMessagesTabBatch(targetIds, tabName);
      notify('success', `已归类至 ${tabName}`);
      renderList({ preserveScroll: true });
    }
  }

  async function openRowSheet(item) {
    const choice = await openActionSheet({
      title: `#${item.mesId} · ${item.title}`,
      items: [
        { key: 'jump', label: '定位跳转', icon: 'fa-solid fa-location-arrow' },
        { key: 'rename', label: '重命名', icon: 'fa-regular fa-pen-to-square' },
        { key: 'tab', label: '归类分组', icon: 'fa-regular fa-folder' },
        {
          key: 'toggle-hide',
          label: item.isHidden ? '显示楼层' : '隐藏楼层',
          icon: item.isHidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash',
        },
        { key: 'range-from', label: '从此连选', icon: 'fa-solid fa-arrows-left-right-to-line' },
        { key: 'delete', label: '删除楼层', icon: 'fa-regular fa-trash-can', danger: true },
      ],
    });
    if (!choice) return;

    if (choice === 'jump') {
      close();
      await jumpToMessage(item.mesId);
    } else if (choice === 'rename') {
      const next = await openPromptDialog({
        title: '重命名',
        placeholder: '留空恢复默认标题',
        defaultValue: item.hasCustomTitle ? item.title : '',
        confirmText: '保存',
      });
      if (next !== null) {
        await renameMessageTitle(item.mesId, next);
        renderList({ preserveScroll: true });
      }
    } else if (choice === 'tab') {
      await pickTabForIds(getItemTargetIds(item));
    } else if (choice === 'toggle-hide') {
      await setMessagesHiddenBatch([item.mesId], item.isHidden);
      notify('success', item.isHidden ? '已显示' : '已隐藏');
      renderList({ preserveScroll: true });
    } else if (choice === 'range-from') {
      isBatch = true;
      rangeMode = true;
      rangeStart = item.mesId;
      getItemTargetIds(item).forEach((id) => selectedIds.add(id));
      patchSelectionUI();
      notify('info', `起点 #${item.mesId}，请点击终点`);
    } else if (choice === 'delete') {
      const ok = await openConfirmDialog({
        title: '删除楼层',
        message: `确定永久删除 #${item.mesId} 吗？`,
        confirmText: '删除',
        danger: true,
      });
      if (!ok) return;
      await deleteMessagesBatch([item.mesId]);
      notify('success', '已删除');
      renderList({ preserveScroll: true });
    }
  }

  function toggleRowSelection(item, shiftKey) {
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
    const allSelected = ids.every((id) => selectedIds.has(id));
    if (allSelected) {
      ids.forEach((id) => selectedIds.delete(id));
    } else {
      ids.forEach((id) => selectedIds.add(id));
    }
    rangeStart = item.mesId;
    patchSelectionUI();
  }

  function bindPanelEvents() {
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
        toggleRowSelection(item, e.shiftKey);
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
        const n = await setMessagesHiddenBatch(ids, false);
        if (n > 0) notify('success', `已隐藏 ${n} 条`);
        renderList({ preserveScroll: true });
      } else if (op === 'show') {
        const n = await setMessagesHiddenBatch(ids, true);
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
      onEntryChanged: () => syncHostEntries(),
      onCreateTab: handleCreateTab,
      onPruneEmptyTabs: handlePruneEmptyTabs,
    });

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
    const ctx = getSTContext();
    if (!ctx?.chat?.length) {
      notify('info', '当前暂无消息');
      return;
    }

    ensureMounted();
    currentChar = getCurrentCharMeta();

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
    renderList({ scrollToCurrent: true });

    const chatId = String(ctx?.chatId || 'default');
    syncTTMeta(chatId).then((meta) => {
      if (!meta || !isOpen || lifecycle.disposed) return;
      invalidateParseCache();
      renderList({ preserveScroll: true });
    });

    isOpen = true;
    void rootEl.offsetWidth;
    rootEl.classList.add('is-open');
  }

  function close() {
    if (!rootEl || !isOpen) return;
    isOpen = false;
    closeDrawer();
    collapseToolbar();
    rootEl.classList.remove('is-open');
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
