// Theme: AO3 Archive — Single-Row Brick-Red Bar, Iconic 2x2 Rating Matrix Blurb & Reversi Dark

themeEngine.register({
  id: 'ao3-archive',
  name: 'AO3 Archive',
  swatch: ['#990000', '#5a0000'],
  renderBadge: () => `<span class="stc-ao3-icon"><i class="fa-solid fa-feather-pointed"></i></span>`,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml }) => {
    const q1 = isCurrent ? 'is-red' : 'is-green';
    const q2 = item.hasCustomTitle ? 'is-amber' : 'is-blue';
    const q3 = item.tab ? 'is-purple' : 'is-muted';
    const q4 = item.isHidden ? 'is-dark' : 'is-green';
    return `
      <div class="stc-row-main stc-ao3-blurb">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-ao3-matrix" aria-hidden="true">
          <span class="${q1}"></span><span class="${q2}"></span>
          <span class="${q3}"></span><span class="${q4}"></span>
        </div>
        <div class="stc-row-body">
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-ao3-stats">
            <span>楼层: <b>${floorLabel}</b></span>
            <span>字数: <b>${item.charCount}</b></span>
            ${item.tab ? `<span class="stc-ao3-tag">${escapeHtml(item.tab)}</span>` : ''}
            ${item.isHidden ? '<span class="stc-ao3-tag is-warn">已隐藏</span>' : ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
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
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fcf8f8;
  --stc-recessed: #f2f2f2;
  --stc-pill: rgba(153, 0, 0, 0.08);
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
  --stc-accent: #e06c6c;
  --stc-ao3-bar: #6e1414;
  --stc-shell-bg: #222222;
  --stc-drawer-bg: #262626;
  --stc-card: #2c2c2c;
  --stc-card-hover: #343434;
  --stc-recessed: #303030;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(224, 108, 108, 0.2);
  --stc-line: #444444;
  --stc-line-strong: #c84b4b;
  --stc-solid: #990000;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(224, 108, 108, 0.26);
  --stc-mark-ink: #ffc2c2;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header {
  background: var(--stc-ao3-bar);
  color: #ffffff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.28);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-icon {
  color: #ffffff;
  font-size: 14px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-seg {
  background: rgba(0, 0, 0, 0.22);
  border-color: rgba(255, 255, 255, 0.25);
  border-radius: 3px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-seg-btn {
  color: rgba(255, 255, 255, 0.85);
  border-radius: 2px;
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-seg-btn.is-active {
  background: #ffffff;
  color: #990000;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-count-badge {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border-radius: 2px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-header-right > .stc-icon-btn,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-tool-group > .stc-icon-btn {
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-header .stc-tool-group {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.26);
  border-radius: 3px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix {
  width: 24px;
  height: 24px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix span {
  border-radius: 1px;
}
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-green { background: #659e2e; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-red { background: #990000; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-amber { background: #e0911f; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-blue { background: #3b7db5; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-purple { background: #7e4b9e; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-muted { background: var(--stc-line); }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-dark { background: #444; }

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row {
  border-radius: 2px;
  border: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row-title {
  font-family: var(--stc-serif);
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-family: var(--stc-serif);
  font-size: 11.5px;
  color: var(--stc-muted);
  margin-top: 3px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag {
  border-bottom: 1px dotted var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag.is-warn {
  color: var(--stc-danger);
  border-bottom-color: var(--stc-danger);
}
`,
});
