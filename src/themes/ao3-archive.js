// Theme: AO3 Archive — Iconic Brick-Red Header (#990000) & Official Reversi Dark Mode

themeEngine.register({
  id: 'ao3-archive',
  name: 'AO3 Archive',
  swatch: ['#990000', '#5a0000'],
  css: `
#${ROOT_ID}[data-stc-theme="ao3-archive"] {
  --stc-radius-shell: 4px;
  --stc-radius-card: 3px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"][data-stc-mode="light"] {
  --stc-ink: #2a2a2a;
  --stc-muted: #595959;
  --stc-faint: #777777;
  --stc-accent: #990000;
  --stc-ao3-bar: #990000;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fcfafa;
  --stc-recessed: #f2f2f2;
  --stc-pill: rgba(153, 0, 0, 0.08);
  --stc-pill-hover: rgba(153, 0, 0, 0.14);
  --stc-line: #d4d4d4;
  --stc-line-strong: #990000;
  --stc-solid: #990000;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(153, 0, 0, 0.16);
  --stc-mark-ink: #7a0000;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"][data-stc-mode="dark"] {
  --stc-ink: #e0e0e0;
  --stc-muted: #b0b0b0;
  --stc-faint: #888888;
  --stc-accent: #c84b4b;
  --stc-ao3-bar: #6b1515;
  --stc-shell-bg: #222222;
  --stc-drawer-bg: #252525;
  --stc-card: #2c2c2c;
  --stc-card-hover: #333333;
  --stc-recessed: #303030;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(200, 75, 75, 0.2);
  --stc-line: #444444;
  --stc-line-strong: #c84b4b;
  --stc-solid: #990000;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(200, 75, 75, 0.26);
  --stc-mark-ink: #ffb3b3;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header {
  background: var(--stc-ao3-bar);
  color: #ffffff;
  padding: 12px 16px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-seg {
  background: rgba(0, 0, 0, 0.22);
  border-color: rgba(255, 255, 255, 0.24);
  border-radius: 3px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-seg-btn {
  color: rgba(255, 255, 255, 0.8);
  border-radius: 2px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-seg-btn.is-active {
  background: #ffffff;
  color: #990000;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-count-badge {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  border-radius: 3px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-tool-group {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.28);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header > .stc-tool-group > .stc-icon-btn {
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-controls {
  padding-top: 10px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-search-box,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-quick-batch-btn,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-tab-pill,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-btn {
  border-radius: 3px;
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row-title {
  font-family: var(--stc-serif);
}
`,
});
