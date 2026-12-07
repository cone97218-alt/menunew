// Theme: 晋江文学城 (JJWXC) — Emerald Masthead (#269f7d), Plum-Blossom Red Accent & Mint-Cloud Reader Cards

themeEngine.register({
  id: 'jjwxc',
  name: '晋江文学城',
  swatch: ['#269f7d', '#e55656'],
  brandHtml: `
    <div class="stc-jj-mast">
      <span class="stc-jj-logo"><i class="fa-solid fa-book-bookmark"></i> 晋江文学城</span>
      <span class="stc-jj-flower"><i class="fa-solid fa-fan"></i></span>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="jjwxc"] {
  --stc-jj-green: #269f7d;
  --stc-jj-flower: #e55656;
  --stc-radius-shell: 20px;
  --stc-radius-card: 10px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="light"] {
  --stc-ink: #222625;
  --stc-muted: #66706d;
  --stc-faint: #949e9b;
  --stc-accent: #269f7d;
  --stc-shell-bg: #f4f8f6;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f2fbf8;
  --stc-recessed: #eaf3ef;
  --stc-pill: rgba(38, 159, 125, 0.09);
  --stc-pill-hover: rgba(38, 159, 125, 0.16);
  --stc-line: #dfebe6;
  --stc-line-strong: rgba(38, 159, 125, 0.38);
  --stc-solid: #269f7d;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(229, 86, 86, 0.16);
  --stc-mark-ink: #c93838;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="dark"] {
  --stc-jj-green: #162420;
  --stc-jj-flower: #d9463e;
  --stc-ink: #c4c9c7;
  --stc-muted: #828c88;
  --stc-faint: #58615d;
  --stc-accent: #3a9b82;
  --stc-shell-bg: #131514;
  --stc-drawer-bg: #181b1a;
  --stc-card: #1b1f1e;
  --stc-card-hover: #232927;
  --stc-recessed: #171a19;
  --stc-pill: rgba(58, 155, 130, 0.14);
  --stc-pill-hover: rgba(58, 155, 130, 0.24);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: #276d5b;
  --stc-solid: #3a9b82;
  --stc-solid-ink: #0f1412;
  --stc-mark-bg: rgba(217, 70, 62, 0.24);
  --stc-mark-ink: #ffa6a1;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-brand-bar {
  display: block;
  background: var(--stc-jj-green);
  color: #ffffff;
  padding: 9px 16px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-mast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-flower {
  color: var(--stc-jj-flower);
  background: rgba(255, 255, 255, 0.92);
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header {
  background: linear-gradient(180deg, color-mix(in srgb, var(--stc-accent) 12%, var(--stc-card)) 0%, var(--stc-card) 100%);
  padding: 10px 14px 8px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-controls {
  background: var(--stc-card);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row {
  border-left: 3px solid color-mix(in srgb, var(--stc-accent) 45%, transparent);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row.is-current {
  border-left-color: var(--stc-jj-flower);
  border-color: color-mix(in srgb, var(--stc-jj-flower) 50%, var(--stc-line));
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-meta-chip.is-accent {
  background: color-mix(in srgb, var(--stc-jj-flower) 14%, transparent);
  color: var(--stc-jj-flower);
}
`,
});
