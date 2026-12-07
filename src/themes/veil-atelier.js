// Theme: Veil Atelier — Editorial Fashion Magazine Masthead, Dashed Dividers & Serif + Mono Pairing

themeEngine.register({
  id: 'veil-atelier',
  name: 'Veil Atelier',
  swatch: ['#27272a', '#a1a1aa'],
  brandHtml: `
    <div class="stc-va-mast">
      <span class="stc-va-kicker">ATELIER · ARCHIVE</span>
      <span class="stc-va-name">Veil</span>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="veil-atelier"] {
  --stc-radius-shell: 22px;
  --stc-radius-card: 10px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"][data-stc-mode="light"] {
  --stc-ink: #1a1918;
  --stc-muted: rgba(26, 25, 24, 0.56);
  --stc-faint: rgba(26, 25, 24, 0.38);
  --stc-accent: #1a1918;
  --stc-shell-bg: #f6f4f0;
  --stc-drawer-bg: #f8f6f2;
  --stc-card: #ffffff;
  --stc-card-hover: #fdfcfa;
  --stc-recessed: rgba(26, 25, 24, 0.045);
  --stc-pill: rgba(26, 25, 24, 0.06);
  --stc-pill-hover: rgba(26, 25, 24, 0.11);
  --stc-line: rgba(26, 25, 24, 0.09);
  --stc-line-strong: rgba(26, 25, 24, 0.22);
  --stc-solid: #1a1918;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(26, 25, 24, 0.14);
  --stc-mark-ink: #000000;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"][data-stc-mode="dark"] {
  --stc-ink: #f1f0ee;
  --stc-muted: rgba(241, 240, 238, 0.58);
  --stc-faint: rgba(241, 240, 238, 0.36);
  --stc-accent: #f1f0ee;
  --stc-shell-bg: #141417;
  --stc-drawer-bg: #18181c;
  --stc-card: #1c1c21;
  --stc-card-hover: #25252c;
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

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-brand-bar {
  display: block;
  padding: 10px 16px 6px;
  border-bottom: 1px dashed var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-mast {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-kicker {
  font-family: var(--stc-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-name {
  font-family: var(--stc-serif);
  font-size: 17px;
  font-style: italic;
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-controls {
  border-bottom: 1px dashed var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-row-title {
  font-family: var(--stc-serif);
  letter-spacing: -0.01em;
}
`,
});
