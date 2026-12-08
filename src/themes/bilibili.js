// Theme: B站选集 (Bilibili) — Authentic Bilibili Anthology Drawer, P-Index Pills & Pink Active Wave

themeEngine.register({
  id: 'bilibili',
  name: 'B站选集',
  swatch: ['#fb7299', '#00aeec'],
  renderHeader: ({ prefs, totalItems, isSearchOpen }) => `
    <div class="stc-bili-head">
      <div class="stc-bili-left">
        <span class="stc-bili-title">合集</span>
        <span class="stc-bili-count">${totalItems}</span>
        <div class="stc-bili-tabs">
          <button type="button" class="stc-bili-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">选集</button>
          <button type="button" class="stc-bili-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">分P</button>
        </div>
      </div>
      <div class="stc-bili-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="sort" title="排序"><i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-1-9' : 'fa-arrow-up-9-1'}"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-bili-card">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-bili-p ${isCurrent ? 'is-cur' : ''}">
        ${isCurrent ? '<i class="fa-solid fa-chart-simple"></i>' : `P${orderNum}`}
      </span>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span></div>
        <div class="stc-bili-meta">
          <span>${floorLabel}</span>
          ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
          ${item.tab ? `<span class="stc-bili-tag">${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-bili-warn">已隐藏</span>' : ''}
          ${marksHtml || ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  css: `
#${ROOT_ID}[data-stc-theme="bilibili"] {
  --stc-radius-shell: 14px;
  --stc-radius-card: 8px;
}

#${ROOT_ID}[data-stc-theme="bilibili"][data-stc-mode="light"] {
  --stc-ink: #18191c;
  --stc-muted: #61666d;
  --stc-faint: #9499a0;
  --stc-accent: #fb7299;
  --stc-bili-blue: #00aeec;
  --stc-bili-pink-soft: rgba(251, 114, 153, 0.1);
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #f6f7f8;
  --stc-card-hover: #eff1f3;
  --stc-recessed: #f1f2f3;
  --stc-pill: #f1f2f3;
  --stc-pill-hover: #e3e5e7;
  --stc-line: #e3e5e7;
  --stc-line-strong: #c9ccd0;
  --stc-solid: #fb7299;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(251, 114, 153, 0.16);
  --stc-mark-ink: #d43f6b;
}

#${ROOT_ID}[data-stc-theme="bilibili"][data-stc-mode="dark"] {
  --stc-ink: #e7e9ec;
  --stc-muted: #9499a0;
  --stc-faint: #61666d;
  --stc-accent: #fb7299;
  --stc-bili-blue: #23ade5;
  --stc-bili-pink-soft: rgba(251, 114, 153, 0.16);
  --stc-shell-bg: #18191c;
  --stc-drawer-bg: #1e2024;
  --stc-card: #232529;
  --stc-card-hover: #2c2f35;
  --stc-recessed: #202226;
  --stc-pill: #26282d;
  --stc-pill-hover: #32353c;
  --stc-line: #2d3036;
  --stc-line-strong: #464a53;
  --stc-solid: #fb7299;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(251, 114, 153, 0.24);
  --stc-mark-ink: #ffafc6;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-header {
  height: 46px;
  padding: 0 10px 0 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-title {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-count {
  font-size: 11px;
  font-family: var(--stc-mono);
  color: var(--stc-muted);
  background: var(--stc-pill);
  padding: 1px 6px;
  border-radius: 99px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tabs {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 4px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tab.is-active {
  color: var(--stc-accent);
  background: var(--stc-bili-pink-soft);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-acts {
  display: flex;
  align-items: center;
  gap: 1px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-list {
  padding: 10px 12px 14px;
  gap: 7px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-row {
  border: 1px solid transparent;
  padding: 10px 10px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-row.is-current {
  box-shadow: none;
  border-color: var(--stc-accent);
  background: var(--stc-bili-pink-soft);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-card {
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-p {
  min-width: 34px;
  height: 24px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--stc-shell-bg);
  border: 1px solid var(--stc-line);
  color: var(--stc-muted);
  font-family: var(--stc-mono);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-p.is-cur {
  background: var(--stc-accent);
  border-color: var(--stc-accent);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-row-title.is-cur {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--stc-faint);
  margin-top: 3px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tag {
  color: var(--stc-bili-blue);
  background: rgba(0, 174, 236, 0.1);
  padding: 0 5px;
  border-radius: 4px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-warn {
  color: var(--stc-danger);
}
`,
});
