// Theme: Nature — Authentic Springer Nature Issue TOC Design System (Harding Serif + Scholar Blue + Burnt Orange)

themeEngine.register({
  id: 'nature-journal',
  name: 'Nature',
  swatch: ['#1a1a1a', '#006699'],
  renderHeader: ({ prefs, isSearchOpen }) => `
    <div class="stc-nat-head">
      <span class="stc-nat-logo">nature</span>
      <div class="stc-nat-nav">
        <button type="button" class="stc-nat-link ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">Contents</button>
        <button type="button" class="stc-nat-link ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">Index</button>
      </div>
      <div class="stc-nat-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const author = item.kind === 'floor' ? item.name : (charMeta?.name || '');
    return `
      <div class="stc-row-main stc-nat-entry">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-row-body">
          <div class="stc-nat-kicker">
            <span class="stc-nat-subj">${item.tab ? escapeHtml(item.tab) : (item.kind === 'floor' ? 'FLOOR' : 'ARTICLE')}</span>
            ${isCurrent ? '<span class="stc-nat-oa">CURRENT</span>' : ''}
            ${item.isHidden ? '<span class="stc-nat-oa">已隐藏</span>' : ''}
          </div>
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-nat-meta">
            ${author ? `<span class="stc-nat-author">${escapeHtml(author)}</span>` : ''}
            <span>${floorLabel}</span>
            ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
            ${marksHtml || ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="nature-journal"] {
  --stc-radius-shell: 2px;
  --stc-radius-card: 0px;
  --stc-serif: "Georgia", "Cambria", "Noto Serif SC", "Songti SC", serif;
}

#${ROOT_ID}[data-stc-theme="nature-journal"][data-stc-mode="light"] {
  --stc-ink: #1a1a1a;
  --stc-muted: #555555;
  --stc-faint: #767676;
  --stc-accent: #006699;
  --stc-nat-orange: #b74616;
  --stc-nat-crimson: #c41230;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f9fafb;
  --stc-recessed: #f3f3f3;
  --stc-pill: rgba(26, 26, 26, 0.06);
  --stc-pill-hover: rgba(0, 102, 153, 0.1);
  --stc-line: #d5d5d5;
  --stc-line-strong: #111111;
  --stc-solid: #111111;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(0, 102, 153, 0.14);
  --stc-mark-ink: #004c73;
}

#${ROOT_ID}[data-stc-theme="nature-journal"][data-stc-mode="dark"] {
  --stc-ink: #e8eaed;
  --stc-muted: #9aa0a6;
  --stc-faint: #737980;
  --stc-accent: #58b4e6;
  --stc-nat-orange: #e87a48;
  --stc-nat-crimson: #ff4d6d;
  --stc-shell-bg: #111317;
  --stc-drawer-bg: #14171c;
  --stc-card: #16191f;
  --stc-card-hover: #1d2129;
  --stc-recessed: #1c2028;
  --stc-pill: rgba(232, 234, 237, 0.08);
  --stc-pill-hover: rgba(88, 180, 230, 0.16);
  --stc-line: #2a2f38;
  --stc-line-strong: #e8eaed;
  --stc-solid: #e8eaed;
  --stc-solid-ink: #111317;
  --stc-mark-bg: rgba(88, 180, 230, 0.22);
  --stc-mark-ink: #bae6fd;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-shell {
  border-top: 3px solid var(--stc-nat-crimson);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-header {
  height: 46px;
  padding: 0 12px 0 16px;
  border-bottom: 2px solid var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-logo {
  font-family: var(--stc-serif);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-nav {
  display: flex;
  align-items: center;
  gap: 14px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-link {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-link.is-active {
  color: var(--stc-ink);
  border-bottom-color: var(--stc-nat-crimson);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-acts {
  display: flex;
  align-items: center;
  gap: 1px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-search-box,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-tab-pill,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-btn {
  border-radius: 0;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-list {
  padding: 2px 16px 14px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 13px 2px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row.is-current {
  box-shadow: inset 3px 0 0 var(--stc-nat-orange);
  padding-left: 10px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--stc-sans);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 3px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-subj {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-oa {
  color: var(--stc-nat-orange);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.38;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row:hover .stc-row-title {
  color: var(--stc-accent);
  text-decoration: underline;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-family: var(--stc-sans);
  font-size: 11.5px;
  color: var(--stc-faint);
  margin-top: 5px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-author {
  color: var(--stc-muted);
}
`,
});
