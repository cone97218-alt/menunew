// Theme: ChatHub (PH) — Spacious Pitch-Black Bar & Real 2-Column 16:9 Video Thumbnail Grid

themeEngine.register({
  id: 'ph-hub',
  name: 'ChatHub',
  swatch: ['#111111', '#ff9000'],
  gridLayout: 2,
  renderHeader: ({ isSearchOpen }) => `
    <div class="stc-ph-bar">
      <span class="stc-ph-logo">Chat<span class="stc-ph-hub">Hub</span></span>
      <div class="stc-ph-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderSubbar: ({ prefs, totalItems }) => `
    <div class="stc-ph-cats">
      <button type="button" class="stc-ph-cat ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">视频 · ${totalItems}</button>
      <button type="button" class="stc-ph-cat ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">播放列表</button>
      <button type="button" class="stc-ph-cat" data-tool="sort">${prefs.sortOrder === 'asc' ? '最新' : '最早'}</button>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const isUser = item.role === 'user';
    const thumbSrc = item.avatarUrl || (isUser ? charMeta?.userAvatarUrl : charMeta?.avatarUrl) || '';
    const thumbImg = thumbSrc
      ? `<img class="stc-ph-cover" src="${escapeHtml(thumbSrc)}" alt="" />`
      : '';
    return `
      <div class="stc-ph-card">
        <div class="stc-ph-stage">
          ${thumbImg}
          <span class="stc-check stc-ph-check">${checkInner}</span>
          <span class="stc-ph-dur">HD · ${floorLabel}</span>
          ${marksHtml ? `<span class="stc-ph-marks">${marksHtml}</span>` : ''}
          ${isCurrent ? '<span class="stc-ph-prog"></span>' : ''}
        </div>
        <div class="stc-ph-info">
          <div class="stc-ph-title">${titleHtml}</div>
          <div class="stc-ph-meta">
            <span>${item.charCount} 观看</span>
            ${isCurrent ? '<span class="stc-ph-live">播放中</span>' : ''}
            <button type="button" class="stc-row-more stc-ph-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
          </div>
        </div>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="ph-hub"] {
  --stc-accent: #ff9000;
  --stc-solid: #ff9000;
  --stc-solid-ink: #000000;
  --stc-radius-shell: 12px;
  --stc-radius-card: 8px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="dark"] {
  --stc-ink: #f5f5f5;
  --stc-muted: #9e9e9e;
  --stc-faint: #666666;
  --stc-shell-bg: #0b0b0b;
  --stc-drawer-bg: #111111;
  --stc-card: #161616;
  --stc-card-hover: #202020;
  --stc-recessed: #1c1c1c;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(255, 144, 0, 0.2);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 144, 0, 0.45);
  --stc-mark-bg: rgba(255, 144, 0, 0.28);
  --stc-mark-ink: #ffd08a;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="light"] {
  --stc-ink: #141414;
  --stc-muted: #555555;
  --stc-faint: #7a7a7a;
  --stc-shell-bg: #f5f4f0;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fffaf2;
  --stc-recessed: #ebe9e4;
  --stc-pill: rgba(20, 20, 20, 0.06);
  --stc-pill-hover: rgba(255, 144, 0, 0.16);
  --stc-line: rgba(20, 20, 20, 0.1);
  --stc-line-strong: rgba(255, 144, 0, 0.55);
  --stc-mark-bg: rgba(255, 144, 0, 0.24);
  --stc-mark-ink: #9e5600;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-header {
  padding: 0 14px;
  height: 46px;
  background: #000000;
  border-bottom: 1px solid rgba(255, 144, 0, 0.35);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-logo {
  font-size: 16px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.02em;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-hub {
  display: inline-block;
  margin-left: 2px;
  padding: 1px 5px;
  border-radius: 4px;
  background: #ff9000;
  color: #000000;
  font-weight: 900;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-acts {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-acts .stc-icon-btn {
  color: #f0f0f0;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cats {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cat {
  appearance: none;
  border: 1px solid var(--stc-line);
  background: var(--stc-recessed);
  color: var(--stc-muted);
  border-radius: 5px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cat.is-active {
  background: #ff9000;
  color: #000000;
  border-color: #ff9000;
}

#${ROOT_ID}[data-stc-theme="ph-hub"]:not([data-stc-density="compact"]) .stc-row {
  padding: 0;
  overflow: hidden;
  border-radius: 8px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-card {
  display: block;
  width: 100%;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-stage {
  position: relative;
  width: 100%;
  height: 0;
  padding-top: 56.25%;
  background: #1a1a1a;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
  opacity: 0.78;
  display: block;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-check {
  position: absolute;
  top: 6px;
  left: 6px;
  background: rgba(0, 0, 0, 0.6);
  border-color: rgba(255, 255, 255, 0.7);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-dur {
  position: absolute;
  right: 6px;
  bottom: 6px;
  padding: 2px 5px;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.85);
  color: #ffffff;
  font-family: var(--stc-mono);
  font-size: 10.5px;
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-prog {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: #ff9000;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-info {
  padding: 8px 9px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--stc-ink);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-live {
  color: #ff9000;
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-more {
  margin-left: auto;
  width: 22px;
  height: 22px;
}
`,
});
