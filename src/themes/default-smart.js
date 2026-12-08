// Theme 1: 灵动跟随 — Authentic Fanqie/Qidian Reader TOC Drawer (Book Cover Header + Sort Subbar + Clean Chapter List, Dual-Follows ST-PageRed & SmartTheme)

themeEngine.register({
  id: 'smart-default',
  name: '灵动跟随',
  swatch: ['#f97316', '#f5f0e6'],
  renderHeader: ({ charMeta, totalItems, progressPct, isSearchOpen }) => {
    const cover = charMeta?.avatarUrl
      ? `<img class="stc-fq-cover-img" src="${escapeHtml(charMeta.avatarUrl)}" alt="" />`
      : '<i class="fa-solid fa-book-open"></i>';
    const bookName = escapeHtml(charMeta?.name || '当前书籍');
    return `
      <div class="stc-fq-head">
        <div class="stc-fq-book">
          <div class="stc-fq-cover">${cover}</div>
          <div class="stc-fq-binfo">
            <div class="stc-fq-bname">${bookName}</div>
            <div class="stc-fq-bmeta">连载中 · 共 ${totalItems} 章 · 已读 ${progressPct}%</div>
          </div>
        </div>
        <div class="stc-fq-acts">
          <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
          <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
          <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
        </div>
      </div>
    `;
  },
  renderSubbar: ({ prefs }) => `
    <div class="stc-fq-sub">
      <div class="stc-fq-seg">
        <button type="button" class="stc-fq-seg-btn ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">目录</button>
        <button type="button" class="stc-fq-seg-btn ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">楼层</button>
      </div>
      <div class="stc-fq-tools">
        <button type="button" class="stc-fq-tool" data-tool="sort">
          <i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i>
          <span>${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</span>
        </button>
        <span class="stc-fq-sep"></span>
        <button type="button" class="stc-fq-tool" data-act="toggle-batch">
          <i class="fa-solid fa-list-check"></i>
          <span>多选</span>
        </button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-fq-row">
      <span class="stc-check">${checkInner}</span>
      ${isCurrent ? '<span class="stc-fq-pin" aria-hidden="true"><i class="fa-solid fa-location-dot"></i></span>' : ''}
      <div class="stc-row-body">
        <div class="stc-row-title-line">
          <span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span>
          ${isCurrent ? '<span class="stc-fq-cur-tag">当前</span>' : ''}
          ${item.tab ? `<span class="stc-fq-tag">${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-fq-tag is-warn">隐藏</span>' : ''}
          ${marksHtml || ''}
        </div>
      </div>
      <div class="stc-fq-right">
        <span class="stc-fq-floor">${floorLabel}</span>
        ${item.charCount > 0 ? `<span class="stc-fq-words">${item.charCount}字</span>` : ''}
      </div>
      <button type="button" class="stc-row-more stc-fq-more" data-more-idx="${itemIdx}" aria-label="操作">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>
    ${snippetsHtml}
  `,
  css: `
#${ROOT_ID}[data-stc-theme="smart-default"] {
  --stc-radius-shell: 18px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="light"] {
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(249, 115, 22, 0.22);
  --stc-mark-ink: inherit;
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="dark"] {
  --stc-solid: #f4f4f5;
  --stc-solid-ink: #18181b;
  --stc-mark-bg: rgba(251, 146, 60, 0.26);
  --stc-mark-ink: #fed7aa;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-shell {
  box-shadow: 0 22px 54px -14px rgba(0, 0, 0, 0.36);
  border: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-header {
  height: auto;
  padding: 14px 12px 12px 16px;
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-book {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  flex: 1;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-cover {
  width: 38px;
  height: 50px;
  border-radius: 5px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--stc-recessed);
  border: 1px solid var(--stc-line);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--stc-muted);
  font-size: 15px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  display: block;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-binfo {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-bname {
  font-size: 16px;
  font-weight: 700;
  color: var(--stc-ink);
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-bmeta {
  font-size: 11.5px;
  color: var(--stc-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-acts {
  display: flex;
  align-items: center;
  gap: 1px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 16px 10px;
  border-bottom: 1px solid var(--stc-line);
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-seg {
  display: inline-flex;
  align-items: center;
  background: var(--stc-recessed);
  padding: 2px;
  border-radius: 99px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 12.5px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 99px;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-seg-btn.is-active {
  background: var(--stc-shell-bg);
  color: var(--stc-ink);
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tool {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 3px 2px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tool:hover,
#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tool.is-active {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-sep {
  width: 1px;
  height: 12px;
  background: var(--stc-line-strong);
  opacity: 0.6;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-list {
  padding: 2px 16px 14px;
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
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-row {
  gap: 8px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-pin {
  color: var(--stc-accent);
  font-size: 12px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title {
  font-size: 14.5px;
  font-weight: 400;
  line-height: 1.45;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-cur-tag {
  font-size: 10px;
  font-weight: 700;
  color: var(--stc-accent);
  background: color-mix(in srgb, var(--stc-accent) 14%, transparent);
  padding: 1px 5px;
  border-radius: 4px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tag {
  font-size: 10px;
  color: var(--stc-muted);
  background: var(--stc-pill);
  padding: 1px 5px;
  border-radius: 4px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tag.is-warn {
  color: var(--stc-danger);
  background: var(--stc-danger-bg);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
  flex-shrink: 0;
  font-family: var(--stc-mono);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-floor {
  font-size: 11px;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-words {
  font-size: 10px;
  color: var(--stc-faint);
  opacity: 0.78;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-more {
  opacity: 0.4;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row:hover .stc-fq-more {
  opacity: 0.9;
}
`,
});
