// Theme: ChatHub (PH) — Pitch-Black & Amber-Orange Video Episode Cards w/ Thumbnail, Floor Badge & Progress Bar

themeEngine.register({
  id: 'ph-hub',
  name: 'ChatHub',
  swatch: ['#111111', '#ff9000'],
  renderBadge: () => `<span class="stc-ph-logo">Chat<span class="stc-ph-hub">Hub</span></span>`,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta }) => {
    const thumbImg = charMeta?.avatarUrl
      ? `<img class="stc-ph-thumb-img" src="${escapeHtml(charMeta.avatarUrl)}" alt="" onerror="this.style.display='none'" />`
      : '';
    return `
      <div class="stc-row-main stc-ph-row">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-ph-thumb">
          ${thumbImg}
          <span class="stc-ph-dur">${floorLabel}</span>
          ${isCurrent ? '<span class="stc-ph-prog"></span>' : ''}
        </div>
        <div class="stc-row-body">
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-ph-meta">
            ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
            ${isCurrent ? '<span class="stc-ph-live">播放中</span>' : ''}
            ${item.tab ? `<span>${escapeHtml(item.tab)}</span>` : ''}
            ${item.isHidden ? '<span class="stc-meta-chip is-hidden-tag">已隐藏</span>' : ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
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
  --stc-radius-card: 6px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="dark"] {
  --stc-ink: #f5f5f5;
  --stc-muted: #a3a3a3;
  --stc-faint: #737373;
  --stc-shell-bg: #0b0b0b;
  --stc-drawer-bg: #111111;
  --stc-card: #161616;
  --stc-card-hover: #1f1f1f;
  --stc-recessed: #1c1c1c;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(255, 144, 0, 0.2);
  --stc-line: rgba(255, 255, 255, 0.09);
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
  background: #000000;
  color: #ffffff;
  border-bottom: 1px solid rgba(255, 144, 0, 0.35);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-header .stc-header-right > .stc-icon-btn,
#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-header .stc-tool-group > .stc-icon-btn {
  color: #f5f5f5;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-header .stc-tool-group {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-logo {
  font-size: 13.5px;
  font-weight: 800;
  color: #ffffff;
  margin-right: 4px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-hub {
  display: inline-block;
  margin-left: 2px;
  padding: 1px 4px;
  border-radius: 3px;
  background: #ff9000;
  color: #000000;
  font-weight: 900;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-count-badge {
  background: #ff9000;
  color: #000000;
  border-radius: 4px;
  font-weight: 800;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-thumb {
  position: relative;
  width: 56px;
  height: 36px;
  border-radius: 5px;
  background: #1a1a1a;
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.72;
  display: block;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-dur {
  position: absolute;
  right: 3px;
  bottom: 3px;
  padding: 1px 4px;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.84);
  color: #ffffff;
  font-family: var(--stc-mono);
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.2;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-prog {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: #ff9000;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-live {
  color: #ff9000;
  font-weight: 700;
}
`,
});
