// Theme: Pica Comic — Vibrant Pink Bar & 2-Column Manga Episode Button Grid

themeEngine.register({
  id: 'pica-comic',
  name: 'Pica Comic',
  flagAnchor: '.stc-pica-tile-title',
  swatch: ['#f27aa9', '#e85c93'],
  gridLayout: 2,
  renderHeader: ({ isSearchOpen }) => `
    <div class="stc-pica-bar">
      <span class="stc-pica-title"><i class="fa-solid fa-heart"></i> PICA</span>
      <div class="stc-pica-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderSubbar: ({ prefs, totalItems }) => `
    <div class="stc-pica-sub">
      <button type="button" class="stc-pica-pill ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">正篇 · ${totalItems}</button>
      <button type="button" class="stc-pica-pill ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">全话</button>
      <button type="button" class="stc-pica-pill" data-tool="sort">${prefs.sortOrder === 'asc' ? '最新' : '最早'}</button>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-pica-tile">
      <div class="stc-pica-tile-top">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-pica-ep ${isCurrent ? 'is-cur' : ''}">第 ${orderNum} 话</span>
        <span class="stc-pica-fl">${floorLabel}</span>
        <button type="button" class="stc-row-more stc-pica-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      <div class="stc-pica-tile-title">${titleHtml}</div>
      <div class="stc-pica-tile-foot">
        <span>${item.charCount} 字</span>
        ${isCurrent ? '<span class="stc-pica-cur">追更中</span>' : ''}
      </div>
    </div>
    ${snippetsHtml}
  `,
  css: `
#${ROOT_ID}[data-stc-theme="pica-comic"] {
  --stc-radius-shell: 22px;
  --stc-radius-card: 12px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"][data-stc-mode="light"] {
  --stc-ink: #262228;
  --stc-muted: #6e6472;
  --stc-faint: #9d92a3;
  --stc-accent: #ed6c9e;
  --stc-shell-bg: #f6f3f8;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fff7fb;
  --stc-recessed: #f0eaf3;
  --stc-pill: rgba(237, 108, 158, 0.12);
  --stc-pill-hover: rgba(237, 108, 158, 0.22);
  --stc-line: rgba(38, 34, 40, 0.08);
  --stc-line-strong: rgba(237, 108, 158, 0.4);
  --stc-solid: #ed6c9e;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(237, 108, 158, 0.2);
  --stc-mark-ink: #b83b6e;
}

#${ROOT_ID}[data-stc-theme="pica-comic"][data-stc-mode="dark"] {
  --stc-ink: #f4edf6;
  --stc-muted: #b0a2b8;
  --stc-faint: #7d6e85;
  --stc-accent: #ff7eb3;
  --stc-shell-bg: #151118;
  --stc-drawer-bg: #1a151f;
  --stc-card: #211b27;
  --stc-card-hover: #2a2232;
  --stc-recessed: #241d2a;
  --stc-pill: rgba(255, 126, 179, 0.14);
  --stc-pill-hover: rgba(255, 126, 179, 0.24);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 126, 179, 0.44);
  --stc-solid: #ff7eb3;
  --stc-solid-ink: #1a1118;
  --stc-mark-bg: rgba(255, 126, 179, 0.24);
  --stc-mark-ink: #ffd1e5;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header {
  padding: 0 14px;
  height: 46px;
  background: linear-gradient(90deg, #f27aa9 0%, #e85c93 100%);
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-title {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.06em;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-acts {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-acts .stc-icon-btn {
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-pill {
  appearance: none;
  border: 1px solid var(--stc-line);
  border-left: 3px solid var(--stc-accent);
  background: var(--stc-card);
  color: var(--stc-muted);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-pill.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-top {
  display: flex;
  align-items: center;
  gap: 5px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-ep {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-fl {
  font-family: var(--stc-mono);
  font-size: 10.5px;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-more {
  margin-left: auto;
  width: 22px;
  height: 22px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--stc-ink);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-cur {
  color: var(--stc-accent);
  font-weight: 700;
}
`,
});
