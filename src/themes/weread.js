// Theme: 微信阅读 (WeRead) — Vertical Book Cover Header, Airy iOS Inset Dividers & Bottom Tab Bar

themeEngine.register({
  id: 'weread',
  name: '微信阅读',
  swatch: ['#2d8cf0', '#f7f8fa'],
  renderHeader: ({ charMeta, totalItems, totalWords, prefs }) => {
    const cover = charMeta?.avatarUrl
      ? `<img src="${escapeHtml(charMeta.avatarUrl)}" alt="" />`
      : `<i class="fa-solid fa-book"></i>`;
    const wordsLabel = totalWords >= 10000
      ? `${(totalWords / 10000).toFixed(1)} 万字`
      : `${totalWords} 字`;
    return `
      <div class="stc-wr-head">
        <div class="stc-wr-cover">${cover}</div>
        <div class="stc-wr-book">
          <div class="stc-wr-name">${escapeHtml(charMeta?.name || '章节目录')}</div>
          <div class="stc-wr-stat">共 ${totalItems} 项 · ${wordsLabel}</div>
        </div>
        <div class="stc-wr-top-acts">
          <button type="button" class="stc-icon-btn" data-tool="sort" title="排序">
            <i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i>
          </button>
          <button type="button" class="stc-icon-btn" data-tool="settings" title="设置">
            <i class="fa-solid fa-sliders"></i>
          </button>
          <button type="button" class="stc-icon-btn" data-act="close" title="关闭">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>
    `;
  },
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-wr-row">
      <span class="stc-check">${checkInner}</span>
      <div class="stc-row-body">
        <div class="stc-row-title-line">
          ${isCurrent ? '<span class="stc-wr-dot"></span>' : ''}
          <span class="stc-row-title">${titleHtml}</span>
        </div>
        <div class="stc-wr-meta">
          <span>${floorLabel}</span>
          ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
          ${item.tab ? `<span>${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-wr-hid">已隐藏</span>' : ''}
          ${marksHtml || ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, isSearchOpen }) => `
    <div class="stc-wr-footer">
      <button type="button" class="stc-wr-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">目录</button>
      <button type="button" class="stc-wr-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">楼层</button>
      <button type="button" class="stc-wr-tab ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">搜索</button>
      <button type="button" class="stc-wr-tab" data-act="toggle-batch">多选</button>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="weread"] {
  --stc-radius-shell: 20px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="weread"][data-stc-mode="light"] {
  --stc-ink: #1f2329;
  --stc-muted: #8a919f;
  --stc-faint: #b4bac4;
  --stc-accent: #2d8cf0;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f7f9fc;
  --stc-recessed: #f2f4f7;
  --stc-pill: rgba(45, 140, 240, 0.1);
  --stc-pill-hover: rgba(45, 140, 240, 0.16);
  --stc-line: #f0f2f5;
  --stc-line-strong: #d9e2ec;
  --stc-solid: #2d8cf0;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(45, 140, 240, 0.16);
  --stc-mark-ink: #1463b8;
}

#${ROOT_ID}[data-stc-theme="weread"][data-stc-mode="dark"] {
  --stc-ink: #d4d8df;
  --stc-muted: #7c828d;
  --stc-faint: #555b66;
  --stc-accent: #4aa3ff;
  --stc-shell-bg: #16181c;
  --stc-drawer-bg: #1c1f24;
  --stc-card: #16181c;
  --stc-card-hover: #1e2127;
  --stc-recessed: #202329;
  --stc-pill: rgba(74, 163, 255, 0.14);
  --stc-pill-hover: rgba(74, 163, 255, 0.22);
  --stc-line: rgba(255, 255, 255, 0.06);
  --stc-line-strong: rgba(255, 255, 255, 0.14);
  --stc-solid: #4aa3ff;
  --stc-solid-ink: #101418;
  --stc-mark-bg: rgba(74, 163, 255, 0.24);
  --stc-mark-ink: #a8d4ff;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-header {
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-head {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-cover {
  width: 38px;
  height: 50px;
  border-radius: 5px;
  background: var(--stc-recessed);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--stc-muted);
  box-shadow: 0 4px 10px -2px rgba(0, 0, 0, 0.18);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-book {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-stat {
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-top-acts {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-list {
  padding: 0 0 12px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row {
  border: none;
  border-radius: 0;
  padding: 13px 16px 13px 18px;
  position: relative;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row::after {
  content: '';
  position: absolute;
  left: 18px;
  right: 16px;
  bottom: 0;
  height: 1px;
  background: var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row.is-current .stc-row-title {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--stc-accent);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-hid {
  color: var(--stc-danger);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-footer {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  height: 46px;
  border-top: 1px solid var(--stc-line);
  background: var(--stc-shell-bg);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-tab.is-active {
  color: var(--stc-accent);
  font-weight: 700;
}
`,
});
