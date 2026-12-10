// Slide-over settings drawer inside the catalog shell

function copyTextSafe(text) {
  try {
    if (host.navigator?.clipboard?.writeText) {
      return host.navigator.clipboard.writeText(text).then(() => true).catch(() => false);
    }
  } catch {}
  try {
    const ta = doc.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
    doc.body.appendChild(ta);
    ta.select();
    const ok = doc.execCommand('copy');
    ta.remove();
    return Promise.resolve(Boolean(ok));
  } catch {
    return Promise.resolve(false);
  }
}

function buildSettingsDrawerHtml(prefs) {
  const presetHtml = REGEX_PRESETS.map((p) => {
    const active = (prefs.customRegex || '') === p.pattern;
    return `<button type="button" class="stc-btn stc-btn-xs ${active ? 'is-active' : ''}" data-preset="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`;
  }).join('');

  const prefixHtml = CHAPTER_PREFIX_STYLES.map((p) => {
    const active = (prefs.chapterPrefixStyle || 'none') === p.id;
    return `<button type="button" class="stc-btn stc-btn-xs ${active ? 'is-active' : ''}" data-ch-prefix="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`;
  }).join('');

  const tcModes = [
    { id: 'hide', label: '隐藏' },
    { id: 'merge', label: '合并' },
    { id: 'show', label: '显示' },
  ].map((m) => `<button type="button" class="stc-btn stc-btn-xs ${prefs.toolCallMode === m.id ? 'is-active' : ''}" data-tc="${m.id}">${m.label}</button>`).join('');

  const wcModes = [
    { id: 'clean', label: '纯正文' },
    { id: 'raw', label: '原文' },
  ].map((m) => `<button type="button" class="stc-btn stc-btn-xs ${(prefs.wordCountMode || 'clean') === m.id ? 'is-active' : ''}" data-wc-mode="${m.id}">${m.label}</button>`).join('');

  const densityBtns = [
    { id: 'card', label: '精致' },
    { id: 'compact', label: '极简' },
  ].map((d) => `<button type="button" class="stc-btn stc-btn-xs ${prefs.density === d.id ? 'is-active' : ''}" data-density="${d.id}">${d.label}</button>`).join('');

  const windowBtns = [
    { id: 'modal', label: '弹窗' },
    { id: 'fullscreen', label: '全屏' },
  ].map((w) => `<button type="button" class="stc-btn stc-btn-xs ${(prefs.windowMode || 'modal') === w.id ? 'is-active' : ''}" data-window="${w.id}">${w.label}</button>`).join('');

  const colorBtns = [
    { id: 'auto', label: '跟随' },
    { id: 'light', label: '浅色' },
    { id: 'dark', label: '深色' },
  ].map((c) => `<button type="button" class="stc-btn stc-btn-xs ${prefs.colorMode === c.id ? 'is-active' : ''}" data-color="${c.id}">${c.label}</button>`).join('');

  const anchorPct = normalizeAnchorPercent(prefs.scrollAnchor);

  const skinCards = themeEngine.list().map((t) => {
    const active = (prefs.themeId || 'smart-default') === t.id;
    const c1 = t.swatch?.[0] || '#3b82f6';
    const c2 = t.swatch?.[1] || '#e4e4e7';
    return `
      <button type="button" class="stc-skin-card ${active ? 'is-active' : ''}" data-theme="${escapeHtml(t.id)}">
        <span class="stc-skin-swatch" style="background:linear-gradient(135deg, ${c1} 50%, ${c2} 50%);"></span>
        <span>${escapeHtml(t.name)}</span>
      </button>
    `;
  }).join('');

  const switchRow = (key, label, checked) => `
    <div class="stc-setting-row">
      <span class="stc-setting-label">${escapeHtml(label)}</span>
      <label class="stc-switch">
        <input type="checkbox" data-toggle="${key}" ${checked ? 'checked' : ''} />
        <span class="stc-switch-track"></span>
      </label>
    </div>
  `;

  // A phone has no console, so this is where "did it find the other extension" is
  // answered: one line per integration, with how many floors it reported. A connected
  // integration that reports nothing says so in words rather than showing no number.
  const statusRows = floorFlagStatus().map((s) => {
    let text;
    if (!s.ready) text = '未检测到';
    else if (s.count > 0) text = `已连接 · ${s.count} 楼`;
    else text = `已连接 · ${s.empty || '无内容'}`;
    return `
    <div class="stc-setting-row">
      <span class="stc-setting-label">${escapeHtml(s.label)}</span>
      <span class="stc-status ${s.ready ? 'is-on' : 'is-off'}" title="${escapeHtml(s.hint)}">${escapeHtml(text)}</span>
    </div>
  `;
  }).join('');

  return `
    <div class="stc-drawer-head">
      <span class="stc-drawer-title">设置</span>
      <div style="display:flex;align-items:center;gap:4px;">
        <button type="button" class="stc-icon-btn" data-tool="refresh" title="检查更新">
          <i class="fa-solid fa-arrows-rotate"></i>
        </button>
        <button type="button" class="stc-icon-btn" data-drawer-close aria-label="关闭">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>
    <div class="stc-drawer-body">
      <div class="stc-section">
        <div class="stc-section-title">皮肤</div>
        <div class="stc-skin-grid">${skinCards}</div>
      </div>

      <div class="stc-section">
        <div class="stc-section-title">外观</div>
        <div class="stc-setting-row">
          <span class="stc-setting-label">窗口形态</span>
          <div class="stc-chip-group">${windowBtns}</div>
        </div>
        <div class="stc-setting-row">
          <span class="stc-setting-label">列表形态</span>
          <div class="stc-chip-group">${densityBtns}</div>
        </div>
        <div class="stc-setting-row">
          <span class="stc-setting-label">明暗色彩</span>
          <div class="stc-chip-group">${colorBtns}</div>
        </div>
        <div class="stc-setting-row">
          <span class="stc-setting-label">定位位置</span>
          <div class="stc-anchor-row">
            <input type="range" class="stc-range" data-anchor-range min="0" max="70" step="5" value="${anchorPct}" />
            <span class="stc-range-val" data-anchor-val>${anchorPct}%</span>
          </div>
        </div>
        ${switchRow('hideScrollbar', '隐藏滚动条', prefs.hideScrollbar)}
        ${switchRow('showFloorFlags', '楼层标记', prefs.showFloorFlags !== false)}
        ${switchRow('showHiddenInCatalog', '目录隐藏标记', prefs.showHiddenInCatalog !== false)}
      </div>

      <div class="stc-section">
        <div class="stc-section-title">接入状态</div>
        ${statusRows}
        <div class="stc-build">build ${escapeHtml(String(BUILD_HASH || ''))}</div>
      </div>

      <div class="stc-section">
        <div class="stc-section-title">入口</div>
        ${switchRow('showExtMenuEntry', '魔法棒菜单', prefs.showExtMenuEntry)}
        ${switchRow('showQrToc', 'QR 目录按钮', prefs.showQrToc)}
        ${switchRow('showQrJump', 'QR 首尾跳转', prefs.showQrJump)}
      </div>

      <div class="stc-section">
        <div class="stc-section-title">章节提取</div>
        <div class="stc-chip-group">${presetHtml}</div>
        <input type="text" class="stc-input" data-regex-input placeholder="输入正则表达式，留空则显示全部" value="${escapeHtml(prefs.customRegex || '')}" />
        ${switchRow('ignoreHiddenContent', '忽略隐藏内容', prefs.ignoreHiddenContent !== false)}
      </div>

      <div class="stc-section">
        <div class="stc-section-title">章节序号</div>
        <div class="stc-chip-group">${prefixHtml}</div>
      </div>

      <div class="stc-section">
        <div class="stc-section-title">字数统计</div>
        <div class="stc-setting-row">
          <span class="stc-setting-label">统计方式</span>
          <div class="stc-chip-group">${wcModes}</div>
        </div>
        <input type="text" class="stc-input" data-wc-exclude placeholder="排除标签，逗号分隔，如 think, details" value="${escapeHtml(prefs.wordCountExcludeTags || '')}" />
        <input type="text" class="stc-input" data-wc-include placeholder="仅统计指定标签，留空则统计全文" value="${escapeHtml(prefs.wordCountIncludeTags || '')}" />
      </div>

      <div class="stc-section">
        <div class="stc-section-title">工具楼层</div>
        <div class="stc-chip-group">${tcModes}</div>
      </div>

      <div class="stc-section">
        <div class="stc-section-title">分组</div>
        <div class="stc-chip-group">
          <button type="button" class="stc-btn stc-btn-xs" data-tab-act="add">
            <i class="fa-solid fa-plus"></i> 新建分组
          </button>
          <button type="button" class="stc-btn stc-btn-xs" data-tab-act="prune">
            <i class="fa-regular fa-trash-can"></i> 清理空分组
          </button>
        </div>
      </div>

      <div class="stc-section">
        <div class="stc-section-title">菜单联动</div>
        <div class="stc-code-row">
          <span class="stc-code-preview">window.STCatalog?.open({ mesId })</span>
          <button type="button" class="stc-btn stc-btn-xs" data-copy-snippet="open">复制</button>
        </div>
        <div class="stc-code-row">
          <span class="stc-code-preview">window.STCatalog?.openBatch(mesId)</span>
          <button type="button" class="stc-btn stc-btn-xs" data-copy-snippet="batch">复制</button>
        </div>
      </div>
    </div>
  `;
}

function bindSettingsDrawerEvents(drawerEl, callbacks) {
  let inputTimer = null;

  drawerEl.addEventListener('click', async (e) => {
    if (e.target.closest('[data-drawer-close]')) {
      callbacks.closeDrawer();
      return;
    }

    const presetBtn = e.target.closest('button[data-preset]');
    if (presetBtn) {
      const preset = REGEX_PRESETS.find((p) => p.id === presetBtn.dataset.preset);
      if (preset) {
        store.update({ customRegex: preset.pattern });
        invalidateParseCache();
        const input = drawerEl.querySelector('[data-regex-input]');
        if (input) input.value = preset.pattern;
        drawerEl.querySelectorAll('button[data-preset]').forEach((b) => {
          b.classList.toggle('is-active', b === presetBtn);
        });
        callbacks.onDataChanged();
      }
      return;
    }

    const prefixBtn = e.target.closest('button[data-ch-prefix]');
    if (prefixBtn) {
      store.update({ chapterPrefixStyle: prefixBtn.dataset.chPrefix });
      drawerEl.querySelectorAll('button[data-ch-prefix]').forEach((b) => {
        b.classList.toggle('is-active', b === prefixBtn);
      });
      callbacks.onDataChanged();
      return;
    }

    const tcBtn = e.target.closest('button[data-tc]');
    if (tcBtn) {
      store.update({ toolCallMode: tcBtn.dataset.tc });
      invalidateParseCache();
      drawerEl.querySelectorAll('button[data-tc]').forEach((b) => {
        b.classList.toggle('is-active', b === tcBtn);
      });
      callbacks.onDataChanged();
      return;
    }

    const wcBtn = e.target.closest('button[data-wc-mode]');
    if (wcBtn) {
      store.update({ wordCountMode: wcBtn.dataset.wcMode });
      invalidateParseCache();
      drawerEl.querySelectorAll('button[data-wc-mode]').forEach((b) => {
        b.classList.toggle('is-active', b === wcBtn);
      });
      callbacks.onDataChanged();
      return;
    }

    const windowBtn = e.target.closest('button[data-window]');
    if (windowBtn) {
      store.update({ windowMode: windowBtn.dataset.window });
      drawerEl.querySelectorAll('button[data-window]').forEach((b) => {
        b.classList.toggle('is-active', b === windowBtn);
      });
      callbacks.onThemeChanged();
      return;
    }

    const densityBtn = e.target.closest('button[data-density]');
    if (densityBtn) {
      store.update({ density: densityBtn.dataset.density });
      drawerEl.querySelectorAll('button[data-density]').forEach((b) => {
        b.classList.toggle('is-active', b === densityBtn);
      });
      callbacks.onThemeChanged();
      return;
    }

    const themeBtn = e.target.closest('button[data-theme]');
    if (themeBtn) {
      store.update({ themeId: themeBtn.dataset.theme });
      drawerEl.querySelectorAll('button[data-theme]').forEach((b) => {
        b.classList.toggle('is-active', b === themeBtn);
      });
      callbacks.onThemeChanged();
      return;
    }

    const colorBtn = e.target.closest('button[data-color]');
    if (colorBtn) {
      store.update({ colorMode: colorBtn.dataset.color });
      drawerEl.querySelectorAll('button[data-color]').forEach((b) => {
        b.classList.toggle('is-active', b === colorBtn);
      });
      callbacks.onThemeChanged();
      return;
    }

    const tabAct = e.target.closest('button[data-tab-act]');
    if (tabAct) {
      if (tabAct.dataset.tabAct === 'add') {
        await callbacks.onCreateTab();
      } else if (tabAct.dataset.tabAct === 'prune') {
        callbacks.onPruneEmptyTabs();
      }
      return;
    }

    const copyBtn = e.target.closest('button[data-copy-snippet]');
    if (copyBtn) {
      const code = copyBtn.dataset.copySnippet === 'batch'
        ? 'window.STCatalog?.openBatch(mesId);'
        : 'window.STCatalog?.open({ mesId });';
      const ok = await copyTextSafe(code);
      notify(ok ? 'success' : 'error', ok ? '已复制联动代码' : '复制失败');
    }
  });

  drawerEl.addEventListener('change', (e) => {
    const toggle = e.target.closest('input[data-toggle]');
    if (!toggle) return;
    const key = toggle.dataset.toggle;
    store.update({ [key]: Boolean(toggle.checked) });
    if (key === 'hideScrollbar') {
      callbacks.onThemeChanged();
    } else if (key === 'ignoreHiddenContent') {
      invalidateParseCache();
      callbacks.onDataChanged();
    } else if (key === 'showHiddenInCatalog') {
      callbacks.onDataChanged();
    } else if (key === 'showFloorFlags') {
      callbacks.onDataChanged();
    } else {
      callbacks.onEntryChanged();
    }
  });

  drawerEl.addEventListener('input', (e) => {
    const anchorInput = e.target.closest('[data-anchor-range]');
    if (anchorInput) {
      const pct = normalizeAnchorPercent(Number(anchorInput.value));
      const label = drawerEl.querySelector('[data-anchor-val]');
      if (label) label.textContent = `${pct}%`;
      store.update({ scrollAnchor: pct });
      // Live preview: the list behind the drawer follows the slider.
      if (typeof callbacks.onAnchorChanged === 'function') callbacks.onAnchorChanged(pct);
      return;
    }

    const regexInput = e.target.closest('[data-regex-input]');
    const wcExInput = e.target.closest('[data-wc-exclude]');
    const wcInInput = e.target.closest('[data-wc-include]');
    if (!regexInput && !wcExInput && !wcInInput) return;

    host.clearTimeout(inputTimer);
    inputTimer = host.setTimeout(() => {
      if (regexInput) {
        const val = regexInput.value;
        store.update({ customRegex: val });
        drawerEl.querySelectorAll('button[data-preset]').forEach((b) => {
          const preset = REGEX_PRESETS.find((p) => p.id === b.dataset.preset);
          b.classList.toggle('is-active', Boolean(preset && preset.pattern === val));
        });
      } else if (wcExInput) {
        store.update({ wordCountExcludeTags: wcExInput.value });
      } else if (wcInInput) {
        store.update({ wordCountIncludeTags: wcInInput.value });
      }
      invalidateParseCache();
      callbacks.onDataChanged();
    }, 220);
  });
}
