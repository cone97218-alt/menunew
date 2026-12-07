// Theme: AO3 Archive — Iconic Brick-Red Masthead (#990000), Inset Controls, Serif Work Blurbs & Official Reversi Dark

themeEngine.register({
  id: 'ao3-archive',
  name: 'AO3 Archive',
  swatch: ['#990000', '#5a0000'],
  brandHtml: `
    <div class="stc-ao3-mast">
      <i class="fa-solid fa-feather-pointed"></i>
      <span class="stc-ao3-wordmark">Archive of Our Own</span>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="ao3-archive"] {
  --stc-radius-shell: 4px;
  --stc-radius-card: 2px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"][data-stc-mode="light"] {
  --stc-ink: #2a2a2a;
  --stc-muted: #595959;
  --stc-faint: #777777;
  --stc-accent: #990000;
  --stc-ao3-bar: #990000;
  --stc-ao3-head: #f0f0f0;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fcf8f8;
  --stc-recessed: #f4f4f4;
  --stc-pill: rgba(153, 0, 0, 0.07);
  --stc-pill-hover: rgba(153, 0, 0, 0.14);
  --stc-line: #cccccc;
  --stc-line-strong: #990000;
  --stc-solid: #990000;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(153, 0, 0, 0.15);
  --stc-mark-ink: #7a0000;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"][data-stc-mode="dark"] {
  --stc-ink: #e2e2e2;
  --stc-muted: #b0b0b0;
  --stc-faint: #848484;
  --stc-accent: #d45555;
  --stc-ao3-bar: #6e1414;
  --stc-ao3-head: #2a2a2a;
  --stc-shell-bg: #222222;
  --stc-drawer-bg: #262626;
  --stc-card: #2c2c2c;
  --stc-card-hover: #343434;
  --stc-recessed: #303030;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(212, 85, 85, 0.2);
  --stc-line: #444444;
  --stc-line-strong: #c84b4b;
  --stc-solid: #990000;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(212, 85, 85, 0.26);
  --stc-mark-ink: #ffc2c2;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-brand-bar {
  display: block;
  background: var(--stc-ao3-bar);
  color: #ffffff;
  padding: 8px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.25);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-mast {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--stc-serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header {
  background: var(--stc-ao3-head);
  border-bottom: 1px solid var(--stc-line);
  padding: 8px 14px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-controls {
  background: var(--stc-ao3-head);
  padding: 8px 14px 10px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-seg,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-seg-btn,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-search-box,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-quick-batch-btn,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-tab-pill,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-btn,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-count-badge,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-tool-group {
  border-radius: 3px;
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-search-box {
  background: var(--stc-shell-bg);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row {
  border-radius: 2px;
  border: 1px solid var(--stc-line);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row-title {
  font-family: var(--stc-serif);
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row:hover .stc-row-title {
  text-decoration: underline;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-meta-chip {
  border-radius: 2px;
  border: 1px solid var(--stc-line);
  background: var(--stc-recessed);
}
`,
});
