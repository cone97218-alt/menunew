// Theme: 晋江文学城 (JJWXC) — Authentic 1:1 Emerald Top Bar, 2-Col Tabular Ledger & Bottom Split Bar

themeEngine.register({
  id: 'jjwxc',
  name: '晋江文学城',
  swatch: ['#259f82', '#ffffff'],
  renderHeader: ({ prefs }) => {
    const isFloors = prefs.viewMode === 'floors';
    return `
      <div class="stc-jj-topbar">
        <button type="button" class="stc-jj-nav-btn" data-act="close" aria-label="关闭">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <span class="stc-jj-nav-title">${isFloors ? '全部楼层' : '章节目录'}</span>
        <div class="stc-jj-nav-right">
          <button type="button" class="stc-jj-nav-text" data-act="toggle-view">${isFloors ? '目录' : '楼层'}</button>
          <button type="button" class="stc-jj-nav-btn" data-tool="settings" aria-label="设置">
            <i class="fa-solid fa-ellipsis"></i>
          </button>
        </div>
      </div>
    `;
  },
  renderSubbar: ({ prefs }) => `
    <div class="stc-jj-colhead">
      <span class="stc-jj-col-l">${prefs.viewMode === 'floors' ? '楼层' : '章节标题'}</span>
      <span class="stc-jj-col-m">内容提要</span>
      <button type="button" class="stc-jj-sort-link" data-tool="sort">
        ${prefs.sortOrder === 'asc' ? '倒序排序' : '正序排序'}
      </button>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => {
    const chapLabel = item.kind === 'floor' ? escapeHtml(item.name) : `第 ${orderNum} 章`;
    return `
      <div class="stc-row-main stc-jj-ledger">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-jj-idx">${orderNum}</span>
        <div class="stc-jj-col1">
          <div class="stc-jj-chap">${chapLabel}</div>
          <div class="stc-jj-sub">${floorLabel}</div>
        </div>
        <div class="stc-jj-col2">
          <div class="stc-jj-summary">${titleHtml}</div>
          <div class="stc-jj-sub stc-jj-subrow">
            ${item.charCount > 0 ? `${item.charCount}字` : ''}
            ${item.tab ? ` · ${escapeHtml(item.tab)}` : ''}
            ${item.isHidden ? ' · 已隐藏' : ''}
            ${marksHtml || ''}
          </div>
        </div>
        <span class="stc-jj-tick ${isCurrent ? 'is-cur' : ''}">
          <i class="fa-solid ${isCurrent ? 'fa-bookmark' : 'fa-check'}"></i>
        </span>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
          <i class="fa-solid fa-ellipsis-vertical"></i>
        </button>
      </div>
      ${snippetsHtml}
    `;
  },
  renderFooter: ({ isSearchOpen }) => `
    <div class="stc-jj-footer">
      <button type="button" class="stc-jj-foot-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">搜索定位</button>
      <span class="stc-jj-foot-sep"></span>
      <button type="button" class="stc-jj-foot-btn" data-act="toggle-batch">批量管理</button>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="jjwxc"] {
  --stc-jj-green: #259f82;
  --stc-jj-green-text: #259f82;
  --stc-radius-shell: 14px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="light"] {
  --stc-ink: #2c2c2c;
  --stc-muted: #8c8c8c;
  --stc-faint: #b5b5b5;
  --stc-accent: #259f82;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f5fbf9;
  --stc-recessed: #f4f7f6;
  --stc-pill: rgba(37, 159, 130, 0.09);
  --stc-pill-hover: rgba(37, 159, 130, 0.16);
  --stc-line: #eeeeee;
  --stc-line-strong: #d4e8e2;
  --stc-solid: #259f82;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(37, 159, 130, 0.18);
  --stc-mark-ink: #146954;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="dark"] {
  --stc-jj-green: #182b26;
  --stc-jj-green-text: #45b89a;
  --stc-ink: #d2d6d5;
  --stc-muted: #808886;
  --stc-faint: #555c5a;
  --stc-accent: #45b89a;
  --stc-shell-bg: #141615;
  --stc-drawer-bg: #191c1b;
  --stc-card: #141615;
  --stc-card-hover: #1d2220;
  --stc-recessed: #1b1f1e;
  --stc-pill: rgba(69, 184, 154, 0.14);
  --stc-pill-hover: rgba(69, 184, 154, 0.22);
  --stc-line: rgba(255, 255, 255, 0.07);
  --stc-line-strong: rgba(69, 184, 154, 0.34);
  --stc-solid: #45b89a;
  --stc-solid-ink: #0f1413;
  --stc-mark-bg: rgba(69, 184, 154, 0.24);
  --stc-mark-ink: #a8f0dc;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header {
  padding: 0;
  border-bottom: none;
  background: var(--stc-jj-green);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-topbar {
  width: 100%;
  height: 46px;
  padding: 0 10px;
  display: grid;
  grid-template-columns: 72px 1fr 72px;
  align-items: center;
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-title {
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0.04em;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-btn,
#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-text {
  appearance: none;
  border: none;
  background: transparent;
  color: #ffffff;
  font-size: 14px;
  padding: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-btn {
  justify-self: start;
  font-size: 16px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-colhead {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid var(--stc-line);
  background: var(--stc-shell-bg);
  font-size: 13px;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col-l {
  width: 36%;
  padding-left: 22px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col-m {
  flex: 1;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-sort-link {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-jj-green-text);
  font-size: 13px;
  cursor: pointer;
  padding: 2px 0;
  white-space: nowrap;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-list {
  padding: 0;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 10px 10px 10px 12px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row.is-current {
  box-shadow: none;
  background: color-mix(in srgb, var(--stc-accent) 7%, var(--stc-card));
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-ledger {
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-idx {
  width: 24px;
  font-size: 13px;
  color: var(--stc-ink);
  flex-shrink: 0;
  text-align: left;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col1 {
  width: 28%;
  min-width: 72px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-chap {
  font-size: 13.5px;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col2 {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-summary {
  font-size: 13.5px;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row.is-current .stc-jj-chap,
#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row.is-current .stc-jj-summary {
  color: var(--stc-jj-green-text);
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-sub {
  font-size: 11px;
  color: var(--stc-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-tick {
  color: var(--stc-jj-green-text);
  font-size: 12px;
  opacity: 0.72;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-tick.is-cur {
  color: #e55656;
  opacity: 1;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-footer {
  display: flex;
  align-items: center;
  height: 46px;
  border-top: 1px solid var(--stc-line);
  background: var(--stc-shell-bg);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-foot-btn {
  appearance: none;
  border: none;
  background: transparent;
  flex: 1;
  height: 100%;
  color: var(--stc-jj-green-text);
  font-size: 14.5px;
  font-weight: 500;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-foot-sep {
  width: 1px;
  height: 18px;
  background: var(--stc-line);
}
`,
});
