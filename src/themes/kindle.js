// Theme: Kindle 墨水屏 — Refined Kindle Oasis/Scribe Warm-Ivory E-Ink Aesthetic

themeEngine.register({
  id: 'kindle',
  name: 'Kindle 墨水屏',
  swatch: ['#262624', '#f1f0ea'],
  renderHeader: ({ prefs }) => `
    <div class="stc-kd-bar">
      <button type="button" class="stc-kd-btn" data-act="close" aria-label="关闭">
        <i class="fa-solid fa-chevron-left"></i>
      </button>
      <div class="stc-kd-tabs">
        <button type="button" class="stc-kd-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">目录</button>
        <button type="button" class="stc-kd-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">楼层</button>
      </div>
      <button type="button" class="stc-kd-aa" data-tool="settings" aria-label="设置">Aa</button>
    </div>
  `,
  renderRow: ({ item, itemIdx, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-row-main stc-kd-row">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-kd-dot ${isCurrent ? 'is-cur' : ''}"></span>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span></div>
        ${item.isHidden || item.tab ? `<div class="stc-kd-note">${[item.tab, item.isHidden ? '已隐藏' : ''].filter(Boolean).join(' · ')}</div>` : ''}
      </div>
      <span class="stc-kd-loc">${item.mesId}</span>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, progressPct, isSearchOpen }) => `
    <div class="stc-kd-status">
      <div class="stc-kd-slider">
        <div class="stc-kd-slider-fill" style="width:${progressPct}%"></div>
        <span class="stc-kd-slider-dot" style="left:${progressPct}%"></span>
      </div>
      <div class="stc-kd-foot-row">
        <div class="stc-kd-foot-acts">
          <button type="button" class="stc-kd-txt ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">搜索</button>
          <button type="button" class="stc-kd-txt" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
          <button type="button" class="stc-kd-txt" data-act="toggle-batch">多选</button>
        </div>
        <span class="stc-kd-pct">${progressPct}%</span>
      </div>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="kindle"] {
  --stc-radius-shell: 6px;
  --stc-radius-card: 0px;
  --stc-serif: "Songti SC", "Noto Serif SC", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="light"] {
  --stc-ink: #222220;
  --stc-muted: #6e6d68;
  --stc-faint: #a3a29b;
  --stc-accent: #222220;
  --stc-shell-bg: #f1f0ea;
  --stc-drawer-bg: #f3f2ec;
  --stc-card: transparent;
  --stc-card-hover: rgba(34, 34, 32, 0.04);
  --stc-recessed: #e7e6df;
  --stc-pill: rgba(34, 34, 32, 0.07);
  --stc-pill-hover: rgba(34, 34, 32, 0.14);
  --stc-line: #deddd5;
  --stc-line-strong: #1a1a1a;
  --stc-kd-bezel: #1a1a1a;
  --stc-solid: #222220;
  --stc-solid-ink: #f1f0ea;
  --stc-mark-bg: rgba(34, 34, 32, 0.14);
  --stc-mark-ink: #000000;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="dark"] {
  --stc-ink: #dcdbd5;
  --stc-muted: #8c8b85;
  --stc-faint: #575651;
  --stc-accent: #dcdbd5;
  --stc-shell-bg: #181817;
  --stc-drawer-bg: #1c1c1b;
  --stc-card: transparent;
  --stc-card-hover: rgba(220, 219, 213, 0.05);
  --stc-recessed: #222220;
  --stc-pill: rgba(220, 219, 213, 0.09);
  --stc-pill-hover: rgba(220, 219, 213, 0.16);
  --stc-line: #2d2d2a;
  --stc-line-strong: #4a4a45;
  --stc-kd-bezel: #0b0b0a;
  --stc-solid: #dcdbd5;
  --stc-solid-ink: #181817;
  --stc-mark-bg: rgba(220, 219, 213, 0.2);
  --stc-mark-ink: #ffffff;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-shell {
  box-shadow: 0 14px 36px -12px rgba(0, 0, 0, 0.42), inset 0 0 0 1px rgba(0, 0, 0, 0.08);
  border: 3px solid var(--stc-kd-bezel);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-header {
  height: 44px;
  padding: 0 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-bar {
  width: 100%;
  display: grid;
  grid-template-columns: 36px 1fr 36px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 15px;
  height: 44px;
  padding: 0 4px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tab.is-active {
  color: var(--stc-ink);
  font-weight: 700;
  border-bottom-color: var(--stc-ink);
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
  font-size: 15.5px;
  justify-self: end;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-list {
  padding: 6px 18px 12px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 13px 2px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: transparent;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-dot.is-cur {
  background: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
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
  color: var(--stc-faint);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-status {
  padding: 10px 18px calc(10px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--stc-line);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-slider {
  position: relative;
  height: 1.5px;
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
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--stc-ink);
  transform: translate(-50%, -50%);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-foot-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-foot-acts {
  display: flex;
  align-items: center;
  gap: 16px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 13px;
  cursor: pointer;
  padding: 2px 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt.is-active,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt:hover {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-pct {
  font-family: var(--stc-mono);
  font-size: 11.5px;
  color: var(--stc-muted);
}
`,
});
