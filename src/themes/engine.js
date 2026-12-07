// Extensible theme registry & auto/light/dark mode resolver

const themeEngine = (() => {
  const registry = new Map();

  function register(theme) {
    if (!theme || !theme.id) return;
    registry.set(theme.id, theme);
  }

  function list() {
    return Array.from(registry.values());
  }

  function get(id) {
    return registry.get(id) || registry.get('smart-default') || null;
  }

  function detectHostDark() {
    try {
      const temp = doc.createElement('div');
      temp.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;color:var(--SmartThemeBodyColor,#ffffff);';
      doc.body.appendChild(temp);
      const rgb = host.getComputedStyle(temp).color;
      temp.remove();
      const m = rgb && rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
        // Light text means dark theme
        return lum > 0.55;
      }
    } catch {}
    try {
      return Boolean(host.matchMedia && host.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch {
      return true;
    }
  }

  function resolveMode(colorMode) {
    if (colorMode === 'light' || colorMode === 'dark') return colorMode;
    return detectHostDark() ? 'dark' : 'light';
  }

  function apply(rootEl, prefs) {
    const theme = get(prefs?.themeId);
    const mode = resolveMode(prefs?.colorMode || 'auto');
    if (rootEl) {
      rootEl.setAttribute('data-stc-theme', theme ? theme.id : 'smart-default');
      rootEl.setAttribute('data-stc-mode', mode);
      rootEl.setAttribute('data-stc-density', prefs?.density || 'card');
      rootEl.setAttribute('data-stc-window', prefs?.windowMode || 'modal');
      rootEl.setAttribute('data-stc-scrollbar', prefs?.hideScrollbar === false ? 'visible' : 'hidden');
      const brandBar = rootEl.querySelector('[data-ref="brandBar"]');
      if (brandBar) {
        brandBar.innerHTML = theme?.brandHtml || '';
        brandBar.style.display = theme?.brandHtml ? '' : 'none';
      }
    }
    trackStyle(STYLE_THEME_ID, theme?.css || '');
  }

  return { register, list, get, resolveMode, apply };
})();
