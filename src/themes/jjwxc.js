// Theme: 晋江文学城 (JJWXC) — Emerald Header Bar, Red Plum-Blossom Chapter Markers & Web-Novel Catalog

themeEngine.register({
  id: 'jjwxc',
  name: '晋江文学城',
  swatch: ['#269f7d', '#e55656'],
  renderBadge: () => `<span class="stc-jj-icon"><i class="fa-solid fa-fan"></i></span>`,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-row-main stc-jj-row">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-jj-dot ${isCurrent ? 'is-flower' : ''}">
        <i class="fa-solid ${isCurrent ? 'fa-fan' : 'fa-bookmark'}"></i>
      </span>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
        <div class="stc-jj-meta">
          <span class="stc-jj-tag">${floorLabel}</span>
          ${item.charCount > 0 ? `<span class="stc-jj-words">${item.charCount} 字</span>` : ''}
          ${isCurrent ? '<span class="stc-jj-cur">在读</span>' : ''}
          ${item.tab ? `<span class="stc-jj-grp">${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-meta-chip is-hidden-tag">已隐藏</span>' : ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  css: `
#${ROOT_ID}[data-stc-theme="jjwxc"] {
  --stc-jj-green: #269f7d;
  --stc-jj-flower: #e55656;
  --stc-radius-shell: 20px;
  --stc-radius-card: 10px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="light"] {
  --stc-ink: #222625;
  --stc-muted: #66706d;
  --stc-faint: #949e9b;
  --stc-accent: #269f7d;
  --stc-shell-bg: #f4f8f6;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f2fbf8;
  --stc-recessed: #eaf3ef;
  --stc-pill: rgba(38, 159, 125, 0.09);
  --stc-pill-hover: rgba(38, 159, 125, 0.16);
  --stc-line: #dfebe6;
  --stc-line-strong: rgba(38, 159, 125, 0.36);
  --stc-solid: #269f7d;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(229, 86, 86, 0.16);
  --stc-mark-ink: #c93838;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="dark"] {
  --stc-jj-green: #182622;
  --stc-jj-flower: #d9463e;
  --stc-ink: #c4c9c7;
  --stc-muted: #828c88;
  --stc-faint: #58615d;
  --stc-accent: #3a9b82;
  --stc-shell-bg: #131514;
  --stc-drawer-bg: #181b1a;
  --stc-card: #1b1f1e;
  --stc-card-hover: #232927;
  --stc-recessed: #171a19;
  --stc-pill: rgba(58, 155, 130, 0.14);
  --stc-pill-hover: rgba(58, 155, 130, 0.24);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: #276d5b;
  --stc-solid: #3a9b82;
  --stc-solid-ink: #0f1412;
  --stc-mark-bg: rgba(217, 70, 62, 0.24);
  --stc-mark-ink: #ffa6a1;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header {
  background: var(--stc-jj-green);
  color: #ffffff;
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--stc-jj-flower);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-seg {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.26);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-seg-btn {
  color: rgba(255, 255, 255, 0.88);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-seg-btn.is-active {
  background: #ffffff;
  color: #1b8869;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-count-badge {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-header-right > .stc-icon-btn,
#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-tool-group > .stc-icon-btn {
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-tool-group {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.26);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-dot {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--stc-pill);
  color: var(--stc-accent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-dot.is-flower {
  background: color-mix(in srgb, var(--stc-jj-flower) 15%, transparent);
  color: var(--stc-jj-flower);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-tag {
  font-family: var(--stc-mono);
  color: var(--stc-accent);
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-cur {
  padding: 0 6px;
  border-radius: 99px;
  background: var(--stc-jj-flower);
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-grp {
  color: #f27c38;
  font-weight: 600;
}
`,
});
