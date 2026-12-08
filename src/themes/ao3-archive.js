// Theme: AO3 Archive — Authentic Brick-Red Header, Classic Beveled Gray Toolbar & Iconic 2x2 Glyphs Work Blurbs

themeEngine.register({
  id: 'ao3-archive',
  name: 'AO3 Archive',
  swatch: ['#990000', '#5a0000'],
  renderHeader: ({ prefs }) => `
    <div class="stc-ao3-bar">
      <span class="stc-ao3-brand"><i class="fa-solid fa-feather-pointed"></i> AO3</span>
      <div class="stc-ao3-nav">
        <button type="button" class="stc-ao3-link ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">Chapters</button>
        <button type="button" class="stc-ao3-link ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">Works</button>
      </div>
      <div class="stc-ao3-acts">
        <button type="button" class="stc-ao3-ico" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-ao3-ico" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderSubbar: ({ totalItems, prefs, isSearchOpen }) => `
    <div class="stc-ao3-sub">
      <span class="stc-ao3-stat-head">${totalItems} 篇归档</span>
      <div class="stc-ao3-bevels">
        <button type="button" class="stc-ao3-bevel ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">检索</button>
        <button type="button" class="stc-ao3-bevel" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
        <button type="button" class="stc-ao3-bevel" data-act="toggle-batch">筛选</button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => {
    const q1 = isCurrent ? { cls: 'is-red', sym: 'E' } : { cls: 'is-green', sym: 'G' };
    const q2 = item.hasCustomTitle ? { cls: 'is-amber', sym: '!' } : { cls: 'is-blue', sym: '★' };
    const q3 = item.tab ? { cls: 'is-purple', sym: '✦' } : { cls: 'is-muted', sym: '·' };
    const q4 = item.isHidden ? { cls: 'is-dark', sym: '×' } : { cls: 'is-green', sym: '✓' };
    return `
      <div class="stc-row-main stc-ao3-blurb">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-ao3-matrix" aria-hidden="true">
          <span class="${q1.cls}">${q1.sym}</span><span class="${q2.cls}">${q2.sym}</span>
          <span class="${q3.cls}">${q3.sym}</span><span class="${q4.cls}">${q4.sym}</span>
        </div>
        <div class="stc-row-body">
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-ao3-tags">
            ${isCurrent ? '<span class="stc-ao3-tag is-cur">当前阅读</span>' : ''}
            ${item.tab ? `<span class="stc-ao3-tag">${escapeHtml(item.tab)}</span>` : ''}
            ${item.isHidden ? '<span class="stc-ao3-tag is-warn">已隐藏</span>' : ''}
          </div>
          <div class="stc-ao3-stats">
            <span>楼层: <b>${floorLabel}</b></span>
            <span>字数: <b>${item.charCount}</b></span>
            ${marksHtml || ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="ao3-archive"] {
  --stc-radius-shell: 3px;
  --stc-radius-card: 2px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"][data-stc-mode="light"] {
  --stc-ink: #2a2a2a;
  --stc-muted: #595959;
  --stc-faint: #777777;
  --stc-accent: #990000;
  --stc-ao3-bar: #990000;
  --stc-ao3-sub: #ebebeb;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fdf8f8;
  --stc-recessed: #f2f2f2;
  --stc-pill: rgba(153, 0, 0, 0.08);
  --stc-pill-hover: rgba(153, 0, 0, 0.14);
  --stc-line: #cccccc;
  --stc-line-strong: #990000;
  --stc-solid: #990000;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(153, 0, 0, 0.15);
  --stc-mark-ink: #7a0000;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"][data-stc-mode="dark"] {
  --stc-ink: #e2e2e2;
  --stc-muted: #b0b0b0;
  --stc-faint: #848484;
  --stc-accent: #e06c6c;
  --stc-ao3-bar: #6e1414;
  --stc-ao3-sub: #2b2b2b;
  --stc-shell-bg: #222222;
  --stc-drawer-bg: #262626;
  --stc-card: #2c2c2c;
  --stc-card-hover: #343434;
  --stc-recessed: #303030;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(224, 108, 108, 0.2);
  --stc-line: #444444;
  --stc-line-strong: #c84b4b;
  --stc-solid: #990000;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(224, 108, 108, 0.26);
  --stc-mark-ink: #ffc2c2;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header {
  height: 44px;
  padding: 0 14px;
  background: linear-gradient(180deg, var(--stc-ao3-bar) 0%, #7c0000 100%);
  border-bottom: 1px solid rgba(0, 0, 0, 0.3);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.18);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #ffffff;
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-brand {
  font-size: 16px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-nav {
  display: flex;
  align-items: center;
  gap: 14px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-link {
  appearance: none;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-family: var(--stc-serif);
  font-size: 13.5px;
  cursor: pointer;
  padding: 2px 0;
  border-bottom: 2px solid transparent;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-link.is-active {
  color: #ffffff;
  font-weight: 700;
  border-bottom-color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-acts {
  display: flex;
  align-items: center;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-ico {
  appearance: none;
  border: none;
  background: transparent;
  color: #ffffff;
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 14px;
  background: var(--stc-ao3-sub);
  border-bottom: 1px solid var(--stc-line);
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-stat-head {
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bevels {
  display: flex;
  gap: 5px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bevel {
  appearance: none;
  border: 1px solid var(--stc-line);
  border-radius: 3px;
  background: linear-gradient(180deg, var(--stc-card) 0%, var(--stc-recessed) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
  color: var(--stc-ink);
  font-family: var(--stc-serif);
  font-size: 11.5px;
  padding: 3px 9px;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bevel.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-list {
  padding: 10px 12px 14px;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-blurb {
  align-items: flex-start;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix {
  width: 30px;
  height: 30px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 2px;
  flex-shrink: 0;
  margin-top: 2px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix span {
  border-radius: 1px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: 800;
  color: #ffffff;
  line-height: 1;
}
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-green { background: #659e2e; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-red { background: #990000; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-amber { background: #d68516; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-blue { background: #2f6fa3; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-purple { background: #7a4599; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-muted { background: var(--stc-line); color: var(--stc-muted); }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-dark { background: #444444; }

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row {
  border-radius: 2px;
  border: 1px solid var(--stc-line);
  padding: 10px 11px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row-title {
  font-family: var(--stc-serif);
  color: var(--stc-accent);
  font-size: 14.5px;
  border-bottom: 1px dotted rgba(153, 0, 0, 0.35);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag {
  font-family: var(--stc-serif);
  font-size: 11px;
  color: var(--stc-muted);
  border-bottom: 1px dotted var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag.is-cur {
  color: var(--stc-accent);
  border-bottom-color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag.is-warn {
  color: var(--stc-danger);
  border-bottom-color: var(--stc-danger);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-stats {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  font-family: var(--stc-serif);
  font-size: 11.5px;
  color: var(--stc-muted);
  margin-top: 6px;
  padding-top: 5px;
  border-top: 1px dashed var(--stc-line);
}
`,
});
