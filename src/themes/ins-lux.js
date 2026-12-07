// Theme: Ins-Lux — Sleek Instagram-Couture Gradient Emblem Ring & Luxury Monochrome Surface

themeEngine.register({
  id: 'ins-lux',
  name: 'Ins-Lux',
  swatch: ['#fa7e1e', '#d62976'],
  brandHtml: `
    <div class="stc-ins-mast">
      <span class="stc-ins-ring"><i class="fa-regular fa-gem"></i></span>
      <span class="stc-ins-title">Ins-Lux</span>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="ins-lux"] {
  --stc-radius-shell: 26px;
  --stc-radius-card: 16px;
  --stc-ins-grad: linear-gradient(135deg, #feda75, #fa7e1e, #d62976, #962fbf);
}

#${ROOT_ID}[data-stc-theme="ins-lux"][data-stc-mode="light"] {
  --stc-ink: #18181b;
  --stc-muted: rgba(24, 24, 27, 0.56);
  --stc-faint: rgba(24, 24, 27, 0.38);
  --stc-accent: #d62976;
  --stc-shell-bg: #f8f7f5;
  --stc-drawer-bg: #faf9f7;
  --stc-card: #ffffff;
  --stc-card-hover: #ffffff;
  --stc-recessed: rgba(24, 24, 27, 0.045);
  --stc-pill: rgba(24, 24, 27, 0.06);
  --stc-pill-hover: rgba(214, 41, 118, 0.12);
  --stc-line: rgba(24, 24, 27, 0.09);
  --stc-line-strong: rgba(24, 24, 27, 0.2);
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(214, 41, 118, 0.16);
  --stc-mark-ink: #a81c5b;
}

#${ROOT_ID}[data-stc-theme="ins-lux"][data-stc-mode="dark"] {
  --stc-ink: #f4f4f6;
  --stc-muted: rgba(244, 244, 246, 0.56);
  --stc-faint: rgba(244, 244, 246, 0.36);
  --stc-accent: #f06292;
  --stc-shell-bg: #111114;
  --stc-drawer-bg: #151519;
  --stc-card: #19191e;
  --stc-card-hover: #222228;
  --stc-recessed: rgba(255, 255, 255, 0.055);
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(240, 98, 146, 0.16);
  --stc-line: rgba(255, 255, 255, 0.09);
  --stc-line-strong: rgba(255, 255, 255, 0.2);
  --stc-solid: #f4f4f6;
  --stc-solid-ink: #111114;
  --stc-mark-bg: rgba(240, 98, 146, 0.24);
  --stc-mark-ink: #ffc1d6;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-brand-bar {
  display: block;
  padding: 10px 16px 2px;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-mast {
  display: flex;
  align-items: center;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-ring {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--stc-ins-grad);
  color: #ffffff;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-title {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-tab-pill.is-active {
  background: var(--stc-ins-grad);
  border-color: transparent;
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-row.is-current {
  border-color: #d62976;
  box-shadow: inset 3px 0 0 #d62976;
}
`,
});
