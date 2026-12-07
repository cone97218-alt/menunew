// Theme 3: Noir Glass — Obsidian Velvet, Specular Rim & Brushed Champagne Gold

themeEngine.register({
  id: 'noir-glass',
  name: '黑曜流光',
  swatch: ['#c9a45c', '#141720'],
  css: `
#${ROOT_ID}[data-stc-theme="noir-glass"] {
  --stc-radius-shell: 26px;
  --stc-radius-card: 16px;
}

#${ROOT_ID}[data-stc-theme="noir-glass"][data-stc-mode="light"] {
  --stc-ink: #141720;
  --stc-muted: #5a6070;
  --stc-faint: #8c92a4;
  --stc-accent: #9c742c;
  --stc-shell-bg: #f4f5f8;
  --stc-drawer-bg: #f8f9fb;
  --stc-card: #ffffff;
  --stc-card-hover: #fcfbf7;
  --stc-recessed: #eaecf2;
  --stc-pill: rgba(20, 23, 32, 0.06);
  --stc-pill-hover: rgba(20, 23, 32, 0.11);
  --stc-line: rgba(20, 23, 32, 0.09);
  --stc-line-strong: rgba(156, 116, 44, 0.34);
  --stc-solid: #141720;
  --stc-solid-ink: #f2dfb6;
  --stc-mark-bg: rgba(156, 116, 44, 0.18);
  --stc-mark-ink: #7a581c;
}

#${ROOT_ID}[data-stc-theme="noir-glass"][data-stc-mode="dark"] {
  --stc-ink: #eceef4;
  --stc-muted: #9aa1b2;
  --stc-faint: #676e80;
  --stc-accent: #d4af6a;
  --stc-shell-bg: #0e1016;
  --stc-drawer-bg: #12151d;
  --stc-card: #161a24;
  --stc-card-hover: #1d2230;
  --stc-recessed: #13161f;
  --stc-pill: rgba(255, 255, 255, 0.06);
  --stc-pill-hover: rgba(255, 255, 255, 0.12);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(212, 175, 106, 0.34);
  --stc-solid: #d4af6a;
  --stc-solid-ink: #0e1016;
  --stc-mark-bg: rgba(212, 175, 106, 0.24);
  --stc-mark-ink: #f5dfad;
}

#${ROOT_ID}[data-stc-theme="noir-glass"] .stc-shell {
  box-shadow:
    0 28px 72px -18px rgba(0, 0, 0, 0.62),
    inset 0 1px 0 color-mix(in srgb, var(--stc-accent) 32%, transparent);
}

#${ROOT_ID}[data-stc-theme="noir-glass"] .stc-row {
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 6%, transparent);
}
`,
});
