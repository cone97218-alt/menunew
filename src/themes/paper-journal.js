// Theme: Paper Journal — Dot-Grid Parchment, Wax-Seal Header Chop & Book-Page Stationery Index

themeEngine.register({
  id: 'paper-journal',
  name: 'Paper Journal',
  swatch: ['#9e3a32', '#d4b483'],
  renderBadge: () => `<span class="stc-pj-seal">印</span>`,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => `
    <div class="stc-row-main stc-pj-row">
      <span class="stc-check">${checkInner}</span>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
        <div class="stc-pj-meta">
          <span class="stc-pj-page">P.${item.mesId}</span>
          ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
          ${isCurrent ? '<span class="stc-pj-mark">书签</span>' : ''}
          ${item.tab ? `<span>${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-meta-chip is-hidden-tag">已隐藏</span>' : ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  css: `
#${ROOT_ID}[data-stc-theme="paper-journal"] {
  --stc-radius-shell: 18px;
  --stc-radius-card: 4px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="paper-journal"][data-stc-mode="light"] {
  --stc-ink: #2c221b;
  --stc-muted: #6c5b4c;
  --stc-faint: #9b8876;
  --stc-accent: #9e3a32;
  --stc-shell-bg: #f6f1e7;
  --stc-drawer-bg: #f8f3e9;
  --stc-card: transparent;
  --stc-card-hover: rgba(158, 58, 50, 0.04);
  --stc-recessed: #efe8da;
  --stc-pill: rgba(44, 34, 27, 0.06);
  --stc-pill-hover: rgba(158, 58, 50, 0.12);
  --stc-line: rgba(44, 34, 27, 0.14);
  --stc-line-strong: rgba(44, 34, 27, 0.28);
  --stc-solid: #9e3a32;
  --stc-solid-ink: #fdf9f3;
  --stc-mark-bg: rgba(158, 58, 50, 0.16);
  --stc-mark-ink: #8a2c24;
}

#${ROOT_ID}[data-stc-theme="paper-journal"][data-stc-mode="dark"] {
  --stc-ink: #ebe1d1;
  --stc-muted: #a69682;
  --stc-faint: #786a5a;
  --stc-accent: #d96256;
  --stc-shell-bg: #1a1613;
  --stc-drawer-bg: #1e1916;
  --stc-card: transparent;
  --stc-card-hover: rgba(217, 98, 86, 0.06);
  --stc-recessed: #211c18;
  --stc-pill: rgba(235, 225, 209, 0.07);
  --stc-pill-hover: rgba(217, 98, 86, 0.18);
  --stc-line: rgba(235, 225, 209, 0.12);
  --stc-line-strong: rgba(217, 98, 86, 0.4);
  --stc-solid: #d96256;
  --stc-solid-ink: #1a1613;
  --stc-mark-bg: rgba(217, 98, 86, 0.24);
  --stc-mark-ink: #f7b7af;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-shell {
  background:
    radial-gradient(color-mix(in srgb, var(--stc-ink) 7%, transparent) 1px, transparent 0),
    var(--stc-shell-bg);
  background-size: 18px 18px;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-header {
  border-bottom: 3px double var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-pj-seal {
  width: 24px;
  height: 24px;
  border: 1.5px solid var(--stc-accent);
  border-radius: 3px;
  color: var(--stc-accent);
  font-family: var(--stc-serif);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-6deg);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-list {
  padding: 4px 16px 16px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 11px 6px;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-row.is-current {
  box-shadow: inset 3px 0 0 var(--stc-accent);
  padding-left: 12px;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 14.5px;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-pj-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 3px;
  font-family: var(--stc-serif);
  font-size: 11.5px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-pj-page {
  font-family: var(--stc-mono);
  color: var(--stc-accent);
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-pj-mark {
  color: var(--stc-accent);
  border: 1px solid var(--stc-accent);
  padding: 0 5px;
  border-radius: 2px;
  font-size: 10.5px;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-tab-pill {
  border-radius: 2px;
  border: 1px dashed var(--stc-line-strong);
  background: var(--stc-recessed);
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-tab-pill.is-active {
  border: 1.5px solid var(--stc-accent);
  background: color-mix(in srgb, var(--stc-accent) 12%, var(--stc-shell-bg));
  color: var(--stc-accent);
  transform: rotate(-2deg);
}
`,
});
