// Theme: Pica Comic — Vibrant Pink Header, Manga Volume Spine Tags & Chapter Number Plaques

themeEngine.register({
  id: 'pica-comic',
  name: 'Pica Comic',
  swatch: ['#f27aa9', '#e85c93'],
  renderBadge: () => `<span class="stc-pica-mark"><i class="fa-solid fa-heart"></i></span>`,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-row-main stc-pica-row">
      <span class="stc-check">${checkInner}</span>
      <div class="stc-pica-plaque ${isCurrent ? 'is-cur' : ''}">
        <span class="stc-pica-ch">CH</span>
        <span class="stc-pica-no">${String(orderNum).padStart(2, '0')}</span>
      </div>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
        <div class="stc-row-meta">
          <span class="stc-meta-chip stc-meta-floor">${floorLabel}</span>
          ${item.charCount > 0 ? `<span class="stc-meta-chip">${item.charCount} 字</span>` : ''}
          ${isCurrent ? '<span class="stc-meta-chip is-accent">阅读中</span>' : ''}
          ${item.tab ? `<span class="stc-meta-chip">${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-meta-chip is-hidden-tag">已隐藏</span>' : ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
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
  background: linear-gradient(90deg, #f27aa9 0%, #e85c93 100%);
  color: #ffffff;
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-mark {
  color: #ffffff;
  font-size: 14px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header .stc-seg {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header .stc-seg-btn {
  color: rgba(255, 255, 255, 0.9);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header .stc-seg-btn.is-active {
  background: #ffffff;
  color: #e85c93;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header .stc-count-badge {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header .stc-header-right > .stc-icon-btn,
#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header .stc-tool-group > .stc-icon-btn {
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header .stc-tool-group {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.3);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-plaque {
  width: 34px;
  height: 38px;
  border-radius: 7px;
  background: var(--stc-pill);
  border-left: 3px solid var(--stc-accent);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  line-height: 1.05;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-plaque.is-cur {
  background: var(--stc-accent);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-ch {
  font-family: var(--stc-mono);
  font-size: 8.5px;
  font-weight: 700;
  opacity: 0.75;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-no {
  font-family: var(--stc-mono);
  font-size: 13px;
  font-weight: 800;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-tab-pill {
  border-radius: 5px;
  border-left: 4px solid var(--stc-accent);
}
`,
});
