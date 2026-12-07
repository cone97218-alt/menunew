// Theme 6: Archive Mono — Structured Ivory Index Cards & Crimson Archival Accents

themeEngine.register({
  id: 'archive-mono',
  name: '档案索引',
  swatch: ['#8c2424', '#f7f6f2'],
  css: `
#${ROOT_ID}[data-stc-theme="archive-mono"] {
  --stc-radius-shell: 12px;
  --stc-radius-card: 8px;
}

#${ROOT_ID}[data-stc-theme="archive-mono"][data-stc-mode="light"] {
  --stc-ink: #222222;
  --stc-muted: #5c5c5c;
  --stc-faint: #8c8c8c;
  --stc-accent: #8c2424;
  --stc-shell-bg: #f7f6f2;
  --stc-drawer-bg: #fbfaf7;
  --stc-card: #ffffff;
  --stc-card-hover: #fdfcf9;
  --stc-recessed: #eceae3;
  --stc-pill: rgba(34, 34, 34, 0.06);
  --stc-pill-hover: rgba(140, 36, 36, 0.12);
  --stc-line: rgba(34, 34, 34, 0.12);
  --stc-line-strong: rgba(140, 36, 36, 0.32);
  --stc-solid: #8c2424;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(140, 36, 36, 0.16);
  --stc-mark-ink: #7a1b1b;
}

#${ROOT_ID}[data-stc-theme="archive-mono"][data-stc-mode="dark"] {
  --stc-ink: #e8e6e1;
  --stc-muted: #9e9b93;
  --stc-faint: #6e6b64;
  --stc-accent: #d96b6b;
  --stc-shell-bg: #17171a;
  --stc-drawer-bg: #1c1c20;
  --stc-card: #212126;
  --stc-card-hover: #28282e;
  --stc-recessed: #1e1e23;
  --stc-pill: rgba(232, 230, 225, 0.07);
  --stc-pill-hover: rgba(217, 107, 107, 0.18);
  --stc-line: rgba(232, 230, 225, 0.11);
  --stc-line-strong: rgba(217, 107, 107, 0.36);
  --stc-solid: #d96b6b;
  --stc-solid-ink: #17171a;
  --stc-mark-bg: rgba(217, 107, 107, 0.24);
  --stc-mark-ink: #f7c3c3;
}

#${ROOT_ID}[data-stc-theme="archive-mono"] .stc-floor-num {
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--stc-recessed);
  border: 1px solid var(--stc-line);
}
`,
});
