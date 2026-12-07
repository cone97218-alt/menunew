// Theme: Kindle 墨水屏 — High-Contrast E-Ink Monochrome, Pixel-Crisp Progress Bar & Inverted Active Row

themeEngine.register({
  id: 'kindle',
  name: 'Kindle 墨水屏',
  swatch: ['#111111', '#f2f2ee'],
  renderHeader: ({ prefs }) => `
    <div class="stc-kd-head">
      <div class="stc-kd-tabs">
        <button type="button" class="stc-kd-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">目录</button>
        <button type="button" class="stc-kd-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">楼层</button>
      </div>
      <div class="stc-kd-acts">
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderSubbar: ({ progressPct, totalItems }) => `
    <div class="stc-kd-progbar">
      <div class="stc-kd-prog-top">
        <span>阅读进度 ${progressPct}%</span>
        <span>共 ${totalItems} 项</span>
      </div>
      <div class="stc-kd-track"><div class="stc-kd-fill" style="width:${progressPct}%"></div></div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-row-main stc-kd-row">
      <span class="stc-check">${checkInner}</span>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
        <div class="stc-kd-sub">
          <span>位置 ${floorLabel}</span>
          ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
          ${item.isHidden ? '<span>已隐藏</span>' : ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, isSearchOpen }) => `
    <div class="stc-kd-footer">
      <button type="button" class="stc-kd-fbtn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">搜索</button>
      <button type="button" class="stc-kd-fbtn" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
      <button type="button" class="stc-kd-fbtn" data-act="toggle-batch">多选</button>
      <button type="button" class="stc-kd-fbtn" data-tool="refresh">刷新</button>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="kindle"] {
  --stc-radius-shell: 2px;
  --stc-radius-card: 0px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", serif;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="light"] {
  --stc-ink: #111111;
  --stc-muted: #525252;
  --stc-faint: #888888;
  --stc-accent: #111111;
  --stc-shell-bg: #f3f3ef;
  --stc-drawer-bg: #f3f3ef;
  --stc-card: #f3f3ef;
  --stc-card-hover: #e7e7e1;
  --stc-recessed: #e9e9e3;
  --stc-pill: rgba(17, 17, 17, 0.08);
  --stc-pill-hover: rgba(17, 17, 17, 0.16);
  --stc-line: #cfcfc8;
  --stc-line-strong: #111111;
  --stc-solid: #111111;
  --stc-solid-ink: #f3f3ef;
  --stc-mark-bg: #111111;
  --stc-mark-ink: #ffffff;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="dark"] {
  --stc-ink: #ebebeb;
  --stc-muted: #9e9e9e;
  --stc-faint: #666666;
  --stc-accent: #ebebeb;
  --stc-shell-bg: #111111;
  --stc-drawer-bg: #111111;
  --stc-card: #111111;
  --stc-card-hover: #1f1f1f;
  --stc-recessed: #1c1c1c;
  --stc-pill: rgba(255, 255, 255, 0.1);
  --stc-pill-hover: rgba(255, 255, 255, 0.2);
  --stc-line: #333333;
  --stc-line-strong: #ebebeb;
  --stc-solid: #ebebeb;
  --stc-solid-ink: #111111;
  --stc-mark-bg: #ebebeb;
  --stc-mark-ink: #111111;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-shell {
  box-shadow: none;
  border: 1.5px solid var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-header {
  padding: 0 12px;
  height: 44px;
  border-bottom: 1.5px solid var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tabs {
  display: flex;
  gap: 18px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 14.5px;
  font-weight: 600;
  height: 44px;
  padding: 0 2px;
  cursor: pointer;
  border-bottom: 2.5px solid transparent;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tab.is-active {
  color: var(--stc-ink);
  border-bottom-color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-acts {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-progbar {
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-prog-top {
  display: flex;
  justify-content: space-between;
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-track {
  height: 3px;
  background: var(--stc-line);
  width: 100%;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-fill {
  height: 100%;
  background: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-list {
  padding: 0;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 12px 14px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row.is-current {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row.is-current .stc-row-title,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-row.is-current .stc-kd-sub,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-row.is-current .stc-row-more {
  color: var(--stc-solid-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 14.5px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-sub {
  display: flex;
  gap: 12px;
  margin-top: 3px;
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-footer {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  height: 42px;
  border-top: 1.5px solid var(--stc-line-strong);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-fbtn {
  appearance: none;
  border: none;
  border-right: 1px solid var(--stc-line);
  background: transparent;
  color: var(--stc-ink);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-fbtn:last-child {
  border-right: none;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-fbtn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
}
`,
});
