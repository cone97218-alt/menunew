// Theme: Nature — Top Academic Journal Aesthetic (4px Crimson Bar, Serif Masthead, Sharp Rectangular Controls)

themeEngine.register({
  id: 'nature-journal',
  name: 'Nature',
  swatch: ['#1a1a1a', '#c41230'],
  brandHtml: `
    <div class="stc-nat-mast">
      <span class="stc-nat-logo">nature</span>
      <span class="stc-nat-vol">INDEX</span>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="nature-journal"] {
  --stc-radius-shell: 2px;
  --stc-radius-card: 0px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="nature-journal"][data-stc-mode="light"] {
  --stc-ink: #1a1a1a;
  --stc-muted: #555555;
  --stc-faint: #767676;
  --stc-accent: #c41230;
  --stc-nat-link: #006699;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fafafa;
  --stc-recessed: #f3f3f3;
  --stc-pill: rgba(26, 26, 26, 0.06);
  --stc-pill-hover: rgba(26, 26, 26, 0.12);
  --stc-line: #e0e0e0;
  --stc-line-strong: #1a1a1a;
  --stc-solid: #1a1a1a;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(196, 18, 48, 0.14);
  --stc-mark-ink: #9c0d25;
}

#${ROOT_ID}[data-stc-theme="nature-journal"][data-stc-mode="dark"] {
  --stc-ink: #e8eaed;
  --stc-muted: #9aa0a6;
  --stc-faint: #737980;
  --stc-accent: #ff4d6d;
  --stc-nat-link: #66b2ff;
  --stc-shell-bg: #111317;
  --stc-drawer-bg: #14171c;
  --stc-card: #16191f;
  --stc-card-hover: #1d2129;
  --stc-recessed: #1c2028;
  --stc-pill: rgba(232, 234, 237, 0.08);
  --stc-pill-hover: rgba(232, 234, 237, 0.14);
  --stc-line: #2a2f38;
  --stc-line-strong: #e8eaed;
  --stc-solid: #e8eaed;
  --stc-solid-ink: #111317;
  --stc-mark-bg: rgba(255, 77, 109, 0.24);
  --stc-mark-ink: #ffb3c1;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-shell {
  border-top: 4px solid var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-brand-bar {
  display: block;
  padding: 10px 16px 6px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-mast {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-logo {
  font-family: var(--stc-serif);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--stc-ink);
  line-height: 1;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-vol {
  font-family: var(--stc-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-controls {
  border-bottom: 2px solid var(--stc-line-strong);
  background: var(--stc-recessed);
  padding-top: 8px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-search-box,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-seg,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-seg-btn,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-quick-batch-btn,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-tab-pill,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-btn,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-tool-group {
  border-radius: 0;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-search-box {
  background: var(--stc-shell-bg);
  border-color: var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-list {
  padding: 0 16px 14px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 12px 4px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row-title {
  font-family: var(--stc-serif);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row:hover .stc-row-title {
  color: var(--stc-nat-link);
  text-decoration: underline;
}
`,
});
