// Theme: X Timeline — Authentic Twitter/X Flat Underline Tabs, Blue Trend Pills & Edge-to-Edge Timeline Feed

themeEngine.register({
  id: 'x-timeline',
  name: 'X Timeline',
  swatch: ['#0f1419', '#1d9bf0'],
  brandHtml: `
    <div class="stc-x-mast">
      <span class="stc-x-mark">X</span>
      <span class="stc-x-sub">TIMELINE</span>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="x-timeline"] {
  --stc-accent: #1d9bf0;
  --stc-solid: #1d9bf0;
  --stc-solid-ink: #ffffff;
  --stc-radius-shell: 16px;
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

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-brand-bar {
  display: block;
  padding: 8px 16px 2px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-mast {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-mark {
  font-size: 16px;
  font-weight: 900;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-sub {
  font-family: var(--stc-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--stc-muted);
}

/* Native X Flat Underline Switcher */
#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg {
  background: transparent;
  border: none;
  padding: 0;
  gap: 14px;
  border-radius: 0;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg-btn {
  position: relative;
  border-radius: 0;
  padding: 6px 4px;
  background: transparent !important;
  color: var(--stc-muted);
  box-shadow: none !important;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg-btn.is-active {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-seg-btn.is-active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  border-radius: 99px;
  background: #1d9bf0;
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
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-tab-pill.is-active {
  background: #1d9bf0;
  color: #ffffff;
  border-color: #1d9bf0;
}
`,
});
