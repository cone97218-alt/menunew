// Theme: X Timeline — Authentic Twitter/X Tweet Feed Cards w/ Avatar, Handle & Engagement Strip

themeEngine.register({
  id: 'x-timeline',
  name: 'X Timeline',
  swatch: ['#0f1419', '#1d9bf0'],
  renderHeader: ({ prefs, isSearchOpen }) => `
    <div class="stc-x-topbar">
      <span class="stc-x-logo">X</span>
      <div class="stc-x-tabs">
        <button type="button" class="stc-x-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">为你推荐</button>
        <button type="button" class="stc-x-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">时间线</button>
      </div>
      <div class="stc-x-topacts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="管理"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const isUser = item.role === 'user';
    const avSrc = item.avatarUrl || (isUser ? charMeta?.userAvatarUrl : charMeta?.avatarUrl) || '';
    const av = avSrc
      ? `<img class="stc-x-av-img" src="${escapeHtml(avSrc)}" alt="" />`
      : `<i class="fa-solid ${isUser ? 'fa-user' : 'fa-feather'}"></i>`;
    const author = escapeHtml(item.name || charMeta?.name || '角色');
    return `
      <div class="stc-row-main stc-x-tweet">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-x-av">${av}</div>
        <div class="stc-row-body">
          <div class="stc-x-head">
            <span class="stc-x-name">${author}</span>
            <span class="stc-x-handle">@${floorLabel}</span>
            ${isCurrent ? '<span class="stc-x-cur"><i class="fa-solid fa-circle-check"></i></span>' : ''}
            ${item.isHidden ? '<span class="stc-meta-chip is-hidden-tag">已隐藏</span>' : ''}
          </div>
          <div class="stc-x-text">${titleHtml}</div>
          <div class="stc-x-actions">
            <span><i class="fa-regular fa-comment"></i> ${item.charCount} 字</span>
            ${item.tab ? `<span><i class="fa-solid fa-hashtag"></i> ${escapeHtml(item.tab)}</span>` : ''}
            ${marksHtml || ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="x-timeline"] {
  --stc-accent: #1d9bf0;
  --stc-solid: #1d9bf0;
  --stc-solid-ink: #ffffff;
  --stc-radius-shell: 16px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"][data-stc-mode="light"] {
  --stc-ink: #0f1419;
  --stc-muted: #536471;
  --stc-faint: #71767b;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f7f9f9;
  --stc-recessed: #eff3f4;
  --stc-pill: rgba(15, 20, 25, 0.06);
  --stc-pill-hover: rgba(29, 155, 240, 0.14);
  --stc-line: #eff3f4;
  --stc-line-strong: #cfd9de;
  --stc-mark-bg: rgba(29, 155, 240, 0.18);
  --stc-mark-ink: #0f6fb3;
}

#${ROOT_ID}[data-stc-theme="x-timeline"][data-stc-mode="dark"] {
  --stc-ink: #e7e9ea;
  --stc-muted: #71767b;
  --stc-faint: #5b6065;
  --stc-shell-bg: #000000;
  --stc-drawer-bg: #000000;
  --stc-card: #000000;
  --stc-card-hover: #0a0c0e;
  --stc-recessed: #16181c;
  --stc-pill: rgba(231, 233, 234, 0.08);
  --stc-pill-hover: rgba(29, 155, 240, 0.2);
  --stc-line: #2f3336;
  --stc-line-strong: #3e4144;
  --stc-mark-bg: rgba(29, 155, 240, 0.28);
  --stc-mark-ink: #8fd0ff;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-header {
  height: 46px;
  padding: 0 10px 0 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-topbar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-logo {
  font-size: 17px;
  font-weight: 900;
  line-height: 1;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tabs {
  display: flex;
  align-items: center;
  gap: 18px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 14px;
  font-weight: 500;
  height: 46px;
  padding: 0 2px;
  cursor: pointer;
  position: relative;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tab.is-active {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tab.is-active::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  border-radius: 99px;
  background: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-topacts {
  display: flex;
  align-items: center;
  gap: 1px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg {
  background: transparent;
  border: none;
  padding: 0;
  gap: 14px;
  border-radius: 0;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg-btn {
  position: relative;
  border-radius: 0;
  padding: 5px 2px;
  background: transparent !important;
  color: var(--stc-muted);
  box-shadow: none !important;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg-btn.is-active {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg-btn.is-active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 3px;
  border-radius: 99px;
  background: #1d9bf0;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-list {
  padding: 0 0 14px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 11px 14px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tweet {
  align-items: flex-start;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-av {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--stc-recessed);
  color: var(--stc-muted);
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 13px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-av-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  line-height: 1.2;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-name {
  font-weight: 700;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-handle {
  font-family: var(--stc-mono);
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-cur {
  color: #1d9bf0;
  font-size: 12px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-text {
  font-size: 14px;
  color: var(--stc-ink);
  line-height: 1.45;
  margin-top: 2px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 5px;
  font-size: 11.5px;
  color: var(--stc-muted);
}
`,
});
