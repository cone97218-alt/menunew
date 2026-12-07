// Theme: ChatHub (PH) — Iconic Pitch-Black & Amber-Orange (#ff9000) High-Contrast Platform Aesthetic

themeEngine.register({
  id: 'ph-hub',
  name: 'ChatHub',
  swatch: ['#111111', '#ff9000'],
  css: `
#${ROOT_ID}[data-stc-theme="ph-hub"] {
  --stc-accent: #ff9000;
  --stc-solid: #ff9000;
  --stc-solid-ink: #000000;
  --stc-radius-shell: 12px;
  --stc-radius-card: 8px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="dark"] {
  --stc-ink: #f5f5f5;
  --stc-muted: #a3a3a3;
  --stc-faint: #737373;
  --stc-shell-bg: #0b0b0b;
  --stc-drawer-bg: #111111;
  --stc-card: #161616;
  --stc-card-hover: #1f1f1f;
  --stc-recessed: #1c1c1c;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(255, 144, 0, 0.2);
  --stc-line: rgba(255, 255, 255, 0.09);
  --stc-line-strong: rgba(255, 144, 0, 0.42);
  --stc-mark-bg: rgba(255, 144, 0, 0.28);
  --stc-mark-ink: #ffd08a;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="light"] {
  --stc-ink: #141414;
  --stc-muted: #555555;
  --stc-faint: #7a7a7a;
  --stc-shell-bg: #f6f5f2;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fffbf4;
  --stc-recessed: #eceae5;
  --stc-pill: rgba(20, 20, 20, 0.06);
  --stc-pill-hover: rgba(255, 144, 0, 0.16);
  --stc-line: rgba(20, 20, 20, 0.09);
  --stc-line-strong: rgba(255, 144, 0, 0.55);
  --stc-mark-bg: rgba(255, 144, 0, 0.24);
  --stc-mark-ink: #9e5600;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="dark"] .stc-header {
  background: #000000;
  border-bottom: 1px solid rgba(255, 144, 0, 0.26);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-count-badge {
  background: #ff9000;
  color: #000000;
  border-radius: 4px;
  font-weight: 800;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-tab-pill {
  border-radius: 6px;
}
`,
});
