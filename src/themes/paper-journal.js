// Theme: Paper Journal — Warm Cream Dot-Grid Parchment, Double-Rule Header, Wax-Seal Postage-Stamp Tabs

themeEngine.register({
  id: 'paper-journal',
  name: 'Paper Journal',
  swatch: ['#9e3a32', '#d4b483'],
  brandHtml: `
    <div class="stc-pj-mast">
      <span class="stc-pj-title"><i class="fa-solid fa-book-open"></i> Paper Journal</span>
      <span class="stc-pj-seal">印</span>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="paper-journal"] {
  --stc-radius-shell: 18px;
  --stc-radius-card: 6px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="paper-journal"][data-stc-mode="light"] {
  --stc-ink: #2c221b;
  --stc-muted: #6c5b4c;
  --stc-faint: #9b8876;
  --stc-accent: #9e3a32;
  --stc-shell-bg: #f6f1e7;
  --stc-drawer-bg: #f8f3e9;
  --stc-card: #fcf9f2;
  --stc-card-hover: #fffdf8;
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
  --stc-card: #241e1a;
  --stc-card-hover: #2c2520;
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

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-brand-bar {
  display: block;
  padding: 10px 16px 6px;
  border-bottom: 3px double var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-pj-mast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-pj-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--stc-ink);
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-pj-seal {
  width: 22px;
  height: 22px;
  border: 1.5px solid var(--stc-accent);
  border-radius: 3px;
  color: var(--stc-accent);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-6deg);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-controls {
  border-bottom: 1px dashed var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-row-title {
  font-family: var(--stc-serif);
  letter-spacing: 0.01em;
}

/* Postage-Stamp Tabs */
#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-tab-pill {
  border-radius: 2px;
  border: 1px dashed var(--stc-line-strong);
  background: var(--stc-card);
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="paper-journal"] .stc-tab-pill.is-active {
  border: 1.5px solid var(--stc-accent);
  background: color-mix(in srgb, var(--stc-accent) 12%, var(--stc-card));
  color: var(--stc-accent);
  transform: rotate(-2deg);
}
`,
});
