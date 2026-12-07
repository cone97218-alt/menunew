// Theme 4: Editorial Ink — Minimalist Magazine Typography, Architectural Hairlines & Book-Spine Rule

themeEngine.register({
  id: 'editorial-ink',
  name: '纸墨书卷',
  swatch: ['#181818', '#faf9f5'],
  css: `
#${ROOT_ID}[data-stc-theme="editorial-ink"] {
  --stc-radius-shell: 6px;
  --stc-radius-card: 2px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="editorial-ink"][data-stc-mode="light"] {
  --stc-ink: #141414;
  --stc-muted: #575550;
  --stc-faint: #8f8c84;
  --stc-accent: #141414;
  --stc-shell-bg: #faf9f5;
  --stc-drawer-bg: #fcfbf8;
  --stc-card: #ffffff;
  --stc-card-hover: #f3f1ea;
  --stc-recessed: #f0eee7;
  --stc-pill: rgba(20, 20, 20, 0.06);
  --stc-pill-hover: rgba(20, 20, 20, 0.12);
  --stc-line: rgba(20, 20, 20, 0.14);
  --stc-line-strong: rgba(20, 20, 20, 0.34);
  --stc-solid: #141414;
  --stc-solid-ink: #faf9f5;
  --stc-mark-bg: rgba(20, 20, 20, 0.14);
  --stc-mark-ink: #000000;
}

#${ROOT_ID}[data-stc-theme="editorial-ink"][data-stc-mode="dark"] {
  --stc-ink: #eceae4;
  --stc-muted: #a19e96;
  --stc-faint: #6f6c65;
  --stc-accent: #eceae4;
  --stc-shell-bg: #151517;
  --stc-drawer-bg: #19191c;
  --stc-card: #1c1c1f;
  --stc-card-hover: #242428;
  --stc-recessed: #1f1f23;
  --stc-pill: rgba(236, 234, 228, 0.08);
  --stc-pill-hover: rgba(236, 234, 228, 0.14);
  --stc-line: rgba(236, 234, 228, 0.12);
  --stc-line-strong: rgba(236, 234, 228, 0.28);
  --stc-solid: #eceae4;
  --stc-solid-ink: #151517;
  --stc-mark-bg: rgba(236, 234, 228, 0.22);
  --stc-mark-ink: #ffffff;
}

#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-row-title {
  font-family: var(--stc-serif);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-search-box,
#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-seg,
#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-seg-btn,
#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-quick-batch-btn,
#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-tab-pill,
#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-btn {
  border-radius: 3px;
}

#${ROOT_ID}[data-stc-theme="editorial-ink"] .stc-controls {
  border-bottom: 1.5px solid var(--stc-line-strong);
}
`,
});
