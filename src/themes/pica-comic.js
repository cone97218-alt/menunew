// Theme: Pica Comic — Iconic PicACG Pink-White Masthead, Manga Volume Spine Tabs & Cute Rounded Cards

themeEngine.register({
  id: 'pica-comic',
  name: 'Pica Comic',
  swatch: ['#f27aa9', '#e85c93'],
  brandHtml: `
    <div class="stc-pica-mast">
      <span class="stc-pica-badge"><i class="fa-solid fa-heart"></i> PICA</span>
      <span class="stc-pica-sub">COMIC INDEX</span>
    </div>
  `,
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
  --stc-shell-bg: #f6f3f8;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fff7fb;
  --stc-recessed: #f0eaf3;
  --stc-pill: rgba(237, 108, 158, 0.11);
  --stc-pill-hover: rgba(237, 108, 158, 0.2);
  --stc-line: rgba(38, 34, 40, 0.08);
  --stc-line-strong: rgba(237, 108, 158, 0.4);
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
  --stc-pill: rgba(255, 126, 179, 0.13);
  --stc-pill-hover: rgba(255, 126, 179, 0.24);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 126, 179, 0.44);
  --stc-solid: #ff7eb3;
  --stc-solid-ink: #1a1118;
  --stc-mark-bg: rgba(255, 126, 179, 0.24);
  --stc-mark-ink: #ffd1e5;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-brand-bar {
  display: block;
  background: linear-gradient(90deg, #f27aa9 0%, #e85c93 100%);
  color: #ffffff;
  padding: 8px 16px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-mast {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-badge {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.06em;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-sub {
  font-family: var(--stc-mono);
  font-size: 10px;
  font-weight: 700;
  opacity: 0.85;
}

/* Manga Volume Spine Tabs */
#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-tab-pill {
  border-radius: 5px;
  border-left: 4px solid var(--stc-accent);
  background: var(--stc-recessed);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-row {
  border-color: color-mix(in srgb, var(--stc-accent) 22%, var(--stc-line));
}
`,
});
