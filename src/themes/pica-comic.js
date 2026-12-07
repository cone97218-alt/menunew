// Theme: Pica Comic — Iconic PicACG Pink & White Manga Reader Aesthetic

themeEngine.register({
  id: 'pica-comic',
  name: 'Pica Comic',
  swatch: ['#f27aa9', '#e85c93'],
  css: `
#${ROOT_ID}[data-stc-theme="pica-comic"] {
  --stc-radius-shell: 22px;
  --stc-radius-card: 12px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"][data-stc-mode="light"] {
  --stc-ink: #262228;
  --stc-muted: #6e6472;
  --stc-faint: #9d92a3;
  --stc-accent: #ed6c9e;
  --stc-shell-bg: #f6f4f7;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fff8fb;
  --stc-recessed: #f0ebf2;
  --stc-pill: rgba(237, 108, 158, 0.1);
  --stc-pill-hover: rgba(237, 108, 158, 0.18);
  --stc-line: rgba(38, 34, 40, 0.08);
  --stc-line-strong: rgba(237, 108, 158, 0.36);
  --stc-solid: #ed6c9e;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(237, 108, 158, 0.2);
  --stc-mark-ink: #b83b6e;
}

#${ROOT_ID}[data-stc-theme="pica-comic"][data-stc-mode="dark"] {
  --stc-ink: #f4edf6;
  --stc-muted: #b0a2b8;
  --stc-faint: #7d6e85;
  --stc-accent: #ff7eb3;
  --stc-shell-bg: #151118;
  --stc-drawer-bg: #1a151f;
  --stc-card: #211b27;
  --stc-card-hover: #2a2232;
  --stc-recessed: #241d2a;
  --stc-pill: rgba(255, 126, 179, 0.12);
  --stc-pill-hover: rgba(255, 126, 179, 0.22);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 126, 179, 0.42);
  --stc-solid: #ff7eb3;
  --stc-solid-ink: #1a1118;
  --stc-mark-bg: rgba(255, 126, 179, 0.24);
  --stc-mark-ink: #ffd1e5;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-tab-pill {
  border-radius: 6px;
  border-left: 3px solid var(--stc-accent);
}
`,
});
