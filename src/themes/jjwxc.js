// Theme: 晋江文学城 (JJWXC) — Signature Emerald Top Bar (#269f7d) & Plum-Blossom Red Accents

themeEngine.register({
  id: 'jjwxc',
  name: '晋江文学城',
  swatch: ['#269f7d', '#e55656'],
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
  --stc-shell-bg: #f6f8f7;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f3fbf8;
  --stc-recessed: #edf4f1;
  --stc-pill: rgba(38, 159, 125, 0.09);
  --stc-pill-hover: rgba(38, 159, 125, 0.16);
  --stc-line: #e4ece9;
  --stc-line-strong: rgba(38, 159, 125, 0.35);
  --stc-solid: #269f7d;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(229, 86, 86, 0.18);
  --stc-mark-ink: #c93838;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="dark"] {
  --stc-jj-green: #182320;
  --stc-jj-flower: #d9382e;
  --stc-ink: #b8bab9;
  --stc-muted: #808482;
  --stc-faint: #585c5a;
  --stc-accent: #3a9b82;
  --stc-shell-bg: #141414;
  --stc-drawer-bg: #181918;
  --stc-card: #1b1c1b;
  --stc-card-hover: #222423;
  --stc-recessed: #171817;
  --stc-pill: rgba(58, 155, 130, 0.14);
  --stc-pill-hover: rgba(58, 155, 130, 0.24);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: #276d5b;
  --stc-solid: #3a9b82;
  --stc-solid-ink: #101413;
  --stc-mark-bg: rgba(217, 56, 46, 0.24);
  --stc-mark-ink: #ff9c96;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header {
  background: var(--stc-jj-green);
  color: #ffffff;
  padding: 12px 16px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-seg {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.28);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-seg-btn {
  color: rgba(255, 255, 255, 0.85);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-seg-btn.is-active {
  background: #ffffff;
  color: #1b8869;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-count-badge {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header .stc-tool-group {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.28);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header > .stc-tool-group > .stc-icon-btn {
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-controls {
  padding-top: 10px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-meta-chip.is-accent {
  background: color-mix(in srgb, var(--stc-jj-flower) 15%, transparent);
  color: var(--stc-jj-flower);
}
`,
});
