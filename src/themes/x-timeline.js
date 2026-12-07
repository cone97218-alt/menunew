// Theme: X Timeline — Authentic Twitter/X Clean Feed & Signature Blue (#1d9bf0)

themeEngine.register({
  id: 'x-timeline',
  name: 'X Timeline',
  swatch: ['#0f1419', '#1d9bf0'],
  css: `
#${ROOT_ID}[data-stc-theme="x-timeline"] {
  --stc-accent: #1d9bf0;
  --stc-solid: #1d9bf0;
  --stc-solid-ink: #ffffff;
  --stc-radius-shell: 18px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"][data-stc-mode="light"] {
  --stc-ink: #0f1419;
  --stc-muted: #536471;
  --stc-faint: #71767b;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f7f9f9;
  --stc-recessed: #eff3f4;
  --stc-pill: rgba(15, 20, 25, 0.06);
  --stc-pill-hover: rgba(29, 155, 240, 0.14);
  --stc-line: #eff3f4;
  --stc-line-strong: #cfd9de;
  --stc-mark-bg: rgba(29, 155, 240, 0.18);
  --stc-mark-ink: #0f6fb3;
}

#${ROOT_ID}[data-stc-theme="x-timeline"][data-stc-mode="dark"] {
  --stc-ink: #e7e9ea;
  --stc-muted: #71767b;
  --stc-faint: #5b6065;
  --stc-shell-bg: #000000;
  --stc-drawer-bg: #000000;
  --stc-card: #000000;
  --stc-card-hover: #0a0c0e;
  --stc-recessed: #16181c;
  --stc-pill: rgba(231, 233, 234, 0.08);
  --stc-pill-hover: rgba(29, 155, 240, 0.2);
  --stc-line: #2f3336;
  --stc-line-strong: #3e4144;
  --stc-mark-bg: rgba(29, 155, 240, 0.28);
  --stc-mark-ink: #8fd0ff;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-list {
  padding: 0 0 14px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 12px 16px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-tab-pill {
  color: #1d9bf0;
  background: var(--stc-recessed);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-tab-pill.is-active {
  background: #1d9bf0;
  color: #ffffff;
  border-color: #1d9bf0;
}
`,
});
