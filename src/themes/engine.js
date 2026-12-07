// Extensible theme registry, auto/light/dark resolver & ST-PageRed pure-paper dual-follow sync

const PURE_CSS_VARS = [
  '--stc-shell-bg',
  '--stc-drawer-bg',
  '--stc-ink',
  '--stc-muted',
  '--stc-faint',
  '--stc-accent',
  '--stc-solid',
  '--stc-solid-ink',
  '--stc-card',
  '--stc-card-hover',
  '--stc-recessed',
  '--stc-pill',
  '--stc-pill-hover',
  '--stc-line',
  '--stc-line-strong',
  '--stc-mark-bg',
  '--stc-mark-ink',
];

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

  function parseColorLum(color) {
    if (!color || typeof color !== 'string') return null;
    const s = color.trim();
    const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      let h = hex[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    }
    const rgb = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (rgb) {
      return (0.299 * Number(rgb[1]) + 0.587 * Number(rgb[2]) + 0.114 * Number(rgb[3])) / 255;
    }
    return null;
  }

  function getActivePurePalette() {
    try {
      const reader = host.STReader;
      if (!reader || typeof reader.isEnabled !== 'function' || !reader.isEnabled()) return null;
      if (typeof reader.getVisualMode !== 'function' || reader.getVisualMode() !== 'pure') return null;
      const pal = typeof reader.getPurePalette === 'function' ? reader.getPurePalette() : null;
      if (!pal || !pal.paper || !pal.ink) return null;
      return pal;
    } catch {
      return null;
    }
  }

  function detectHostDark() {
    try {
      const temp = doc.createElement('div');
      temp.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;color:var(--SmartThemeBodyColor,#ffffff);';
      doc.body.appendChild(temp);
      const rgb = host.getComputedStyle(temp).color;
      temp.remove();
      const lum = parseColorLum(rgb);
      if (lum !== null) return lum > 0.55;
    } catch {}
    try {
      return Boolean(host.matchMedia && host.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch {
      return true;
    }
  }

  function resolveMode(colorMode, purePal = null) {
    if (purePal) {
      const lum = parseColorLum(purePal.paper);
      if (lum !== null) return lum < 0.5 ? 'dark' : 'light';
    }
    if (colorMode === 'light' || colorMode === 'dark') return colorMode;
    return detectHostDark() ? 'dark' : 'light';
  }

  function applyPurePaletteToRoot(rootEl, pal) {
    if (!rootEl) return;
    if (!pal) {
      rootEl.removeAttribute('data-stc-pure-sync');
      for (const k of PURE_CSS_VARS) rootEl.style.removeProperty(k);
      return;
    }

    const paper = pal.paper;
    const ink = pal.ink;
    const accent = pal.quote || ink;
    const shellBg = pal.bgEnabled
      ? `color-mix(in srgb, ${paper} 93%, transparent)`
      : paper;
    const accentLum = parseColorLum(accent);
    const solidInk = accentLum !== null && accentLum > 0.58 ? '#181818' : '#ffffff';

    rootEl.setAttribute('data-stc-pure-sync', '1');
    rootEl.style.setProperty('--stc-shell-bg', shellBg);
    rootEl.style.setProperty('--stc-drawer-bg', paper);
    rootEl.style.setProperty('--stc-ink', ink);
    rootEl.style.setProperty('--stc-muted', `color-mix(in srgb, ${ink} 64%, ${paper})`);
    rootEl.style.setProperty('--stc-faint', `color-mix(in srgb, ${ink} 42%, ${paper})`);
    rootEl.style.setProperty('--stc-accent', accent);
    rootEl.style.setProperty('--stc-solid', accent);
    rootEl.style.setProperty('--stc-solid-ink', solidInk);
    rootEl.style.setProperty('--stc-card', `color-mix(in srgb, ${ink} 4%, ${paper})`);
    rootEl.style.setProperty('--stc-card-hover', `color-mix(in srgb, ${ink} 8%, ${paper})`);
    rootEl.style.setProperty('--stc-recessed', `color-mix(in srgb, ${ink} 7%, ${paper})`);
    rootEl.style.setProperty('--stc-pill', `color-mix(in srgb, ${ink} 8%, ${paper})`);
    rootEl.style.setProperty('--stc-pill-hover', `color-mix(in srgb, ${ink} 14%, ${paper})`);
    rootEl.style.setProperty('--stc-line', `color-mix(in srgb, ${ink} 14%, ${paper})`);
    rootEl.style.setProperty('--stc-line-strong', `color-mix(in srgb, ${ink} 28%, ${paper})`);
    rootEl.style.setProperty('--stc-mark-bg', `color-mix(in srgb, ${accent} 22%, transparent)`);
    rootEl.style.setProperty('--stc-mark-ink', ink);
  }

  function syncFindBar(barEl, prefs) {
    if (!barEl) return;
    const theme = get(prefs?.themeId);
    const pal = theme && theme.id === 'smart-default' ? getActivePurePalette() : null;
    if (pal) {
      barEl.style.background = pal.paper;
      barEl.style.color = pal.ink;
      barEl.style.borderColor = `color-mix(in srgb, ${pal.ink} 22%, ${pal.paper})`;
    } else {
      barEl.style.removeProperty('background');
      barEl.style.removeProperty('color');
      barEl.style.removeProperty('border-color');
    }
  }

  function apply(rootEl, prefs) {
    const theme = get(prefs?.themeId);
    const purePal = theme && theme.id === 'smart-default' ? getActivePurePalette() : null;
    const mode = resolveMode(prefs?.colorMode || 'auto', purePal);
    if (rootEl) {
      rootEl.setAttribute('data-stc-theme', theme ? theme.id : 'smart-default');
      rootEl.setAttribute('data-stc-mode', mode);
      rootEl.setAttribute('data-stc-density', prefs?.density || 'card');
      rootEl.setAttribute('data-stc-window', prefs?.windowMode || 'modal');
      rootEl.setAttribute('data-stc-scrollbar', prefs?.hideScrollbar === false ? 'visible' : 'hidden');
      applyPurePaletteToRoot(rootEl, purePal);
    }
    const barEl = doc.getElementById(FINDBAR_ID);
    if (barEl) syncFindBar(barEl, prefs);
    trackStyle(STYLE_THEME_ID, theme?.css || '');
    return theme;
  }

  return { register, list, get, resolveMode, apply, syncFindBar, getActivePurePalette };
})();
