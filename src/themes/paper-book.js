// Theme: 纸书目录 (Paper Book) — Classic Printed Novel Table of Contents w/ Dotted Leaders & Page Numbers

themeEngine.register({
  id: 'paper-book',
  name: '纸书目录',
  swatch: ['#9e3a32', '#f7f2e8'],
  renderHeader: ({ prefs, charMeta }) => `
    <div class="stc-pb-head">
      <button type="button" class="stc-pb-icon" data-tool="settings" aria-label="设置">
        <i class="fa-solid fa-sliders"></i>
      </button>
      <div class="stc-pb-title-wrap">
        <span class="stc-pb-bookname">${escapeHtml(charMeta?.name || '')}</span>
        <span class="stc-pb-heading">${prefs.viewMode === 'floors' ? '楼　层' : '目　录'}</span>
      </div>
      <button type="button" class="stc-pb-icon" data-act="close" aria-label="关闭">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-row-main stc-pb-entry">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-pb-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span>
      <span class="stc-pb-leader" aria-hidden="true"></span>
      <span class="stc-pb-page ${isCurrent ? 'is-cur' : ''}">${item.mesId}</span>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, isSearchOpen }) => `
    <div class="stc-pb-footer">
      <button type="button" class="stc-pb-foot-link" data-act="toggle-view">${prefs.viewMode === 'floors' ? '目录' : '楼层'}</button>
      <span class="stc-pb-dot">·</span>
      <button type="button" class="stc-pb-foot-link ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">检字</button>
      <span class="stc-pb-dot">·</span>
      <button type="button" class="stc-pb-foot-link" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
      <span class="stc-pb-dot">·</span>
      <button type="button" class="stc-pb-foot-link" data-act="toggle-batch">多选</button>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="paper-book"] {
  --stc-radius-shell: 10px;
  --stc-radius-card: 0px;
  --stc-serif: "Songti SC", "Noto Serif SC", "STSong", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="paper-book"][data-stc-mode="light"] {
  --stc-ink: #2a241e;
  --stc-muted: #7b6f62;
  --stc-faint: #b8ac9e;
  --stc-accent: #9e3a32;
  --stc-shell-bg: #f8f4ec;
  --stc-drawer-bg: #f9f6ef;
  --stc-card: transparent;
  --stc-card-hover: rgba(42, 36, 30, 0.04);
  --stc-recessed: #efe9dc;
  --stc-pill: rgba(42, 36, 30, 0.06);
  --stc-pill-hover: rgba(158, 58, 50, 0.12);
  --stc-line: rgba(42, 36, 30, 0.14);
  --stc-line-strong: rgba(42, 36, 30, 0.28);
  --stc-solid: #9e3a32;
  --stc-solid-ink: #fcf9f2;
  --stc-mark-bg: rgba(158, 58, 50, 0.16);
  --stc-mark-ink: #7d251e;
}

#${ROOT_ID}[data-stc-theme="paper-book"][data-stc-mode="dark"] {
  --stc-ink: #e8e0d2;
  --stc-muted: #9c907e;
  --stc-faint: #5e5549;
  --stc-accent: #d96459;
  --stc-shell-bg: #1c1916;
  --stc-drawer-bg: #201d19;
  --stc-card: transparent;
  --stc-card-hover: rgba(232, 224, 210, 0.05);
  --stc-recessed: #26221d;
  --stc-pill: rgba(232, 224, 210, 0.07);
  --stc-pill-hover: rgba(217, 100, 89, 0.18);
  --stc-line: rgba(232, 224, 210, 0.12);
  --stc-line-strong: rgba(232, 224, 210, 0.26);
  --stc-solid: #d96459;
  --stc-solid-ink: #1c1916;
  --stc-mark-bg: rgba(217, 100, 89, 0.24);
  --stc-mark-ink: #ffc2bc;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-header {
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-head {
  width: 100%;
  display: grid;
  grid-template-columns: 36px 1fr 36px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-bookname {
  font-family: var(--stc-serif);
  font-size: 11px;
  color: var(--stc-muted);
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-heading {
  font-family: var(--stc-serif);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.28em;
  text-indent: 0.28em;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-icon {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-list {
  padding: 14px 22px 18px;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-row {
  border: none;
  border-radius: 0;
  padding: 9px 4px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-row.is-current {
  box-shadow: inset 2.5px 0 0 var(--stc-accent);
  padding-left: 10px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-entry {
  gap: 8px;
  align-items: baseline;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title {
  font-family: var(--stc-serif);
  font-size: 15px;
  color: var(--stc-ink);
  max-width: 72%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-leader {
  flex: 1;
  min-width: 14px;
  border-bottom: 1.5px dotted var(--stc-faint);
  transform: translateY(-3px);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-page {
  font-family: var(--stc-serif);
  font-size: 13.5px;
  color: var(--stc-muted);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-page.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  height: 44px;
  border-top: 1px solid var(--stc-line);
  font-family: var(--stc-serif);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-foot-link {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 13.5px;
  cursor: pointer;
  padding: 4px 6px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-foot-link.is-active,
#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-foot-link:hover {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-dot {
  color: var(--stc-faint);
}
`,
});
