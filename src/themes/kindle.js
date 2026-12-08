// Theme: Kindle 墨水屏 — Seamless Skeuomorphic Kindle Chassis (Zero-Seam Matte Black Shell + Tall Chin w/ Wordmark)

themeEngine.register({
  id: 'kindle',
  name: 'Kindle 墨水屏',
  swatch: ['#181817', '#efeee8'],
  renderHeader: ({ prefs }) => `
    <div class="stc-kd-bar">
      <button type="button" class="stc-kd-btn" data-act="close" aria-label="关闭">
        <i class="fa-solid fa-chevron-left"></i>
      </button>
      <div class="stc-kd-tabs">
        <button type="button" class="stc-kd-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">前往</button>
        <button type="button" class="stc-kd-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">全部位置</button>
      </div>
      <button type="button" class="stc-kd-aa" data-tool="settings" aria-label="显示设置">Aa</button>
    </div>
  `,
  renderRow: ({ item, itemIdx, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-kd-row">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-kd-dot ${isCurrent ? 'is-cur' : ''}"></span>
      <div class="stc-row-body">
        <div class="stc-row-title-line">
          <span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span>
          ${marksHtml || ''}
        </div>
        ${item.isHidden || item.tab ? `<div class="stc-kd-note">${[item.tab, item.isHidden ? '已隐藏' : ''].filter(Boolean).join(' · ')}</div>` : ''}
      </div>
      <span class="stc-kd-loc">位置 ${item.mesId}</span>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, progressPct, isSearchOpen }) => `
    <div class="stc-kd-foot-wrap">
      <div class="stc-kd-status">
        <div class="stc-kd-slider">
          <div class="stc-kd-slider-fill" style="width:${progressPct}%"></div>
          <span class="stc-kd-slider-dot" style="left:${progressPct}%"></span>
        </div>
        <div class="stc-kd-foot-row">
          <div class="stc-kd-foot-acts">
            <button type="button" class="stc-kd-txt ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">书中搜索</button>
            <button type="button" class="stc-kd-txt" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
            <button type="button" class="stc-kd-txt" data-act="toggle-batch">批量</button>
          </div>
          <span class="stc-kd-pct">已读 ${progressPct}%</span>
        </div>
      </div>
      <div class="stc-kd-chin" aria-hidden="true">
        <span class="stc-kd-wordmark">kindle</span>
      </div>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="kindle"] {
  --stc-radius-shell: 18px;
  --stc-radius-card: 0px;
  --stc-serif: "Songti SC", "Noto Serif SC", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="light"] {
  --stc-ink: #1e1e1c;
  --stc-muted: #66655f;
  --stc-faint: #9a9991;
  --stc-accent: #1e1e1c;
  --stc-shell-bg: #efeee8;
  --stc-drawer-bg: #f3f2ec;
  --stc-card: transparent;
  --stc-card-hover: rgba(30, 30, 28, 0.045);
  --stc-recessed: #e5e4dc;
  --stc-pill: rgba(30, 30, 28, 0.07);
  --stc-pill-hover: rgba(30, 30, 28, 0.14);
  --stc-line: #d9d8cf;
  --stc-line-strong: #1c1c1a;
  --stc-kd-bezel: #1a1a19;
  --stc-kd-bezel-edge: #323230;
  --stc-kd-logo: rgba(255, 255, 255, 0.36);
  --stc-solid: #1e1e1c;
  --stc-solid-ink: #efeee8;
  --stc-mark-bg: rgba(30, 30, 28, 0.16);
  --stc-mark-ink: #000000;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="dark"] {
  --stc-ink: #dcdbd5;
  --stc-muted: #8c8b85;
  --stc-faint: #575651;
  --stc-accent: #dcdbd5;
  --stc-shell-bg: #161615;
  --stc-drawer-bg: #1c1c1b;
  --stc-card: transparent;
  --stc-card-hover: rgba(220, 219, 213, 0.05);
  --stc-recessed: #222220;
  --stc-pill: rgba(220, 219, 213, 0.09);
  --stc-pill-hover: rgba(220, 219, 213, 0.16);
  --stc-line: #2d2d2a;
  --stc-line-strong: #4a4a45;
  --stc-kd-bezel: #0d0d0c;
  --stc-kd-bezel-edge: #272725;
  --stc-kd-logo: rgba(255, 255, 255, 0.25);
  --stc-solid: #dcdbd5;
  --stc-solid-ink: #161615;
  --stc-mark-bg: rgba(220, 219, 213, 0.2);
  --stc-mark-ink: #ffffff;
}

/* Entire shell is the matte black Kindle chassis so zero white hairline seam can appear at any DPR */
#${ROOT_ID}[data-stc-theme="kindle"] .stc-shell {
  background: var(--stc-kd-bezel);
  padding: 12px 11px 0 11px;
  border: 1px solid var(--stc-kd-bezel-edge);
  box-shadow:
    0 22px 48px -12px rgba(0, 0, 0, 0.56),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-header,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-controls,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-tabs-row,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-list,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-status,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-batch-dock {
  background: var(--stc-shell-bg);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-header {
  height: 42px;
  padding: 0 12px;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 4px 4px 0 0;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.09);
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
  gap: 20px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 14.5px;
  height: 42px;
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
  padding: 6px 16px 12px;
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
  font-size: 14.5px;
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
  font-size: 11px;
  color: var(--stc-faint);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-foot-wrap {
  display: flex;
  flex-direction: column;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-status {
  padding: 9px 16px 10px;
  border-top: 1px solid var(--stc-line);
  border-radius: 0 0 4px 4px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  box-shadow: inset 0 -1px 3px rgba(0, 0, 0, 0.08);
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
  gap: 14px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 12.5px;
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
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-chin {
  background: transparent;
  height: calc(48px + env(safe-area-inset-bottom, 0px));
  padding-bottom: env(safe-area-inset-bottom, 0px);
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-wordmark {
  font-family: "Helvetica Neue", "Arial", sans-serif;
  font-size: 14.5px;
  font-weight: 500;
  letter-spacing: 0.16em;
  color: var(--stc-kd-logo);
  text-transform: lowercase;
}

#${ROOT_ID}[data-stc-theme="kindle"].is-batch .stc-batch-dock {
  border-radius: 0 0 4px 4px;
  margin-bottom: 12px;
}
`,
});
