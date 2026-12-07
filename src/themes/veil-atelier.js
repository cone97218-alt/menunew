// Theme: Veil Atelier — Masked Character Portrait Hero Stage & Editorial Magazine Index

themeEngine.register({
  id: 'veil-atelier',
  name: 'Veil Atelier',
  swatch: ['#27272a', '#a1a1aa'],
  renderHero: ({ charMeta }) => {
    const img = charMeta?.avatarUrl
      ? `<img class="stc-va-portrait" src="${escapeHtml(charMeta.avatarUrl)}" alt="" onerror="this.style.display='none'" />`
      : '';
    return `
      <div class="stc-va-hero">
        ${img}
        <div class="stc-va-hero-text">
          <span class="stc-va-kicker">ATELIER · INDEX</span>
          <span class="stc-va-char">${escapeHtml(charMeta?.name || '目录')}</span>
        </div>
      </div>
    `;
  },
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => {
    const num = String(orderNum).padStart(2, '0');
    const sub = [
      floorLabel,
      item.charCount > 0 ? `${item.charCount} 字` : '',
      item.tab || '',
      item.isHidden ? '已隐藏' : '',
    ].filter(Boolean).join(' · ');
    return `
      <div class="stc-row-main stc-va-row">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-va-num ${isCurrent ? 'is-cur' : ''}">${num}</span>
        <div class="stc-row-body">
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-va-sub">${escapeHtml(sub)}</div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="veil-atelier"] {
  --stc-radius-shell: 22px;
  --stc-radius-card: 8px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"][data-stc-mode="light"] {
  --stc-ink: #1a1918;
  --stc-muted: rgba(26, 25, 24, 0.56);
  --stc-faint: rgba(26, 25, 24, 0.36);
  --stc-accent: #1a1918;
  --stc-shell-bg: #f6f4f0;
  --stc-drawer-bg: #f8f6f2;
  --stc-card: transparent;
  --stc-card-hover: rgba(26, 25, 24, 0.04);
  --stc-recessed: rgba(26, 25, 24, 0.05);
  --stc-pill: rgba(26, 25, 24, 0.06);
  --stc-pill-hover: rgba(26, 25, 24, 0.11);
  --stc-line: rgba(26, 25, 24, 0.1);
  --stc-line-strong: rgba(26, 25, 24, 0.22);
  --stc-solid: #1a1918;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(26, 25, 24, 0.14);
  --stc-mark-ink: #000000;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"][data-stc-mode="dark"] {
  --stc-ink: #f1f0ee;
  --stc-muted: rgba(241, 240, 238, 0.58);
  --stc-faint: rgba(241, 240, 238, 0.34);
  --stc-accent: #f1f0ee;
  --stc-shell-bg: #141417;
  --stc-drawer-bg: #18181c;
  --stc-card: transparent;
  --stc-card-hover: rgba(255, 255, 255, 0.04);
  --stc-recessed: rgba(255, 255, 255, 0.05);
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(255, 255, 255, 0.14);
  --stc-line: rgba(255, 255, 255, 0.1);
  --stc-line-strong: rgba(255, 255, 255, 0.22);
  --stc-solid: #f1f0ee;
  --stc-solid-ink: #141417;
  --stc-mark-bg: rgba(241, 240, 238, 0.2);
  --stc-mark-ink: #ffffff;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-hero {
  position: relative;
  height: 68px;
  padding: 12px 16px;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  border-bottom: 1px dashed var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-portrait {
  position: absolute;
  top: 0;
  right: 0;
  width: 62%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
  opacity: 0.78;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 36%, #000 72%, rgba(0,0,0,0.85) 100%);
  mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 36%, #000 72%, rgba(0,0,0,0.85) 100%);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-hero-text {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: 65%;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-kicker {
  font-family: var(--stc-mono);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-char {
  font-family: var(--stc-serif);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-list {
  padding: 4px 14px 16px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-row {
  border: none;
  border-bottom: 1px dashed var(--stc-line);
  border-radius: 0;
  padding: 11px 4px;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-row.is-current {
  box-shadow: none;
  border-bottom-style: solid;
  border-bottom-color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-num {
  font-family: var(--stc-serif);
  font-style: italic;
  font-size: 20px;
  font-weight: 400;
  line-height: 1;
  color: var(--stc-faint);
  min-width: 28px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-num.is-cur {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 14.5px;
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-sub {
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
  margin-top: 2px;
}
`,
});
