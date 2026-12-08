// Theme: 小红书 (Xiaohongshu) — Authentic 2-Column Note Feed Cards, Signature Red Indicator & Cover Cards

themeEngine.register({
  id: 'xiaohongshu',
  name: '小红书',
  swatch: ['#ff2442', '#ffffff'],
  gridLayout: 2,
  renderHeader: ({ prefs, isSearchOpen }) => `
    <div class="stc-xhs-head">
      <div class="stc-xhs-side">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
      </div>
      <div class="stc-xhs-tabs">
        <button type="button" class="stc-xhs-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">合集</button>
        <button type="button" class="stc-xhs-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">笔记</button>
      </div>
      <div class="stc-xhs-side stc-xhs-right">
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const isUser = item.role === 'user';
    const avatar = item.avatarUrl || (isUser ? charMeta?.userAvatarUrl : charMeta?.avatarUrl) || '';
    const author = item.kind === 'floor' ? (item.name || (isUser ? '我' : charMeta?.name || '作者')) : (charMeta?.name || '作者');
    return `
      <div class="stc-xhs-card">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-xhs-cover ${avatar ? '' : 'is-typo'}">
          ${avatar ? `<img src="${escapeHtml(avatar)}" alt="" loading="lazy" />` : `<span class="stc-xhs-cover-num">${String(orderNum).padStart(2, '0')}</span>`}
          <span class="stc-xhs-badge ${isCurrent ? 'is-cur' : ''}">${isCurrent ? '在看' : floorLabel}</span>
          <button type="button" class="stc-row-more stc-xhs-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
        </div>
        <div class="stc-xhs-body">
          <div class="stc-row-title stc-xhs-title">${titleHtml}</div>
          <div class="stc-xhs-foot">
            <span class="stc-xhs-author">
              ${avatar ? `<img class="stc-xhs-mini-ava" src="${escapeHtml(avatar)}" alt="" loading="lazy" />` : ''}
              <span class="stc-xhs-name">${escapeHtml(author)}</span>
            </span>
            ${marksHtml ? `<span class="stc-xhs-marks">${marksHtml}</span>` : ''}
            <span class="stc-xhs-like ${isCurrent ? 'is-cur' : ''}">
              <i class="${isCurrent ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
              <span>${item.charCount > 0 ? item.charCount : item.mesId}</span>
            </span>
          </div>
        </div>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="xiaohongshu"] {
  --stc-radius-shell: 16px;
  --stc-radius-card: 10px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"][data-stc-mode="light"] {
  --stc-ink: #333333;
  --stc-muted: #666666;
  --stc-faint: #999999;
  --stc-accent: #ff2442;
  --stc-shell-bg: #f7f7f7;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #ffffff;
  --stc-recessed: #eeeeee;
  --stc-pill: #efefef;
  --stc-pill-hover: #e5e5e5;
  --stc-line: #ececec;
  --stc-line-strong: #d8d8d8;
  --stc-solid: #ff2442;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(255, 36, 66, 0.14);
  --stc-mark-ink: #d4142f;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"][data-stc-mode="dark"] {
  --stc-ink: #f0f0f0;
  --stc-muted: #9e9e9e;
  --stc-faint: #6c6c6c;
  --stc-accent: #ff3b5c;
  --stc-shell-bg: #121212;
  --stc-drawer-bg: #1a1a1a;
  --stc-card: #1e1e1e;
  --stc-card-hover: #252525;
  --stc-recessed: #262626;
  --stc-pill: #262626;
  --stc-pill-hover: #333333;
  --stc-line: #2a2a2a;
  --stc-line-strong: #444444;
  --stc-solid: #ff3b5c;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(255, 59, 92, 0.24);
  --stc-mark-ink: #ffb3c0;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-header {
  height: 46px;
  padding: 0 10px;
  background: var(--stc-card);
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-head {
  width: 100%;
  display: grid;
  grid-template-columns: 72px 1fr 72px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-side {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-right {
  justify-content: flex-end;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-faint);
  font-size: 15px;
  font-weight: 500;
  padding: 6px 2px;
  cursor: pointer;
  position: relative;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tab.is-active {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tab.is-active::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 22px;
  height: 2.5px;
  border-radius: 99px;
  background: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-list {
  padding: 8px 8px 14px;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-row {
  padding: 0;
  border: none;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-row.is-current {
  box-shadow: 0 0 0 1.5px var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-card {
  position: relative;
  display: block;
  width: 100%;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"].is-batch .stc-xhs-card .stc-check {
  position: absolute;
  top: 7px;
  left: 7px;
  z-index: 3;
  background: rgba(0, 0, 0, 0.45);
  border-color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-cover {
  position: relative;
  width: 100%;
  height: 0;
  padding-top: 75%;
  background: linear-gradient(135deg, rgba(255, 36, 66, 0.14), rgba(255, 138, 101, 0.14));
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-cover img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 22%;
  display: block;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-cover-num {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 800;
  color: var(--stc-accent);
  opacity: 0.4;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-badge {
  position: absolute;
  right: 6px;
  bottom: 6px;
  padding: 2px 6px;
  border-radius: 99px;
  background: rgba(0, 0, 0, 0.48);
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-badge.is-cur {
  background: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-more {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.36);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-body {
  padding: 8px 9px 9px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 11px;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-author {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-mini-ava {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-like {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
  font-family: var(--stc-mono);
  font-size: 10.5px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-like.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}
`,
});
