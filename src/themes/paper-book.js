// Theme: 纸书目录 (Paper Book) — Editorial Book Typography, Asymmetric Italic Numerals & Generous Whitespace

themeEngine.register({
  id: 'paper-book',
  name: '纸书目录',
  swatch: ['#9e3a32', '#f7f2e8'],
  renderHeader: ({ prefs }) => `
    <div class="stc-pb-head">
      <div class="stc-pb-title-wrap">
        <span class="stc-pb-heading">${prefs.viewMode === 'floors' ? '楼　层' : '目　录'}</span>
        <span class="stc-pb-en">${prefs.viewMode === 'floors' ? 'INDEX' : 'CONTENTS'}</span>
      </div>
      <div class="stc-pb-acts">
        <button type="button" class="stc-pb-icon" data-tool="settings" aria-label="设置">
          <i class="fa-solid fa-sliders"></i>
        </button>
        <button type="button" class="stc-pb-icon" data-act="close" aria-label="关闭">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, titleHtml, checkInner, isCurrent, snippetsHtml }) => {
    const numStr = String(orderNum).padStart(2, '0');
    return `
      <div class="stc-row-main stc-pb-entry">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-pb-num ${isCurrent ? 'is-cur' : ''}">${numStr}</span>
        <div class="stc-pb-body">
          <div class="stc-pb-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</div>
          ${item.tab || item.isHidden || item.charCount > 0
            ? `<div class="stc-pb-sub">${[item.charCount > 0 ? `${item.charCount} 字` : '', item.tab, item.isHidden ? '已隐藏' : ''].filter(Boolean).join(' · ')}</div>`
            : ''}
        </div>
        <span class="stc-pb-page ${isCurrent ? 'is-cur' : ''}">P.${item.mesId}</span>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
          <i class="fa-solid fa-ellipsis"></i>
        </button>
      </div>
      ${snippetsHtml}
    `;
  },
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
  --stc-editorial: "Didot", "Bodoni MT", "Playfair Display", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="paper-book"][data-stc-mode="light"] {
  --stc-ink: #24201b;
  --stc-muted: #7c7165;
  --stc-faint: #b8aea2;
  --stc-accent: #9e3a32;
  --stc-shell-bg: #faf7f0;
  --stc-drawer-bg: #fcf9f3;
  --stc-card: transparent;
  --stc-card-hover: rgba(36, 32, 27, 0.03);
  --stc-recessed: #f0eadc;
  --stc-pill: rgba(36, 32, 27, 0.06);
  --stc-pill-hover: rgba(158, 58, 50, 0.12);
  --stc-line: rgba(36, 32, 27, 0.1);
  --stc-line-strong: rgba(36, 32, 27, 0.24);
  --stc-solid: #9e3a32;
  --stc-solid-ink: #fcf9f2;
  --stc-mark-bg: rgba(158, 58, 50, 0.16);
  --stc-mark-ink: #7d251e;
}

#${ROOT_ID}[data-stc-theme="paper-book"][data-stc-mode="dark"] {
  --stc-ink: #e8e0d2;
  --stc-muted: #9c907e;
  --stc-faint: #645a4d;
  --stc-accent: #d96459;
  --stc-shell-bg: #1b1815;
  --stc-drawer-bg: #201c18;
  --stc-card: transparent;
  --stc-card-hover: rgba(232, 224, 210, 0.04);
  --stc-recessed: #26221d;
  --stc-pill: rgba(232, 224, 210, 0.07);
  --stc-pill-hover: rgba(217, 100, 89, 0.18);
  --stc-line: rgba(232, 224, 210, 0.09);
  --stc-line-strong: rgba(232, 224, 210, 0.24);
  --stc-solid: #d96459;
  --stc-solid-ink: #1b1815;
  --stc-mark-bg: rgba(217, 100, 89, 0.24);
  --stc-mark-ink: #ffc2bc;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-header {
  height: 46px;
  padding: 0 14px 0 24px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title-wrap {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-heading {
  font-family: var(--stc-serif);
  font-size: 16.5px;
  font-weight: 700;
  letter-spacing: 0.22em;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-en {
  font-family: var(--stc-editorial);
  font-size: 10px;
  letter-spacing: 0.24em;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-acts {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-icon {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-list {
  padding: 16px 24px 20px;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-row {
  border: none;
  border-radius: 0;
  padding: 11px 2px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-row.is-current {
  box-shadow: none;
  background: var(--stc-card-hover);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-entry {
  gap: 14px;
  align-items: baseline;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-num {
  font-family: var(--stc-editorial);
  font-style: italic;
  font-size: 19px;
  line-height: 1;
  color: var(--stc-faint);
  min-width: 24px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-num.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-body {
  flex: 1;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title {
  font-family: var(--stc-serif);
  font-size: 15px;
  line-height: 1.55;
  color: var(--stc-ink);
  word-break: break-word;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-sub {
  font-size: 11px;
  color: var(--stc-faint);
  margin-top: 2px;
  letter-spacing: 0.04em;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-page {
  font-family: var(--stc-editorial);
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--stc-faint);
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
  height: 42px;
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
  font-size: 13px;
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
