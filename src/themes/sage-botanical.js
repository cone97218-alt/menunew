// Theme 5: Sage Botanical — Mist Parchment, Forest Pine & Organic Rounded Cards

themeEngine.register({
  id: 'sage-botanical',
  name: '青岚手记',
  swatch: ['#3d6b52', '#eaf1ea'],
  css: `
#${ROOT_ID}[data-stc-theme="sage-botanical"] {
  --stc-radius-shell: 24px;
  --stc-radius-card: 16px;
}

#${ROOT_ID}[data-stc-theme="sage-botanical"][data-stc-mode="light"] {
  --stc-ink: #1e2d24;
  --stc-muted: #52685b;
  --stc-faint: #84998c;
  --stc-accent: #3d6b52;
  --stc-shell-bg: #f1f5f0;
  --stc-drawer-bg: #f5f8f4;
  --stc-card: #fbfdfb;
  --stc-card-hover: #ffffff;
  --stc-recessed: #e5ede4;
  --stc-pill: rgba(30, 45, 36, 0.06);
  --stc-pill-hover: rgba(61, 107, 82, 0.14);
  --stc-line: rgba(30, 45, 36, 0.1);
  --stc-line-strong: rgba(61, 107, 82, 0.28);
  --stc-solid: #3d6b52;
  --stc-solid-ink: #f7fbf7;
  --stc-mark-bg: rgba(61, 107, 82, 0.18);
  --stc-mark-ink: #254a36;
}

#${ROOT_ID}[data-stc-theme="sage-botanical"][data-stc-mode="dark"] {
  --stc-ink: #dce6de;
  --stc-muted: #8fa696;
  --stc-faint: #62786a;
  --stc-accent: #74a889;
  --stc-shell-bg: #131a16;
  --stc-drawer-bg: #161f1a;
  --stc-card: #1b251f;
  --stc-card-hover: #222f27;
  --stc-recessed: #18211c;
  --stc-pill: rgba(220, 230, 222, 0.07);
  --stc-pill-hover: rgba(116, 168, 137, 0.18);
  --stc-line: rgba(220, 230, 222, 0.1);
  --stc-line-strong: rgba(116, 168, 137, 0.34);
  --stc-solid: #74a889;
  --stc-solid-ink: #111814;
  --stc-mark-bg: rgba(116, 168, 137, 0.24);
  --stc-mark-ink: #c5ebd4;
}
`,
});
