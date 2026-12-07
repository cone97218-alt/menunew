// Theme: Ins-Lux — Rotating Gradient Story-Ring Avatar & Couture Monochrome Curation Cards

themeEngine.register({
  id: 'ins-lux',
  name: 'Ins-Lux',
  swatch: ['#fa7e1e', '#d62976'],
  renderBadge: (charMeta) => {
    const inner = charMeta?.avatarUrl
      ? `<img src="${escapeHtml(charMeta.avatarUrl)}" alt="" onerror="this.style.display='none'" />`
      : `<i class="fa-regular fa-gem"></i>`;
    return `<span class="stc-ins-ring"><span class="stc-ins-ring-in">${inner}</span></span>`;
  },
  css: `
#${ROOT_ID}[data-stc-theme="ins-lux"] {
  --stc-radius-shell: 26px;
  --stc-radius-card: 16px;
  --stc-ins-grad: linear-gradient(135deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5);
}

#${ROOT_ID}[data-stc-theme="ins-lux"][data-stc-mode="light"] {
  --stc-ink: #18181b;
  --stc-muted: rgba(24, 24, 27, 0.56);
  --stc-faint: rgba(24, 24, 27, 0.36);
  --stc-accent: #d62976;
  --stc-shell-bg: #f8f7f5;
  --stc-drawer-bg: #faf9f7;
  --stc-card: #ffffff;
  --stc-card-hover: #ffffff;
  --stc-recessed: rgba(24, 24, 27, 0.045);
  --stc-pill: rgba(24, 24, 27, 0.06);
  --stc-pill-hover: rgba(214, 41, 118, 0.12);
  --stc-line: rgba(24, 24, 27, 0.08);
  --stc-line-strong: rgba(24, 24, 27, 0.18);
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(214, 41, 118, 0.16);
  --stc-mark-ink: #a81c5b;
}

#${ROOT_ID}[data-stc-theme="ins-lux"][data-stc-mode="dark"] {
  --stc-ink: #f4f4f6;
  --stc-muted: rgba(244, 244, 246, 0.56);
  --stc-faint: rgba(244, 244, 246, 0.34);
  --stc-accent: #f06292;
  --stc-shell-bg: #111114;
  --stc-drawer-bg: #151519;
  --stc-card: #19191e;
  --stc-card-hover: #222228;
  --stc-recessed: rgba(255, 255, 255, 0.055);
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(240, 98, 146, 0.16);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 255, 255, 0.18);
  --stc-solid: #f4f4f6;
  --stc-solid-ink: #111114;
  --stc-mark-bg: rgba(240, 98, 146, 0.24);
  --stc-mark-ink: #ffc1d6;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-ring {
  position: relative;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  padding: 2px;
  background: var(--stc-ins-grad);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 3px 10px rgba(214, 41, 118, 0.28);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-ring-in {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  padding: 1.5px;
  background: var(--stc-shell-bg);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-ring-in img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-row {
  box-shadow: 0 2px 10px -4px rgba(0, 0, 0, 0.08);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-row.is-current {
  border-color: transparent;
  background:
    linear-gradient(var(--stc-card), var(--stc-card)) padding-box,
    var(--stc-ins-grad) border-box;
  box-shadow: 0 6px 18px -6px rgba(214, 41, 118, 0.3);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-tab-pill.is-active {
  background: var(--stc-ins-grad);
  border-color: transparent;
  color: #ffffff;
}
`,
});
