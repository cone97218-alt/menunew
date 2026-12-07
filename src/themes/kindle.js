// Theme: Kindle 墨水屏 — Authentic Kindle Paperwhite Matte E-Ink UI, Aa Bar, Triangle Pointer & Slider Footer

themeEngine.register({
  id: 'kindle',
  name: 'Kindle 墨水屏',
  swatch: ['#1a1a1a', '#ecece6'],
  renderHeader: ({ charMeta }) => `
    <div class="stc-kd-bar">
      <button type="button" class="stc-kd-btn" data-act="close" aria-label="关闭">
        <i class="fa-solid fa-chevron-left"></i>
      </button>
      <span class="stc-kd-book">${escapeHtml(charMeta?.name || '目录')}</span>
      <button type="button" class="stc-kd-aa" data-tool="settings" aria-label="设置">Aa</button>
    </div>
  `,
  renderSubbar: ({ prefs, isSearchOpen }) => `
    <div class="stc-kd-subbar">
      <div class="stc-kd-seg">
        <button type="button" class="stc-kd-seg-btn ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">目录</button>
        <button type="button" class="stc-kd-seg-btn ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">楼层</button>
      </div>
      <div class="stc-kd-sub-acts">
        <button type="button" class="stc-kd-txt ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">搜索</button>
        <button type="button" class="stc-kd-txt" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
        <button type="button" class="stc-kd-txt" data-act="toggle-batch">多选</button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-row-main stc-kd-row">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-kd-ptr">${isCurrent ? '▸' : ''}</span>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span></div>
        ${item.isHidden || item.tab ? `<div class="stc-kd-note">${[item.tab, item.isHidden ? '已隐藏' : ''].filter(Boolean).join(' · ')}</div>` : ''}
      </div>
      <span class="stc-kd-loc">${item.mesId}</span>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ progressPct, totalFloors }) => `
    <div class="stc-kd-status">
      <div class="stc-kd-slider">
        <div class="stc-kd-slider-fill" style="width:${progressPct}%"></div>
        <span class="stc-kd-slider-dot" style="left:${progressPct}%"></span>
      </div>
      <div class="stc-kd-status-text">
        <span>共 ${totalFloors} 楼</span>
        <span>${progressPct}%</span>
      </div>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="kindle"] {
  --stc-radius-shell: 3px;
  --stc-radius-card: 0px;
  --stc-serif: "Songti SC", "Noto Serif SC", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="light"] {
  --stc-ink: #1a1a1a;
  --stc-muted: #595954;
  --stc-faint: #8c8c85;
  --stc-accent: #1a1a1a;
  --stc-shell-bg: #ecece6;
  --stc-drawer-bg: #ecece6;
  --stc-card: #ecece6;
  --stc-card-hover: #e1e1da;
  --stc-recessed: #e3e3dc;
  --stc-pill: rgba(26, 26, 26, 0.08);
  --stc-pill-hover: rgba(26, 26, 26, 0.16);
  --stc-line: #c9c9c0;
  --stc-line-strong: #1a1a1a;
  --stc-solid: #1a1a1a;
  --stc-solid-ink: #ecece6;
  --stc-mark-bg: #1a1a1a;
  --stc-mark-ink: #ecece6;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="dark"] {
  --stc-ink: #dcdcd6;
  --stc-muted: #8f8f88;
  --stc-faint: #5e5e58;
  --stc-accent: #dcdcd6;
  --stc-shell-bg: #171716;
  --stc-drawer-bg: #171716;
  --stc-card: #171716;
  --stc-card-hover: #222220;
  --stc-recessed: #20201e;
  --stc-pill: rgba(220, 220, 214, 0.1);
  --stc-pill-hover: rgba(220, 220, 214, 0.18);
  --stc-line: #343430;
  --stc-line-strong: #dcdcd6;
  --stc-solid: #dcdcd6;
  --stc-solid-ink: #171716;
  --stc-mark-bg: #dcdcd6;
  --stc-mark-ink: #171716;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-shell {
  box-shadow: none;
  border: 1.5px solid var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-header {
  height: 40px;
  padding: 0 12px;
  border-bottom: 1px solid var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-bar {
  width: 100%;
  display: grid;
  grid-template-columns: 36px 1fr 36px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-book {
  text-align: center;
  font-family: var(--stc-serif);
  font-size: 14.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-btn,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-aa {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-ink);
  cursor: pointer;
  padding: 4px;
  font-size: 15px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-aa {
  font-family: var(--stc-serif);
  font-weight: 700;
  font-size: 16px;
  justify-self: end;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-subbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-seg {
  display: inline-flex;
  border: 1.5px solid var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-ink);
  font-size: 12.5px;
  font-weight: 600;
  padding: 4px 12px;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-seg-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-sub-acts {
  display: flex;
  align-items: center;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt.is-active {
  color: var(--stc-ink);
  text-decoration: underline;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-list {
  padding: 0 14px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 12px 2px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-ptr {
  width: 12px;
  font-size: 12px;
  color: var(--stc-ink);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 15px;
  font-weight: 400;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row-title.is-cur {
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-note {
  font-size: 11px;
  color: var(--stc-muted);
  margin-top: 2px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-loc {
  font-family: var(--stc-mono);
  font-size: 12px;
  color: var(--stc-muted);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-status {
  padding: 8px 16px calc(10px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--stc-line);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-slider {
  position: relative;
  height: 2px;
  background: var(--stc-line);
  width: 100%;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-slider-fill {
  height: 100%;
  background: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-slider-dot {
  position: absolute;
  top: 50%;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--stc-ink);
  transform: translate(-50%, -50%);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-status-text {
  display: flex;
  justify-content: space-between;
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
}
`,
});
