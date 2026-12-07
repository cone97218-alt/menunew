// Theme 1: 灵动跟随 — Refined Apple Books / Minimal Reader UI (Dual-Follows ST-PageRed Pure Paper & ST SmartTheme)

themeEngine.register({
  id: 'smart-default',
  name: '灵动跟随',
  swatch: ['#3b82f6', '#e4e4e7'],
  renderHeader: ({ prefs, totalItems, isSearchOpen }) => `
    <div class="stc-sd-head">
      <div class="stc-sd-tabs">
        <button type="button" class="stc-sd-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">
          目录<span class="stc-sd-num">${prefs.viewMode !== 'floors' ? totalItems : ''}</span>
        </button>
        <button type="button" class="stc-sd-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">
          楼层<span class="stc-sd-num">${prefs.viewMode === 'floors' ? totalItems : ''}</span>
        </button>
      </div>
      <div class="stc-sd-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => {
    const metaParts = [
      floorLabel,
      item.charCount > 0 ? `${item.charCount} 字` : '',
      item.kind === 'floor' ? item.name : '',
      item.tab || '',
      item.isHidden ? '已隐藏' : '',
    ].filter(Boolean);
    return `
      <div class="stc-row-main stc-sd-row">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-sd-dot ${isCurrent ? 'is-cur' : ''}" aria-hidden="true"></span>
        <div class="stc-row-body">
          <div class="stc-row-title-line">
            <span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span>
          </div>
          <div class="stc-sd-meta">${escapeHtml(metaParts.join(' · '))}</div>
        </div>
        <button type="button" class="stc-row-more stc-sd-more" data-more-idx="${itemIdx}" aria-label="操作">
          <i class="fa-solid fa-ellipsis"></i>
        </button>
      </div>
      ${snippetsHtml}
    `;
  },
  renderFooter: ({ prefs, totalItems, progressPct }) => `
    <div class="stc-sd-foot">
      <div class="stc-sd-prog"><span style="width:${progressPct}%"></span></div>
      <div class="stc-sd-foot-inner">
        <div class="stc-sd-foot-acts">
          <button type="button" class="stc-sd-foot-btn" data-tool="sort">
            <i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i>
            <span>${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</span>
          </button>
          <button type="button" class="stc-sd-foot-btn" data-act="toggle-batch">
            <i class="fa-solid fa-list-check"></i>
            <span>多选</span>
          </button>
        </div>
        <span class="stc-sd-stat">共 ${totalItems} 项 · ${progressPct}%</span>
      </div>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="smart-default"] {
  --stc-radius-shell: 18px;
  --stc-radius-card: 0px;
  --stc-serif: "Songti SC", "Noto Serif SC", "STSong", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="light"] {
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(234, 179, 8, 0.28);
  --stc-mark-ink: inherit;
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="dark"] {
  --stc-solid: #f4f4f5;
  --stc-solid-ink: #18181b;
  --stc-mark-bg: rgba(250, 204, 21, 0.24);
  --stc-mark-ink: #fef08a;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-shell {
  box-shadow: 0 22px 54px -14px rgba(0, 0, 0, 0.36);
  border: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-header {
  height: 48px;
  padding: 0 12px 0 18px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-tabs {
  display: flex;
  align-items: center;
  gap: 20px;
  height: 48px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 15px;
  font-weight: 500;
  height: 100%;
  padding: 0 2px;
  cursor: pointer;
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  transition: color 0.14s ease;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-tab.is-active {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-tab.is-active::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2.5px;
  border-radius: 99px;
  background: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-num {
  font-family: var(--stc-mono);
  font-size: 11px;
  font-weight: 500;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-num:empty {
  display: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-acts {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-list {
  padding: 4px 18px 12px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row {
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 13px 2px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row:last-child {
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row:hover {
  background: var(--stc-card-hover);
  margin: 0 -8px;
  padding: 13px 10px;
  border-radius: 10px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-row {
  gap: 10px;
  align-items: flex-start;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-top: 8px;
  flex-shrink: 0;
  background: transparent;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-dot.is-cur {
  background: var(--stc-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--stc-accent) 20%, transparent);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title {
  font-size: 14.5px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-pure-sync="1"] .stc-row-title,
#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-pure-sync="1"] .stc-sd-tab {
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-meta {
  font-size: 11.5px;
  color: var(--stc-faint);
  margin-top: 3px;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-more {
  opacity: 0.45;
  margin-top: 1px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row:hover .stc-sd-more {
  opacity: 0.9;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-foot {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-prog {
  height: 2px;
  background: var(--stc-line);
  width: 100%;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-prog span {
  display: block;
  height: 100%;
  background: var(--stc-accent);
  transition: width 0.2s ease;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-foot-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 16px calc(10px + env(safe-area-inset-bottom, 0px));
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-foot-acts {
  display: flex;
  align-items: center;
  gap: 14px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-foot-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 6px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-foot-btn:hover,
#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-foot-btn.is-active {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-sd-stat {
  font-family: var(--stc-mono);
  font-size: 11.5px;
  color: var(--stc-faint);
}
`,
});
