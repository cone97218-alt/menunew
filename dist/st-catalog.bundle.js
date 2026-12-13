// ST-Catalog Bundle | build 271c642e | 2026-12-13T21:50:10.098Z
(function () {
  'use strict';
  const BUILD_HASH = '271c642e';

// === src/constants.js ===
// Constants, identifiers, default preferences, and regex presets

const SCRIPT_ID = 'st-catalog';
const RUNTIME_SYM = Symbol.for('st-catalog-runtime');
const ROOT_ID = 'st-cat-root';
const FINDBAR_ID = 'st-cat-findbar';
const STYLE_BASE_ID = 'st-cat-base-style';
const STYLE_THEME_ID = 'st-cat-theme-style';
const STYLE_ENTRY_ID = 'st-cat-entry-style';

const EXT_MENU_ITEM_ID = 'st-cat-ext-menu-item';
const QR_BTN_TOC_ID = 'st-cat-qr-toc';
const QR_BTN_START_ID = 'st-cat-qr-start';
const QR_BTN_END_ID = 'st-cat-qr-end';

const STORAGE_KEY = 'st_catalog_prefs_v1';
const IDB_NAME = 'st_catalog_db';
const IDB_STORE = 'kv';
const IDB_PREFS_KEY = 'prefs_v1';

const REPO_OWNER = 'cone97218-alt';
const REPO_NAME = 'menunew';
const REPO_BRANCH = 'main';
const BUNDLE_PATH = 'dist/st-catalog.bundle.js';
const VERSION_PATH = 'dist/version.json';

const REGEX_PRESETS = [
  { id: 'none', label: '无正则', pattern: '' },
  { id: 'zh-chapter', label: '中文章节', pattern: '^\\s*(第[零一二三四五六七八九十百千万0-9]+[章节回卷集篇][^\\r\\n]*)' },
  { id: 'md-heading', label: '标题标记', pattern: '^\\s*#{1,3}\\s+([^\\r\\n]+)' },
  { id: 'bracket', label: '方括号标题', pattern: '^\\s*[【\\[]([^】\\]\\r\\n]{1,40})[】\\]]' },
];

const CHAPTER_PREFIX_STYLES = [
  { id: 'none', label: '关闭' },
  { id: 'zh-num', label: '第1章' },
  { id: 'zh-cn', label: '第一章' },
  { id: 'en-num', label: 'Chapter 1' },
  { id: 'num-dot', label: '01.' },
  { id: 'zh-dun', label: '一、' },
];

const DEFAULT_PREFS = {
  viewMode: 'catalog',        // 'catalog' | 'floors'
  density: 'card',            // 'card' | 'compact'
  windowMode: 'modal',        // 'modal' | 'fullscreen'
  sortOrder: 'asc',           // 'asc' | 'desc'
  scrollAnchor: 30,           // percent of viewport height where the current floor lands on open
  themeId: 'smart-default',   // extensible theme registry ID
  colorMode: 'auto',          // 'auto' | 'light' | 'dark'
  customRegex: '',
  chapterPrefixStyle: 'none', // 'none' | 'zh-num' | 'zh-cn' | 'en-num' | 'num-dot' | 'zh-dun'
  toolCallMode: 'hide',       // 'hide' | 'merge' | 'show'
  wordCountMode: 'clean',     // 'clean' | 'raw'
  wordCountExcludeTags: 'think, details, status, tips, disclaimer',
  wordCountIncludeTags: '',
  ignoreHiddenContent: true,  // skip regex-hidden / collapsed DOM & excluded tags in search & auto-titles
  chapterSelectScope: 'chapter', // 'chapter' | 'single'
  showExtMenuEntry: true,
  showQrToc: false,
  showQrJump: false,
  hideScrollbar: true,
  showHiddenInCatalog: true,
  showFloorFlags: true,       // per-floor badges (柏宝绘 image / ST-iPhonie voice)
  chatTabs: {},               // { [chatId]: string[] }
  chatBookmarks: {},          // { [chatId]: [{ mesId, note, at }] }
  readingProgress: {},        // { [chatId]: { mesId, at } }
  chatFlags: {},              // { [chatId]: { at, kinds: [], voice: [mesId...] } } — marks seen before lazy-load
};

const PERSIST_KEYS = new Set(Object.keys(DEFAULT_PREFS));

// Anchor prefs used to be words ('top' | 'upper' | 'center' | 'lower'); keep old
// installs working by mapping them to the newer percentage value.
const ANCHOR_LEGACY = { top: 0, upper: 30, center: 50, lower: 72 };

function normalizeAnchorPercent(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.min(70, Math.max(0, Math.round(value)));
  }
  if (typeof value === 'string' && value in ANCHOR_LEGACY) return ANCHOR_LEGACY[value];
  return 30;
}

// === src/host.js ===
// Host iframe bridge, lifecycle cleanup registry, and ST ESM dynamic loader

const host = (window.parent && window.parent !== window) ? window.parent : window;
const doc = host.document;

const lifecycle = {
  disposed: false,
  cleanups: [],
  ac: new (host.AbortController || AbortController)(),
};

function addCleanup(fn) {
  if (typeof fn === 'function') lifecycle.cleanups.push(fn);
}

function onHostEvent(target, type, listener, options) {
  if (!target || typeof target.addEventListener !== 'function') return;
  const opts = typeof options === 'boolean'
    ? { capture: options, signal: lifecycle.ac.signal }
    : Object.assign({}, options, { signal: lifecycle.ac.signal });
  target.addEventListener(type, listener, opts);
}

function trackStyle(id, cssText) {
  let el = doc.getElementById(id);
  if (!el) {
    el = doc.createElement('style');
    el.id = id;
    doc.head.appendChild(el);
    addCleanup(() => {
      const node = doc.getElementById(id);
      if (node) node.remove();
    });
  }
  if (el.textContent !== cssText) {
    el.textContent = cssText;
  }
  return el;
}

function disposeRuntime() {
  if (lifecycle.disposed) return;
  lifecycle.disposed = true;
  try { lifecycle.ac.abort(); } catch {}
  for (let i = lifecycle.cleanups.length - 1; i >= 0; i--) {
    try { lifecycle.cleanups[i](); } catch (e) {
      console.warn('[ST-Catalog] Cleanup warning:', e);
    }
  }
  lifecycle.cleanups.length = 0;
}

function getSTContext() {
  try {
    if (host.SillyTavern && typeof host.SillyTavern.getContext === 'function') {
      return host.SillyTavern.getContext();
    }
  } catch {}
  return null;
}

function getCurrentCharMeta() {
  const ctx = getSTContext();
  if (!ctx) return { name: '目录', avatarUrl: '', userAvatarUrl: '' };
  try {
    const ch = ctx.characters && ctx.characterId != null ? ctx.characters[ctx.characterId] : null;
    const name = ch?.name || ctx.name2 || '目录';
    let avatarUrl = '';
    if (ch?.avatar) {
      avatarUrl = `/characters/${encodeURIComponent(ch.avatar)}`;
    } else {
      const charImg = doc.querySelector('#chat .mes[is_user="false"] .avatar img');
      if (charImg) avatarUrl = charImg.getAttribute('src') || '';
    }

    let userAvatarUrl = '';
    const userMesImg = doc.querySelector('#chat .mes[is_user="true"] .avatar img');
    if (userMesImg && userMesImg.getAttribute('src')) {
      userAvatarUrl = userMesImg.getAttribute('src');
    } else {
      const selectedPersonaImg = doc.querySelector('#user_avatar_block .avatar.selected img');
      if (selectedPersonaImg && selectedPersonaImg.getAttribute('src')) {
        userAvatarUrl = selectedPersonaImg.getAttribute('src');
      } else if (ctx.powerUserSettings?.persona_selected) {
        userAvatarUrl = `/User Avatars/${encodeURIComponent(ctx.powerUserSettings.persona_selected)}`;
      }
    }

    return { name, avatarUrl, userAvatarUrl };
  } catch {
    return { name: '目录', avatarUrl: '', userAvatarUrl: '' };
  }
}

const _esmCache = new Map();
async function importST(relPath) {
  if (_esmCache.has(relPath)) return _esmCache.get(relPath);
  try {
    const loader = host.Function('p', 'return import(new URL(p, location.href).href)');
    const mod = await loader(relPath);
    _esmCache.set(relPath, mod);
    return mod;
  } catch (e) {
    console.warn('[ST-Catalog] ESM import failed:', relPath, e);
    return null;
  }
}

function notify(type, message) {
  try {
    const t = host.toastr;
    if (t && typeof t[type] === 'function') {
      t[type](message);
      return;
    }
  } catch {}
  console.log(`[ST-Catalog][${type}]`, message);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stopOverlayBubble(el) {
  if (!el) return;
  ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((evt) => {
    el.addEventListener(evt, (e) => e.stopPropagation());
  });
}

// Opt-in timing: window.STCatalog.profile(true) turns these into console lines,
// so a slow interaction can be attributed to a specific stage instead of guessed at.
const stcPerf = {
  enabled: false,
  now() {
    try {
      return (host.performance || performance).now();
    } catch {
      return Date.now();
    }
  },
  log(label, start, extra) {
    if (!stcPerf.enabled) return;
    const ms = (stcPerf.now() - start).toFixed(1);
    console.log(`[ST-Catalog perf] ${label} ${ms}ms`, extra == null ? '' : extra);
  },
};

function fetchTextWithTimeout(url, timeoutMs = 6000) {  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = host.setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('timeout'));
    }, timeoutMs);
    host.fetch(url, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (settled) return;
        settled = true;
        host.clearTimeout(timer);
        resolve(text);
      })
      .catch((err) => {
        if (settled) return;
        settled = true;
        host.clearTimeout(timer);
        reject(err);
      });
  });
}

// === src/store.js ===
// IndexedDB-primary + localStorage-best-effort preferences store

function openPrefsDB() {
  return new Promise((resolve, reject) => {
    try {
      const idb = host.indexedDB || window.indexedDB;
      if (!idb) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = idb.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IDB open failed'));
    } catch (e) {
      reject(e);
    }
  });
}

async function idbGet(key) {
  const db = await openPrefsDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, val) {
  const db = await openPrefsDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(val, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Chat-scoped maps (bookmarks, progress) grow by one entry per chat forever. Keep
// the N most recently touched and drop the rest, otherwise the prefs blob that we
// re-serialise on every change keeps growing for years.
const MAX_CHAT_SCOPED_ENTRIES = 150;

function pruneByRecency(map, limit) {
  const keys = Object.keys(map || {});
  if (keys.length <= limit) return map;
  const scored = keys.map((key) => {
    const value = map[key];
    const at = Array.isArray(value)
      ? value.reduce((max, e) => Math.max(max, Number(e?.at) || 0), 0)
      : (Number(value?.at) || 0);
    return { key, at };
  }).sort((a, b) => b.at - a.at);
  const keep = new Set(scored.slice(0, limit).map((s) => s.key));
  const out = {};
  for (const key of keys) {
    if (keep.has(key)) out[key] = map[key];
  }
  return out;
}

function loadSyncPrefs() {  try {
    const raw = host.localStorage?.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return Object.assign({}, DEFAULT_PREFS, parsed, {
          chatTabs: Object.assign({}, parsed.chatTabs || {}),
        });
      }
    }
  } catch {}
  return Object.assign({}, DEFAULT_PREFS, { chatTabs: {} });
}

const store = (() => {
  let state = loadSyncPrefs();
  const listeners = new Set();

  function snapshot() {
    const out = {};
    for (const key of PERSIST_KEYS) {
      out[key] = state[key];
    }
    return out;
  }

  function persistPrefs() {
    const payload = snapshot();
    try {
      host.localStorage?.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
    idbSet(IDB_PREFS_KEY, payload).catch(() => {});
  }

  function get() {
    return state;
  }

  function update(patch) {
    if (!patch || typeof patch !== 'object') return state;
    let shouldPersist = false;
    const next = Object.assign({}, state);
    for (const [k, v] of Object.entries(patch)) {
      if (next[k] !== v) {
        next[k] = v;
        if (PERSIST_KEYS.has(k)) shouldPersist = true;
      }
    }
    state = next;
    if (shouldPersist) persistPrefs();
    listeners.forEach((fn) => {
      try { fn(state, patch); } catch (e) { console.warn('[ST-Catalog] Store listener error:', e); }
    });
    return state;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  async function hydrateFromIDB() {
    try {
      const saved = await idbGet(IDB_PREFS_KEY);
      if (saved && typeof saved === 'object') {
        state = Object.assign({}, DEFAULT_PREFS, state, saved, {
          chatTabs: Object.assign({}, state.chatTabs || {}, saved.chatTabs || {}),
        });
        state.chatBookmarks = pruneByRecency(state.chatBookmarks, MAX_CHAT_SCOPED_ENTRIES);
        state.readingProgress = pruneByRecency(state.readingProgress, MAX_CHAT_SCOPED_ENTRIES);
        state.chatFlags = pruneByRecency(state.chatFlags, MAX_CHAT_SCOPED_ENTRIES);
        listeners.forEach((fn) => {
          try { fn(state, saved); } catch (e) { console.warn('[ST-Catalog] store listener error:', e); }
        });
        return true;
      }
    } catch (e) {
      console.warn('[ST-Catalog] prefs hydrate failed:', e);
    }
    return false;
  }

  function getChatTabs(chatId) {
    const key = String(chatId || 'default');
    const list = state.chatTabs?.[key];
    return Array.isArray(list) ? list.slice() : [];
  }

  function setChatTabs(chatId, tabs) {
    const key = String(chatId || 'default');
    const nextMap = Object.assign({}, state.chatTabs || {});
    nextMap[key] = Array.from(new Set(tabs.filter(Boolean)));
    update({ chatTabs: nextMap });
  }

  return { get, update, subscribe, hydrateFromIDB, getChatTabs, setChatTabs };
})();

// === src/themes/engine.js ===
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

// === src/themes/default-smart.js ===
// Theme 1: 灵动跟随 — Authentic Fanqie/Qidian Reader TOC Drawer (Book Cover Header + Sort Subbar + Clean Chapter List, Dual-Follows ST-PageRed & SmartTheme)

themeEngine.register({
  id: 'smart-default',
  name: '灵动跟随',
  swatch: ['#f97316', '#f5f0e6'],
  renderHeader: ({ charMeta, totalItems, progressPct, isSearchOpen }) => {
    const cover = charMeta?.avatarUrl
      ? `<img class="stc-fq-cover-img" src="${escapeHtml(charMeta.avatarUrl)}" alt="" />`
      : '<i class="fa-solid fa-book-open"></i>';
    const bookName = escapeHtml(charMeta?.name || '当前书籍');
    return `
      <div class="stc-fq-head">
        <div class="stc-fq-book">
          <div class="stc-fq-cover">${cover}</div>
          <div class="stc-fq-binfo">
            <div class="stc-fq-bname">${bookName}</div>
            <div class="stc-fq-bmeta">连载中 · 共 ${totalItems} 章 · 已读 ${progressPct}%</div>
          </div>
        </div>
        <div class="stc-fq-acts">
          <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
          <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
          <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
        </div>
      </div>
    `;
  },
  renderSubbar: ({ prefs }) => `
    <div class="stc-fq-sub">
      <div class="stc-fq-seg">
        <button type="button" class="stc-fq-seg-btn ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">目录</button>
        <button type="button" class="stc-fq-seg-btn ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">楼层</button>
      </div>
      <div class="stc-fq-tools">
        <button type="button" class="stc-fq-tool" data-tool="sort">
          <i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i>
          <span>${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</span>
        </button>
        <span class="stc-fq-sep"></span>
        <button type="button" class="stc-fq-tool" data-act="toggle-batch">
          <i class="fa-solid fa-list-check"></i>
          <span>多选</span>
        </button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-fq-row">
      <span class="stc-check">${checkInner}</span>
      ${isCurrent ? '<span class="stc-fq-pin" aria-hidden="true"><i class="fa-solid fa-location-dot"></i></span>' : ''}
      <div class="stc-row-body">
        <div class="stc-row-title-line">
          <span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span>
          ${isCurrent ? '<span class="stc-fq-cur-tag">当前</span>' : ''}
          ${item.tab ? `<span class="stc-fq-tag">${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-fq-tag is-warn">隐藏</span>' : ''}
          ${marksHtml || ''}
        </div>
      </div>
      <div class="stc-fq-right">
        <span class="stc-fq-floor">${floorLabel}</span>
        ${item.charCount > 0 ? `<span class="stc-fq-words">${item.charCount}字</span>` : ''}
      </div>
      <button type="button" class="stc-row-more stc-fq-more" data-more-idx="${itemIdx}" aria-label="操作">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>
    ${snippetsHtml}
  `,
  css: `
#${ROOT_ID}[data-stc-theme="smart-default"] {
  --stc-radius-shell: 18px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="light"] {
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(249, 115, 22, 0.22);
  --stc-mark-ink: inherit;
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="dark"] {
  --stc-solid: #f4f4f5;
  --stc-solid-ink: #18181b;
  --stc-mark-bg: rgba(251, 146, 60, 0.26);
  --stc-mark-ink: #fed7aa;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-shell {
  box-shadow: 0 22px 54px -14px rgba(0, 0, 0, 0.36);
  border: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-header {
  height: auto;
  padding: 14px 12px 12px 16px;
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-book {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  flex: 1;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-cover {
  width: 38px;
  height: 50px;
  border-radius: 5px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--stc-recessed);
  border: 1px solid var(--stc-line);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--stc-muted);
  font-size: 15px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  display: block;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-binfo {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-bname {
  font-size: 16px;
  font-weight: 700;
  color: var(--stc-ink);
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-bmeta {
  font-size: 11.5px;
  color: var(--stc-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-acts {
  display: flex;
  align-items: center;
  gap: 1px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 16px 10px;
  border-bottom: 1px solid var(--stc-line);
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-seg {
  display: inline-flex;
  align-items: center;
  background: var(--stc-recessed);
  padding: 2px;
  border-radius: 99px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 12.5px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 99px;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-seg-btn.is-active {
  background: var(--stc-shell-bg);
  color: var(--stc-ink);
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tool {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 3px 2px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tool:hover,
#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tool.is-active {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-sep {
  width: 1px;
  height: 12px;
  background: var(--stc-line-strong);
  opacity: 0.6;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-list {
  padding: 2px 16px 14px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row {
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 13px 2px;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row:last-child {
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row:hover {
  background: var(--stc-card-hover);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-row {
  gap: 8px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-pin {
  color: var(--stc-accent);
  font-size: 12px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title {
  font-size: 14.5px;
  font-weight: 400;
  line-height: 1.45;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row-title.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-cur-tag {
  font-size: 10px;
  font-weight: 700;
  color: var(--stc-accent);
  background: color-mix(in srgb, var(--stc-accent) 14%, transparent);
  padding: 1px 5px;
  border-radius: 4px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tag {
  font-size: 10px;
  color: var(--stc-muted);
  background: var(--stc-pill);
  padding: 1px 5px;
  border-radius: 4px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-tag.is-warn {
  color: var(--stc-danger);
  background: var(--stc-danger-bg);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
  flex-shrink: 0;
  font-family: var(--stc-mono);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-floor {
  font-size: 11px;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-words {
  font-size: 10px;
  color: var(--stc-faint);
  opacity: 0.78;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-fq-more {
  opacity: 0.4;
}

#${ROOT_ID}[data-stc-theme="smart-default"] .stc-row:hover .stc-fq-more {
  opacity: 0.9;
}
`,
});

// === src/themes/jjwxc.js ===
// Theme: 晋江文学城 (JJWXC) — Authentic 1:1 Emerald Top Bar, 2-Col Tabular Ledger & Bottom Split Bar

themeEngine.register({
  id: 'jjwxc',
  name: '晋江文学城',
  swatch: ['#259f82', '#ffffff'],
  renderHeader: ({ prefs }) => {
    const isFloors = prefs.viewMode === 'floors';
    return `
      <div class="stc-jj-topbar">
        <button type="button" class="stc-jj-nav-btn" data-act="close" aria-label="关闭">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <span class="stc-jj-nav-title">${isFloors ? '全部楼层' : '章节目录'}</span>
        <div class="stc-jj-nav-right">
          <button type="button" class="stc-jj-nav-text" data-act="toggle-view">${isFloors ? '目录' : '楼层'}</button>
          <button type="button" class="stc-jj-nav-btn" data-tool="settings" aria-label="设置">
            <i class="fa-solid fa-ellipsis"></i>
          </button>
        </div>
      </div>
    `;
  },
  renderSubbar: ({ prefs }) => `
    <div class="stc-jj-colhead">
      <span class="stc-jj-col-l">${prefs.viewMode === 'floors' ? '楼层' : '章节标题'}</span>
      <span class="stc-jj-col-m">内容提要</span>
      <button type="button" class="stc-jj-sort-link" data-tool="sort">
        ${prefs.sortOrder === 'asc' ? '倒序排序' : '正序排序'}
      </button>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => {
    const chapLabel = item.kind === 'floor' ? escapeHtml(item.name) : `第 ${orderNum} 章`;
    return `
      <div class="stc-row-main stc-jj-ledger">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-jj-idx">${orderNum}</span>
        <div class="stc-jj-col1">
          <div class="stc-jj-chap">${chapLabel}</div>
          <div class="stc-jj-sub">${floorLabel}</div>
        </div>
        <div class="stc-jj-col2">
          <div class="stc-jj-summary">${titleHtml}</div>
          <div class="stc-jj-sub stc-jj-subrow">
            ${item.charCount > 0 ? `${item.charCount}字` : ''}
            ${item.tab ? ` · ${escapeHtml(item.tab)}` : ''}
            ${item.isHidden ? ' · 已隐藏' : ''}
            ${marksHtml || ''}
          </div>
        </div>
        <span class="stc-jj-tick ${isCurrent ? 'is-cur' : ''}">
          <i class="fa-solid ${isCurrent ? 'fa-bookmark' : 'fa-check'}"></i>
        </span>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
          <i class="fa-solid fa-ellipsis-vertical"></i>
        </button>
      </div>
      ${snippetsHtml}
    `;
  },
  renderFooter: ({ isSearchOpen }) => `
    <div class="stc-jj-footer">
      <button type="button" class="stc-jj-foot-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">搜索定位</button>
      <span class="stc-jj-foot-sep"></span>
      <button type="button" class="stc-jj-foot-btn" data-act="toggle-batch">批量管理</button>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="jjwxc"] {
  --stc-jj-green: #259f82;
  --stc-jj-green-text: #259f82;
  --stc-radius-shell: 14px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="light"] {
  --stc-ink: #2c2c2c;
  --stc-muted: #8c8c8c;
  --stc-faint: #b5b5b5;
  --stc-accent: #259f82;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f5fbf9;
  --stc-recessed: #f4f7f6;
  --stc-pill: rgba(37, 159, 130, 0.09);
  --stc-pill-hover: rgba(37, 159, 130, 0.16);
  --stc-line: #eeeeee;
  --stc-line-strong: #d4e8e2;
  --stc-solid: #259f82;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(37, 159, 130, 0.18);
  --stc-mark-ink: #146954;
}

#${ROOT_ID}[data-stc-theme="jjwxc"][data-stc-mode="dark"] {
  --stc-jj-green: #182b26;
  --stc-jj-green-text: #45b89a;
  --stc-ink: #d2d6d5;
  --stc-muted: #808886;
  --stc-faint: #555c5a;
  --stc-accent: #45b89a;
  --stc-shell-bg: #141615;
  --stc-drawer-bg: #191c1b;
  --stc-card: #141615;
  --stc-card-hover: #1d2220;
  --stc-recessed: #1b1f1e;
  --stc-pill: rgba(69, 184, 154, 0.14);
  --stc-pill-hover: rgba(69, 184, 154, 0.22);
  --stc-line: rgba(255, 255, 255, 0.07);
  --stc-line-strong: rgba(69, 184, 154, 0.34);
  --stc-solid: #45b89a;
  --stc-solid-ink: #0f1413;
  --stc-mark-bg: rgba(69, 184, 154, 0.24);
  --stc-mark-ink: #a8f0dc;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-header {
  padding: 0;
  border-bottom: none;
  background: var(--stc-jj-green);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-topbar {
  width: 100%;
  height: 46px;
  padding: 0 10px;
  display: grid;
  grid-template-columns: 72px 1fr 72px;
  align-items: center;
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-title {
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0.04em;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-btn,
#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-text {
  appearance: none;
  border: none;
  background: transparent;
  color: #ffffff;
  font-size: 14px;
  padding: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-nav-btn {
  justify-self: start;
  font-size: 16px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-colhead {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid var(--stc-line);
  background: var(--stc-shell-bg);
  font-size: 13px;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col-l {
  width: 36%;
  padding-left: 22px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col-m {
  flex: 1;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-sort-link {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-jj-green-text);
  font-size: 13px;
  cursor: pointer;
  padding: 2px 0;
  white-space: nowrap;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-list {
  padding: 0;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 10px 10px 10px 12px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row.is-current {
  box-shadow: none;
  background: color-mix(in srgb, var(--stc-accent) 7%, var(--stc-card));
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-ledger {
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-idx {
  width: 24px;
  font-size: 13px;
  color: var(--stc-ink);
  flex-shrink: 0;
  text-align: left;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col1 {
  width: 28%;
  min-width: 72px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-chap {
  font-size: 13.5px;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-col2 {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-summary {
  font-size: 13.5px;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row.is-current .stc-jj-chap,
#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-row.is-current .stc-jj-summary {
  color: var(--stc-jj-green-text);
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-sub {
  font-size: 11px;
  color: var(--stc-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-tick {
  color: var(--stc-jj-green-text);
  font-size: 12px;
  opacity: 0.72;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-tick.is-cur {
  color: #e55656;
  opacity: 1;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-footer {
  display: flex;
  align-items: center;
  height: 46px;
  border-top: 1px solid var(--stc-line);
  background: var(--stc-shell-bg);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-foot-btn {
  appearance: none;
  border: none;
  background: transparent;
  flex: 1;
  height: 100%;
  color: var(--stc-jj-green-text);
  font-size: 14.5px;
  font-weight: 500;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-foot-sep {
  width: 1px;
  height: 18px;
  background: var(--stc-line);
}
`,
});

// === src/themes/weread.js ===
// Theme: 微信阅读 (WeRead) — Vertical Book Cover Header, Airy iOS Inset Dividers & Bottom Tab Bar

themeEngine.register({
  id: 'weread',
  name: '微信阅读',
  swatch: ['#2d8cf0', '#f7f8fa'],
  renderHeader: ({ charMeta, totalItems, totalWords, prefs }) => {
    const cover = charMeta?.avatarUrl
      ? `<img src="${escapeHtml(charMeta.avatarUrl)}" alt="" />`
      : `<i class="fa-solid fa-book"></i>`;
    const wordsLabel = totalWords >= 10000
      ? `${(totalWords / 10000).toFixed(1)} 万字`
      : `${totalWords} 字`;
    return `
      <div class="stc-wr-head">
        <div class="stc-wr-cover">${cover}</div>
        <div class="stc-wr-book">
          <div class="stc-wr-name">${escapeHtml(charMeta?.name || '章节目录')}</div>
          <div class="stc-wr-stat">共 ${totalItems} 项 · ${wordsLabel}</div>
        </div>
        <div class="stc-wr-top-acts">
          <button type="button" class="stc-icon-btn" data-tool="sort" title="排序">
            <i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i>
          </button>
          <button type="button" class="stc-icon-btn" data-tool="settings" title="设置">
            <i class="fa-solid fa-sliders"></i>
          </button>
          <button type="button" class="stc-icon-btn" data-act="close" title="关闭">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>
    `;
  },
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-wr-row">
      <span class="stc-check">${checkInner}</span>
      <div class="stc-row-body">
        <div class="stc-row-title-line">
          ${isCurrent ? '<span class="stc-wr-dot"></span>' : ''}
          <span class="stc-row-title">${titleHtml}</span>
        </div>
        <div class="stc-wr-meta">
          <span>${floorLabel}</span>
          ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
          ${item.tab ? `<span>${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-wr-hid">已隐藏</span>' : ''}
          ${marksHtml || ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, isSearchOpen }) => `
    <div class="stc-wr-footer">
      <button type="button" class="stc-wr-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">目录</button>
      <button type="button" class="stc-wr-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">楼层</button>
      <button type="button" class="stc-wr-tab ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">搜索</button>
      <button type="button" class="stc-wr-tab" data-act="toggle-batch">多选</button>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="weread"] {
  --stc-radius-shell: 20px;
  --stc-radius-card: 0px;
}

#${ROOT_ID}[data-stc-theme="weread"][data-stc-mode="light"] {
  --stc-ink: #1f2329;
  --stc-muted: #8a919f;
  --stc-faint: #b4bac4;
  --stc-accent: #2d8cf0;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f7f9fc;
  --stc-recessed: #f2f4f7;
  --stc-pill: rgba(45, 140, 240, 0.1);
  --stc-pill-hover: rgba(45, 140, 240, 0.16);
  --stc-line: #f0f2f5;
  --stc-line-strong: #d9e2ec;
  --stc-solid: #2d8cf0;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(45, 140, 240, 0.16);
  --stc-mark-ink: #1463b8;
}

#${ROOT_ID}[data-stc-theme="weread"][data-stc-mode="dark"] {
  --stc-ink: #d4d8df;
  --stc-muted: #7c828d;
  --stc-faint: #555b66;
  --stc-accent: #4aa3ff;
  --stc-shell-bg: #16181c;
  --stc-drawer-bg: #1c1f24;
  --stc-card: #16181c;
  --stc-card-hover: #1e2127;
  --stc-recessed: #202329;
  --stc-pill: rgba(74, 163, 255, 0.14);
  --stc-pill-hover: rgba(74, 163, 255, 0.22);
  --stc-line: rgba(255, 255, 255, 0.06);
  --stc-line-strong: rgba(255, 255, 255, 0.14);
  --stc-solid: #4aa3ff;
  --stc-solid-ink: #101418;
  --stc-mark-bg: rgba(74, 163, 255, 0.24);
  --stc-mark-ink: #a8d4ff;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-header {
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-head {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-cover {
  width: 38px;
  height: 50px;
  border-radius: 5px;
  background: var(--stc-recessed);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--stc-muted);
  box-shadow: 0 4px 10px -2px rgba(0, 0, 0, 0.18);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-book {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-stat {
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-top-acts {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-list {
  padding: 0 0 12px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row {
  border: none;
  border-radius: 0;
  padding: 13px 16px 13px 18px;
  position: relative;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row::after {
  content: '';
  position: absolute;
  left: 18px;
  right: 16px;
  bottom: 0;
  height: 1px;
  background: var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-row.is-current .stc-row-title {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--stc-accent);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-hid {
  color: var(--stc-danger);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-footer {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  height: 46px;
  border-top: 1px solid var(--stc-line);
  background: var(--stc-shell-bg);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="weread"] .stc-wr-tab.is-active {
  color: var(--stc-accent);
  font-weight: 700;
}
`,
});

// === src/themes/paper-book.js ===
// Theme: 纸书目录 (Paper Book) — Ultra-Slim Running Header, Printed Dotted Leaders & Crimson Bookmark

themeEngine.register({
  id: 'paper-book',
  name: '纸书目录',
  swatch: ['#9e3a32', '#f7f2e8'],
  renderHeader: ({ prefs }) => `
    <div class="stc-pb-head">
      <span class="stc-pb-heading">${prefs.viewMode === 'floors' ? '楼　层' : '目　录'}</span>
      <div class="stc-pb-acts">
        <button type="button" class="stc-pb-icon" data-tool="settings" aria-label="设置">
          <i class="fa-solid fa-sliders"></i>
        </button>
        <button type="button" class="stc-pb-icon" data-act="close" aria-label="关闭">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-pb-entry">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-pb-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span>
      <span class="stc-pb-leader" aria-hidden="true"></span>
      ${marksHtml || ''}
      <span class="stc-pb-page ${isCurrent ? 'is-cur' : ''}">${item.mesId}</span>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, isSearchOpen }) => `
    <div class="stc-pb-footer">
      <button type="button" class="stc-pb-foot-link" data-act="toggle-view">${prefs.viewMode === 'floors' ? '目录' : '楼层'}</button>
      <span class="stc-pb-dot">·</span>
      <button type="button" class="stc-pb-foot-link ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">检字</button>
      <span class="stc-pb-dot">·</span>
      <button type="button" class="stc-pb-foot-link" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
      <span class="stc-pb-dot">·</span>
      <button type="button" class="stc-pb-foot-link" data-act="toggle-batch">多选</button>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="paper-book"] {
  --stc-radius-shell: 10px;
  --stc-radius-card: 0px;
  --stc-serif: "Songti SC", "Noto Serif SC", "STSong", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="paper-book"][data-stc-mode="light"] {
  --stc-ink: #2a241e;
  --stc-muted: #7b6f62;
  --stc-faint: #b8ac9e;
  --stc-accent: #9e3a32;
  --stc-shell-bg: #f9f5ec;
  --stc-drawer-bg: #faf7f0;
  --stc-card: transparent;
  --stc-card-hover: rgba(42, 36, 30, 0.035);
  --stc-recessed: #f0eadc;
  --stc-pill: rgba(42, 36, 30, 0.06);
  --stc-pill-hover: rgba(158, 58, 50, 0.12);
  --stc-line: rgba(42, 36, 30, 0.13);
  --stc-line-strong: rgba(42, 36, 30, 0.26);
  --stc-solid: #9e3a32;
  --stc-solid-ink: #fcf9f2;
  --stc-mark-bg: rgba(158, 58, 50, 0.16);
  --stc-mark-ink: #7d251e;
}

#${ROOT_ID}[data-stc-theme="paper-book"][data-stc-mode="dark"] {
  --stc-ink: #e8e0d2;
  --stc-muted: #9c907e;
  --stc-faint: #645a4d;
  --stc-accent: #d96459;
  --stc-shell-bg: #1c1916;
  --stc-drawer-bg: #201d19;
  --stc-card: transparent;
  --stc-card-hover: rgba(232, 224, 210, 0.045);
  --stc-recessed: #26221d;
  --stc-pill: rgba(232, 224, 210, 0.07);
  --stc-pill-hover: rgba(217, 100, 89, 0.18);
  --stc-line: rgba(232, 224, 210, 0.11);
  --stc-line-strong: rgba(232, 224, 210, 0.25);
  --stc-solid: #d96459;
  --stc-solid-ink: #1c1916;
  --stc-mark-bg: rgba(217, 100, 89, 0.24);
  --stc-mark-ink: #ffc2bc;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-header {
  height: 42px;
  padding: 0 14px 0 22px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-heading {
  font-family: var(--stc-serif);
  font-size: 16.5px;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: var(--stc-ink);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-acts {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-icon {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-list {
  padding: 12px 22px 16px;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-row {
  border: none;
  border-radius: 0;
  padding: 9px 4px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-row.is-current {
  box-shadow: inset 2.5px 0 0 var(--stc-accent);
  padding-left: 10px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-entry {
  gap: 8px;
  align-items: baseline;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title {
  font-family: var(--stc-serif);
  font-size: 15px;
  color: var(--stc-ink);
  max-width: 72%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-title.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-leader {
  flex: 1;
  min-width: 14px;
  height: 4px;
  background-image: radial-gradient(circle, var(--stc-faint) 1px, transparent 1.2px);
  background-size: 7px 4px;
  background-repeat: repeat-x;
  background-position: left center;
  transform: translateY(-2px);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-page {
  font-family: var(--stc-serif);
  font-style: italic;
  font-size: 13.5px;
  color: var(--stc-muted);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-page.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  height: 42px;
  border-top: 1px solid var(--stc-line);
  font-family: var(--stc-serif);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-foot-link {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 13.5px;
  cursor: pointer;
  padding: 4px 6px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-foot-link.is-active,
#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-foot-link:hover {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-dot {
  color: var(--stc-faint);
}
`,
});

// === src/themes/kindle.js ===
// Theme: Kindle 墨水屏 — Seamless Skeuomorphic Kindle Chassis (Zero-Seam Matte Black Shell + Tall Chin w/ Wordmark)

themeEngine.register({
  id: 'kindle',
  name: 'Kindle 墨水屏',
  swatch: ['#181817', '#efeee8'],
  renderHeader: ({ prefs }) => `
    <div class="stc-kd-bar">
      <button type="button" class="stc-kd-btn" data-act="close" aria-label="关闭">
        <i class="fa-solid fa-chevron-left"></i>
      </button>
      <div class="stc-kd-tabs">
        <button type="button" class="stc-kd-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">前往</button>
        <button type="button" class="stc-kd-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">全部位置</button>
      </div>
      <button type="button" class="stc-kd-aa" data-tool="settings" aria-label="显示设置">Aa</button>
    </div>
  `,
  renderRow: ({ item, itemIdx, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-kd-row">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-kd-dot ${isCurrent ? 'is-cur' : ''}"></span>
      <div class="stc-row-body">
        <div class="stc-row-title-line">
          <span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span>
          ${marksHtml || ''}
        </div>
        ${item.isHidden || item.tab ? `<div class="stc-kd-note">${[item.tab, item.isHidden ? '已隐藏' : ''].filter(Boolean).join(' · ')}</div>` : ''}
      </div>
      <span class="stc-kd-loc">位置 ${item.mesId}</span>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  renderFooter: ({ prefs, progressPct, isSearchOpen }) => `
    <div class="stc-kd-foot-wrap">
      <div class="stc-kd-status">
        <div class="stc-kd-slider">
          <div class="stc-kd-slider-fill" style="width:${progressPct}%"></div>
          <span class="stc-kd-slider-dot" style="left:${progressPct}%"></span>
        </div>
        <div class="stc-kd-foot-row">
          <div class="stc-kd-foot-acts">
            <button type="button" class="stc-kd-txt ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">书中搜索</button>
            <button type="button" class="stc-kd-txt" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
            <button type="button" class="stc-kd-txt" data-act="toggle-batch">批量</button>
          </div>
          <span class="stc-kd-pct">已读 ${progressPct}%</span>
        </div>
      </div>
      <div class="stc-kd-chin" aria-hidden="true">
        <span class="stc-kd-wordmark">kindle</span>
      </div>
    </div>
  `,
  css: `
#${ROOT_ID}[data-stc-theme="kindle"] {
  --stc-radius-shell: 18px;
  --stc-radius-card: 0px;
  --stc-serif: "Songti SC", "Noto Serif SC", "Georgia", serif;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="light"] {
  --stc-ink: #1e1e1c;
  --stc-muted: #66655f;
  --stc-faint: #9a9991;
  --stc-accent: #1e1e1c;
  --stc-shell-bg: #efeee8;
  --stc-drawer-bg: #f3f2ec;
  --stc-card: transparent;
  --stc-card-hover: rgba(30, 30, 28, 0.045);
  --stc-recessed: #e5e4dc;
  --stc-pill: rgba(30, 30, 28, 0.07);
  --stc-pill-hover: rgba(30, 30, 28, 0.14);
  --stc-line: #d9d8cf;
  --stc-line-strong: #1c1c1a;
  --stc-kd-bezel: #1a1a19;
  --stc-kd-bezel-edge: #323230;
  --stc-kd-logo: rgba(255, 255, 255, 0.36);
  --stc-solid: #1e1e1c;
  --stc-solid-ink: #efeee8;
  --stc-mark-bg: rgba(30, 30, 28, 0.16);
  --stc-mark-ink: #000000;
}

#${ROOT_ID}[data-stc-theme="kindle"][data-stc-mode="dark"] {
  --stc-ink: #dcdbd5;
  --stc-muted: #8c8b85;
  --stc-faint: #575651;
  --stc-accent: #dcdbd5;
  --stc-shell-bg: #161615;
  --stc-drawer-bg: #1c1c1b;
  --stc-card: transparent;
  --stc-card-hover: rgba(220, 219, 213, 0.05);
  --stc-recessed: #222220;
  --stc-pill: rgba(220, 219, 213, 0.09);
  --stc-pill-hover: rgba(220, 219, 213, 0.16);
  --stc-line: #2d2d2a;
  --stc-line-strong: #4a4a45;
  --stc-kd-bezel: #0d0d0c;
  --stc-kd-bezel-edge: #272725;
  --stc-kd-logo: rgba(255, 255, 255, 0.25);
  --stc-solid: #dcdbd5;
  --stc-solid-ink: #161615;
  --stc-mark-bg: rgba(220, 219, 213, 0.2);
  --stc-mark-ink: #ffffff;
}

/* Entire shell is the matte black Kindle chassis so zero white hairline seam can appear at any DPR */
#${ROOT_ID}[data-stc-theme="kindle"] .stc-shell {
  background: var(--stc-kd-bezel);
  padding: 12px 11px 0 11px;
  border: 1px solid var(--stc-kd-bezel-edge);
  box-shadow:
    0 22px 48px -12px rgba(0, 0, 0, 0.56),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-header,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-controls,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-tabs-row,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-list,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-status,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-batch-dock {
  background: var(--stc-shell-bg);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-header {
  height: 42px;
  padding: 0 12px;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 4px 4px 0 0;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.09);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-bar {
  width: 100%;
  display: grid;
  grid-template-columns: 36px 1fr 36px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 14.5px;
  height: 42px;
  padding: 0 4px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-tab.is-active {
  color: var(--stc-ink);
  font-weight: 700;
  border-bottom-color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-btn,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-aa {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-ink);
  cursor: pointer;
  padding: 4px;
  font-size: 15px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-aa {
  font-family: var(--stc-serif);
  font-weight: 700;
  font-size: 15.5px;
  justify-self: end;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-list {
  padding: 6px 16px 12px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 12px 2px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row.is-current {
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: transparent;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-dot.is-cur {
  background: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 14.5px;
  font-weight: 400;
  line-height: 1.5;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-row-title.is-cur {
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-note {
  font-size: 11px;
  color: var(--stc-muted);
  margin-top: 2px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-loc {
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-faint);
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-foot-wrap {
  display: flex;
  flex-direction: column;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-status {
  padding: 9px 16px 10px;
  border-top: 1px solid var(--stc-line);
  border-radius: 0 0 4px 4px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  box-shadow: inset 0 -1px 3px rgba(0, 0, 0, 0.08);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-slider {
  position: relative;
  height: 1.5px;
  background: var(--stc-line);
  width: 100%;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-slider-fill {
  height: 100%;
  background: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-slider-dot {
  position: absolute;
  top: 50%;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--stc-ink);
  transform: translate(-50%, -50%);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-foot-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-foot-acts {
  display: flex;
  align-items: center;
  gap: 14px;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-serif);
  font-size: 12.5px;
  cursor: pointer;
  padding: 2px 0;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt.is-active,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-txt:hover {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-pct {
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-chin {
  background: transparent;
  height: calc(48px + env(safe-area-inset-bottom, 0px));
  padding-bottom: env(safe-area-inset-bottom, 0px);
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-kd-wordmark {
  font-family: "Helvetica Neue", "Arial", sans-serif;
  font-size: 14.5px;
  font-weight: 500;
  letter-spacing: 0.16em;
  color: var(--stc-kd-logo);
  text-transform: lowercase;
}

#${ROOT_ID}[data-stc-theme="kindle"].is-batch .stc-batch-dock {
  border-radius: 0 0 4px 4px;
  margin-bottom: 12px;
}
`,
});

// === src/themes/bilibili.js ===
// Theme: B站选集 (Bilibili) — Authentic Bilibili Anthology Drawer, P-Index Pills & Pink Active Wave

themeEngine.register({
  id: 'bilibili',
  name: 'B站选集',
  swatch: ['#fb7299', '#00aeec'],
  renderHeader: ({ prefs, totalItems, isSearchOpen }) => `
    <div class="stc-bili-head">
      <div class="stc-bili-left">
        <span class="stc-bili-title">合集</span>
        <span class="stc-bili-count">${totalItems}</span>
        <div class="stc-bili-tabs">
          <button type="button" class="stc-bili-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">选集</button>
          <button type="button" class="stc-bili-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">分P</button>
        </div>
      </div>
      <div class="stc-bili-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="sort" title="排序"><i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-1-9' : 'fa-arrow-up-9-1'}"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-row-main stc-bili-card">
      <span class="stc-check">${checkInner}</span>
      <span class="stc-bili-p ${isCurrent ? 'is-cur' : ''}">
        ${isCurrent ? '<i class="fa-solid fa-chart-simple"></i>' : `P${orderNum}`}
      </span>
      <div class="stc-row-body">
        <div class="stc-row-title-line"><span class="stc-row-title ${isCurrent ? 'is-cur' : ''}">${titleHtml}</span></div>
        <div class="stc-bili-meta">
          <span>${floorLabel}</span>
          ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
          ${item.tab ? `<span class="stc-bili-tag">${escapeHtml(item.tab)}</span>` : ''}
          ${item.isHidden ? '<span class="stc-bili-warn">已隐藏</span>' : ''}
          ${marksHtml || ''}
        </div>
      </div>
      <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
    </div>
    ${snippetsHtml}
  `,
  css: `
#${ROOT_ID}[data-stc-theme="bilibili"] {
  --stc-radius-shell: 14px;
  --stc-radius-card: 8px;
}

#${ROOT_ID}[data-stc-theme="bilibili"][data-stc-mode="light"] {
  --stc-ink: #18191c;
  --stc-muted: #61666d;
  --stc-faint: #9499a0;
  --stc-accent: #fb7299;
  --stc-bili-blue: #00aeec;
  --stc-bili-pink-soft: rgba(251, 114, 153, 0.1);
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #f6f7f8;
  --stc-card-hover: #eff1f3;
  --stc-recessed: #f1f2f3;
  --stc-pill: #f1f2f3;
  --stc-pill-hover: #e3e5e7;
  --stc-line: #e3e5e7;
  --stc-line-strong: #c9ccd0;
  --stc-solid: #fb7299;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(251, 114, 153, 0.16);
  --stc-mark-ink: #d43f6b;
}

#${ROOT_ID}[data-stc-theme="bilibili"][data-stc-mode="dark"] {
  --stc-ink: #e7e9ec;
  --stc-muted: #9499a0;
  --stc-faint: #61666d;
  --stc-accent: #fb7299;
  --stc-bili-blue: #23ade5;
  --stc-bili-pink-soft: rgba(251, 114, 153, 0.16);
  --stc-shell-bg: #18191c;
  --stc-drawer-bg: #1e2024;
  --stc-card: #232529;
  --stc-card-hover: #2c2f35;
  --stc-recessed: #202226;
  --stc-pill: #26282d;
  --stc-pill-hover: #32353c;
  --stc-line: #2d3036;
  --stc-line-strong: #464a53;
  --stc-solid: #fb7299;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(251, 114, 153, 0.24);
  --stc-mark-ink: #ffafc6;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-header {
  height: 46px;
  padding: 0 10px 0 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-title {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-count {
  font-size: 11px;
  font-family: var(--stc-mono);
  color: var(--stc-muted);
  background: var(--stc-pill);
  padding: 1px 6px;
  border-radius: 99px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tabs {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 4px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tab.is-active {
  color: var(--stc-accent);
  background: var(--stc-bili-pink-soft);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-acts {
  display: flex;
  align-items: center;
  gap: 1px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-list {
  padding: 10px 12px 14px;
  gap: 7px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-row {
  border: 1px solid transparent;
  padding: 10px 10px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-row.is-current {
  box-shadow: none;
  border-color: var(--stc-accent);
  background: var(--stc-bili-pink-soft);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-card {
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-p {
  min-width: 34px;
  height: 24px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--stc-shell-bg);
  border: 1px solid var(--stc-line);
  color: var(--stc-muted);
  font-family: var(--stc-mono);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-p.is-cur {
  background: var(--stc-accent);
  border-color: var(--stc-accent);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-row-title.is-cur {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--stc-faint);
  margin-top: 3px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-tag {
  color: var(--stc-bili-blue);
  background: rgba(0, 174, 236, 0.1);
  padding: 0 5px;
  border-radius: 4px;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-bili-warn {
  color: var(--stc-danger);
}
`,
});

// === src/themes/xiaohongshu.js ===
// Theme: 小红书 (Xiaohongshu) — Authentic 2-Column Note Feed Cards, Signature Red Indicator & Cover Cards

themeEngine.register({
  id: 'xiaohongshu',
  name: '小红书',
  swatch: ['#ff2442', '#ffffff'],
  gridLayout: 2,
  renderHeader: ({ prefs, isSearchOpen }) => `
    <div class="stc-xhs-head">
      <div class="stc-xhs-side">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
      </div>
      <div class="stc-xhs-tabs">
        <button type="button" class="stc-xhs-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">合集</button>
        <button type="button" class="stc-xhs-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">笔记</button>
      </div>
      <div class="stc-xhs-side stc-xhs-right">
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const isUser = item.role === 'user';
    const avatar = item.avatarUrl || (isUser ? charMeta?.userAvatarUrl : charMeta?.avatarUrl) || '';
    const author = item.kind === 'floor' ? (item.name || (isUser ? '我' : charMeta?.name || '作者')) : (charMeta?.name || '作者');
    return `
      <div class="stc-xhs-card">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-xhs-cover ${avatar ? '' : 'is-typo'}">
          ${avatar ? `<img src="${escapeHtml(avatar)}" alt="" loading="lazy" />` : `<span class="stc-xhs-cover-num">${String(orderNum).padStart(2, '0')}</span>`}
          <span class="stc-xhs-badge ${isCurrent ? 'is-cur' : ''}">${isCurrent ? '在看' : floorLabel}</span>
          <button type="button" class="stc-row-more stc-xhs-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
        </div>
        <div class="stc-xhs-body">
          <div class="stc-row-title stc-xhs-title">${titleHtml}</div>
          <div class="stc-xhs-foot">
            <span class="stc-xhs-author">
              ${avatar ? `<img class="stc-xhs-mini-ava" src="${escapeHtml(avatar)}" alt="" loading="lazy" />` : ''}
              <span class="stc-xhs-name">${escapeHtml(author)}</span>
            </span>
            ${marksHtml ? `<span class="stc-xhs-marks">${marksHtml}</span>` : ''}
            <span class="stc-xhs-like ${isCurrent ? 'is-cur' : ''}">
              <i class="${isCurrent ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
              <span>${item.charCount > 0 ? item.charCount : item.mesId}</span>
            </span>
          </div>
        </div>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="xiaohongshu"] {
  --stc-radius-shell: 16px;
  --stc-radius-card: 10px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"][data-stc-mode="light"] {
  --stc-ink: #333333;
  --stc-muted: #666666;
  --stc-faint: #999999;
  --stc-accent: #ff2442;
  --stc-shell-bg: #f7f7f7;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #ffffff;
  --stc-recessed: #eeeeee;
  --stc-pill: #efefef;
  --stc-pill-hover: #e5e5e5;
  --stc-line: #ececec;
  --stc-line-strong: #d8d8d8;
  --stc-solid: #ff2442;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(255, 36, 66, 0.14);
  --stc-mark-ink: #d4142f;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"][data-stc-mode="dark"] {
  --stc-ink: #f0f0f0;
  --stc-muted: #9e9e9e;
  --stc-faint: #6c6c6c;
  --stc-accent: #ff3b5c;
  --stc-shell-bg: #121212;
  --stc-drawer-bg: #1a1a1a;
  --stc-card: #1e1e1e;
  --stc-card-hover: #252525;
  --stc-recessed: #262626;
  --stc-pill: #262626;
  --stc-pill-hover: #333333;
  --stc-line: #2a2a2a;
  --stc-line-strong: #444444;
  --stc-solid: #ff3b5c;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(255, 59, 92, 0.24);
  --stc-mark-ink: #ffb3c0;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-header {
  height: 46px;
  padding: 0 10px;
  background: var(--stc-card);
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-head {
  width: 100%;
  display: grid;
  grid-template-columns: 72px 1fr 72px;
  align-items: center;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-side {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-right {
  justify-content: flex-end;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-faint);
  font-size: 15px;
  font-weight: 500;
  padding: 6px 2px;
  cursor: pointer;
  position: relative;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tab.is-active {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-tab.is-active::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 22px;
  height: 2.5px;
  border-radius: 99px;
  background: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-list {
  padding: 8px 8px 14px;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-row {
  padding: 0;
  border: none;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-row.is-current {
  box-shadow: 0 0 0 1.5px var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-card {
  position: relative;
  display: block;
  width: 100%;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"].is-batch .stc-xhs-card .stc-check {
  position: absolute;
  top: 7px;
  left: 7px;
  z-index: 3;
  background: rgba(0, 0, 0, 0.45);
  border-color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-cover {
  position: relative;
  width: 100%;
  height: 0;
  padding-top: 75%;
  background: linear-gradient(135deg, rgba(255, 36, 66, 0.14), rgba(255, 138, 101, 0.14));
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-cover img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 22%;
  display: block;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-cover-num {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 800;
  color: var(--stc-accent);
  opacity: 0.4;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-badge {
  position: absolute;
  right: 6px;
  bottom: 6px;
  padding: 2px 6px;
  border-radius: 99px;
  background: rgba(0, 0, 0, 0.48);
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-badge.is-cur {
  background: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-more {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.36);
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-body {
  padding: 8px 9px 9px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 11px;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-author {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-mini-ava {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-like {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
  font-family: var(--stc-mono);
  font-size: 10.5px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-like.is-cur {
  color: var(--stc-accent);
  font-weight: 700;
}
`,
});

// === src/themes/veil-atelier.js ===
// Theme: Veil Atelier — Masked Character Portrait Hero Stage & Editorial Magazine Index

themeEngine.register({
  id: 'veil-atelier',
  name: 'Veil Atelier',
  swatch: ['#27272a', '#a1a1aa'],
  renderHero: ({ charMeta }) => {
    const img = charMeta?.avatarUrl
      ? `<img class="stc-va-portrait" src="${escapeHtml(charMeta.avatarUrl)}" alt="" />`
      : '';
    return `
      <div class="stc-va-hero">
        ${img}
        <div class="stc-va-hero-text">
          <span class="stc-va-kicker">ATELIER · INDEX</span>
          <span class="stc-va-char">${escapeHtml(charMeta?.name || '目录')}</span>
        </div>
      </div>
    `;
  },
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => {
    const num = String(orderNum).padStart(2, '0');
    const sub = [
      floorLabel,
      item.charCount > 0 ? `${item.charCount} 字` : '',
      item.tab || '',
      item.isHidden ? '已隐藏' : '',
    ].filter(Boolean).join(' · ');
    return `
      <div class="stc-row-main stc-va-row">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-va-num ${isCurrent ? 'is-cur' : ''}">${num}</span>
        <div class="stc-row-body">
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-va-sub">${escapeHtml(sub)}${marksHtml || ''}</div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="veil-atelier"] {
  --stc-radius-shell: 22px;
  --stc-radius-card: 8px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"][data-stc-mode="light"] {
  --stc-ink: #1a1918;
  --stc-muted: rgba(26, 25, 24, 0.56);
  --stc-faint: rgba(26, 25, 24, 0.36);
  --stc-accent: #1a1918;
  --stc-shell-bg: #f6f4f0;
  --stc-drawer-bg: #f8f6f2;
  --stc-card: transparent;
  --stc-card-hover: rgba(26, 25, 24, 0.04);
  --stc-recessed: rgba(26, 25, 24, 0.05);
  --stc-pill: rgba(26, 25, 24, 0.06);
  --stc-pill-hover: rgba(26, 25, 24, 0.11);
  --stc-line: rgba(26, 25, 24, 0.1);
  --stc-line-strong: rgba(26, 25, 24, 0.22);
  --stc-solid: #1a1918;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(26, 25, 24, 0.14);
  --stc-mark-ink: #000000;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"][data-stc-mode="dark"] {
  --stc-ink: #f1f0ee;
  --stc-muted: rgba(241, 240, 238, 0.58);
  --stc-faint: rgba(241, 240, 238, 0.34);
  --stc-accent: #f1f0ee;
  --stc-shell-bg: #141417;
  --stc-drawer-bg: #18181c;
  --stc-card: transparent;
  --stc-card-hover: rgba(255, 255, 255, 0.04);
  --stc-recessed: rgba(255, 255, 255, 0.05);
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(255, 255, 255, 0.14);
  --stc-line: rgba(255, 255, 255, 0.1);
  --stc-line-strong: rgba(255, 255, 255, 0.22);
  --stc-solid: #f1f0ee;
  --stc-solid-ink: #141417;
  --stc-mark-bg: rgba(241, 240, 238, 0.2);
  --stc-mark-ink: #ffffff;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-hero {
  position: relative;
  height: 68px;
  padding: 12px 16px;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  border-bottom: 1px dashed var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-portrait {
  position: absolute;
  top: 0;
  right: 0;
  width: 62%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
  opacity: 0.78;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 36%, #000 72%, rgba(0,0,0,0.85) 100%);
  mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 36%, #000 72%, rgba(0,0,0,0.85) 100%);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-hero-text {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: 65%;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-kicker {
  font-family: var(--stc-mono);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-char {
  font-family: var(--stc-serif);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-list {
  padding: 4px 14px 16px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-row {
  border: none;
  border-bottom: 1px dashed var(--stc-line);
  border-radius: 0;
  padding: 11px 4px;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-row.is-current {
  box-shadow: none;
  border-bottom-style: solid;
  border-bottom-color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-num {
  font-family: var(--stc-serif);
  font-style: italic;
  font-size: 20px;
  font-weight: 400;
  line-height: 1;
  color: var(--stc-faint);
  min-width: 28px;
  flex-shrink: 0;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-num.is-cur {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 14.5px;
  font-weight: 600;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-sub {
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
  margin-top: 2px;
}
`,
});

// === src/themes/ins-lux.js ===
// Theme: Ins-Lux — Rotating Gradient Story-Ring Avatar & Couture Monochrome Curation Cards

themeEngine.register({
  id: 'ins-lux',
  name: 'Ins-Lux',
  swatch: ['#fa7e1e', '#d62976'],
  renderBadge: (charMeta) => {
    const inner = charMeta?.avatarUrl
      ? `<img src="${escapeHtml(charMeta.avatarUrl)}" alt="" />`
      : `<i class="fa-regular fa-gem"></i>`;
    return `<span class="stc-ins-ring"><span class="stc-ins-ring-in">${inner}</span></span>`;
  },
  css: `
#${ROOT_ID}[data-stc-theme="ins-lux"] {
  --stc-radius-shell: 26px;
  --stc-radius-card: 16px;
  --stc-ins-grad: linear-gradient(135deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5);
}

#${ROOT_ID}[data-stc-theme="ins-lux"][data-stc-mode="light"] {
  --stc-ink: #18181b;
  --stc-muted: rgba(24, 24, 27, 0.56);
  --stc-faint: rgba(24, 24, 27, 0.36);
  --stc-accent: #d62976;
  --stc-shell-bg: #f8f7f5;
  --stc-drawer-bg: #faf9f7;
  --stc-card: #ffffff;
  --stc-card-hover: #ffffff;
  --stc-recessed: rgba(24, 24, 27, 0.045);
  --stc-pill: rgba(24, 24, 27, 0.06);
  --stc-pill-hover: rgba(214, 41, 118, 0.12);
  --stc-line: rgba(24, 24, 27, 0.08);
  --stc-line-strong: rgba(24, 24, 27, 0.18);
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(214, 41, 118, 0.16);
  --stc-mark-ink: #a81c5b;
}

#${ROOT_ID}[data-stc-theme="ins-lux"][data-stc-mode="dark"] {
  --stc-ink: #f4f4f6;
  --stc-muted: rgba(244, 244, 246, 0.56);
  --stc-faint: rgba(244, 244, 246, 0.34);
  --stc-accent: #f06292;
  --stc-shell-bg: #111114;
  --stc-drawer-bg: #151519;
  --stc-card: #19191e;
  --stc-card-hover: #222228;
  --stc-recessed: rgba(255, 255, 255, 0.055);
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(240, 98, 146, 0.16);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 255, 255, 0.18);
  --stc-solid: #f4f4f6;
  --stc-solid-ink: #111114;
  --stc-mark-bg: rgba(240, 98, 146, 0.24);
  --stc-mark-ink: #ffc1d6;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-ring {
  position: relative;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  padding: 2px;
  background: var(--stc-ins-grad);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 3px 10px rgba(214, 41, 118, 0.28);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-ring-in {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  padding: 1.5px;
  background: var(--stc-shell-bg);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-ins-ring-in img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-row {
  box-shadow: 0 2px 10px -4px rgba(0, 0, 0, 0.08);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-row.is-current {
  border-color: transparent;
  background:
    linear-gradient(var(--stc-card), var(--stc-card)) padding-box,
    var(--stc-ins-grad) border-box;
  box-shadow: 0 6px 18px -6px rgba(214, 41, 118, 0.3);
}

#${ROOT_ID}[data-stc-theme="ins-lux"] .stc-tab-pill.is-active {
  background: var(--stc-ins-grad);
  border-color: transparent;
  color: #ffffff;
}
`,
});

// === src/themes/x-timeline.js ===
// Theme: X Timeline — Authentic Twitter/X Tweet Feed Cards w/ Avatar, Handle & Engagement Strip

themeEngine.register({
  id: 'x-timeline',
  name: 'X Timeline',
  swatch: ['#0f1419', '#1d9bf0'],
  renderHeader: ({ prefs, isSearchOpen }) => `
    <div class="stc-x-topbar">
      <span class="stc-x-logo">X</span>
      <div class="stc-x-tabs">
        <button type="button" class="stc-x-tab ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">为你推荐</button>
        <button type="button" class="stc-x-tab ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">时间线</button>
      </div>
      <div class="stc-x-topacts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="管理"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const isUser = item.role === 'user';
    const avSrc = item.avatarUrl || (isUser ? charMeta?.userAvatarUrl : charMeta?.avatarUrl) || '';
    const av = avSrc
      ? `<img class="stc-x-av-img" src="${escapeHtml(avSrc)}" alt="" />`
      : `<i class="fa-solid ${isUser ? 'fa-user' : 'fa-feather'}"></i>`;
    const author = escapeHtml(item.name || charMeta?.name || '角色');
    return `
      <div class="stc-row-main stc-x-tweet">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-x-av">${av}</div>
        <div class="stc-row-body">
          <div class="stc-x-head">
            <span class="stc-x-name">${author}</span>
            <span class="stc-x-handle">@${floorLabel}</span>
            ${isCurrent ? '<span class="stc-x-cur"><i class="fa-solid fa-circle-check"></i></span>' : ''}
            ${item.isHidden ? '<span class="stc-meta-chip is-hidden-tag">已隐藏</span>' : ''}
          </div>
          <div class="stc-x-text">${titleHtml}</div>
          <div class="stc-x-actions">
            <span><i class="fa-regular fa-comment"></i> ${item.charCount} 字</span>
            ${item.tab ? `<span><i class="fa-solid fa-hashtag"></i> ${escapeHtml(item.tab)}</span>` : ''}
            ${marksHtml || ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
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

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-header {
  height: 46px;
  padding: 0 10px 0 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-topbar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-logo {
  font-size: 17px;
  font-weight: 900;
  line-height: 1;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tabs {
  display: flex;
  align-items: center;
  gap: 18px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 14px;
  font-weight: 500;
  height: 46px;
  padding: 0 2px;
  cursor: pointer;
  position: relative;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tab.is-active {
  color: var(--stc-ink);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tab.is-active::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  border-radius: 99px;
  background: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-topacts {
  display: flex;
  align-items: center;
  gap: 1px;
}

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
  padding: 5px 2px;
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
  bottom: -2px;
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
  padding: 11px 14px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-tweet {
  align-items: flex-start;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-av {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--stc-recessed);
  color: var(--stc-muted);
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 13px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-av-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  line-height: 1.2;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-name {
  font-weight: 700;
  color: var(--stc-ink);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-handle {
  font-family: var(--stc-mono);
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-cur {
  color: #1d9bf0;
  font-size: 12px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-text {
  font-size: 14px;
  color: var(--stc-ink);
  line-height: 1.45;
  margin-top: 2px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 5px;
  font-size: 11.5px;
  color: var(--stc-muted);
}
`,
});

// === src/themes/ao3-archive.js ===
// Theme: AO3 Archive — Authentic Brick-Red Header, Classic Beveled Gray Toolbar & Iconic 2x2 Glyphs Work Blurbs

themeEngine.register({
  id: 'ao3-archive',
  name: 'AO3 Archive',
  swatch: ['#990000', '#5a0000'],
  renderHeader: ({ prefs }) => `
    <div class="stc-ao3-bar">
      <span class="stc-ao3-brand"><i class="fa-solid fa-feather-pointed"></i> AO3</span>
      <div class="stc-ao3-nav">
        <button type="button" class="stc-ao3-link ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">Chapters</button>
        <button type="button" class="stc-ao3-link ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">Works</button>
      </div>
      <div class="stc-ao3-acts">
        <button type="button" class="stc-ao3-ico" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-ao3-ico" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderSubbar: ({ totalItems, prefs, isSearchOpen }) => `
    <div class="stc-ao3-sub">
      <span class="stc-ao3-stat-head">${totalItems} 篇归档</span>
      <div class="stc-ao3-bevels">
        <button type="button" class="stc-ao3-bevel ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search">检索</button>
        <button type="button" class="stc-ao3-bevel" data-tool="sort">${prefs.sortOrder === 'asc' ? '倒序' : '正序'}</button>
        <button type="button" class="stc-ao3-bevel" data-act="toggle-batch">筛选</button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => {
    const q1 = isCurrent ? { cls: 'is-red', sym: 'E' } : { cls: 'is-green', sym: 'G' };
    const q2 = item.hasCustomTitle ? { cls: 'is-amber', sym: '!' } : { cls: 'is-blue', sym: '★' };
    const q3 = item.tab ? { cls: 'is-purple', sym: '✦' } : { cls: 'is-muted', sym: '·' };
    const q4 = item.isHidden ? { cls: 'is-dark', sym: '×' } : { cls: 'is-green', sym: '✓' };
    return `
      <div class="stc-row-main stc-ao3-blurb">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-ao3-matrix" aria-hidden="true">
          <span class="${q1.cls}">${q1.sym}</span><span class="${q2.cls}">${q2.sym}</span>
          <span class="${q3.cls}">${q3.sym}</span><span class="${q4.cls}">${q4.sym}</span>
        </div>
        <div class="stc-row-body">
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-ao3-tags">
            ${isCurrent ? '<span class="stc-ao3-tag is-cur">当前阅读</span>' : ''}
            ${item.tab ? `<span class="stc-ao3-tag">${escapeHtml(item.tab)}</span>` : ''}
            ${item.isHidden ? '<span class="stc-ao3-tag is-warn">已隐藏</span>' : ''}
          </div>
          <div class="stc-ao3-stats">
            <span>楼层: <b>${floorLabel}</b></span>
            <span>字数: <b>${item.charCount}</b></span>
            ${marksHtml || ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="ao3-archive"] {
  --stc-radius-shell: 3px;
  --stc-radius-card: 2px;
  --stc-serif: "Georgia", "Noto Serif SC", "Songti SC", "STSong", serif;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"][data-stc-mode="light"] {
  --stc-ink: #2a2a2a;
  --stc-muted: #595959;
  --stc-faint: #777777;
  --stc-accent: #990000;
  --stc-ao3-bar: #990000;
  --stc-ao3-sub: #ebebeb;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fdf8f8;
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
  --stc-ao3-sub: #2b2b2b;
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
  height: 44px;
  padding: 0 14px;
  background: linear-gradient(180deg, var(--stc-ao3-bar) 0%, #7c0000 100%);
  border-bottom: 1px solid rgba(0, 0, 0, 0.3);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.18);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #ffffff;
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-brand {
  font-size: 16px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-nav {
  display: flex;
  align-items: center;
  gap: 14px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-link {
  appearance: none;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-family: var(--stc-serif);
  font-size: 13.5px;
  cursor: pointer;
  padding: 2px 0;
  border-bottom: 2px solid transparent;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-link.is-active {
  color: #ffffff;
  font-weight: 700;
  border-bottom-color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-acts {
  display: flex;
  align-items: center;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-ico {
  appearance: none;
  border: none;
  background: transparent;
  color: #ffffff;
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 14px;
  background: var(--stc-ao3-sub);
  border-bottom: 1px solid var(--stc-line);
  font-family: var(--stc-serif);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-stat-head {
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bevels {
  display: flex;
  gap: 5px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bevel {
  appearance: none;
  border: 1px solid var(--stc-line);
  border-radius: 3px;
  background: linear-gradient(180deg, var(--stc-card) 0%, var(--stc-recessed) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
  color: var(--stc-ink);
  font-family: var(--stc-serif);
  font-size: 11.5px;
  padding: 3px 9px;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-bevel.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
  box-shadow: none;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-list {
  padding: 10px 12px 14px;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-blurb {
  align-items: flex-start;
  gap: 10px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix {
  width: 30px;
  height: 30px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 2px;
  flex-shrink: 0;
  margin-top: 2px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix span {
  border-radius: 1px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: 800;
  color: #ffffff;
  line-height: 1;
}
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-green { background: #659e2e; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-red { background: #990000; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-amber { background: #d68516; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-blue { background: #2f6fa3; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-purple { background: #7a4599; }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-muted { background: var(--stc-line); color: var(--stc-muted); }
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-matrix .is-dark { background: #444444; }

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row {
  border-radius: 2px;
  border: 1px solid var(--stc-line);
  padding: 10px 11px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-row-title {
  font-family: var(--stc-serif);
  color: var(--stc-accent);
  font-size: 14.5px;
  border-bottom: 1px dotted rgba(153, 0, 0, 0.35);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag {
  font-family: var(--stc-serif);
  font-size: 11px;
  color: var(--stc-muted);
  border-bottom: 1px dotted var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag.is-cur {
  color: var(--stc-accent);
  border-bottom-color: var(--stc-accent);
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-tag.is-warn {
  color: var(--stc-danger);
  border-bottom-color: var(--stc-danger);
}

#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-stats {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  font-family: var(--stc-serif);
  font-size: 11.5px;
  color: var(--stc-muted);
  margin-top: 6px;
  padding-top: 5px;
  border-top: 1px dashed var(--stc-line);
}
`,
});

// === src/themes/nature-journal.js ===
// Theme: Nature — Authentic Springer Nature Issue TOC Design System (Harding Serif + Scholar Blue + Burnt Orange)

themeEngine.register({
  id: 'nature-journal',
  name: 'Nature',
  swatch: ['#1a1a1a', '#006699'],
  renderHeader: ({ prefs, isSearchOpen }) => `
    <div class="stc-nat-head">
      <span class="stc-nat-logo">nature</span>
      <div class="stc-nat-nav">
        <button type="button" class="stc-nat-link ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">Contents</button>
        <button type="button" class="stc-nat-link ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">Index</button>
      </div>
      <div class="stc-nat-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const author = item.kind === 'floor' ? item.name : (charMeta?.name || '');
    return `
      <div class="stc-row-main stc-nat-entry">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-row-body">
          <div class="stc-nat-kicker">
            <span class="stc-nat-subj">${item.tab ? escapeHtml(item.tab) : (item.kind === 'floor' ? 'FLOOR' : 'ARTICLE')}</span>
            ${isCurrent ? '<span class="stc-nat-oa">CURRENT</span>' : ''}
            ${item.isHidden ? '<span class="stc-nat-oa">已隐藏</span>' : ''}
          </div>
          <div class="stc-row-title-line"><span class="stc-row-title">${titleHtml}</span></div>
          <div class="stc-nat-meta">
            ${author ? `<span class="stc-nat-author">${escapeHtml(author)}</span>` : ''}
            <span>${floorLabel}</span>
            ${item.charCount > 0 ? `<span>${item.charCount} 字</span>` : ''}
            ${marksHtml || ''}
          </div>
        </div>
        <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="nature-journal"] {
  --stc-radius-shell: 2px;
  --stc-radius-card: 0px;
  --stc-serif: "Georgia", "Cambria", "Noto Serif SC", "Songti SC", serif;
}

#${ROOT_ID}[data-stc-theme="nature-journal"][data-stc-mode="light"] {
  --stc-ink: #1a1a1a;
  --stc-muted: #555555;
  --stc-faint: #767676;
  --stc-accent: #006699;
  --stc-nat-orange: #b74616;
  --stc-nat-crimson: #c41230;
  --stc-shell-bg: #ffffff;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #f9fafb;
  --stc-recessed: #f3f3f3;
  --stc-pill: rgba(26, 26, 26, 0.06);
  --stc-pill-hover: rgba(0, 102, 153, 0.1);
  --stc-line: #d5d5d5;
  --stc-line-strong: #111111;
  --stc-solid: #111111;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(0, 102, 153, 0.14);
  --stc-mark-ink: #004c73;
}

#${ROOT_ID}[data-stc-theme="nature-journal"][data-stc-mode="dark"] {
  --stc-ink: #e8eaed;
  --stc-muted: #9aa0a6;
  --stc-faint: #737980;
  --stc-accent: #58b4e6;
  --stc-nat-orange: #e87a48;
  --stc-nat-crimson: #ff4d6d;
  --stc-shell-bg: #111317;
  --stc-drawer-bg: #14171c;
  --stc-card: #16191f;
  --stc-card-hover: #1d2129;
  --stc-recessed: #1c2028;
  --stc-pill: rgba(232, 234, 237, 0.08);
  --stc-pill-hover: rgba(88, 180, 230, 0.16);
  --stc-line: #2a2f38;
  --stc-line-strong: #e8eaed;
  --stc-solid: #e8eaed;
  --stc-solid-ink: #111317;
  --stc-mark-bg: rgba(88, 180, 230, 0.22);
  --stc-mark-ink: #bae6fd;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-shell {
  border-top: 3px solid var(--stc-nat-crimson);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-header {
  height: 46px;
  padding: 0 12px 0 16px;
  border-bottom: 2px solid var(--stc-line-strong);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-logo {
  font-family: var(--stc-serif);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-nav {
  display: flex;
  align-items: center;
  gap: 14px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-link {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-family: var(--stc-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-link.is-active {
  color: var(--stc-ink);
  border-bottom-color: var(--stc-nat-crimson);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-acts {
  display: flex;
  align-items: center;
  gap: 1px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-search-box,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-tab-pill,
#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-btn {
  border-radius: 0;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-list {
  padding: 2px 16px 14px;
  gap: 0;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row {
  border: none;
  border-bottom: 1px solid var(--stc-line);
  border-radius: 0;
  padding: 13px 2px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row.is-current {
  box-shadow: inset 3px 0 0 var(--stc-nat-orange);
  padding-left: 10px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--stc-sans);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 3px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-subj {
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-oa {
  color: var(--stc-nat-orange);
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row-title {
  font-family: var(--stc-serif);
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.38;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-row:hover .stc-row-title {
  color: var(--stc-accent);
  text-decoration: underline;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-family: var(--stc-sans);
  font-size: 11.5px;
  color: var(--stc-faint);
  margin-top: 5px;
}

#${ROOT_ID}[data-stc-theme="nature-journal"] .stc-nat-author {
  color: var(--stc-muted);
}
`,
});

// === src/themes/pica-comic.js ===
// Theme: Pica Comic — Vibrant Pink Bar & 2-Column Manga Episode Button Grid

themeEngine.register({
  id: 'pica-comic',
  name: 'Pica Comic',
  swatch: ['#f27aa9', '#e85c93'],
  gridLayout: 2,
  renderHeader: ({ isSearchOpen }) => `
    <div class="stc-pica-bar">
      <span class="stc-pica-title"><i class="fa-solid fa-heart"></i> PICA</span>
      <div class="stc-pica-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderSubbar: ({ prefs, totalItems }) => `
    <div class="stc-pica-sub">
      <button type="button" class="stc-pica-pill ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">正篇 · ${totalItems}</button>
      <button type="button" class="stc-pica-pill ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">全话</button>
      <button type="button" class="stc-pica-pill" data-tool="sort">${prefs.sortOrder === 'asc' ? '最新' : '最早'}</button>
    </div>
  `,
  renderRow: ({ item, itemIdx, orderNum, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, marksHtml }) => `
    <div class="stc-pica-tile">
      <div class="stc-pica-tile-top">
        <span class="stc-check">${checkInner}</span>
        <span class="stc-pica-ep ${isCurrent ? 'is-cur' : ''}">第 ${orderNum} 话</span>
        <span class="stc-pica-fl">${floorLabel}</span>
        ${marksHtml || ''}
        <button type="button" class="stc-row-more stc-pica-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
      </div>
      <div class="stc-pica-tile-title">${titleHtml}</div>
      <div class="stc-pica-tile-foot">
        <span>${item.charCount} 字</span>
        ${isCurrent ? '<span class="stc-pica-cur">追更中</span>' : ''}
      </div>
    </div>
    ${snippetsHtml}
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
  --stc-pill: rgba(237, 108, 158, 0.12);
  --stc-pill-hover: rgba(237, 108, 158, 0.22);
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
  --stc-pill: rgba(255, 126, 179, 0.14);
  --stc-pill-hover: rgba(255, 126, 179, 0.24);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 126, 179, 0.44);
  --stc-solid: #ff7eb3;
  --stc-solid-ink: #1a1118;
  --stc-mark-bg: rgba(255, 126, 179, 0.24);
  --stc-mark-ink: #ffd1e5;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-header {
  padding: 0 14px;
  height: 46px;
  background: linear-gradient(90deg, #f27aa9 0%, #e85c93 100%);
  border-bottom: none;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-title {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.06em;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-acts {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-acts .stc-icon-btn {
  color: #ffffff;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-pill {
  appearance: none;
  border: 1px solid var(--stc-line);
  border-left: 3px solid var(--stc-accent);
  background: var(--stc-card);
  color: var(--stc-muted);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-pill.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-top {
  display: flex;
  align-items: center;
  gap: 5px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-ep {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--stc-accent);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-fl {
  font-family: var(--stc-mono);
  font-size: 10.5px;
  color: var(--stc-faint);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-more {
  margin-left: auto;
  width: 22px;
  height: 22px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--stc-ink);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-cur {
  color: var(--stc-accent);
  font-weight: 700;
}
`,
});

// === src/themes/ph-hub.js ===
// Theme: ChatHub (PH) — Spacious Pitch-Black Bar & Real 2-Column 16:9 Video Thumbnail Grid

themeEngine.register({
  id: 'ph-hub',
  name: 'ChatHub',
  swatch: ['#111111', '#ff9000'],
  gridLayout: 2,
  renderHeader: ({ isSearchOpen }) => `
    <div class="stc-ph-bar">
      <span class="stc-ph-logo">Chat<span class="stc-ph-hub">Hub</span></span>
      <div class="stc-ph-acts">
        <button type="button" class="stc-icon-btn ${isSearchOpen ? 'is-active' : ''}" data-act="toggle-search" title="搜索"><i class="fa-solid fa-magnifying-glass"></i></button>
        <button type="button" class="stc-icon-btn" data-act="toggle-batch" title="多选"><i class="fa-solid fa-list-check"></i></button>
        <button type="button" class="stc-icon-btn" data-tool="settings" title="设置"><i class="fa-solid fa-sliders"></i></button>
        <button type="button" class="stc-icon-btn" data-act="close" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  `,
  renderSubbar: ({ prefs, totalItems }) => `
    <div class="stc-ph-cats">
      <button type="button" class="stc-ph-cat ${prefs.viewMode !== 'floors' ? 'is-active' : ''}" data-view="catalog">视频 · ${totalItems}</button>
      <button type="button" class="stc-ph-cat ${prefs.viewMode === 'floors' ? 'is-active' : ''}" data-view="floors">播放列表</button>
      <button type="button" class="stc-ph-cat" data-tool="sort">${prefs.sortOrder === 'asc' ? '最新' : '最早'}</button>
    </div>
  `,
  renderRow: ({ item, itemIdx, floorLabel, titleHtml, checkInner, isCurrent, snippetsHtml, charMeta, marksHtml }) => {
    const isUser = item.role === 'user';
    const thumbSrc = item.avatarUrl || (isUser ? charMeta?.userAvatarUrl : charMeta?.avatarUrl) || '';
    const thumbImg = thumbSrc
      ? `<img class="stc-ph-cover" src="${escapeHtml(thumbSrc)}" alt="" />`
      : '';
    return `
      <div class="stc-ph-card">
        <div class="stc-ph-stage">
          ${thumbImg}
          <span class="stc-check stc-ph-check">${checkInner}</span>
          <span class="stc-ph-dur">HD · ${floorLabel}</span>
          ${marksHtml ? `<span class="stc-ph-marks">${marksHtml}</span>` : ''}
          ${isCurrent ? '<span class="stc-ph-prog"></span>' : ''}
        </div>
        <div class="stc-ph-info">
          <div class="stc-ph-title">${titleHtml}</div>
          <div class="stc-ph-meta">
            <span>${item.charCount} 观看</span>
            ${isCurrent ? '<span class="stc-ph-live">播放中</span>' : ''}
            <button type="button" class="stc-row-more stc-ph-more" data-more-idx="${itemIdx}" aria-label="操作"><i class="fa-solid fa-ellipsis"></i></button>
          </div>
        </div>
      </div>
      ${snippetsHtml}
    `;
  },
  css: `
#${ROOT_ID}[data-stc-theme="ph-hub"] {
  --stc-accent: #ff9000;
  --stc-solid: #ff9000;
  --stc-solid-ink: #000000;
  --stc-radius-shell: 12px;
  --stc-radius-card: 8px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="dark"] {
  --stc-ink: #f5f5f5;
  --stc-muted: #9e9e9e;
  --stc-faint: #666666;
  --stc-shell-bg: #0b0b0b;
  --stc-drawer-bg: #111111;
  --stc-card: #161616;
  --stc-card-hover: #202020;
  --stc-recessed: #1c1c1c;
  --stc-pill: rgba(255, 255, 255, 0.08);
  --stc-pill-hover: rgba(255, 144, 0, 0.2);
  --stc-line: rgba(255, 255, 255, 0.08);
  --stc-line-strong: rgba(255, 144, 0, 0.45);
  --stc-mark-bg: rgba(255, 144, 0, 0.28);
  --stc-mark-ink: #ffd08a;
}

#${ROOT_ID}[data-stc-theme="ph-hub"][data-stc-mode="light"] {
  --stc-ink: #141414;
  --stc-muted: #555555;
  --stc-faint: #7a7a7a;
  --stc-shell-bg: #f5f4f0;
  --stc-drawer-bg: #ffffff;
  --stc-card: #ffffff;
  --stc-card-hover: #fffaf2;
  --stc-recessed: #ebe9e4;
  --stc-pill: rgba(20, 20, 20, 0.06);
  --stc-pill-hover: rgba(255, 144, 0, 0.16);
  --stc-line: rgba(20, 20, 20, 0.1);
  --stc-line-strong: rgba(255, 144, 0, 0.55);
  --stc-mark-bg: rgba(255, 144, 0, 0.24);
  --stc-mark-ink: #9e5600;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-header {
  padding: 0 14px;
  height: 46px;
  background: #000000;
  border-bottom: 1px solid rgba(255, 144, 0, 0.35);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-bar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-logo {
  font-size: 16px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.02em;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-hub {
  display: inline-block;
  margin-left: 2px;
  padding: 1px 5px;
  border-radius: 4px;
  background: #ff9000;
  color: #000000;
  font-weight: 900;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-acts {
  display: flex;
  align-items: center;
  gap: 2px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-acts .stc-icon-btn {
  color: #f0f0f0;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cats {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cat {
  appearance: none;
  border: 1px solid var(--stc-line);
  background: var(--stc-recessed);
  color: var(--stc-muted);
  border-radius: 5px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cat.is-active {
  background: #ff9000;
  color: #000000;
  border-color: #ff9000;
}

#${ROOT_ID}[data-stc-theme="ph-hub"]:not([data-stc-density="compact"]) .stc-row {
  padding: 0;
  overflow: hidden;
  border-radius: 8px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-card {
  display: block;
  width: 100%;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-stage {
  position: relative;
  width: 100%;
  height: 0;
  padding-top: 56.25%;
  background: #1a1a1a;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
  opacity: 0.78;
  display: block;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-check {
  position: absolute;
  top: 6px;
  left: 6px;
  background: rgba(0, 0, 0, 0.6);
  border-color: rgba(255, 255, 255, 0.7);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-dur {
  position: absolute;
  right: 6px;
  bottom: 6px;
  padding: 2px 5px;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.85);
  color: #ffffff;
  font-family: var(--stc-mono);
  font-size: 10.5px;
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-prog {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: #ff9000;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-info {
  padding: 8px 9px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--stc-ink);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-live {
  color: #ff9000;
  font-weight: 700;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-more {
  margin-left: auto;
  width: 22px;
  height: 22px;
}
`,
});

// === src/core/tt-bridge.js ===
// Optional TauriTavern (TT) bridge: native Store persistence & Rust full-text search
// Silently degrades to standard SillyTavern when __TAURITAVERN__ is absent.

const TT_MULU_NS = 'twt-mulu';
const TT_MULU_KEY = 'mulu-meta';

const _ttCache = {
  chatId: null,
  meta: null,
  version: 0,
  inflight: null,
};

async function getTTHandle() {
  try {
    const tt = host.__TAURITAVERN__ || window.__TAURITAVERN__ || host.top?.__TAURITAVERN__;
    if (!tt) return null;
    if (tt.ready) await tt.ready;
    else if (tt.__TAURITAVERN_MAIN_READY__) await tt.__TAURITAVERN_MAIN_READY__;
    return tt.api?.chat?.current?.handle?.() ?? null;
  } catch {
    return null;
  }
}

function getCachedTTMeta(chatId) {
  if (!chatId || _ttCache.chatId !== chatId) return null;
  return _ttCache.meta;
}

function getTTMetaVersion() {
  return _ttCache.version;
}

function invalidateTTCache() {
  _ttCache.chatId = null;
  _ttCache.meta = null;
  _ttCache.inflight = null;
  _ttCache.version += 1;
}

async function syncTTMeta(chatId) {
  if (!chatId) return null;
  if (_ttCache.chatId === chatId && _ttCache.meta) return _ttCache.meta;
  if (_ttCache.inflight && _ttCache.chatId === chatId) return _ttCache.inflight;

  _ttCache.chatId = chatId;
  _ttCache.inflight = (async () => {
    const handle = await getTTHandle();
    if (!handle || !handle.store) return null;
    try {
      const keys = await handle.store.listKeys({ namespace: TT_MULU_NS });
      let data = { tabs: {}, titles: {} };
      if (Array.isArray(keys) && keys.includes(TT_MULU_KEY)) {
        const loaded = await handle.store.getJson({ namespace: TT_MULU_NS, key: TT_MULU_KEY });
        if (loaded && typeof loaded === 'object') {
          data = {
            tabs: loaded.tabs && typeof loaded.tabs === 'object' ? loaded.tabs : {},
            titles: loaded.titles && typeof loaded.titles === 'object' ? loaded.titles : {},
          };
        }
      }
      if (_ttCache.chatId === chatId) {
        _ttCache.meta = data;
        _ttCache.version += 1;
      }
      return data;
    } catch (e) {
      console.warn('[ST-Catalog] TT store read failed:', e);
      return null;
    } finally {
      _ttCache.inflight = null;
    }
  })();

  return _ttCache.inflight;
}

async function saveTTMeta(chatId, data) {
  const handle = await getTTHandle();
  if (!handle || !handle.store) return false;
  try {
    await handle.store.setJson({ namespace: TT_MULU_NS, key: TT_MULU_KEY, value: data });
    _ttCache.chatId = chatId;
    _ttCache.meta = data;
    _ttCache.version += 1;
    return true;
  } catch (e) {
    console.warn('[ST-Catalog] TT store write failed:', e);
    return false;
  }
}

async function setTTTabs(chatId, mesIds, tabName) {
  const handle = await getTTHandle();
  if (!handle || !handle.store) return false;
  const meta = (await syncTTMeta(chatId)) || { tabs: {}, titles: {} };
  meta.tabs = meta.tabs || {};
  for (const id of mesIds) {
    if (!tabName) delete meta.tabs[String(id)];
    else meta.tabs[String(id)] = tabName;
  }
  return saveTTMeta(chatId, meta);
}

async function setTTTitle(chatId, mesId, title) {
  const handle = await getTTHandle();
  if (!handle || !handle.store) return false;
  const meta = (await syncTTMeta(chatId)) || { tabs: {}, titles: {} };
  meta.titles = meta.titles || {};
  if (!title) delete meta.titles[String(mesId)];
  else meta.titles[String(mesId)] = title;
  return saveTTMeta(chatId, meta);
}

// === src/core/parser.js ===
// Cached chat parser: builds catalog chapters & full floor indices with chapter-range mapping

const _parseCache = {
  sig: '',
  data: null,
};

function invalidateParseCache() {
  _parseCache.sig = '';
  _parseCache.data = null;
}

// Hiding/unhiding only flips is_system — nothing about titles, text or counts
// changes, so the parsed index is patched from the chat instead of being thrown
// away and rebuilt.
// The cache is keyed on a signature that only samples the first/last message, so a
// floor hidden *outside* the panel (SillyTavern's own eye icon, another script)
// would leave every row's 已隐藏 tag and the row menu's 隐藏楼层/显示楼层 label stale.
// One O(n) pass over the chat — no strings, no DOM — keeps the cached index honest.
function syncHiddenFlagsFromChat(chat, data) {
  if (!data || !Array.isArray(chat)) return;
  if (!Array.isArray(data.floorItems)) return;
  let changed = false;
  for (let i = 0; i < data.floorItems.length; i++) {
    const it = data.floorItems[i];
    const msg = chat[it.mesId];
    const live = Boolean(msg && (msg.is_system || msg.extra?.is_system));
    if (it.isHidden !== live) {
      it.isHidden = live;
      changed = true;
    }
  }
  if (!changed || !Array.isArray(data.catalogItems)) return;
  for (let i = 0; i < data.catalogItems.length; i++) {
    const it = data.catalogItems[i];
    const msg = chat[it.mesId];
    it.isHidden = Boolean(msg && (msg.is_system || msg.extra?.is_system));
  }
}


function isToolCallMessage(msg) {
  if (!msg) return false;
  if (Array.isArray(msg.extra?.tool_invocations) && msg.extra.tool_invocations.length > 0) return true;
  if (msg.extra?.type === 'toolCall' || msg.extra?.isSmallSys === true) return true;
  if (typeof msg.mes === 'string' && (msg.mes.includes('<details><summary>Tool calls:') || msg.mes.includes('Tool calls:'))) {
    return true;
  }
  return false;
}

function getToolNames(msg) {
  if (!msg) return '';
  if (Array.isArray(msg.extra?.tool_invocations) && msg.extra.tool_invocations.length > 0) {
    const names = msg.extra.tool_invocations.map((t) => t.displayName || t.name || '').filter(Boolean);
    if (names.length > 0) return names.join(', ');
  }
  if (typeof msg.mes === 'string') {
    const m1 = msg.mes.match(/<summary>Tool calls:\s*([^<]+)<\/summary>/i);
    if (m1 && m1[1]) return m1[1].trim();
    const m2 = msg.mes.match(/Tool calls:\s*([^\r\n]+)/i);
    if (m2 && m2[1]) return m2[1].trim();
  }
  return '';
}

function cleanMessageText(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/[#*_`~[\](){}\-+!>]/g, ' ')
    .replace(/\r\n/g, '\n')
    .trim();
}

function collectVisibleText(node, out) {
  const type = node.nodeType;
  if (type === 3) {
    if (node.nodeValue) out.push(node.nodeValue);
    return;
  }
  if (type !== 1) return;
  const tag = node.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') return;
  if (node.hidden) return;
  if (tag === 'DETAILS' && !node.open) return;
  const st = node.style;
  if (st && (st.display === 'none' || st.visibility === 'hidden')) return;
  for (let child = node.firstChild; child; child = child.nextSibling) {
    collectVisibleText(child, out);
  }
}

const _domTextCache = { key: '', map: null };

// Walking every rendered message's text nodes is the single most expensive step of a
// full reindex. Hiding/renaming/grouping never touches message text, so a cheap
// content signature lets those rebuilds reuse the previous map.
function _domTextSignature() {
  const chat = getSTContext()?.chat || [];
  let sum = 0;
  let last = 0;
  for (let i = 0; i < chat.length; i++) {
    const mes = chat[i]?.mes;
    const len = typeof mes === 'string' ? mes.length : 0;
    sum += len;
    last = len;
  }
  return `${chat.length}|${sum}|${last}|${doc.querySelectorAll('#chat .mes').length}`;
}

function getVisibleDomTextMap() {
  const key = _domTextSignature();
  if (_domTextCache.map && _domTextCache.key === key) return _domTextCache.map;

  const map = new Map();
  const nodes = doc.querySelectorAll('#chat .mes');
  for (let i = 0; i < nodes.length; i++) {
    const mesEl = nodes[i];
    const id = parseInt(mesEl.getAttribute('mesid'), 10);
    if (Number.isNaN(id)) continue;
    const mesText = mesEl.querySelector('.mes_text');
    if (!mesText) continue;
    const parts = [];
    collectVisibleText(mesText, parts);
    map.set(id, parts.join(' ').replace(/\s+/g, ' ').trim());
  }
  _domTextCache.key = key;
  _domTextCache.map = map;
  return map;
}

function compileTagMatchers(prefs) {
  const excludeTags = parseTagList(prefs?.wordCountExcludeTags);
  const includeTags = parseTagList(prefs?.wordCountIncludeTags);
  return {
    excludePairs: excludeTags.map((tag) => ({
      paired: new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi'),
      unclosed: new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*$`, 'gi'),
    })),
    includePairs: includeTags.map((tag) => new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi')),
  };
}

function getSearchableText(raw, ignoreHidden, tagMatchers, domTextMap, mesId) {
  if (!ignoreHidden) return cleanMessageText(raw);
  if (domTextMap && domTextMap.has(mesId)) {
    return domTextMap.get(mesId);
  }
  if (!raw) return '';
  let working = String(raw)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ');
  for (let i = 0; i < tagMatchers.excludePairs.length; i++) {
    const { paired, unclosed } = tagMatchers.excludePairs[i];
    working = working.replace(paired, ' ').replace(unclosed, ' ');
  }
  return cleanMessageText(working);
}

function singleLineText(text) {
  return String(text || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
}

// A reparse re-derives the same strings for every message that did not change.
// Keying the memos by the text itself (V8 caches the string hash) turns those
// rewrites into map lookups; both maps are capped so they cannot grow forever.
const DERIVE_CACHE_MAX = 4000;
const _flatCache = new Map();
const _charCacheRoot = new Map();

function flatTextCached(text) {
  if (!text) return '';
  let value = _flatCache.get(text);
  if (value === undefined) {
    value = singleLineText(text);
    if (_flatCache.size >= DERIVE_CACHE_MAX) _flatCache.clear();
    _flatCache.set(text, value);
  }
  return value;
}

function charCountCached(raw, settingsKey, prefs, tagMatchers) {
  let bucket = _charCacheRoot.get(settingsKey);
  if (!bucket) {
    bucket = new Map();
    _charCacheRoot.set(settingsKey, bucket);
  }
  let value = bucket.get(raw);
  if (value === undefined) {
    value = countEffectiveChars(raw, prefs, tagMatchers);
    if (bucket.size >= DERIVE_CACHE_MAX) bucket.clear();
    bucket.set(raw, value);
  }
  return value;
}

function toChineseNumber(num) {
  const n = Math.floor(Number(num));
  if (!Number.isFinite(n) || n <= 0) return String(num);
  if (n >= 10000) return String(n);
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const units = ['', '十', '百', '千'];
  const str = String(n);
  let out = '';
  let zeroPending = false;
  for (let i = 0; i < str.length; i++) {
    const d = Number(str[i]);
    const pos = str.length - 1 - i;
    if (d === 0) {
      zeroPending = true;
    } else {
      if (zeroPending) {
        out += '零';
        zeroPending = false;
      }
      if (!(d === 1 && pos === 1 && out === '')) {
        out += digits[d];
      }
      out += units[pos];
    }
  }
  return out || '零';
}

function formatChapterPrefix(style, chapterIndex, rawTitle) {
  if (!style || style === 'none' || !chapterIndex || chapterIndex < 1) return '';
  // Avoid duplicating if the title already begins with a chapter ordinal
  if (/^\s*(第[零一二三四五六七八九十百千万0-9]+[章节回卷集篇]|chapter\s+\d+)/i.test(rawTitle || '')) {
    return '';
  }
  if (style === 'zh-num') return `第${chapterIndex}章 `;
  if (style === 'zh-cn') return `第${toChineseNumber(chapterIndex)}章 `;
  if (style === 'en-num') return `Chapter ${chapterIndex} `;
  if (style === 'num-dot') return `${String(chapterIndex).padStart(2, '0')}. `;
  if (style === 'zh-dun') return `${toChineseNumber(chapterIndex)}、`;
  return '';
}

function parseTagList(str) {
  return String(str || '')
    .split(/[,，\s;；]+/)
    .map((s) => s.replace(/[<>\/]/g, '').trim())
    .filter((s) => /^[a-zA-Z0-9_-]+$/.test(s));
}

function countEffectiveChars(raw, prefs, tagMatchers) {
  if (!raw) return 0;
  const source = String(raw);
  if (prefs?.wordCountMode === 'raw') {
    return source.replace(/\s+/g, '').length;
  }

  let working = source;

  // Optional include-only tags: extract only content inside specified tags
  if (tagMatchers.includePairs.length > 0) {
    const chunks = [];
    for (let i = 0; i < tagMatchers.includePairs.length; i++) {
      const re = tagMatchers.includePairs[i];
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(source)) !== null) {
        if (m[1]) chunks.push(m[1]);
      }
    }
    working = chunks.join('\n');
  }

  // Strip comments, style, script
  working = working
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ');

  // Strip excluded paired tags (and unclosed trailing blocks)
  for (let i = 0; i < tagMatchers.excludePairs.length; i++) {
    const { paired, unclosed } = tagMatchers.excludePairs[i];
    working = working.replace(paired, ' ').replace(unclosed, ' ');
  }

  // Strip remaining HTML tags, markdown syntax, and whitespace
  working = working
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/[#*_`~>\[\]]/g, '')
    .replace(/\s+/g, '');

  return working.length;
}

function compileUserRegex(pattern) {
  if (!pattern || !pattern.trim()) return null;
  try {
    return new RegExp(pattern.trim(), 'm');
  } catch {
    return null;
  }
}

function extractTitleByRegex(cleanText, rawText, regex) {
  if (!regex) return null;
  // Match rawText first so markdown headings like `## 第一章` work reliably, fallback to cleanText
  const mRaw = rawText ? rawText.match(regex) : null;
  if (mRaw) {
    const val = (mRaw[1] || mRaw[0] || '').trim();
    if (val) return singleLineText(val.replace(/<\/?[^>]+(>|$)/g, ''));
  }
  const mClean = cleanText ? cleanText.match(regex) : null;
  if (mClean) {
    const val = (mClean[1] || mClean[0] || '').trim();
    if (val) return singleLineText(val);
  }
  return null;
}

function computeChatSignature(ctx, prefs) {
  const chat = ctx?.chat || [];
  const len = chat.length;
  const last = len > 0 ? chat[len - 1] : null;
  const first = len > 0 ? chat[0] : null;
  const lastTag = last ? `${(last.mes || '').length}:${last.is_system ? 1 : 0}:${last.extra?.twtMuluTitle || ''}:${last.extra?.twtMuluTab || ''}` : '';
  const firstTag = first ? `${(first.mes || '').length}:${first.is_system ? 1 : 0}` : '';
  return [
    ctx?.chatId || 'default',
    len,
    firstTag,
    lastTag,
    prefs.customRegex || '',
    prefs.toolCallMode || 'hide',
    prefs.wordCountMode || 'clean',
    prefs.wordCountExcludeTags || '',
    prefs.wordCountIncludeTags || '',
    prefs.ignoreHiddenContent !== false ? 1 : 0,
    // Cheap O(1) stand-in for "how many floor nodes exist": a full querySelectorAll
    // ran on every render just to invalidate a cache.
    doc.getElementById('chat')?.children.length || 0,
    getTTMetaVersion(),
  ].join('|');
}

function buildChatIndex(ctx, prefs, force = false) {
  const chat = ctx?.chat || [];
  const sig = computeChatSignature(ctx, prefs);
  if (!force && _parseCache.data && _parseCache.sig === sig) {
    syncHiddenFlagsFromChat(chat, _parseCache.data);
    return _parseCache.data;
  }

  const chatId = String(ctx?.chatId || 'default');
  const ttMeta = getCachedTTMeta(chatId);
  const regex = compileUserRegex(prefs.customRegex);
  const hasRegex = Boolean(prefs.customRegex && prefs.customRegex.trim());
  const toolCallMode = prefs.toolCallMode || 'hide';
  const ignoreHidden = prefs.ignoreHiddenContent !== false;
  const tagMatchers = compileTagMatchers(prefs);

  const tabsSet = new Set(store.getChatTabs(chatId));
  const domTextMap = ignoreHidden ? getVisibleDomTextMap() : null;
  const floorItems = [];
  const floorByMesId = new Array(chat.length);
  const catalogItems = [];
  const countKey = `${prefs.wordCountMode || 'clean'}|${prefs.wordCountExcludeTags || ''}|${prefs.wordCountIncludeTags || ''}`;

  for (let i = 0; i < chat.length; i++) {
    const msg = chat[i];
    if (!msg) continue;

    const isUser = Boolean(msg.is_user);
    const isHidden = Boolean(msg.is_system || msg.extra?.is_system);
    const isTool = isToolCallMessage(msg);
    const tab = (ttMeta?.tabs?.[String(i)] ?? msg.extra?.twtMuluTab) || '';
    if (tab) tabsSet.add(tab);

    const rawText = typeof msg.mes === 'string' ? msg.mes : '';
    const visibleText = getSearchableText(rawText, ignoreHidden, tagMatchers, domTextMap, i);
    const flatText = flatTextCached(visibleText);
    const ttTitle = ttMeta?.titles?.[String(i)];
    const customTitle = ttTitle ? singleLineText(ttTitle) : (msg.extra?.twtMuluTitle ? singleLineText(msg.extra.twtMuluTitle) : '');
    const name = msg.name || (isUser ? '用户' : '角色');
    const charCount = charCountCached(rawText, countKey, prefs, tagMatchers);

    const floorEntry = {
      kind: 'floor',
      mesId: i,
      endMesId: i,
      chapterStartId: i,
      chapterEndId: i,
      role: isTool ? 'tool' : (isUser ? 'user' : 'ai'),
      name,
      title: customTitle || (flatText ? flatText.slice(0, 72) : '空消息'),
      preview: flatText.slice(0, 120),
      fullText: visibleText,
      isHidden,
      isToolCall: isTool,
      hasCustomTitle: Boolean(customTitle),
      tab,
      charCount,
      avatarUrl: typeof msg.force_avatar === 'string' ? msg.force_avatar : '',
    };
    floorItems.push(floorEntry);
    floorByMesId[i] = floorEntry;
  }

  // Build catalog items (AI messages + optional tool calls)
  let chapterSeq = 0;
  for (let i = 0; i < chat.length; i++) {
    const msg = chat[i];
    if (!msg || msg.is_user) continue;

    const isTool = isToolCallMessage(msg);
    const isHidden = Boolean(msg.is_system || msg.extra?.is_system);
    const tab = (ttMeta?.tabs?.[String(i)] ?? msg.extra?.twtMuluTab) || '';

    if (isTool) {
      if (toolCallMode === 'hide') continue;
      if (toolCallMode === 'merge') {
        let j = i;
        const namesList = [];
        while (j < chat.length && isToolCallMessage(chat[j])) {
          const tn = getToolNames(chat[j]);
          if (tn) namesList.push(tn);
          j++;
        }
        const count = j - i;
        const endId = j - 1;
        const uniq = Array.from(new Set(namesList.flatMap((s) => s.split(',').map((x) => x.trim())))).filter(Boolean);
        const title = uniq.length > 0 ? `工具 · ${uniq.join(', ')}` : '工具调用';
        catalogItems.push({
          kind: 'catalog',
          mesId: i,
          endMesId: endId,
          chapterStartId: i,
          chapterEndId: endId,
          role: 'tool',
          name: msg.name || '工具',
          title,
          preview: count > 1 ? `共 ${count} 条调用` : title,
          fullText: title,
          searchText: `${i} ${endId} ${title}`.toLowerCase(),
          isHidden,
          isToolCall: true,
          toolCount: count,
          hasCustomTitle: false,
          tab,
          charCount: 0,
        });
        i = endId;
        continue;
      }
      // toolCallMode === 'show'
      const tn = getToolNames(msg);
      const title = tn ? `工具 · ${tn}` : '工具调用';
      const cleanText = cleanMessageText(msg.mes || '');
      catalogItems.push({
        kind: 'catalog',
        mesId: i,
        endMesId: i,
        chapterStartId: i,
        chapterEndId: i,
        role: 'tool',
        name: msg.name || '工具',
        title,
        preview: singleLineText(cleanText).slice(0, 100) || title,
        fullText: cleanText || title,
        searchText: `${i} ${title} ${cleanText}`.toLowerCase(),
        isHidden,
        isToolCall: true,
        toolCount: 1,
        hasCustomTitle: false,
        tab,
        charCount: cleanText.length,
      });
      continue;
    }

    const rawText = typeof msg.mes === 'string' ? msg.mes : '';
    const cachedFloor = floorByMesId[i];
    const visibleText = cachedFloor ? cachedFloor.fullText : getSearchableText(rawText, ignoreHidden, tagMatchers, domTextMap, i);
    const flatVisible = flatTextCached(visibleText);
    const ttTitle = ttMeta?.titles?.[String(i)];
    const customTitle = ttTitle ? singleLineText(ttTitle) : (msg.extra?.twtMuluTitle ? singleLineText(msg.extra.twtMuluTitle) : '');

    let displayTitle = '';
    if (customTitle) {
      displayTitle = customTitle;
    } else if (hasRegex) {
      if (!regex) continue;
      const cleanText = cleanMessageText(rawText);
      const matched = extractTitleByRegex(cleanText, rawText, regex);
      if (!matched) continue;
      displayTitle = matched;
    } else {
      displayTitle = flatVisible ? flatVisible.slice(0, 80) : '空消息';
    }

    const name = msg.name || '角色';
    chapterSeq += 1;
    catalogItems.push({
      kind: 'catalog',
      chapterIndex: chapterSeq,
      mesId: i,
      endMesId: i,
      chapterStartId: i,
      chapterEndId: i,
      role: 'ai',
      name,
      title: displayTitle,
      preview: cachedFloor ? cachedFloor.preview : flatVisible.slice(0, 120),
      fullText: visibleText,
      isHidden,
      isToolCall: false,
      toolCount: 0,
      hasCustomTitle: Boolean(customTitle),
      tab,
      charCount: cachedFloor ? cachedFloor.charCount : charCountCached(rawText, countKey, prefs, tagMatchers),
    });
  }

  // Compute chapter floor ranges: from this chapter's mesId up to just before the next non-tool chapter
  const chapterAnchors = catalogItems.filter((it) => !it.isToolCall);
  for (let idx = 0; idx < chapterAnchors.length; idx++) {
    const cur = chapterAnchors[idx];
    const next = chapterAnchors[idx + 1];
    cur.chapterStartId = cur.mesId;
    cur.chapterEndId = next ? Math.max(cur.mesId, next.mesId - 1) : Math.max(cur.mesId, chat.length - 1);
  }

  const result = {
    chatId,
    totalFloors: chat.length,
    tabs: Array.from(tabsSet),
    catalogItems,
    floorItems,
    regexValid: !hasRegex || Boolean(regex),
  };

  _parseCache.sig = sig;
  _parseCache.data = result;
  return result;
}

// === src/core/search.js ===
// Fast search filter & contextual snippet highlighter

function extractSnippets(text, query, maxSnippets = 3) {
  const hits = [];
  if (!text || !query) return hits;

  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const qLen = lowerQuery.length;
  let pos = 0;

  while (pos < lowerText.length && hits.length < maxSnippets) {
    const found = lowerText.indexOf(lowerQuery, pos);
    if (found === -1) break;

    const start = Math.max(0, found - 22);
    const end = Math.min(text.length, found + qLen + 28);
    let snippet = text.slice(start, end).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ');
    if (start > 0) snippet = '…' + snippet;
    if (end < text.length) snippet = snippet + '…';

    hits.push({
      charIndex: found,
      snippet,
    });

    pos = found + Math.max(qLen, 1);
  }

  return hits;
}

function highlightQueryHtml(text, query) {
  if (!query) return escapeHtml(text);
  const safe = escapeHtml(text);
  const re = new RegExp(escapeRegExp(escapeHtml(query)), 'gi');
  return safe.replace(re, (m) => `<mark class="stc-mark">${m}</mark>`);
}

// Search text is the lowercased whole message — building it for every floor on
// every reindex was pure waste until someone actually types a query.
function ensureSearchText(items) {
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.searchText !== undefined) continue;
    const title = it.hasCustomTitle ? it.title : '';
    it.searchText = `${it.mesId} ${it.name || ''} ${title} ${it.fullText || ''}`.toLowerCase();
  }
}

function filterItems(items, { query, activeTab, floorFilter, sortOrder, bookmarkOnly, predicate }) {
  const q = (query || '').trim().toLowerCase();
  const out = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    if (predicate && !predicate(item)) continue;

    // Bookmark-only mode (orthogonal to tabs/floors)
    if (bookmarkOnly && !item.__bookmarked) continue;

    // Tab filter (catalog mode)
    if (activeTab && activeTab !== '__all__') {
      if (activeTab === '__uncat__') {
        if (item.tab) continue;
      } else if (item.tab !== activeTab) {
        continue;
      }
    }

    // Role / visibility filter (floors mode)
    if (floorFilter && floorFilter !== 'all') {
      if (floorFilter === 'hidden' && !item.isHidden) continue;
      if (floorFilter === 'ai' && item.role !== 'ai') continue;
      if (floorFilter === 'user' && item.role !== 'user') continue;
    }

    // Search filter
    if (q) {
      if (!(item.searchText || '').includes(q)) continue;
    }

    out.push(item);
  }

  if (sortOrder === 'desc') {
    out.sort((a, b) => b.mesId - a.mesId);
  } else {
    out.sort((a, b) => a.mesId - b.mesId);
  }

  return out;
}

// === src/core/bookmarks.js ===
// Per-chat floor bookmarks & reading progress — prefs-backed, never touches chat records

function _stcChatKey(chatId) {
  return String(chatId || 'default');
}

function getChatBookmarks(chatId) {
  const all = store.get().chatBookmarks || {};
  const list = all[_stcChatKey(chatId)];
  return Array.isArray(list) ? list : [];
}

function getBookmarkMap(chatId) {
  const map = new Map();
  const list = getChatBookmarks(chatId);
  for (let i = 0; i < list.length; i++) {
    const entry = list[i];
    if (!entry || entry.mesId == null) continue;
    const id = Number(entry.mesId);
    if (!Number.isNaN(id)) map.set(id, entry);
  }
  return map;
}

function setChatBookmarks(chatId, list) {
  const key = _stcChatKey(chatId);
  const next = Object.assign({}, store.get().chatBookmarks || {});
  if (Array.isArray(list) && list.length > 0) next[key] = list;
  else delete next[key];
  store.update({ chatBookmarks: next });
}

function isChatBookmarked(chatId, mesId) {
  const id = Number(mesId);
  if (Number.isNaN(id)) return false;
  return getChatBookmarks(chatId).some((e) => Number(e.mesId) === id);
}

// Returns true when the floor ended up bookmarked, false when it was removed.
function toggleChatBookmark(chatId, mesId, note) {
  const id = Number(mesId);
  if (Number.isNaN(id)) return false;
  const list = getChatBookmarks(chatId);
  const idx = list.findIndex((e) => Number(e.mesId) === id);
  if (idx >= 0) {
    list.splice(idx, 1);
    setChatBookmarks(chatId, list);
    return false;
  }
  list.push({ mesId: id, note: typeof note === 'string' ? note : '', at: Date.now() });
  setChatBookmarks(chatId, list);
  return true;
}

function setBookmarkNote(chatId, mesId, note) {
  const id = Number(mesId);
  if (Number.isNaN(id)) return false;
  const list = getChatBookmarks(chatId);
  const entry = list.find((e) => Number(e.mesId) === id);
  if (!entry) return false;
  entry.note = typeof note === 'string' ? note.slice(0, 200) : '';
  setChatBookmarks(chatId, list);
  return true;
}

// Deleting floors renumbers every later message, so saved bookmarks must shift with them.
function remapChatBookmarks(chatId, deletedIds) {
  const list = getChatBookmarks(chatId);
  if (!list.length) return;
  const sorted = Array.from(new Set(Array.from(deletedIds, Number).filter((n) => !Number.isNaN(n)))).sort((a, b) => a - b);
  if (!sorted.length) return;
  const kept = [];
  for (let i = 0; i < list.length; i++) {
    const entry = list[i];
    const id = Number(entry.mesId);
    if (Number.isNaN(id) || sorted.includes(id)) continue;
    let shift = 0;
    for (let k = 0; k < sorted.length; k++) if (sorted[k] < id) shift++;
    kept.push(Object.assign({}, entry, { mesId: id - shift }));
  }
  setChatBookmarks(chatId, kept);
}

function getReadingProgress(chatId) {  const all = store.get().readingProgress || {};
  const entry = all[_stcChatKey(chatId)];
  if (!entry || entry.mesId == null) return null;
  const id = Number(entry.mesId);
  if (Number.isNaN(id)) return null;
  return { mesId: id, at: entry.at || 0, pos: entry.pos || null };
}

function setReadingProgress(chatId, mesId) {
  const id = Number(mesId);
  if (Number.isNaN(id) || id < 0) return;
  const key = _stcChatKey(chatId);
  const prev = (store.get().readingProgress || {})[key];
  if (prev && Number(prev.mesId) === id) return;
  const next = Object.assign({}, store.get().readingProgress || {});
  next[key] = { mesId: id, at: Date.now() };
  store.update({ readingProgress: next });
}

// === src/core/floor-flags.js ===
// Floor feature probes (柏宝绘 images / ST-iPhonie voice / third-party extensions)
//
// Two cheap sources, in order:
//   1. message.extra — authoritative, works even for floors SillyTavern has not rendered
//   2. one DOM pass per provider selector — for marks that only exist live
// Providers are pluggable, so a new extension needs no edit here.

const _floorFlagProviders = [];

function registerFloorFlagProvider(provider) {
  if (!provider || !provider.id || (typeof provider.test !== 'function' && typeof provider.bulk !== 'function')) return false;
  if (_floorFlagProviders.some((p) => p.id === provider.id)) return false;
  _floorFlagProviders.push({
    id: provider.id,
    kind: provider.kind || provider.id,
    icon: provider.icon || 'fa-solid fa-circle-dot',
    label: provider.label || '',
    domSelector: provider.domSelector || '',
    bulk: typeof provider.bulk === 'function' ? provider.bulk : null,
    test: typeof provider.test === 'function' ? provider.test : null,
  });
  return true;
}

// 柏宝绘 stores floor images as extra.bbiImage[swipeId][promptHash] = Entry[]
function _bbiHasImages(entry, swipeId) {
  if (!entry || typeof entry !== 'object') return false;
  const bucket = entry[String(swipeId)];
  if (!bucket || typeof bucket !== 'object') return false;
  for (const key in bucket) {
    if (!Object.prototype.hasOwnProperty.call(bucket, key)) continue;
    const list = bucket[key];
    if (Array.isArray(list) && list.length > 0) return true;
  }
  return false;
}

registerFloorFlagProvider({
  id: 'baibai-image',
  kind: 'image',
  icon: 'fa-regular fa-image',
  label: '本楼有柏宝绘生图',
  test: ({ msg }) => {
    const swipeId = Number.isFinite(Number(msg?.swipe_id)) ? Number(msg.swipe_id) : 0;
    return _bbiHasImages(msg?.extra?.bbiImage, swipeId);
  },
});

// ST-Voice (window.STVoice) answers the whole chat from data (including hidden floors).
function stVoiceApi() {
  const top = findExtensionApi('STVoice', 'getVoicedFloors');
  if (top) return { getVoicedFloors: () => top.getVoicedFloors() };
  try {
    const api = host.STVoice || window.STVoice || host.parent?.STVoice || host.top?.STVoice;
    if (api?.story && typeof api.story.voicedFloors === 'function') {
      return { getVoicedFloors: () => api.story.voicedFloors() };
    }
  } catch {}
  return null;
}

let _stVoiceCache = { at: 0, set: null };

function stVoiceSet() {
  const api = stVoiceApi();
  if (!api) return null;
  const now = Date.now();
  if (_stVoiceCache.set && now - _stVoiceCache.at < IPHONI_CACHE_MS) return _stVoiceCache.set;
  try {
    const list = api.getVoicedFloors();
    if (Array.isArray(list)) {
      const set = new Set();
      for (let i = 0; i < list.length; i++) {
        const id = Number(list[i]);
        if (Number.isFinite(id)) set.add(id);
      }
      _stVoiceCache = { at: now, set };
      return set;
    }
  } catch (e) {
    console.warn('[ST-Catalog] STVoice.getVoicedFloors failed:', e);
  }
  return null;
}

registerFloorFlagProvider({
  id: 'st-voice-api',
  kind: 'voice',
  icon: 'fa-solid fa-volume-high',
  label: '本楼有语音',
  bulk: () => stVoiceSet(),
});

registerFloorFlagProvider({
  id: 'st-voice-dom',
  kind: 'voice',
  icon: 'fa-solid fa-volume-high',
  label: '本楼有语音',
  domSelector: '[data-vv-play="1"],[data-vv-sfx]',
  test: ({ hasDom }) => !stVoiceApi() && hasDom === true,
});

// ST-iPhonie 1.0.71+ (apiVersion 5) answers the whole chat from data, hidden floors
// included, so nothing else is needed when it is there. The DOM probe below stays
// for older builds.
function iphoniApi() {
  try {
    const api = host.stIphonie;
    if (api && Number(api.apiVersion) >= 5 && typeof api.getVoicedFloors === 'function') return api;
  } catch {}
  return null;
}

let _iphoniVoiceCache = { at: 0, set: null };
const IPHONI_CACHE_MS = 1200;

// Opening the panel means "give me today's answer": a set cached a second ago may
// predate the floor the user just voiced.
function invalidateIphonieVoiceCache() {
  _iphoniVoiceCache = { at: 0, set: null };
  _stVoiceCache = { at: 0, set: null };
}

function iphoniVoiceSet() {
  const api = iphoniApi();
  if (!api || typeof api.getVoicedFloors !== 'function') return null;
  const now = Date.now();
  if (_iphoniVoiceCache.set && now - _iphoniVoiceCache.at < IPHONI_CACHE_MS) return _iphoniVoiceCache.set;
  try {
    const list = api.getVoicedFloors();
    if (Array.isArray(list)) {
      const set = new Set();
      for (let i = 0; i < list.length; i++) {
        const id = Number(list[i]);
        if (Number.isFinite(id)) set.add(id);
      }
      _iphoniVoiceCache = { at: now, set };
      return set;
    }
  } catch (e) {
    console.warn('[ST-Catalog] stIphonie.getVoicedFloors failed:', e);
  }
  return null;
}

registerFloorFlagProvider({
  id: 'iphone-voice-api',
  kind: 'voice',
  icon: 'fa-solid fa-volume-high',
  label: '本楼有语音',
  bulk: () => iphoniVoiceSet(),
});

registerFloorFlagProvider({
  id: 'iphone-voice',
  kind: 'voice',
  icon: 'fa-solid fa-volume-high',
  label: '本楼有语音',
  domSelector: '[data-sttts-action],[data-sttts-line],[data-sttts-bar]',
  // Older iPhonie only paints marks into the floor DOM.
  test: ({ hasDom }) => !iphoniApi() && hasDom === true,
});

// 段评 (DuanPing 2.2.0+) keeps paragraph comments and answers "which floors have
// them" from data — including floors SillyTavern has not rendered — so the catalog
// just asks, once per scan.
function duanpingApi() {
  try {
    const api = host.__DUANPING__;
    if (api && typeof api.floorsWithComments === 'function') return api;
  } catch {}
  return null;
}

let _dpCache = { at: 0, set: null };
const DP_CACHE_MS = 1200;

function invalidateDuanpingCache() {
  _dpCache = { at: 0, set: null };
}

function duanpingFloorSet() {
  const api = duanpingApi();
  if (!api) return null;
  const now = Date.now();
  if (_dpCache.set && now - _dpCache.at < DP_CACHE_MS) return _dpCache.set;
  try {
    const list = api.floorsWithComments();
    if (Array.isArray(list)) {
      const set = new Set();
      for (let i = 0; i < list.length; i++) {
        const id = Number(list[i]);
        if (Number.isFinite(id)) set.add(id);
      }
      _dpCache = { at: now, set };
      return set;
    }
  } catch (e) {
    console.warn('[ST-Catalog] __DUANPING__.floorsWithComments failed:', e);
  }
  return null;
}

registerFloorFlagProvider({
  id: 'duanping-comments',
  kind: 'comment',
  icon: 'fa-regular fa-comment',
  label: '本楼有段评',
  bulk: () => duanpingFloorSet(),
  // Older DuanPing builds answer one floor at a time.
  test: ({ mesId }) => {
    const api = duanpingApi();
    if (!api || typeof api.hasComments !== 'function') return false;
    try { return api.hasComments(mesId) === true; } catch { return false; }
  },
});

// Comic pages come from two extensions, and a floor counts if either has pages for it:
//
//   ① 柏宝绘 (ST-BaiBai-Image 0.5.9+) — pages drawn into the floor's own tag
//      (`<bbi_image>…<comic>{format:'nai5-comic'}</comic>…</bbi_image>`).
//   ② 相册 (ST-BaiBai-Album) — 画卷 chapters, each bound to one or more floors
//      (`chapter.floors: number[]`), which is how a multi-floor chapter exists at all.
//
// Neither is read from the message ourselves: 柏宝绘's page paths live in
// `extra.bbiImage`, the very slots plain illustrations use, so a second reader would
// double-count them.
function findExtensionApi(globalName, methodName) {
  // Extensions register on their own window. SillyTavern scripts can end up in a
  // sandbox, so look where a global could plausibly live before calling it missing.
  const candidates = [];
  try { candidates.push(host[globalName]); } catch {}
  try { if (host !== window) candidates.push(window[globalName]); } catch {}
  try { candidates.push(host.parent?.[globalName]); } catch {}
  try { candidates.push(host.top?.[globalName]); } catch {}
  for (let i = 0; i < candidates.length; i++) {
    const api = candidates[i];
    if (api && typeof api[methodName] === 'function') return api;
  }
  return null;
}

function baiBaiComicApi() {
  return findExtensionApi('STBaiBaiImage', 'listComicFloors');
}

function albumComicApi() {
  return findExtensionApi('STBaiBaiAlbum', 'scrollWorks');
}

let _albumLoadPromise = null;

// 相册 reads its 画卷 directory only when it is asked to (older builds: when its own UI
// is opened). Newer builds expose `ensureScrollWorks()`, which is idempotent and answers
// "usable now?" — ask it so the marks are there without the user opening 相册 first.
// `false` is a meaningful answer there (drawing in progress / last save failed), so the
// caller decides when to try again; in-flight calls are shared.
function ensureAlbumLoaded() {
  const api = albumComicApi();
  if (!api || typeof api.ensureScrollWorks !== 'function') return null;
  if (_albumLoadPromise) return _albumLoadPromise;
  const pending = Promise.resolve()
    .then(() => api.ensureScrollWorks())
    .then((ok) => ok === true, () => false)
    .then((ok) => {
      _albumLoadPromise = null;
      if (ok) invalidateAlbumComicCache();
      return ok;
    });
  _albumLoadPromise = pending;
  return pending;
}

let _albumCache = { at: 0, set: null, chapters: 0, works: 0, rawWorks: 0 };
// The album answers with a deep copy of the whole 画卷 directory, so it is scanned on
// demand and kept for a while; opening the panel invalidates it, which is when being
// up to date actually matters.
const ALBUM_CACHE_MS = 60000;
// 相册 reads its directory from storage asynchronously, so an empty answer right after
// page load usually means "not loaded yet", not "no comics". Retry soon instead.
const ALBUM_EMPTY_MS = 1000;

function invalidateAlbumComicCache() {
  _albumCache = { at: 0, set: null, chapters: 0, works: 0, rawWorks: 0 };
}

function albumComicFloors() {
  const api = albumComicApi();
  if (!api) return null;
  const now = Date.now();
  const ttl = _albumCache.set && _albumCache.set.size > 0 ? ALBUM_CACHE_MS : ALBUM_EMPTY_MS;
  if (_albumCache.set && now - _albumCache.at < ttl) return _albumCache;
  let works;
  try {
    works = api.scrollWorks();
  } catch (e) {
    console.warn('[ST-Catalog] STBaiBaiAlbum.scrollWorks failed:', e);
    return null;
  }
  const set = new Set();
  let chapters = 0;
  let workCount = 0;
  let chatId = '';
  try { chatId = String(getSTContext()?.chatId || ''); } catch {}
  const list = Array.isArray(works) ? works : [];
  for (let w = 0; w < list.length; w++) {
    const work = list[w];
    if (!work) continue;
    // The directory spans chats; 'local' is where works without a chat binding live.
    const workChat = work.chatId == null ? '' : String(work.chatId);
    if (chatId && workChat && workChat !== chatId && workChat !== 'local') continue;
    workCount += 1;
    const chapterList = Array.isArray(work.chapters) ? work.chapters : [];
    for (let c = 0; c < chapterList.length; c++) {
      const chapter = chapterList[c];
      if (!chapter) continue;
      const floors = Array.isArray(chapter.floors) ? chapter.floors : [];
      if (floors.length === 0) continue;
      // Planned but not drawn yet: no mark until a page exists.
      const active = Array.isArray(chapter.variants)
        ? chapter.variants.find((v) => v && v.id === chapter.activeVariantId)
        : null;
      const pages = (active && Array.isArray(active.pages) ? active.pages.length : 0)
        || (Array.isArray(chapter.pages) ? chapter.pages.length : 0);
      if (pages === 0) continue;
      chapters += 1;
      for (let f = 0; f < floors.length; f++) {
        const id = Number(floors[f]);
        if (Number.isFinite(id)) set.add(id);
      }
    }
  }
  _albumCache = { at: now, set, chapters, works: workCount, rawWorks: list.length };
  return _albumCache;
}

let _comicCache = { at: 0, set: null, bbiRaw: null, bbiScanned: null, bbiChatId: null, bbiVersion: null };
const COMIC_CACHE_MS = 1200;

function invalidateComicCache() {
  _comicCache = { at: 0, set: null, bbiRaw: null, bbiScanned: null, bbiChatId: null, bbiVersion: null };
  invalidateAlbumComicCache();
}

// Union of both sources. `null` means "no source at all", which is different from an
// empty set: only a source that answered may speak for the floor list.
function comicFloorSet() {
  const now = Date.now();
  if (_comicCache.set && now - _comicCache.at < COMIC_CACHE_MS) return _comicCache.set;

  const api = baiBaiComicApi();
  let bbiSet = null;
  let bbiRaw = null;
  let bbiScanned = null;
  let bbiChatId = null;
  let bbiVersion = null;
  if (api) {
    try {
      // 0.5.9 answers { floors, scanned, chatId, pluginVersion }; a bare array works too.
      const result = api.listComicFloors();
      const list = Array.isArray(result) ? result : (Array.isArray(result?.floors) ? result.floors : null);
      if (result && typeof result === 'object' && !Array.isArray(result)) {
        bbiScanned = Number.isFinite(Number(result.scanned)) ? Number(result.scanned) : null;
        bbiChatId = result.chatId == null ? null : String(result.chatId);
        bbiVersion = result.pluginVersion == null ? null : String(result.pluginVersion);
      }
      if (!bbiVersion && api.pluginVersion) bbiVersion = String(api.pluginVersion);
      if (list) {
        bbiRaw = list.length;
        bbiSet = new Set();
        for (let i = 0; i < list.length; i++) {
          const entry = list[i];
          const id = Number(entry && typeof entry === 'object'
            ? (entry.floor ?? entry.mesId ?? entry.index ?? entry.id)
            : entry);
          if (Number.isFinite(id)) bbiSet.add(id);
        }
      }
    } catch (e) {
      console.warn('[ST-Catalog] STBaiBaiImage.listComicFloors failed:', e);
    }
  }

  const album = albumComicFloors();
  if (!api && !album) return null;

  const set = new Set();
  if (bbiSet) for (const id of bbiSet) set.add(id);
  if (album && album.set) for (const id of album.set) set.add(id);

  _comicCache = { at: now, set, bbiRaw, bbiScanned, bbiChatId, bbiVersion };
  return set;
}

// One 目录 row stands for a whole chapter, so there "any floor of the chapter has a
// comic" is the question; the floors view never asks this.
function comicInRange(start, end) {
  const set = comicFloorSet();
  if (!set || set.size === 0) return false;
  for (let id = Number(start); id <= Number(end); id++) {
    if (set.has(id)) return true;
  }
  return false;
}

registerFloorFlagProvider({
  id: 'baibai-comic',
  kind: 'comic',
  // A scroll, not a second picture frame: at badge size `fa-image` and `fa-images` were
  // indistinguishable from the 生图 mark. 画卷 is also what 相册 calls these.
  icon: 'fa-solid fa-scroll',
  label: '本楼有漫画',
  // Bulk only: getComicFloor() deep-copies a floor's pages, so asking it once per
  // floor would be far more expensive than the one whole-chat scan.
  bulk: () => comicFloorSet(),
});


// One query per provider selector; the closest() walk is far cheaper than a
// per-message querySelector loop on long chats. Results are cached briefly because
// extensions decorate floors asynchronously and every render would otherwise rescan.
const _domHitCache = new Map();
const DOM_HIT_TTL_MS = 2000;

function invalidateFloorFlagCache() {
  _domHitCache.clear();
}

function _collectDomHits(selector) {
  if (!selector) return new Set();
  const now = Date.now();
  const cached = _domHitCache.get(selector);
  if (cached && now - cached.at < DOM_HIT_TTL_MS) return cached.hits;

  const hits = new Set();
  const nodes = doc.querySelectorAll(`#chat ${selector}`);
  for (let i = 0; i < nodes.length; i++) {
    const mes = nodes[i].closest('.mes[mesid]');
    if (!mes) continue;
    const id = parseInt(mes.getAttribute('mesid'), 10);
    if (!Number.isNaN(id)) hits.add(id);
  }
  _domHitCache.set(selector, { at: now, hits });
  return hits;
}

/**
 * Map<mesId, { [kind]: provider }> for one chat.
 *
 * `remembered` carries floors we previously observed carrying a DOM-only mark.
 * SillyTavern lazy-loads old messages, so their nodes (and therefore the marks an
 * extension painted into them) simply do not exist yet; without remembering what
 * we have already seen, those floors lose their badge as soon as they scroll out.
 */
function collectFloorFlags(chat, remembered) {
  const out = new Map();
  if (!Array.isArray(chat) || chat.length === 0 || _floorFlagProviders.length === 0) return out;

  // Providers that can answer for the whole chat at once (data-backed APIs) are
  // asked once per scan instead of once per floor.
  const bulkHits = _floorFlagProviders.map((p) => {
    if (!p.bulk) return null;
    try {
      const result = p.bulk(chat);
      return result instanceof Set ? result : null;
    } catch (e) {
      console.warn('[ST-Catalog] bulk flag provider failed:', p.id, e);
      return null;
    }
  });

  // A provider that can answer for the whole chat is authoritative for its kind —
  // remembered DOM facts must not resurrect a badge it says is gone.
  const authoritativeKinds = new Set();
  for (let p = 0; p < _floorFlagProviders.length; p++) {
    if (bulkHits[p]) authoritativeKinds.add(_floorFlagProviders[p].kind);
  }

  // Skip the chat-wide DOM query for kinds already answered by data, and for
  // providers that never look at the DOM.
  const emptyHits = new Set();
  const domHits = _floorFlagProviders.map((p) => {
    if (!p.domSelector) return emptyHits;
    if (authoritativeKinds.has(p.kind)) return emptyHits;
    return _collectDomHits(p.domSelector);
  });

  // A DOM provider whose kind is answered by a bulk provider is superseded: don't
  // even call it per floor (that was an inert but pointless function call ×N).
  const providerActive = _floorFlagProviders.map((p, i) => Boolean(bulkHits[i]) || !authoritativeKinds.has(p.kind));
  const rememberedKinds = remembered || null;

  // Fast path: when every active provider answered for the whole chat, walk the marks
  // instead of the floors. A 3000-floor chat with a handful of comics, comments and
  // images then costs a few dozen iterations rather than 3000 × providers — and this
  // runs on every render and on every late-decoration pass.
  const allBulk = providerActive.every((active, i) => !active || Boolean(bulkHits[i]));
  if (allBulk) {
    for (let p = 0; p < _floorFlagProviders.length; p++) {
      if (!providerActive[p]) continue;
      const bulk = bulkHits[p];
      if (!bulk) continue;
      const provider = _floorFlagProviders[p];
      for (const mesId of bulk) {
        if (!(mesId >= 0) || mesId >= chat.length || !chat[mesId]) continue;
        let flags = out.get(mesId);
        if (!flags) {
          flags = {};
          out.set(mesId, flags);
        }
        flags[provider.kind] = provider;
      }
    }
    return out;
  }

  for (let mesId = 0; mesId < chat.length; mesId++) {
    const msg = chat[mesId];
    if (!msg) continue;
    let flags = null;
    for (let p = 0; p < _floorFlagProviders.length; p++) {
      if (!providerActive[p]) continue;
      const provider = _floorFlagProviders[p];
      const bulk = bulkHits[p];
      let hit = false;
      if (bulk) {
        hit = bulk.has(mesId);
      } else if (provider.test) {
        try {
          hit = Boolean(provider.test({ msg, mesId, hasDom: domHits[p].has(mesId) }));
        } catch {
          hit = false;
        }
      }
      if (!hit && rememberedKinds && !authoritativeKinds.has(provider.kind) && rememberedKinds[provider.kind]?.has(mesId)) {
        hit = true;
      }
      if (hit) {
        if (!flags) flags = {};
        flags[provider.kind] = provider;
      }
    }
    if (flags) out.set(mesId, flags);
  }
  return out;
}

// ——— Remembered marks (per chat) ———
// Only DOM-derived kinds need this; data-backed probes (柏宝绘 extra) already know
// about floors that were never rendered.
function rememberedForChat(chatId) {
  const key = String(chatId || 'default');
  const entry = (store.get().chatFlags || {})[key];
  const out = {};
  if (!entry) return out;
  for (const kind of Array.isArray(entry.kinds) ? entry.kinds : []) {
    if (Array.isArray(entry[kind])) out[kind] = new Set(entry[kind]);
  }
  return out;
}

function rememberFlagsForChat(chatId, flagsMap) {
  if (!flagsMap || flagsMap.size === 0) return false;
  const key = String(chatId || 'default');
  const all = store.get().chatFlags || {};
  const entry = all[key] || { at: 0 };
  const kinds = Array.isArray(entry.kinds) ? entry.kinds.slice() : [];
  let dirty = false;

  for (const [mesId, flags] of flagsMap) {
    for (const [kind, provider] of Object.entries(flags || {})) {
      // Data-backed providers do not need memory; skip them to keep the blob small.
      if (!provider || provider.domSelector === '') continue;
      if (!kinds.includes(kind)) kinds.push(kind);
      const list = Array.isArray(entry[kind]) ? entry[kind] : [];
      if (!list.includes(mesId)) {
        entry[kind] = list.concat(mesId).slice(-5000);
        dirty = true;
      }
    }
  }

  if (!dirty) return false;
  entry.kinds = kinds;
  entry.at = Date.now();
  const next = Object.assign({}, all, { [key]: entry });
  store.update({ chatFlags: next });
  return true;
}

function listFloorFlagProviders() {
  return _floorFlagProviders.slice();
}

// What each integration can actually see right now, for the settings drawer: a
// phone has no console, so "did it find the extension" has to be visible in the UI.
// No totals: the list is where the answer matters. `note` is a second, muted line that
// only appears when something is off (missing extension, zero floors, shape mismatch).
function floorFlagStatus() {
  let chat = [];
  try { chat = getSTContext()?.chat || []; } catch {}
  const rows = [];
  const push = (label, ready, count, note) => rows.push({
    label,
    ready: Boolean(ready),
    count: Number(count) || 0,
    note: note || '',
  });

  const stVoice = stVoiceApi();
  if (stVoice) {
    const set = stVoiceSet();
    push('voice 语音', true, set ? set.size : 0, '');
  } else {
    const vvDom = _collectDomHits('[data-vv-play="1"],[data-vv-sfx]');
    if (vvDom.size > 0) {
      push('voice 语音', true, vvDom.size, '旧版：只认出已渲染的楼层');
    }
  }

  const voiceApi = iphoniApi();
  if (voiceApi) {
    const set = iphoniVoiceSet();
    push('ST-iPhonie 语音', true, set ? set.size : 0, '');
  } else if (!stVoice) {
    const dom = _collectDomHits('[data-sttts-action],[data-sttts-line],[data-sttts-bar]');
    push('ST-iPhonie 语音', dom.size > 0, dom.size,
      dom.size > 0 ? '旧版：只认出已渲染的楼层' : '需要 voice 或 ST-iPhonie 1.0.71+');
  }

  const dp = duanpingApi();
  const dpSet = dp ? duanpingFloorSet() : null;
  push('段评', Boolean(dp), dpSet ? dpSet.size : 0, dp ? '' : '需要 DuanPing 2.2.0+');

  const bbi = baiBaiComicApi();
  const album = albumComicApi();
  const comicReady = Boolean(bbi || album);
  const comicSet = comicReady ? comicFloorSet() : null;
  const comicCount = comicSet ? comicSet.size : 0;
  let comicNote = '';
  if (!comicReady) {
    comicNote = '需要柏宝绘 0.5.9+ 或相册';
  } else if (comicCount === 0) {
    // Say exactly what each source answered, so an empty index is distinguishable from
    // our parsing. Nothing is inferred from the floors here on purpose.
    const parts = [];
    parts.push(bbi ? `柏宝绘 ${_comicCache.bbiRaw == null ? '未应答' : `floors ${_comicCache.bbiRaw}`}` : '柏宝绘 未装');
    // 相册 reads its 画卷 directory only when its own UI is opened, so an empty answer
    // right after a page load means "not read yet", not "no comics".
    if (!album) parts.push('相册 未装');
    else if (_albumCache.rawWorks === 0) {
      // A newer album can be asked to load; an older one only reads when its UI opens.
      const canWarm = typeof albumComicApi()?.ensureScrollWorks === 'function';
      parts.push(canWarm ? '画卷 读取中' : '画卷 未读取（打开一次相册）');
    } else parts.push(`画卷 ${_albumCache.chapters} 话`);
    if (_comicCache.bbiVersion) parts.push(`v${_comicCache.bbiVersion}`);
    let stChat = '';
    try { stChat = String(getSTContext()?.chatId || ''); } catch {}
    const apiChat = _comicCache.bbiChatId || '';
    if (apiChat && stChat && apiChat !== stChat) parts.push(`chat ${apiChat} ≠ ${stChat}`);
    comicNote = `接口：${parts.join(' · ')}`;
  }
  push('漫画', comicReady, comicCount, comicNote);

  // 柏宝绘 images live in message.extra, so this one needs no interface at all.
  let imgFloors = 0;
  for (let i = 0; i < chat.length; i++) {
    const msg = chat[i];
    if (!msg) continue;
    const swipeId = Number.isFinite(Number(msg.swipe_id)) ? Number(msg.swipe_id) : 0;
    if (_bbiHasImages(msg?.extra?.bbiImage, swipeId)) imgFloors++;
  }
  push('柏宝绘生图', true, imgFloors, '');
  return rows;
}

// === src/core/navigator.js ===
// Floor navigation, lazy history loading, edge scrolling, and optional external jump hook

let _customJumpHandler = null;

function setJumpHandler(fn) {
  _customJumpHandler = typeof fn === 'function' ? fn : null;
}

async function ensureMessageLoaded(mesId) {
  let target = doc.querySelector(`#chat .mes[mesid="${mesId}"]`);
  if (target) return target;

  const firstMes = doc.querySelector('#chat .mes');
  if (!firstMes) return null;

  const firstId = parseInt(firstMes.getAttribute('mesid'), 10);
  if (Number.isNaN(firstId)) return null;

  if (mesId < firstId) {
    const count = firstId - mesId;
    const scriptMod = await importST('/script.js');
    if (scriptMod && typeof scriptMod.showMoreMessages === 'function') {
      try {
        await scriptMod.showMoreMessages(count);
      } catch (e) {
        console.warn('[ST-Catalog] showMoreMessages failed:', e);
      }
    } else {
      const showMoreBtn = doc.getElementById('show_more_messages');
      if (showMoreBtn) {
        showMoreBtn.click();
        await new Promise((r) => host.setTimeout(r, 150));
      }
    }
  }

  return doc.querySelector(`#chat .mes[mesid="${mesId}"]`);
}

// A steady ring rather than a fading one: a painted animation on a tall message means
// a full repaint per frame for its whole duration.
const JUMP_FLASH_MS = 560;

function flashTargetMessage(el) {
  if (!el) return;
  el.classList.add('stc-jump-flash');
  host.setTimeout(() => {
    try { el.classList.remove('stc-jump-flash'); } catch {}
  }, JUMP_FLASH_MS);
}

async function jumpToMessage(mesId, opts = {}) {
  const tJump = stcPerf.now();
  const targetId = Number(mesId);
  if (Number.isNaN(targetId) || targetId < 0) return false;

  const targetMes = await ensureMessageLoaded(targetId);
  stcPerf.log('jump(find mes)', tJump, `mesid=${targetId}`);

  // Allow companion reader scripts (e.g. ST-PageRed) to intercept jumps cleanly,
  // even if ST-Catalog was hot-reloaded after ST-PageRed initialized.
  if (_customJumpHandler) {
    try {
      const handled = await _customJumpHandler(targetId, opts);
      if (handled !== false) { stcPerf.log('jump(handler)', tJump); return true; }
    } catch (e) {
      console.warn('[ST-Catalog] Custom jump handler error:', e);
    }
  } else if (host.STReader?.isEnabled?.() && typeof host.STReader.jumpToMessage === 'function') {
    try {
      const handled = await host.STReader.jumpToMessage(targetId, opts);
      if (handled !== false) { stcPerf.log('jump(reader)', tJump); return true; }
    } catch (e) {
      console.warn('[ST-Catalog] STReader.jumpToMessage error:', e);
    }
  }

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return false;

  if (targetMes && targetMes.getBoundingClientRect().height > 0) {
    targetMes.scrollIntoView({ behavior: 'auto', block: 'start' });
    stcPerf.log('jump(scrollIntoView)', tJump, `mesid=${targetId}`);
    const charIndex = Number(opts?.charIndex || 0);
    const totalLength = Number(opts?.totalLength || 0);
    if (charIndex > 0 && totalLength > 0) {
      const ratio = Math.max(0, Math.min(0.95, charIndex / totalLength));
      const mesText = targetMes.querySelector('.mes_text') || targetMes;
      const rect = mesText.getBoundingClientRect();
      const chatRect = chatEl.getBoundingClientRect();
      if (rect.height > chatRect.height * 0.8) {
        const extraOffset = Math.max(0, rect.height * ratio - chatRect.height * 0.25);
        chatEl.scrollTop += extraOffset;
      }
    }
    flashTargetMessage(targetMes);
    stcPerf.log('jump(total)', tJump, `mesid=${targetId}`);
    return true;
  }

  // Fallback: locate nearest visible message if the target floor is hidden
  const rendered = Array.from(doc.querySelectorAll('#chat .mes'));
  stcPerf.log('jump(fallback scan)', tJump, `${rendered.length} nodes`);
  let nearest = null;
  let minDiff = Infinity;
  for (const el of rendered) {
    if (el.getBoundingClientRect().height <= 0) continue;
    const id = parseInt(el.getAttribute('mesid'), 10);
    if (Number.isNaN(id)) continue;
    const diff = Math.abs(id - targetId);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = { el, id };
    }
  }

  if (nearest) {
    nearest.el.scrollIntoView({ behavior: 'auto', block: 'start' });
    flashTargetMessage(nearest.el);
    notify('info', `目标楼层已隐藏，已定位至 #${nearest.id}`);
    return true;
  }

  notify('error', '无法定位目标楼层');
  return false;
}

function getCurrentReadingMesId() {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled()) {
      const status = typeof reader.getStatus === 'function' ? reader.getStatus() : null;
      if (status && status.mesId != null) {
        const id = parseInt(status.mesId, 10);
        if (!Number.isNaN(id)) return id;
      }
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return null;

  // A hit test answers "which floor is at the reading line" in constant time.
  // Measuring every rendered floor instead cost one forced layout plus a rect read
  // per node — 2.5ms at 3000 floors on a desktop, an order of magnitude more on a
  // phone, and it ran on every open *and* every tap that closes the panel.
  const probed = probeFloorAtReadingLine(chatEl);
  if (probed != null) return probed;

  // Only when nothing is hittable (floors hidden, gap between messages, chat still
  // empty) fall back to measuring, which also handles the "no visible floor" answer.
  const chatRect = chatEl.getBoundingClientRect();
  const centerY = chatRect.top + chatRect.height * 0.35;

  const nodes = doc.querySelectorAll('#chat .mes');
  let bestId = null;
  let bestDist = Infinity;

  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0) continue;
    if (rect.bottom < chatRect.top || rect.top > chatRect.bottom) continue;
    const midY = rect.top + rect.height / 2;
    const dist = Math.abs(midY - centerY);
    if (dist < bestDist) {
      bestDist = dist;
      const id = parseInt(el.getAttribute('mesid'), 10);
      if (!Number.isNaN(id)) bestId = id;
    }
  }
  return bestId;
}

// Reading line = 35% down the chat viewport. A few sample rows thin out the cases
// where that exact pixel lands on a margin between messages.
const READING_LINE_SAMPLES = [0.35, 0.45, 0.28, 0.6];

function probeFloorAtReadingLine(chatEl) {
  if (typeof doc.elementsFromPoint !== 'function') return null;

  const r = chatEl.getBoundingClientRect();
  if (!(r.height > 0) || !(r.width > 0)) return null;
  const x = r.left + r.width * 0.5;

  for (let s = 0; s < READING_LINE_SAMPLES.length; s++) {
    const y = r.top + r.height * READING_LINE_SAMPLES[s];
    if (y < 0 || y > (host.innerHeight || r.bottom)) continue;
    const stack = doc.elementsFromPoint(x, y);
    for (let i = 0; i < stack.length; i++) {
      let el = stack[i];
      while (el && el !== chatEl && !el.classList?.contains('mes')) el = el.parentElement;
      if (!el || el === chatEl) continue;
      const id = parseInt(el.getAttribute('mesid'), 10);
      if (!Number.isNaN(id)) return id;
    }
  }
  return null;
}

function scrollToCurrentMessageEdge(edge) {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled() && typeof reader.goEdge === 'function') {
      if (reader.goEdge(edge, 'message')) return;
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return;
  const curId = getCurrentReadingMesId();
  const mes = curId != null ? doc.querySelector(`#chat .mes[mesid="${curId}"]`) : doc.querySelector('#chat .mes:last-of-type');
  if (!mes) return;

  const chatRect = chatEl.getBoundingClientRect();
  const rect = mes.getBoundingClientRect();
  const curTop = chatEl.scrollTop;
  const nextTop = edge === 'start'
    ? rect.top - chatRect.top + curTop
    : rect.bottom - chatRect.bottom + curTop;
  const isFar = Math.abs(nextTop - curTop) > 1600;
  chatEl.scrollTo({ top: Math.max(0, nextTop), behavior: isFar ? 'auto' : 'smooth' });
}

function scrollToChatEdge(edge) {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled() && typeof reader.goEdge === 'function') {
      if (reader.goEdge(edge, 'chat')) return;
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return;
  chatEl.scrollTo({
    top: edge === 'start' ? 0 : chatEl.scrollHeight,
    behavior: 'auto',
  });
}

// === Return-to-origin support ===
// Snapshot the reader position *before* a search jump. Prefers ST-PageRed's exact
// position API (message + page/scroll); otherwise falls back to the plain chat scroll
// offset of the topmost visible message, which survives arbitrary re-layouts.
function captureViewPosition() {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled()) {
      if (typeof reader.getPosition === 'function') {
        const pos = reader.getPosition();
        if (pos && pos.mesId != null) return { kind: 'reader', pos };
      }
      // 旧版阅读器没有 getPosition：至少记住楼层，返回时跳回该楼
      if (typeof reader.getStatus === 'function') {
        const status = reader.getStatus();
        if (status && status.mesId != null) {
          const id = Number(status.mesId);
          if (Number.isFinite(id)) return { kind: 'readerLegacy', mesId: id };
        }
      }
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return null;
  const chatRect = chatEl.getBoundingClientRect();
  let topMes = null;
  const nodes = chatEl.querySelectorAll('.mes');
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0) continue;
    if (rect.bottom <= chatRect.top + 1) continue;
    const id = parseInt(el.getAttribute('mesid'), 10);
    if (Number.isNaN(id)) continue;
    topMes = { mesId: id, offset: rect.top - chatRect.top };
    break;
  }
  return {
    kind: 'plain',
    scrollTop: chatEl.scrollTop,
    mesId: topMes ? topMes.mesId : null,
    offset: topMes ? topMes.offset : 0,
  };
}

async function restoreViewPosition(point) {
  if (!point) return false;

  if (point.kind === 'readerLegacy') {
    try {
      return Boolean(await jumpToMessage(point.mesId));
    } catch {
      return false;
    }
  }

  if (point.kind === 'reader') {
    try {
      const reader = host.STReader;
      if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled() && typeof reader.restorePosition === 'function') {
        await ensureMessageLoaded(Number(point.pos.mesId));
        const ok = await reader.restorePosition(point.pos);
        if (ok) return true;
      }
    } catch (e) {
      console.warn('[ST-Catalog] restore reading position failed:', e);
    }
    // 阅读器已关闭或恢复失败：至少跳回原来那一楼
    try {
      return Boolean(await jumpToMessage(point.pos.mesId));
    } catch {
      return false;
    }
  }

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return false;
  if (point.mesId != null) {
    const mes = await ensureMessageLoaded(Number(point.mesId));
    if (mes) {
      const chatRect = chatEl.getBoundingClientRect();
      const rect = mes.getBoundingClientRect();
      const delta = (rect.top - chatRect.top) - Number(point.offset || 0);
      if (Number.isFinite(delta) && Math.abs(delta) > 2) chatEl.scrollTop += delta;
      return true;
    }
  }
  chatEl.scrollTop = Number(point.scrollTop) || 0;
  return true;
}

// === src/core/batch-ops.js ===
// High-speed batch message operations: delete, contiguous range hide/show, categorize, rename

async function deleteMessagesBatch(targetIds) {
  if (!targetIds || targetIds.length === 0) return 0;
  const ctx = getSTContext();
  const chat = ctx?.chat;
  if (!chat || !chat.length) return 0;

  const scriptMod = await importST('/script.js');
  if (scriptMod && typeof scriptMod.closeMessageEditor === 'function') {
    try { scriptMod.closeMessageEditor('all'); } catch {}
  }

  const deleteSet = new Set();
  for (const rawId of targetIds) {
    const id = Number(rawId);
    if (!Number.isNaN(id) && id >= 0 && id < chat.length) deleteSet.add(id);
  }
  if (!deleteSet.size) return 0;

  // Single-pass DOM removal
  const chatEl = doc.getElementById('chat');
  if (chatEl) {
    const domNodes = chatEl.querySelectorAll('.mes');
    for (let i = 0; i < domNodes.length; i++) {
      const id = parseInt(domNodes[i].getAttribute('mesid'), 10);
      if (deleteSet.has(id)) domNodes[i].remove();
    }
  }

  // O(N) in-place compaction preserving ctx.chat reference
  let writeIdx = 0;
  for (let i = 0; i < chat.length; i++) {
    if (!deleteSet.has(i)) {
      if (writeIdx !== i) chat[writeIdx] = chat[i];
      writeIdx++;
    }
  }
  chat.length = writeIdx;

  if (ctx.chatMetadata) {
    ctx.chatMetadata.tainted = true;
  }

  if (scriptMod && typeof scriptMod.updateViewMessageIds === 'function') {
    scriptMod.updateViewMessageIds(0);
  }
  if (scriptMod && typeof scriptMod.refreshSwipeButtons === 'function') {
    scriptMod.refreshSwipeButtons();
  }
  if (ctx.eventSource && ctx.eventTypes?.MESSAGE_DELETED) {
    ctx.eventSource.emit(ctx.eventTypes.MESSAGE_DELETED, chat.length);
  }
  await commitChatChanges('删除');

  invalidateParseCache();
  return deleteSet.size;
}

// Persist chat mutations and surface failure. A silent save error means the panel
// claims a change that exists only in memory, so it must reach the user.
async function commitChatChanges(label) {
  const ctx = getSTContext();
  if (!ctx || typeof ctx.saveChat !== 'function') return false;
  try {
    await ctx.saveChat();
    return true;
  } catch (e) {
    console.warn(`[ST-Catalog] save after ${label} failed:`, e);
    notify('error', `${label}已生效，但保存聊天失败，请刷新后确认`);
    return false;
  }
}

// Saving a chat serialises the entire log and POSTs it; on a phone that is easily
// several hundred milliseconds. Hide/show does not depend on it, so it is flushed
// just after paint and coalesced when several toggles happen in a row.
let _persistTimer = 0;
let _needsSwipeRefresh = false;

function deferChatPersist(ids, hide) {
  const ctx = getSTContext();
  const chat = ctx?.chat || [];
  if (ids.indexOf(chat.length - 1) >= 0) _needsSwipeRefresh = true;

  if (_persistTimer) host.clearTimeout(_persistTimer);
  _persistTimer = host.setTimeout(async () => {
    _persistTimer = 0;
    const needSwipe = _needsSwipeRefresh;
    _needsSwipeRefresh = false;

    try {
      if (needSwipe) {
        const scriptMod = await importST('/script.js');
        if (scriptMod && typeof scriptMod.refreshSwipeButtons === 'function') {
          scriptMod.refreshSwipeButtons();
        }
      }
    } catch {}

    try {
      const chatsMod = await importST('/scripts/chats.js');
      if (chatsMod && typeof chatsMod.saveChatConditional === 'function') {
        await chatsMod.saveChatConditional();
      } else if (typeof ctx?.saveChat === 'function') {
        await ctx.saveChat();
      }
    } catch (e) {
      console.warn('[ST-Catalog] chat save failed:', e);
      // A silent failure here means the UI says "已隐藏" while the log on disk did
      // not change — the worst possible outcome, so the user must hear about it.
      notify('error', '保存聊天失败，改动可能未写入磁盘，请稍后重试');
    }
  }, 60);
}

// ST's hideChatMessageRange() runs a jQuery lookup per message AND calls
// saveChatConditional() at the end of every contiguous run — selecting 100 floors
// meant 100 selector walks plus one full chat serialisation per run. We already
// have ctx.chat, so do one pass, one DOM write and one save.
async function setMessagesHiddenBatch(targetIds, unhide) {
  if (!targetIds || targetIds.length === 0) return 0;

  const ctx = getSTContext();
  const chat = ctx?.chat;
  if (!chat || !chat.length) return 0;

  const hide = !unhide;
  const ids = Array.from(new Set(targetIds.map(Number)))
    .filter((id) => !Number.isNaN(id) && id >= 0 && id < chat.length);
  if (!ids.length) return 0;

  const chatEl = doc.getElementById('chat');
  // One DOM read for the whole batch: a per-message querySelector made this O(N²)
  // and showed up as lag once a chat passed a few hundred floors.
  const elByMesId = new Map();
  if (chatEl) {
    const nodes = chatEl.querySelectorAll('.mes[mesid]');
    for (let i = 0; i < nodes.length; i++) {
      const mid = parseInt(nodes[i].getAttribute('mesid'), 10);
      if (!Number.isNaN(mid)) elByMesId.set(mid, nodes[i]);
    }
  }

  let changed = 0;

  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const msg = chat[id];
    if (!msg) continue;
    if (Boolean(msg.is_system) === hide) continue;
    msg.is_system = hide;
    changed++;
    const el = elByMesId.get(id);
    if (el) el.setAttribute('is_system', String(hide));
  }

  if (changed === 0) return 0;

  // The write is what the user feels: saving a chat serialises the whole log and
  // POSTs it, which on a phone is easily hundreds of ms. Nothing in the UI depends
  // on it completing, so hand it off and let the panel repaint immediately.
  deferChatPersist(ids, hide);

  // No cache patching here any more: buildChatIndex re-reads the hidden flag from the
  // chat on every cache hit, which covers both this path and floors hidden elsewhere.
  return changed;
}

async function setMessagesTabBatch(targetIds, tabName) {
  if (!targetIds || targetIds.length === 0) return 0;
  const ctx = getSTContext();
  const chat = ctx?.chat;
  if (!chat) return 0;

  const chatId = String(ctx?.chatId || 'default');
  const validIds = Array.from(new Set(targetIds.map(Number))).filter((id) => !Number.isNaN(id) && id >= 0 && id < chat.length);
  if (validIds.length === 0) return 0;

  const savedToTT = await setTTTabs(chatId, validIds, tabName);
  if (savedToTT) {
    invalidateParseCache();
    return validIds.length;
  }

  let changed = 0;
  for (const id of validIds) {
    const msg = chat[id];
    if (!msg) continue;
    msg.extra = msg.extra || {};
    if (!tabName) {
      if ('twtMuluTab' in msg.extra) {
        delete msg.extra.twtMuluTab;
        changed++;
      }
    } else {
      msg.extra.twtMuluTab = tabName;
      changed++;
    }
  }

  if (changed > 0) {
    await commitChatChanges('分组改动');
  }
  invalidateParseCache();
  return changed;
}

async function renameMessageTitle(mesId, newTitle) {
  const ctx = getSTContext();
  const msg = ctx?.chat?.[mesId];
  if (!msg) return false;

  const chatId = String(ctx?.chatId || 'default');
  const trimmed = String(newTitle || '').trim();
  const savedToTT = await setTTTitle(chatId, mesId, trimmed);
  if (savedToTT) {
    invalidateParseCache();
    return true;
  }

  msg.extra = msg.extra || {};
  if (!trimmed) {
    delete msg.extra.twtMuluTitle;
  } else {
    msg.extra.twtMuluTitle = trimmed;
  }

  await commitChatChanges('重命名');
  invalidateParseCache();
  return true;
}

// === src/core/hot-reload.js ===
// Stale-proof remote hot-reload (SHA-pinned multi-CDN race + IndexedDB cache sync)

let _reloadInFlight = false;

function firstFulfilled(promises) {
  return new Promise((resolve, reject) => {
    const errors = [];
    let pending = promises.length;
    if (!pending) {
      reject(new Error('empty'));
      return;
    }
    promises.forEach((p, idx) => {
      Promise.resolve(p).then(resolve, (err) => {
        errors[idx] = err;
        pending -= 1;
        if (pending === 0) reject(errors[0] || new Error('all failed'));
      });
    });
  });
}

async function resolveLatestCommitSha() {
  try {
    const text = await fetchTextWithTimeout(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/commits/${REPO_BRANCH}`,
      4000
    );
    const data = JSON.parse(text);
    if (data && typeof data.sha === 'string' && data.sha.length >= 7) {
      return data.sha;
    }
  } catch {}
  return null;
}

function buildAssetUrls(relPath, sha) {
  const ref = sha || REPO_BRANCH;
  const bust = sha ? '' : `?t=${Date.now()}`;
  const urls = [
    `https://fastly.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://gcore.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://testingcf.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://cdn.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${ref}/${relPath}${bust}`,
  ];
  return urls;
}

async function fetchRemoteFile(relPath, sha) {
  if (sha) {
    const urls = buildAssetUrls(relPath, sha);
    return firstFulfilled(urls.map((u) => fetchTextWithTimeout(u, 6500)));
  }
  // Without SHA: try raw first (short timeout), then purge + race jsDelivr mirrors
  try {
    return await fetchTextWithTimeout(
      `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${REPO_BRANCH}/${relPath}?t=${Date.now()}`,
      4500
    );
  } catch {
    host.fetch(`https://purge.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${REPO_BRANCH}/${relPath}`).catch(() => {});
    const mirrors = buildAssetUrls(relPath, null).slice(0, 4);
    return firstFulfilled(mirrors.map((u) => fetchTextWithTimeout(u, 6500)));
  }
}

async function writeLoaderCache(code, hash) {
  try {
    await idbSet('loader_bundle_code', code);
    await idbSet('loader_bundle_hash', hash || '');
  } catch {}
}

// The bundle's first line is `// ST-Catalog Bundle | build <hash> | <iso>`. Matching
// it against version.json turns a weak "contains STCatalog" check into a real
// integrity check: a truncated or tampered file cannot claim the advertised hash.
function bundleBuildHash(code) {
  const head = String(code || '').slice(0, 240);
  const m = /ST-Catalog Bundle[^|]*\|\s*build\s+([0-9a-f]{6,40})/i.exec(head);
  return m ? m[1].toLowerCase() : '';
}

async function checkAndHotReload({ silent = true, onAfterCheck = null } = {}) {
  if (_reloadInFlight) return false;
  _reloadInFlight = true;

  try {
    const sha = await resolveLatestCommitSha();
    const verRaw = await fetchRemoteFile(VERSION_PATH, sha);
    const ver = JSON.parse(verRaw);
    const remoteHash = String(ver?.buildHash || '');

    if (!remoteHash || remoteHash === BUILD_HASH) {
      if (!silent) notify('info', `已是最新 · ${BUILD_HASH}`);
      if (typeof onAfterCheck === 'function') onAfterCheck(false);
      return false;
    }

    const code = await fetchRemoteFile(BUNDLE_PATH, sha);
    if (!code || code.length < 200 || !code.includes('STCatalog')) {
      throw new Error('远端脚本校验失败');
    }
    if (bundleBuildHash(code) !== remoteHash.toLowerCase()) {
      throw new Error('远端脚本与版本号不匹配，已拒绝更新');
    }

    const wasOpen = Boolean(doc.getElementById(ROOT_ID)?.classList.contains('is-open'));

    // The new bundle disposes the previous runtime itself during bootstrap, so we
    // no longer tear down first. The cache is written only after the new build has
    // started successfully: if it throws, the next load still has the last good one.
    const runner = new Function(code);
    runner();

    await writeLoaderCache(code, remoteHash);

    if (wasOpen && host.STCatalog && typeof host.STCatalog.open === 'function') {
      host.STCatalog.open();
    }
    notify('success', `已更新 · ${remoteHash}`);
    return true;
  } catch (e) {
    if (!silent) notify('warning', '检查更新失败');
    console.warn('[ST-Catalog] Hot-reload check failed:', e);
    if (typeof onAfterCheck === 'function') onAfterCheck(false);
    return false;
  } finally {
    _reloadInFlight = false;
  }
}

// === src/ui/styles.js ===
// Mobile-first SmartTheme-adaptive base styles, GPU floating toolbar, card & compact densities

const STC_BASE_CSS = `
/* Subtle locate flash on target message in #chat.
   Deliberately not animated: animating box-shadow repaints the whole message every
   frame, and a tall message with an image dropped the page from 60fps to ~20fps for a
   full second after every jump (measured). A steady ring costs two paints instead. */
#chat .mes.stc-jump-flash {
  box-shadow: inset 0 0 0 2px var(--SmartThemeUnderlineColor, #3b82f6);
}

#${ROOT_ID} {
  --stc-ink: var(--SmartThemeBodyColor, #18181b);
  --stc-muted: color-mix(in srgb, var(--stc-ink) 56%, transparent);
  --stc-faint: color-mix(in srgb, var(--stc-ink) 36%, transparent);
  --stc-accent: var(--SmartThemeUnderlineColor, var(--SmartThemeQuoteColor, #3b82f6));
  --stc-bg: var(--SmartThemeChatTintColor, rgba(244, 244, 246, 0.96));
  --stc-glass: var(--SmartThemeBlurTintColor, rgba(255, 255, 255, 0.88));
  --stc-shell-bg: color-mix(in srgb, var(--stc-bg) 94%, var(--stc-glass));
  --stc-drawer-bg: color-mix(in srgb, var(--stc-bg) 96%, var(--stc-glass));
  --stc-card: color-mix(in srgb, var(--stc-glass) 84%, color-mix(in srgb, var(--stc-ink) 3%, transparent));
  --stc-card-hover: color-mix(in srgb, var(--stc-glass) 92%, color-mix(in srgb, var(--stc-ink) 7%, transparent));
  --stc-recessed: color-mix(in srgb, var(--stc-ink) 6%, transparent);
  --stc-pill: color-mix(in srgb, var(--stc-ink) 7%, transparent);
  --stc-pill-hover: color-mix(in srgb, var(--stc-ink) 13%, transparent);
  --stc-line: color-mix(in srgb, var(--stc-ink) 10%, transparent);
  --stc-line-strong: color-mix(in srgb, var(--stc-ink) 20%, transparent);
  --stc-shadow: color-mix(in srgb, var(--SmartThemeShadowColor, #000) 18%, transparent);
  --stc-shadow-deep: color-mix(in srgb, var(--SmartThemeShadowColor, #000) 34%, transparent);
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-danger: #ef4444;
  --stc-danger-bg: rgba(239, 68, 68, 0.14);
  --stc-radius-shell: 24px;
  --stc-radius-card: 14px;
  --stc-radius-pill: 999px;
  --stc-mono: ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace;
  --stc-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Microsoft YaHei", sans-serif;
  --stc-ease: cubic-bezier(0.22, 1, 0.36, 1);

  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  height: 100dvh !important;
  z-index: 30100 !important;
  display: flex !important;
  align-items: center;
  justify-content: center;
  padding: clamp(10px, 2.5vw, 24px);
  box-sizing: border-box;
  font-family: var(--stc-sans);
  font-size: 14px;
  line-height: 1.45;
  color: var(--stc-ink);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s var(--stc-ease);
  -webkit-tap-highlight-color: transparent;
}

@supports (color: rgb(from #000 r g b / 1)) {
  #${ROOT_ID} {
    --stc-shell-bg: rgb(from var(--stc-bg) r g b / 0.96);
    --stc-drawer-bg: rgb(from var(--stc-bg) r g b / 0.99);
    --stc-card: color-mix(in srgb, rgb(from var(--stc-bg) r g b / 0.92) 88%, var(--stc-ink) 3.5%);
    --stc-card-hover: color-mix(in srgb, rgb(from var(--stc-bg) r g b / 0.96) 84%, var(--stc-ink) 7%);
  }
}

#${ROOT_ID}.is-open {
  opacity: 1;
  pointer-events: auto;
}

/* The dialog container receives focus on open; it is not itself interactive. */
#${ROOT_ID} .stc-shell:focus {
  outline: none;
}

@media (prefers-reduced-motion: reduce) {
  #${ROOT_ID},
  #${ROOT_ID} *,
  #${ROOT_ID} *::before,
  #${ROOT_ID} *::after {
    transition-duration: 0.001ms !important;
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
  }
}

#${ROOT_ID} *, #${ROOT_ID} *::before, #${ROOT_ID} *::after {
  box-sizing: border-box;
}

#${ROOT_ID}[data-stc-scrollbar="hidden"],
#${ROOT_ID}[data-stc-scrollbar="hidden"] * {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
#${ROOT_ID}[data-stc-scrollbar="hidden"]::-webkit-scrollbar,
#${ROOT_ID}[data-stc-scrollbar="hidden"] *::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}

/* Force Font Awesome 6 Free weights */
#${ROOT_ID} i.fa-regular {
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 400 !important;
  font-style: normal !important;
}
#${ROOT_ID} i.fa-solid {
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 900 !important;
  font-style: normal !important;
}

/* Backdrop — Pure alpha scrim (no delayed backdrop-filter pop-in on mobile WebView) */
#${ROOT_ID} .stc-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.46);
}

/* Shell */
#${ROOT_ID} .stc-shell {
  position: relative;
  z-index: 1;
  width: min(680px, 100%);
  height: min(86vh, 760px);
  max-height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: var(--stc-radius-shell);
  background: var(--stc-shell-bg);
  border: 1px solid var(--stc-line-strong);
  box-shadow:
    0 24px 64px -20px var(--stc-shadow-deep),
    0 8px 20px -10px var(--stc-shadow),
    inset 0 1px 0 color-mix(in srgb, #fff 24%, transparent);
  overflow: hidden;
  transform: translate3d(0, 10px, 0) scale(0.985);
  transition: transform 0.2s var(--stc-ease);
}

#${ROOT_ID}.is-open .stc-shell {
  transform: translate3d(0, 0, 0) scale(1);
}

/* Optional Compact Hero Background (e.g. Veil Atelier masked character portrait) */
#${ROOT_ID} .stc-hero-bg-slot {
  position: relative;
  flex-shrink: 0;
}

/* Slim Single-Row Header */
#${ROOT_ID} .stc-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--stc-line);
  flex-shrink: 0;
}

#${ROOT_ID} .stc-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

#${ROOT_ID} .stc-theme-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-header-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

/* Segmented Mode Switcher */
#${ROOT_ID} .stc-seg {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-recessed);
  border: 1px solid var(--stc-line);
  gap: 2px;
}

#${ROOT_ID} .stc-seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13px;
  font-weight: 600;
  padding: 5px 13px;
  border-radius: var(--stc-radius-pill);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, color 0.16s ease;
}

#${ROOT_ID} .stc-seg-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  box-shadow: 0 2px 8px -2px var(--stc-shadow-deep);
}

#${ROOT_ID} .stc-count-badge {
  font-family: var(--stc-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--stc-muted);
  padding: 2px 8px;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-pill);
  white-space: nowrap;
  flex-shrink: 0;
}

/* Pure GPU Floating Capsule Toolbar (Zero Header Reflow) */
#${ROOT_ID} .stc-tool-group {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--stc-radius-pill);
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  flex-shrink: 0;
  z-index: 30;
}

#${ROOT_ID} .stc-tool-extras {
  position: absolute;
  right: calc(100% + 6px);
  top: 50%;
  z-index: 35;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--stc-radius-pill);
  border: 1px solid var(--stc-line-strong);
  background: var(--stc-drawer-bg);
  box-shadow: 0 10px 28px -8px var(--stc-shadow-deep), 0 2px 8px -2px var(--stc-shadow);
  transform: translate3d(10px, -50%, 0) scale(0.92);
  transform-origin: right center;
  opacity: 0;
  pointer-events: none;
  transition: transform 0.13s cubic-bezier(0.2, 0, 0, 1), opacity 0.11s ease;
  will-change: transform, opacity;
}

#${ROOT_ID} .stc-tool-group.is-expanded .stc-tool-extras {
  transform: translate3d(0, -50%, 0) scale(1);
  opacity: 1;
  pointer-events: auto;
}

#${ROOT_ID} .stc-icon-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13.5px;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.14s var(--stc-ease), background-color 0.14s ease, color 0.14s ease;
}

#${ROOT_ID} .stc-icon-btn:hover {
  color: var(--stc-ink);
  background: var(--stc-pill);
}

#${ROOT_ID} .stc-icon-btn:active {
  transform: scale(0.9);
}

#${ROOT_ID} .stc-icon-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
}

@keyframes stcSpin {
  to { transform: rotate(360deg); }
}
#${ROOT_ID} .stc-icon-btn.is-spinning i {
  animation: stcSpin 0.8s linear infinite;
}

/* Collapsible Search & Optional Tabs Area (Zero wasted vertical space when collapsed!) */
#${ROOT_ID} .stc-controls {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
  flex-shrink: 0;
}

#${ROOT_ID} .stc-controls.is-empty {
  display: none;
}

#${ROOT_ID} .stc-search-row {
  display: none;
  align-items: center;
  gap: 8px;
}

#${ROOT_ID} .stc-search-row.is-open {
  display: flex;
}

#${ROOT_ID} .stc-tabs-row.is-hidden {
  display: none;
}

#${ROOT_ID} .stc-search-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-recessed);
  border: 1px solid var(--stc-line);
  transition: border-color 0.16s ease;
}

#${ROOT_ID} .stc-search-box:focus-within {
  border-color: var(--stc-accent);
}

#${ROOT_ID} .stc-search-box i {
  color: var(--stc-faint);
  font-size: 13px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-search-input {
  flex: 1;
  min-width: 0;
  height: 100% !important;
  min-height: 0 !important;
  line-height: 1.2 !important;
  border: none !important;
  background: transparent !important;
  color: var(--stc-ink) !important;
  font-size: 13.5px !important;
  outline: none !important;
  padding: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
  vertical-align: middle !important;
}

#${ROOT_ID} .stc-search-input::placeholder {
  color: var(--stc-faint);
}

#${ROOT_ID} .stc-search-clear {
  appearance: none;
  border: none;
  background: var(--stc-pill);
  color: var(--stc-muted);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: none;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  cursor: pointer;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-search-clear.is-visible {
  display: inline-flex;
}

#${ROOT_ID} .stc-quick-batch-btn {
  appearance: none;
  height: 36px;
  padding: 0 12px;
  border-radius: var(--stc-radius-pill);
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  color: var(--stc-ink);
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

#${ROOT_ID} .stc-quick-batch-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

/* Pill Tabs Row */
#${ROOT_ID} .stc-tabs-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  min-width: 0;
}

#${ROOT_ID} .stc-tabs-scroll {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  flex: 1;
  min-width: 0;
  padding-bottom: 1px;
}

#${ROOT_ID} .stc-tab-tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding-left: 8px;
  border-left: 1px solid var(--stc-line);
}

#${ROOT_ID} .stc-tab-pill {
  appearance: none;
  border: 1px solid var(--stc-line);
  background: transparent;
  color: var(--stc-muted);
  font-size: 12px;
  font-weight: 500;
  padding: 4px 11px;
  border-radius: var(--stc-radius-pill);
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

#${ROOT_ID} .stc-tab-pill:hover {
  background: var(--stc-pill);
  color: var(--stc-ink);
}

#${ROOT_ID} .stc-tab-pill.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
  font-weight: 600;
}

#${ROOT_ID} .stc-tab-add {
  width: 26px;
  height: 26px;
  padding: 0;
  justify-content: center;
}

#${ROOT_ID} .stc-list.is-virtual {
  display: block;
}

#${ROOT_ID} .stc-list.is-virtual .stc-row {
  margin-bottom: 8px;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-list.is-virtual .stc-row {
  margin-bottom: 0;
}

/* Two-column skins keep a real grid; spacer blocks span both columns so the
   scroll height stays exact while only the visible lines are rendered. */
#${ROOT_ID} .stc-list.is-virtual.is-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: max-content;
  align-content: start;
  align-items: start;
  gap: 10px;
}

#${ROOT_ID} .stc-list.is-virtual.is-grid-2 .stc-row {
  margin-bottom: 0;
}

#${ROOT_ID} .stc-list.is-virtual.is-grid-2 .stc-vpad {
  grid-column: 1 / -1;
}

#${ROOT_ID} .stc-vpad {
  width: 100%;
  pointer-events: none;
}

/* Main List Container */
#${ROOT_ID} .stc-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-behavior: auto;
  padding: 10px 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

#${ROOT_ID}:not([data-stc-density="compact"]) .stc-list.is-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: max-content;
  align-content: start;
  align-items: start;
  gap: 10px;
}

#${ROOT_ID}:not([data-stc-density="compact"]) .stc-list.is-grid-2 .stc-row {
  display: block;
  gap: 0;
  height: auto;
  min-width: 0;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-list {
  padding: 4px 0 12px;
  gap: 0;
}

/* Optional Theme Subbar & Footer Slots */
#${ROOT_ID} .stc-subbar-slot,
#${ROOT_ID} .stc-footer-slot {
  flex-shrink: 0;
}

#${ROOT_ID}.is-batch .stc-footer-slot {
  display: none;
}

/* Row Card (Comfortable Density) */
#${ROOT_ID} .stc-row {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 11px 13px;
  border-radius: var(--stc-radius-card);
  background: var(--stc-card);
  border: 1px solid var(--stc-line);
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
  user-select: none;
}

#${ROOT_ID} .stc-row:hover {
  background: var(--stc-card-hover);
  border-color: var(--stc-line-strong);
}

#${ROOT_ID} .stc-row.is-current {
  border-color: var(--stc-accent);
  box-shadow: inset 3px 0 0 var(--stc-accent);
}

#${ROOT_ID} .stc-row.is-selected {
  background: color-mix(in srgb, var(--stc-accent) 12%, var(--stc-card));
  border-color: color-mix(in srgb, var(--stc-accent) 55%, transparent);
}

#${ROOT_ID} .stc-row.is-range-start {
  border-style: dashed;
  border-color: var(--stc-accent);
}

#${ROOT_ID} .stc-row.is-hidden-msg .stc-row-title {
  opacity: 0.5;
  text-decoration: line-through;
}

#${ROOT_ID} .stc-row-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

/* Custom Checkbox (hidden unless batch mode active) */
#${ROOT_ID} .stc-check {
  display: none;
  width: 19px;
  height: 19px;
  border-radius: 6px;
  border: 1.5px solid var(--stc-line-strong);
  background: transparent;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--stc-solid-ink);
  font-size: 11px;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

#${ROOT_ID}.is-batch .stc-check {
  display: inline-flex;
}

#${ROOT_ID} .stc-row.is-selected .stc-check {
  background: var(--stc-accent);
  border-color: var(--stc-accent);
  color: #ffffff;
}

#${ROOT_ID} .stc-row.is-partial .stc-check {
  background: color-mix(in srgb, var(--stc-accent) 32%, transparent);
  border-color: var(--stc-accent);
  color: var(--stc-ink);
}

/* Selection glyphs are CSS-only so a whole-list paint never rewrites DOM text */
#${ROOT_ID} .stc-row[data-sel-state="all"] .stc-check::before {
  content: "\\2713";
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

#${ROOT_ID} .stc-row[data-sel-state="partial"] .stc-check::before {
  content: "\\2212";
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

#${ROOT_ID} .stc-row-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

#${ROOT_ID} .stc-row-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

#${ROOT_ID} .stc-row-title {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Per-floor markers (书签 / 有图 / 有音) — each skin places .stc-mks where it fits */
#${ROOT_ID} .stc-mks {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  line-height: 1;
}

/* With a bookmark note the group has to give way instead of overflowing: the badges
   keep their width and the text eats the remainder, then ellipsises. */
#${ROOT_ID} .stc-mks.has-note {
  flex-shrink: 1;
  min-width: 0;
  max-width: 100%;
  gap: 5px;
  margin-right: 2px;
}

#${ROOT_ID} .stc-mks.has-note .stc-mk {
  flex: 0 0 auto;
}

/* In the title line the note must not push the title off the row. */
#${ROOT_ID} .stc-row-title-line .stc-mks.has-note {
  max-width: 55%;
}

/* Bookmark note, inline with the badges (never its own line). The em cap keeps it
   from swallowing a skin whose badge slot is not a flex row; flex rows shrink it
   further, so a row with images/voice simply shows less text. */
#${ROOT_ID} .stc-bm-note {
  display: inline-block;
  /* 3em floor: a note squeezed to one character reads as a glitch, so it either
     gets a few characters or the row's flexible bits (leader, title) give way. */
  min-width: 3em;
  max-width: 14em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
  font-size: 11px;
  line-height: 1.2;
  color: var(--stc-muted);
  opacity: 0.92;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-bm-note {
  font-size: 10px;
}

/* Skins that wrap the marks in their own span: make the wrapper shrinkable, or the
   note pushes the footer row wider than the card. */
#${ROOT_ID} .stc-xhs-marks,
#${ROOT_ID} .stc-ph-marks {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

/* Those footers also carry the author and a counter, so the note gets a tighter cap
   there than the 14em used by roomier skins. */
#${ROOT_ID} .stc-xhs-marks .stc-bm-note,
#${ROOT_ID} .stc-ph-marks .stc-bm-note {
  max-width: 10em;
}

/* Tile skins put the episode label on the badge line: it must not wrap around the
   note, so it keeps its width and the note truncates instead. */
#${ROOT_ID} .stc-pica-ep,
#${ROOT_ID} .stc-pica-fl {
  flex: 0 0 auto;
  white-space: nowrap;
}

#${ROOT_ID} .stc-pica-tile-top .stc-bm-note {
  max-width: 8em;
}

#${ROOT_ID} .stc-mk {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  line-height: 1;
  color: var(--stc-faint);
  opacity: 0.9;
}

#${ROOT_ID} .stc-mk.is-bm {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-mk.is-img {
  color: color-mix(in srgb, var(--stc-accent) 55%, var(--stc-muted));
}

#${ROOT_ID} .stc-mk.is-tts {
  color: color-mix(in srgb, var(--stc-accent) 30%, var(--stc-muted));
}

#${ROOT_ID} .stc-mk.is-cm {
  color: color-mix(in srgb, var(--stc-accent) 42%, var(--stc-muted));
}

#${ROOT_ID} .stc-mk.is-mc {
  color: color-mix(in srgb, var(--stc-accent) 68%, var(--stc-muted));
}

#${ROOT_ID} .stc-row.is-current .stc-mk {
  opacity: 1;
}

#${ROOT_ID} .stc-row-title-line .stc-mks {
  margin-left: auto;
}

/* Compact tool cluster in the tab strip: icon-only toggles with a count badge */
#${ROOT_ID} .stc-tool {
  position: relative;
  appearance: none;
  width: 26px;
  height: 26px;
  padding: 0;
  flex-shrink: 0;
  border-radius: var(--stc-radius-pill);
  border: 1px solid transparent;
  background: transparent;
  color: var(--stc-muted);
  font-size: 11.5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

#${ROOT_ID} .stc-tool:hover {
  background: var(--stc-pill);
  color: var(--stc-ink);
}

#${ROOT_ID} .stc-tool.is-on {
  background: color-mix(in srgb, var(--stc-accent) 15%, transparent);
  border-color: color-mix(in srgb, var(--stc-accent) 42%, transparent);
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-tool-n {
  position: absolute;
  top: -2px;
  right: -3px;
  padding: 0;
  background: none;
  border: none;
  color: inherit;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

#${ROOT_ID} .stc-tool.is-on .stc-tool-n {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-tool-resume {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-tool.is-clear {
  width: 22px;
  height: 22px;
  font-size: 9px;
  border-color: var(--stc-line);
}

#${ROOT_ID} .stc-tool.is-clear:hover {
  border-color: var(--stc-line-strong);
}

/* Anchor slider in the settings drawer */
#${ROOT_ID} .stc-anchor-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  justify-content: flex-end;
}

#${ROOT_ID} .stc-range {
  appearance: none;
  -webkit-appearance: none;
  width: 110px;
  height: 18px;
  background: transparent;
  cursor: pointer;
}

#${ROOT_ID} .stc-range::-webkit-slider-runnable-track {
  height: 3px;
  border-radius: 2px;
  background: var(--stc-line-strong);
}

#${ROOT_ID} .stc-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 13px;
  height: 13px;
  margin-top: -5px;
  border-radius: 50%;
  background: var(--stc-accent);
  border: 2px solid var(--stc-drawer-bg);
}

#${ROOT_ID} .stc-range::-moz-range-track {
  height: 3px;
  border-radius: 2px;
  background: var(--stc-line-strong);
}

#${ROOT_ID} .stc-range::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--stc-accent);
  border: 2px solid var(--stc-drawer-bg);
}

#${ROOT_ID} .stc-range-val {
  min-width: 32px;
  text-align: right;
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
  font-variant-numeric: tabular-nums;
}

/* Per-skin placement voices for the floor markers */
#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-subrow .stc-mks {
  margin-left: 6px;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-sub .stc-mks {
  margin-left: 8px;
  vertical-align: middle;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-entry .stc-mks {
  margin: 0 6px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-mk,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-mk {
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-mk {
  font-size: 10px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-marks {
  margin-left: auto;
  margin-right: 8px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-marks .stc-mk {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--stc-ink) 7%, transparent);
  font-size: 9.5px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-marks {
  position: absolute;
  top: 6px;
  left: 6px;
  display: inline-flex;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-marks .stc-mk {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.55);
  color: #ffffff;
  font-size: 9.5px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-top .stc-mks {
  margin-left: 6px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-actions .stc-mks,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-stats .stc-mks {
  margin-left: auto;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-mk.is-img {
  color: var(--stc-bili-blue, var(--stc-accent));
}

#${ROOT_ID} .stc-row-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 11.5px;
  color: var(--stc-muted);
}

#${ROOT_ID} .stc-meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--stc-pill);
  color: var(--stc-muted);
  font-size: 11px;
  white-space: nowrap;
}

#${ROOT_ID} .stc-meta-chip.is-accent {
  background: color-mix(in srgb, var(--stc-accent) 14%, transparent);
  color: var(--stc-accent);
  font-weight: 600;
}

#${ROOT_ID} .stc-meta-chip.is-hidden-tag {
  background: var(--stc-danger-bg);
  color: var(--stc-danger);
}

#${ROOT_ID} .stc-row-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-floor-num-compact {
  display: none;
  font-family: var(--stc-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--stc-muted);
  white-space: nowrap;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-floor-num-compact {
  display: inline-block;
}

#${ROOT_ID} .stc-meta-floor {
  font-family: var(--stc-mono);
  font-weight: 600;
  color: var(--stc-muted);
}

#${ROOT_ID} .stc-row.is-current .stc-meta-floor,
#${ROOT_ID} .stc-row.is-current .stc-floor-num-compact {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-row-more {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-faint);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.14s ease, color 0.14s ease;
}

#${ROOT_ID} .stc-row-more:hover {
  background: var(--stc-pill);
  color: var(--stc-ink);
}

#${ROOT_ID}.is-batch .stc-row-more {
  display: none;
}

/* Compact / Minimalist Density (Original TOC spirit) */
#${ROOT_ID}[data-stc-density="compact"] .stc-row {
  padding: 9px 16px;
  border-radius: 0;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--stc-line);
  gap: 4px;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row:hover {
  background: var(--stc-pill);
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row.is-selected {
  background: color-mix(in srgb, var(--stc-accent) 12%, transparent);
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row-title {
  font-size: 13.5px;
  font-weight: 500;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row-meta {
  display: none;
}

/* Search Context Snippets */
#${ROOT_ID} .stc-snippets {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 9px;
  border-radius: 9px;
  background: var(--stc-recessed);
  border-left: 2px solid var(--stc-accent);
}

#${ROOT_ID} .stc-snippet-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID} .stc-snippet-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

#${ROOT_ID} .stc-mark {
  background: var(--stc-mark-bg, rgba(59, 130, 246, 0.22));
  color: var(--stc-mark-ink, inherit);
  font-weight: 700;
  padding: 0 2px;
  border-radius: 3px;
}

#${ROOT_ID} .stc-snippet-go {
  appearance: none;
  border: none;
  background: var(--stc-pill);
  color: var(--stc-ink);
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--stc-radius-pill);
  cursor: pointer;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-snippet-go:hover {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
}

#${ROOT_ID} .stc-snippets-extra {
  display: none;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID} .stc-snippets.is-expanded .stc-snippets-extra {
  display: flex;
}

#${ROOT_ID} .stc-snippets-toggle {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-accent);
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 0 0;
  cursor: pointer;
  align-self: flex-start;
}

/* Empty State */
#${ROOT_ID} .stc-empty {
  padding: 48px 20px;
  text-align: center;
  color: var(--stc-faint);
  font-size: 13.5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

#${ROOT_ID} .stc-empty i {
  font-size: 24px;
  opacity: 0.6;
}

/* Batch Action Dock (Bottom) */
#${ROOT_ID} .stc-batch-dock {
  display: none;
  flex-direction: column;
  gap: 8px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--stc-line-strong);
  background: var(--stc-drawer-bg);
  flex-shrink: 0;
}

#${ROOT_ID}.is-batch .stc-batch-dock {
  display: flex;
}

#${ROOT_ID} .stc-dock-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
}

#${ROOT_ID} .stc-dock-count {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--stc-ink);
  white-space: nowrap;
}

#${ROOT_ID} .stc-dock-helpers {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

#${ROOT_ID} .stc-dock-ops {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

#${ROOT_ID} .stc-btn {
  appearance: none;
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  color: var(--stc-ink);
  border-radius: 10px;
  padding: 7px 10px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
}

#${ROOT_ID} .stc-btn:hover {
  background: var(--stc-card-hover);
  border-color: var(--stc-line-strong);
}

#${ROOT_ID} .stc-btn:active {
  transform: scale(0.96);
}

#${ROOT_ID} .stc-btn-xs {
  padding: 4px 9px;
  font-size: 12px;
  border-radius: var(--stc-radius-pill);
}

#${ROOT_ID} .stc-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

#${ROOT_ID} .stc-btn-primary {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

#${ROOT_ID} .stc-btn-danger {
  background: var(--stc-danger-bg);
  color: var(--stc-danger);
  border-color: rgba(239, 68, 68, 0.3);
}

#${ROOT_ID} .stc-btn-danger:hover {
  background: var(--stc-danger);
  color: #ffffff;
  border-color: var(--stc-danger);
}

/* Settings Drawer (Slide-over inside shell) */
#${ROOT_ID} .stc-drawer-mask {
  position: absolute;
  inset: 0;
  z-index: 60;
  background: rgba(0, 0, 0, 0.36);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease;
}

#${ROOT_ID} .stc-drawer-mask.is-open {
  opacity: 1;
  pointer-events: auto;
}

#${ROOT_ID} .stc-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(340px, 88%);
  z-index: 65;
  background: var(--stc-drawer-bg);
  border-left: 1px solid var(--stc-line-strong);
  display: flex;
  flex-direction: column;
  transform: translate3d(100%, 0, 0);
  transition: transform 0.22s var(--stc-ease);
  will-change: transform;
}

#${ROOT_ID} .stc-drawer.is-open {
  transform: translate3d(0, 0, 0);
}

#${ROOT_ID} .stc-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--stc-line);
  flex-shrink: 0;
}

#${ROOT_ID} .stc-drawer-title {
  font-size: 15px;
  font-weight: 700;
}

#${ROOT_ID} .stc-drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px calc(20px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 16px;
}

#${ROOT_ID} .stc-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

#${ROOT_ID} .stc-section-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--stc-muted);
  letter-spacing: 0.04em;
}

#${ROOT_ID} .stc-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--stc-card);
  border: 1px solid var(--stc-line);
}

#${ROOT_ID} .stc-setting-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--stc-ink);
}

/* Integration status (settings drawer): a phone has no console. */
#${ROOT_ID} .stc-status-row {
  flex-wrap: wrap;
}

#${ROOT_ID} .stc-status-row.has-note {
  row-gap: 2px;
}

#${ROOT_ID} .stc-status {
  font-size: 12px;
}

#${ROOT_ID} .stc-status.is-on {
  color: color-mix(in srgb, var(--stc-accent) 72%, var(--stc-ink));
}

#${ROOT_ID} .stc-status.is-off {
  color: var(--stc-faint);
}

#${ROOT_ID} .stc-status-note {
  flex: 0 0 100%;
  font-family: var(--stc-mono);
  font-size: 10.5px;
  line-height: 1.35;
  color: var(--stc-faint);
  word-break: break-word;
}

#${ROOT_ID} .stc-build {
  margin-top: 2px;
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-faint);
  text-align: right;
}

/* Custom Capsule Switch (Explicitly defeats ST global checkbox ::before) */
#${ROOT_ID} .stc-switch {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 22px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-switch input {
  appearance: none !important;
  -webkit-appearance: none !important;
  position: absolute;
  inset: 0;
  margin: 0 !important;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

#${ROOT_ID} .stc-switch input::before,
#${ROOT_ID} .stc-switch input:checked::before {
  content: none !important;
  display: none !important;
}

#${ROOT_ID} .stc-switch-track {
  position: absolute;
  inset: 0;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-pill-hover);
  border: 1px solid var(--stc-line-strong);
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

#${ROOT_ID} .stc-switch-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--stc-ink);
  transition: transform 0.16s var(--stc-ease), background-color 0.16s ease;
}

#${ROOT_ID} .stc-switch input:checked + .stc-switch-track {
  background: var(--stc-accent);
  border-color: var(--stc-accent);
}

#${ROOT_ID} .stc-switch input:checked + .stc-switch-track::after {
  transform: translate3d(18px, 0, 0);
  background: #ffffff;
}

#${ROOT_ID} .stc-input {
  width: 100%;
  height: 36px !important;
  min-height: 36px !important;
  line-height: 36px !important;
  padding: 0 11px !important;
  margin: 0 !important;
  border-radius: 10px;
  border: 1px solid var(--stc-line-strong) !important;
  background: var(--stc-recessed) !important;
  color: var(--stc-ink) !important;
  font-size: 13px !important;
  outline: none !important;
  box-shadow: none !important;
}

#${ROOT_ID} .stc-input:focus {
  border-color: var(--stc-accent) !important;
}

#${ROOT_ID} .stc-chip-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

#${ROOT_ID} .stc-skin-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

#${ROOT_ID} .stc-skin-card {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 11px;
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  color: var(--stc-ink);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.14s ease, background-color 0.14s ease, transform 0.1s ease;
}

#${ROOT_ID} .stc-skin-card:hover {
  background: var(--stc-card-hover);
  border-color: var(--stc-line-strong);
}

#${ROOT_ID} .stc-skin-card:active {
  transform: scale(0.97);
}

#${ROOT_ID} .stc-skin-card.is-active {
  border-color: var(--stc-accent);
  box-shadow: inset 0 0 0 1px var(--stc-accent);
}

#${ROOT_ID} .stc-skin-swatch {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid var(--stc-line-strong);
}

#${ROOT_ID} .stc-code-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--stc-card);
  border: 1px solid var(--stc-line);
}

#${ROOT_ID} .stc-code-preview {
  flex: 1;
  min-width: 0;
  font-family: var(--stc-mono);
  font-size: 11.5px;
  color: var(--stc-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Built-in Modal & Bottom Action Sheet */
#${ROOT_ID} .stc-sub-overlay {
  position: fixed;
  inset: 0;
  z-index: 30200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.46);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  opacity: 0;
  transition: opacity 0.16s ease;
}

#${ROOT_ID} .stc-sub-overlay.is-open {
  opacity: 1;
}

#${ROOT_ID} .stc-sub-overlay.is-sheet {
  align-items: flex-end;
  padding: 0;
}

#${ROOT_ID} .stc-dialog {
  width: min(380px, 100%);
  border-radius: 18px;
  background: var(--stc-drawer-bg);
  border: 1px solid var(--stc-line-strong);
  box-shadow: 0 20px 50px -16px var(--stc-shadow-deep);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transform: translate3d(0, 8px, 0) scale(0.97);
  transition: transform 0.18s var(--stc-ease);
}

#${ROOT_ID} .stc-sub-overlay.is-open .stc-dialog {
  transform: translate3d(0, 0, 0) scale(1);
}

#${ROOT_ID} .stc-dialog-title {
  font-size: 15px;
  font-weight: 700;
}

#${ROOT_ID} .stc-dialog-msg {
  font-size: 13.5px;
  color: var(--stc-muted);
  line-height: 1.5;
}

#${ROOT_ID} .stc-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

#${ROOT_ID} .stc-sheet {
  width: min(520px, 100%);
  border-radius: 20px 20px 0 0;
  background: var(--stc-drawer-bg);
  border-top: 1px solid var(--stc-line-strong);
  padding: 10px 14px calc(16px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 4px;
  transform: translate3d(0, 100%, 0);
  transition: transform 0.2s var(--stc-ease);
}

#${ROOT_ID} .stc-sub-overlay.is-open .stc-sheet {
  transform: translate3d(0, 0, 0);
}

#${ROOT_ID} .stc-sheet-handle {
  width: 36px;
  height: 4px;
  border-radius: 99px;
  background: var(--stc-line-strong);
  margin: 0 auto 8px;
}

#${ROOT_ID} .stc-sheet-title {
  font-size: 12.5px;
  color: var(--stc-muted);
  padding: 2px 8px 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID} .stc-sheet-item {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-ink);
  width: 100%;
  padding: 12px 10px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  text-align: left;
}

#${ROOT_ID} .stc-sheet-item:hover {
  background: var(--stc-pill);
}

#${ROOT_ID} .stc-sheet-item.is-danger {
  color: var(--stc-danger);
}

#${ROOT_ID} .stc-sheet-item i {
  width: 18px;
  text-align: center;
  opacity: 0.82;
}

/* Mobile Viewport Adaptation: Modal vs Fullscreen */
@media (max-width: 720px) {
  #${ROOT_ID}[data-stc-window="fullscreen"] {
    padding: 0;
  }
  #${ROOT_ID}[data-stc-window="fullscreen"] .stc-shell {
    width: 100vw !important;
    height: 100vh !important;
    height: 100dvh !important;
    max-height: 100dvh !important;
    border-radius: 0;
    border: none;
    padding-top: env(safe-area-inset-top, 0px);
  }
  #${ROOT_ID}[data-stc-window="modal"] {
    padding: 12px;
  }
  #${ROOT_ID}[data-stc-window="modal"] .stc-shell {
    width: calc(100vw - 24px) !important;
    height: min(82dvh, 700px) !important;
    max-height: 86dvh !important;
  }
  #${ROOT_ID} .stc-header {
    padding: 10px 14px;
  }
  #${ROOT_ID} .stc-controls {
    padding: 8px 14px;
  }
}

/* Floating In-Chat Find Bar (Word / Browser Ctrl+F Style) */
#st-cat-findbar {
  position: fixed;
  top: calc(12px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translate3d(-50%, -12px, 0);
  z-index: 2147483005;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: calc(100vw - 20px);
  padding: 6px 8px 6px 12px;
  border-radius: 999px;
  background: rgb(from var(--SmartThemeBlurTintColor, #1e2026) r g b / 0.96);
  color: var(--SmartThemeBodyColor, #f1f3f5);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif;
  font-size: 13px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

#st-cat-findbar.is-open {
  opacity: 1;
  pointer-events: auto;
  transform: translate3d(-50%, 0, 0);
}

#st-cat-findbar .stc-fb-icon {
  font-size: 12px;
  opacity: 0.72;
  flex-shrink: 0;
}

#st-cat-findbar .stc-fb-query {
  max-width: 110px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
}

#st-cat-findbar .stc-fb-count {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  opacity: 0.78;
  white-space: nowrap;
  flex-shrink: 0;
}

#st-cat-findbar .stc-fb-sep {
  width: 1px;
  height: 16px;
  background: currentColor;
  opacity: 0.18;
  flex-shrink: 0;
}

#st-cat-findbar .stc-fb-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: inherit;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12.5px;
  flex-shrink: 0;
  transition: background-color 0.12s ease;
}

#st-cat-findbar .stc-fb-btn:hover,
#st-cat-findbar .stc-fb-btn:active {
  background: rgba(128, 128, 128, 0.24);
}

/* Exact In-Chat Highlighted Match */
mark.stc-find-hit {
  background: rgba(250, 204, 21, 0.36);
  color: inherit;
  border-radius: 3px;
  padding: 0 1px;
}

mark.stc-find-hit.is-active {
  background: #f59e0b;
  color: #111111;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.42);
}
`;

// === src/ui/modals.js ===
// Zero-native dialogs: SmartTheme-adaptive Confirm, Prompt, and Mobile Bottom Action Sheet

function getModalMountRoot() {
  return doc.getElementById(ROOT_ID) || doc.body;
}

function openConfirmDialog({ title, message, confirmText = '确认', cancelText = '取消', danger = false }) {
  return new Promise((resolve) => {
    const mount = getModalMountRoot();
    const overlay = doc.createElement('div');
    overlay.className = 'stc-sub-overlay';
    stopOverlayBubble(overlay);

    overlay.innerHTML = `
      <div class="stc-dialog" role="dialog" aria-modal="true">
        <div class="stc-dialog-title">${escapeHtml(title)}</div>
        <div class="stc-dialog-msg">${escapeHtml(message)}</div>
        <div class="stc-dialog-actions">
          <button type="button" class="stc-btn" data-act="cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="stc-btn ${danger ? 'stc-btn-danger' : 'stc-btn-primary'}" data-act="ok">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      doc.removeEventListener('keydown', onKey, true);
      overlay.classList.remove('is-open');
      host.setTimeout(() => overlay.remove(), 160);
      resolve(val);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(false);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        finish(true);
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(false);
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      finish(btn.dataset.act === 'ok');
    });

    doc.addEventListener('keydown', onKey, true);
    mount.appendChild(overlay);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
  });
}

function openPromptDialog({ title, placeholder = '', defaultValue = '', confirmText = '保存', cancelText = '取消' }) {
  return new Promise((resolve) => {
    const mount = getModalMountRoot();
    const overlay = doc.createElement('div');
    overlay.className = 'stc-sub-overlay';
    stopOverlayBubble(overlay);

    overlay.innerHTML = `
      <div class="stc-dialog" role="dialog" aria-modal="true">
        <div class="stc-dialog-title">${escapeHtml(title)}</div>
        <input type="text" class="stc-input" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(defaultValue)}" />
        <div class="stc-dialog-actions">
          <button type="button" class="stc-btn" data-act="cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="stc-btn stc-btn-primary" data-act="ok">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    const input = overlay.querySelector('.stc-input');
    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      doc.removeEventListener('keydown', onKey, true);
      overlay.classList.remove('is-open');
      host.setTimeout(() => overlay.remove(), 160);
      resolve(val);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(null);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        finish(input.value);
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(null);
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      finish(btn.dataset.act === 'ok' ? input.value : null);
    });

    doc.addEventListener('keydown', onKey, true);
    mount.appendChild(overlay);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    host.setTimeout(() => {
      try {
        input.focus();
        input.select();
      } catch {}
    }, 30);
  });
}

function openActionSheet({ title, items }) {
  return new Promise((resolve) => {
    const mount = getModalMountRoot();
    const overlay = doc.createElement('div');
    overlay.className = 'stc-sub-overlay is-sheet';
    stopOverlayBubble(overlay);

    const rowsHtml = items.map((it) => `
      <button type="button" class="stc-sheet-item ${it.danger ? 'is-danger' : ''}" data-key="${escapeHtml(it.key)}">
        <i class="${escapeHtml(it.icon || 'fa-solid fa-circle-dot')}"></i>
        <span>${escapeHtml(it.label)}</span>
      </button>
    `).join('');

    overlay.innerHTML = `
      <div class="stc-sheet" role="dialog" aria-modal="true">
        <div class="stc-sheet-handle"></div>
        ${title ? `<div class="stc-sheet-title">${escapeHtml(title)}</div>` : ''}
        ${rowsHtml}
      </div>
    `;

    let done = false;
    const finish = (key) => {
      if (done) return;
      done = true;
      doc.removeEventListener('keydown', onKey, true);
      overlay.classList.remove('is-open');
      host.setTimeout(() => overlay.remove(), 180);
      resolve(key);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(null);
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(null);
      const btn = e.target.closest('.stc-sheet-item');
      if (!btn) return;
      finish(btn.dataset.key);
    });

    doc.addEventListener('keydown', onKey, true);
    mount.appendChild(overlay);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
  });
}

// === src/ui/find-bar.js ===
// Floating Word/Browser-style in-chat Find Bar with exact DOM text highlighting & prev/next navigation

const findBar = (() => {
  let barEl = null;
  let activeQuery = '';
  // entries: [{ mesId, occInMes }]
  let entries = [];
  let cursor = -1;
  let markedMarks = [];
  let onReopenCatalog = null;
  let customMarkFocusHandler = null;
  // 定位前的位置快照，用于「回到原处」
  let returnPoint = null;

  function setMarkFocusHandler(fn) {
    customMarkFocusHandler = typeof fn === 'function' ? fn : null;
  }

  function clearDomHighlights() {
    if (markedMarks.length === 0) return;
    const touchedParents = new Set();
    for (const mark of markedMarks) {
      try {
        const parent = mark.parentNode;
        if (!parent) continue;
        const textNode = doc.createTextNode(mark.textContent || '');
        parent.replaceChild(textNode, mark);
        touchedParents.add(parent);
      } catch {}
    }
    for (const p of touchedParents) {
      try { p.normalize(); } catch {}
    }
    markedMarks = [];
  }

  function highlightMatchesInMessage(mesEl, query) {
    clearDomHighlights();
    if (!mesEl || !query) return [];
    const container = mesEl.querySelector('.mes_text') || mesEl;
    const qLower = query.toLowerCase();
    const qLen = query.length;
    if (!qLen) return [];

    const textNodes = [];
    const walker = doc.createTreeWalker(container, host.NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return host.NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') {
          return host.NodeFilter.FILTER_REJECT;
        }
        if (p.closest('[hidden], details:not([open]), [style*="display: none"], [style*="display:none"]')) {
          return host.NodeFilter.FILTER_REJECT;
        }
        if (!node.nodeValue || !node.nodeValue.toLowerCase().includes(qLower)) {
          return host.NodeFilter.FILTER_SKIP;
        }
        return host.NodeFilter.FILTER_ACCEPT;
      },
    });

    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);

    const marks = [];
    for (const node of textNodes) {
      const val = node.nodeValue || '';
      const lower = val.toLowerCase();
      let idx = 0;
      let pos;
      const frag = doc.createDocumentFragment();
      while ((pos = lower.indexOf(qLower, idx)) !== -1) {
        if (pos > idx) frag.appendChild(doc.createTextNode(val.slice(idx, pos)));
        const mark = doc.createElement('mark');
        mark.className = 'stc-find-hit';
        mark.textContent = val.slice(pos, pos + qLen);
        frag.appendChild(mark);
        marks.push(mark);
        idx = pos + qLen;
      }
      if (idx < val.length) frag.appendChild(doc.createTextNode(val.slice(idx)));
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    }

    markedMarks = marks;
    return marks;
  }

  function buildEntriesFromItems(items, query) {
    const qLower = String(query || '').trim().toLowerCase();
    if (!qLower || !Array.isArray(items)) return [];
    const out = [];
    const seenMes = new Set();

    for (const item of items) {
      if (!item || seenMes.has(item.mesId)) continue;
      seenMes.add(item.mesId);
      const text = String(item.fullText || '').toLowerCase();
      let pos = 0;
      let occ = 0;
      while ((pos = text.indexOf(qLower, pos)) !== -1) {
        out.push({ mesId: item.mesId, occInMes: occ, charIndex: pos, totalLength: text.length });
        occ++;
        pos += qLower.length;
        if (occ >= 25) break;
      }
      if (occ === 0) {
        out.push({ mesId: item.mesId, occInMes: 0, charIndex: 0, totalLength: text.length });
      }
    }
    return out;
  }

  function updateBarUI() {
    if (!barEl) return;
    const qEl = barEl.querySelector('[data-fb="query"]');
    const cntEl = barEl.querySelector('[data-fb="count"]');
    if (qEl) qEl.textContent = activeQuery;
    if (cntEl) cntEl.textContent = entries.length > 0 ? `${cursor + 1}/${entries.length}` : '0/0';
  }

  async function focusCurrent() {
    if (cursor < 0 || cursor >= entries.length) return;
    const entry = entries[cursor];
    updateBarUI();

    const targetMes = await ensureMessageLoaded(entry.mesId);
    if (!targetMes) {
      await jumpToMessage(entry.mesId, { charIndex: entry.charIndex, totalLength: entry.totalLength });
      return;
    }

    // Highlight exact text occurrences in DOM and center the exact occurrence
    const marks = highlightMatchesInMessage(targetMes, activeQuery);
    if (marks.length > 0) {
      const targetMark = marks[Math.min(entry.occInMes, marks.length - 1)];
      for (const m of marks) m.classList.remove('is-active');
      targetMark.classList.add('is-active');

      let handled = false;
      if (customMarkFocusHandler) {
        try {
          handled = Boolean(await customMarkFocusHandler(targetMes, targetMark));
        } catch (e) {
          console.warn('[ST-Catalog] Custom mark focus handler error:', e);
        }
      } else if (host.STReader?.isEnabled?.() && typeof host.STReader.focusMark === 'function') {
        try {
          handled = Boolean(await host.STReader.focusMark(targetMes, targetMark));
        } catch (e) {
          console.warn('[ST-Catalog] STReader.focusMark error:', e);
        }
      }

      if (!handled) {
        targetMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      await jumpToMessage(entry.mesId, { charIndex: entry.charIndex, totalLength: entry.totalLength });
    }
  }

  function syncReturnBtn() {
    if (!barEl) return;
    const btn = barEl.querySelector('[data-fb-act="return"]');
    if (btn) btn.style.display = returnPoint ? '' : 'none';
  }

  async function returnToOrigin() {
    if (!returnPoint) return;
    const point = returnPoint;
    clearDomHighlights();
    const ok = await restoreViewPosition(point);
    if (!ok) {
      notify('warning', '无法回到定位前的位置，该楼层可能已不在当前聊天中');
      return;
    }
    close();
    notify('success', '已回到定位前的位置');
  }

  function ensureBar() {
    if (barEl && doc.body.contains(barEl)) return barEl;
    barEl = doc.createElement('div');
    barEl.id = FINDBAR_ID;
    barEl.innerHTML = `
      <span class="stc-fb-icon"><i class="fa-solid fa-magnifying-glass"></i></span>
      <span class="stc-fb-query" data-fb="query"></span>
      <span class="stc-fb-count" data-fb="count">0/0</span>
      <span class="stc-fb-sep"></span>
      <button type="button" class="stc-fb-btn" data-fb-act="prev" title="上一处"><i class="fa-solid fa-chevron-up"></i></button>
      <button type="button" class="stc-fb-btn" data-fb-act="next" title="下一处"><i class="fa-solid fa-chevron-down"></i></button>
      <button type="button" class="stc-fb-btn" data-fb-act="return" title="回到定位前的位置"><i class="fa-solid fa-rotate-left"></i></button>
      <button type="button" class="stc-fb-btn stc-fb-toc" data-fb-act="toc" title="返回目录"><i class="fa-solid fa-bars"></i></button>
      <button type="button" class="stc-fb-btn" data-fb-act="close" title="关闭查找"><i class="fa-solid fa-xmark"></i></button>
    `;

    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((evt) => {
      barEl.addEventListener(evt, (e) => e.stopPropagation(), { signal: lifecycle.signal });
    });

    barEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-fb-act]');
      if (!btn) return;
      const act = btn.dataset.fbAct;
      if (act === 'prev' && entries.length > 0) {
        cursor = (cursor - 1 + entries.length) % entries.length;
        focusCurrent();
      } else if (act === 'next' && entries.length > 0) {
        cursor = (cursor + 1) % entries.length;
        focusCurrent();
      } else if (act === 'return') {
        await returnToOrigin();
      } else if (act === 'toc') {
        const reopen = onReopenCatalog;
        if (typeof reopen === 'function') reopen();
      } else if (act === 'close') {
        close();
      }
    }, { signal: lifecycle.signal });

    doc.body.appendChild(barEl);
    return barEl;
  }

  async function open({ query, items, targetMesId, targetCharIndex = 0, reopenCatalog }) {
    const q = String(query || '').trim();
    if (!q) return;
    onReopenCatalog = reopenCatalog || null;
    activeQuery = q;
    // 记录“定位前”的位置（每次新搜索都重新记录）
    returnPoint = captureViewPosition();
    entries = buildEntriesFromItems(items, q);
    if (entries.length === 0) {
      entries = [{ mesId: Number(targetMesId), occInMes: 0, charIndex: targetCharIndex, totalLength: 0 }];
    }

    // Find closest entry matching targetMesId & targetCharIndex
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].mesId !== Number(targetMesId)) continue;
      const dist = Math.abs((entries[i].charIndex || 0) - Number(targetCharIndex || 0));
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    cursor = bestIdx;

    ensureBar();
    syncReturnBtn();
    themeEngine.syncFindBar(barEl, store.get());
    barEl.classList.add('is-open');
    await focusCurrent();
  }

  function close() {
    clearDomHighlights();
    activeQuery = '';
    entries = [];
    cursor = -1;
    returnPoint = null;
    if (barEl) {
      barEl.remove();
      barEl = null;
    }
  }

  addCleanup(close);

  return { open, close, setMarkFocusHandler };
})();

// === src/ui/row-actions.js ===
// Extracted row context sheet & tab management actions (keeps panel.js focused on rendering & orchestration)

function createRowActions({
  getCachedIndex,
  getActiveTab,
  setActiveTab,
  getItemTargetIds,
  closePanel,
  renderList,
  startRangeFrom,
  getBookmark = () => null,
  toggleBookmark = () => false,
  saveBookmarkNote = () => false,
  onMessagesDeleted = () => {},
}) {
  async function handleCreateTab() {
    const name = await openPromptDialog({
      title: '新建分组',
      placeholder: '输入分组名称',
      confirmText: '创建',
    });
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    if (trimmed === '全部' || trimmed === '未分组') {
      notify('warning', '该名称不可用');
      return;
    }
    const ctx = getSTContext();
    const chatId = ctx?.chatId || 'default';
    const existing = store.getChatTabs(chatId);
    if (existing.includes(trimmed)) {
      notify('info', '分组已存在');
      return;
    }
    store.setChatTabs(chatId, [...existing, trimmed]);
    invalidateParseCache();
    setActiveTab(trimmed);
    renderList();
  }

  function handlePruneEmptyTabs() {
    const ctx = getSTContext();
    const chat = ctx?.chat || [];
    const chatId = String(ctx?.chatId || 'default');
    const ttMeta = getCachedTTMeta(chatId);
    const used = new Set();
    for (let i = 0; i < chat.length; i++) {
      const t = ttMeta?.tabs?.[String(i)] ?? chat[i]?.extra?.twtMuluTab;
      if (t) used.add(t);
    }
    const current = store.getChatTabs(chatId);
    const kept = current.filter((t) => used.has(t));
    const removed = current.length - kept.length;
    if (removed === 0) {
      notify('info', '没有空分组');
      return;
    }
    store.setChatTabs(chatId, kept);
    const activeTab = getActiveTab();
    if (activeTab !== '__all__' && activeTab !== '__uncat__' && !kept.includes(activeTab)) {
      setActiveTab('__all__');
    }
    invalidateParseCache();
    renderList();
    notify('success', `已清理 ${removed} 个空分组`);
  }

  async function pickTabForIds(targetIds) {
    const tabs = getCachedIndex()?.tabs || [];
    const items = [
      { key: '__clear__', label: '移出分组', icon: 'fa-solid fa-folder-minus' },
      ...tabs.map((t) => ({ key: `tab:${t}`, label: t, icon: 'fa-regular fa-folder' })),
      { key: '__new__', label: '新建分组', icon: 'fa-solid fa-plus' },
    ];
    const choice = await openActionSheet({ title: '归类分组', items });
    if (!choice) return;

    if (choice === '__clear__') {
      await setMessagesTabBatch(targetIds, '');
      notify('success', '已移出分组');
      renderList({ preserveScroll: true });
    } else if (choice === '__new__') {
      const name = await openPromptDialog({ title: '新建分组', placeholder: '输入分组名称', confirmText: '确定' });
      if (!name || !name.trim()) return;
      const trimmed = name.trim();
      const ctx = getSTContext();
      const chatId = ctx?.chatId || 'default';
      store.setChatTabs(chatId, [...store.getChatTabs(chatId), trimmed]);
      await setMessagesTabBatch(targetIds, trimmed);
      notify('success', `已归类至 ${trimmed}`);
      renderList({ preserveScroll: true });
    } else if (choice.startsWith('tab:')) {
      const tabName = choice.slice(4);
      await setMessagesTabBatch(targetIds, tabName);
      notify('success', `已归类至 ${tabName}`);
      renderList({ preserveScroll: true });
    }
  }

  async function openRowSheet(item) {
    const bookmark = getBookmark(item.mesId);
    // Read the flag from the chat itself: the cached item can be a render behind (or
    // was hidden from SillyTavern's own eye icon), and then the sheet offers 隐藏 on
    // an already hidden floor and the toast contradicts it.
    const msg = getSTContext()?.chat?.[item.mesId];
    const hidden = Boolean(msg && (msg.is_system || msg.extra?.is_system));
    const items = [
      { key: 'jump', label: '定位跳转', icon: 'fa-solid fa-location-arrow' },
      item.kind === 'floor' || item.kind === 'catalog'
        ? {
            key: 'bookmark',
            label: bookmark ? '移除书签' : '加入书签',
            icon: bookmark ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark',
          }
        : null,
      bookmark
        ? { key: 'bookmark-note', label: bookmark.note ? '编辑书签备注' : '添加书签备注', icon: 'fa-regular fa-pen-to-square' }
        : null,
      { key: 'rename', label: '重命名', icon: 'fa-regular fa-pen-to-square' },
      { key: 'tab', label: '归类分组', icon: 'fa-regular fa-folder' },
      {
        key: 'toggle-hide',
        label: hidden ? '显示楼层' : '隐藏楼层',
        icon: hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash',
      },
      { key: 'range-from', label: '从此连选', icon: 'fa-solid fa-arrows-left-right-to-line' },
      { key: 'delete', label: '删除楼层', icon: 'fa-regular fa-trash-can', danger: true },
    ].filter(Boolean);

    const choice = await openActionSheet({
      title: `#${item.mesId} · ${item.title}`,
      items,
    });
    if (!choice) return;

    if (choice === 'jump') {
      closePanel();
      await jumpToMessage(item.mesId);
    } else if (choice === 'bookmark') {
      const added = toggleBookmark(item.mesId);
      notify('success', added ? '已加入书签' : '已移除书签');
      renderList({ preserveScroll: true });
    } else if (choice === 'bookmark-note') {
      const next = await openPromptDialog({
        title: '书签备注',
        placeholder: '写点什么…',
        defaultValue: bookmark?.note || '',
        confirmText: '保存',
      });
      if (next !== null) {
        saveBookmarkNote(item.mesId, next);
        renderList({ preserveScroll: true });
      }
    } else if (choice === 'rename') {
      const next = await openPromptDialog({
        title: '重命名',
        placeholder: '留空恢复默认标题',
        defaultValue: item.hasCustomTitle ? item.title : '',
        confirmText: '保存',
      });
      if (next !== null) {
        await renameMessageTitle(item.mesId, next);
        renderList({ preserveScroll: true });
      }
    } else if (choice === 'tab') {
      await pickTabForIds(getItemTargetIds(item));
    } else if (choice === 'toggle-hide') {
      await setMessagesHiddenBatch([item.mesId], hidden);
      notify('success', hidden ? '已显示' : '已隐藏');
      renderList({ preserveScroll: true });
    } else if (choice === 'range-from') {
      startRangeFrom(item);
    } else if (choice === 'delete') {
      const ok = await openConfirmDialog({
        title: '删除楼层',
        message: `确定永久删除 #${item.mesId} 吗？`,
        confirmText: '删除',
        danger: true,
      });
      if (!ok) return;
      await deleteMessagesBatch([item.mesId]);
      onMessagesDeleted([item.mesId]);
      notify('success', '已删除');
      renderList({ preserveScroll: true });
    }
  }

  return {
    handleCreateTab,
    handlePruneEmptyTabs,
    pickTabForIds,
    openRowSheet,
  };
}

// === src/ui/settings-drawer.js ===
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
  // answered. No totals — the list says which floors have what; the second line only
  // appears when something is off, and carries the diagnosis.
  const statusRows = floorFlagStatus().map((s) => `
    <div class="stc-setting-row stc-status-row ${s.note ? 'has-note' : ''}">
      <span class="stc-setting-label">${escapeHtml(s.label)}</span>
      <span class="stc-status ${s.ready ? 'is-on' : 'is-off'}">${s.ready ? '已连接' : '未检测到'}</span>
      ${s.note ? `<span class="stc-status-note">${escapeHtml(s.note)}</span>` : ''}
    </div>
  `).join('');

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

// === src/ui/panel.js ===
// Main overlay panel: full-chrome theme slots (header/subbar/row/footer), 1-col & 2-col grids, batch dock

const catalogPanel = (() => {
  let rootEl = null;
  let refs = {};
  let isOpen = false;
  let isBatch = false;
  let isSearchOpen = false;
  let rangeMode = false;
  let rangeStart = null;
  let activeTab = '__all__';
  let floorFilter = 'all';
  let searchQuery = '';
  let currentMesId = null;
  let cachedIndex = null;
  let renderedItems = [];
  let renderToken = 0;
  let searchTimer = null;
  const activeFilters = { bm: false, img: false, tts: false, cm: false, mc: false };
  let filterCounts = { bm: 0, img: 0, tts: 0, cm: 0, mc: 0 };
  let anchorSettleToken = 0;
  let anchorUserScrolled = false;
  let userScrolledSinceOpen = false;
  // Where the list was showing when the panel last closed. SillyTavern reports the
  // reading floor from the rendered chat, so once the visible floors are hidden it
  // answers null — this is the only thing left to reopen at the same place.
  let lastTopAnchor = null;
  let lastFocus = null;
  let flagObserver = null;
  let flagObserverCleanupRegistered = false;
  let flagRefreshTimer = 0;
  let flagLastRefresh = 0;
  let flagRefreshPasses = 0;
  let comicWarmRetried = false;
  let bookmarkMap = new Map();
  let floorFlags = new Map();
  let currentChar = { name: '目录', avatarUrl: '' };
  // Where the reader was when the panel opened, plus the chat offset that answer
  // belongs to. Closing the panel without the chat having moved reuses it instead of
  // asking the DOM again (see close()).
  let openedReadingId = null;
  let openedChatTop = null;
  const selectedIds = new Set();
  const rowByMesId = new Map();
  let dockRaf = 0;

  // virtual window state
  let vMode = false;
  let vOffsets = null;
  let vAvg = 66;
  let vGap = 8;
  let vCols = 1;
  let vLines = 0;
  let vStart = -1;
  let vEnd = -1;
  let vScrollRaf = 0;
  const vHeights = new Map();
  const fillers = { top: null, bottom: null };

  const CHUNK_SIZE = 120;
  // Above this many rows only a window is rendered. Below it the whole list stays
  // in the DOM (cheaper to reason about, and small lists do not need it).
  const VIRTUAL_THRESHOLD = 150;
  const V_BUFFER = 6;
  // How many late-decoration passes one open does. Most late marks arrive through their
  // own channels — the chat MutationObserver below, 段评's event, 相册's warm-up — and
  // these passes only cover sources with no event (ST-iPhonie's voiced set, a slow paint
  // wave). Measured cost: ~1ms per pass at 3000 floors (~6ms at 6x throttle), so two is
  // the useful half of "catch it a beat later" without paying for a timer chain.
  const FLAG_REFRESH_PASSES = 2;

  const raf = typeof host.requestAnimationFrame === 'function'
    ? (cb) => host.requestAnimationFrame(cb)
    : (cb) => host.setTimeout(cb, 16);

  function buildDefaultHeaderHtml(theme, prefs, totalCount) {
    const badgeHtml = typeof theme?.renderBadge === 'function' ? theme.renderBadge(currentChar, prefs) : '';
    const isCat = prefs.viewMode !== 'floors';
    return `
      <div class="stc-header-left">
        ${badgeHtml ? `<div class="stc-theme-badge">${badgeHtml}</div>` : ''}
        <div class="stc-seg" role="tablist">
          <button type="button" class="stc-seg-btn ${isCat ? 'is-active' : ''}" data-view="catalog">目录</button>
          <button type="button" class="stc-seg-btn ${!isCat ? 'is-active' : ''}" data-view="floors">楼层</button>
        </div>
        <span class="stc-count-badge" data-ref="count">${totalCount}</span>
      </div>
      <div class="stc-header-right">
        <button type="button" class="stc-icon-btn ${isSearchOpen || searchQuery ? 'is-active' : ''}" data-act="toggle-search" title="搜索">
          <i class="fa-solid fa-magnifying-glass"></i>
        </button>
        <button type="button" class="stc-icon-btn ${isBatch ? 'is-active' : ''}" data-act="toggle-batch" title="多选">
          <i class="fa-solid fa-list-check"></i>
        </button>
        <div class="stc-tool-group" data-ref="toolGroup">
          <div class="stc-tool-extras">
            <button type="button" class="stc-icon-btn" data-tool="density" title="切换形态">
              <i class="fa-solid ${prefs.density === 'compact' ? 'fa-grip-lines' : 'fa-bars-staggered'}"></i>
            </button>
            <button type="button" class="stc-icon-btn" data-tool="sort" title="切换排序">
              <i class="fa-solid ${prefs.sortOrder === 'asc' ? 'fa-arrow-down-short-wide' : 'fa-arrow-up-wide-short'}"></i>
            </button>
            <button type="button" class="stc-icon-btn" data-tool="settings" title="设置">
              <i class="fa-solid fa-sliders"></i>
            </button>
            <button type="button" class="stc-icon-btn" data-tool="refresh" title="刷新并检查更新">
              <i class="fa-solid fa-arrows-rotate"></i>
            </button>
          </div>
          <button type="button" class="stc-icon-btn" data-tool="toggle-extras" title="更多工具">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          <button type="button" class="stc-icon-btn" data-act="close" title="关闭">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>
    `;
  }

  function ensureMounted() {
    if (rootEl && doc.body.contains(rootEl)) return rootEl;

    const existing = doc.getElementById(ROOT_ID);
    if (existing) existing.remove();

    rootEl = doc.createElement('div');
    rootEl.id = ROOT_ID;
    stopOverlayBubble(rootEl);

    rootEl.innerHTML = `
      <div class="stc-backdrop" data-act="close"></div>
      <div class="stc-shell" role="dialog" aria-modal="true" tabindex="-1">
        <div class="stc-hero-bg-slot" data-ref="heroSlot"></div>
        <div class="stc-header" data-ref="header"></div>
        <div class="stc-subbar-slot" data-ref="subbarSlot"></div>

        <div class="stc-controls" data-ref="controls">
          <div class="stc-search-row" data-ref="searchRow">
            <div class="stc-search-box">
              <i class="fa-solid fa-magnifying-glass"></i>
              <input type="text" class="stc-search-input" data-ref="search" placeholder="搜索标题、楼层或正文" />
              <button type="button" class="stc-search-clear" data-ref="searchClear" aria-label="清空">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
          <div class="stc-tabs-row" data-ref="tabsRow"></div>
        </div>

        <div class="stc-list" data-ref="list"></div>
        <div class="stc-footer-slot" data-ref="footerSlot"></div>

        <div class="stc-batch-dock" data-ref="batchDock">
          <div class="stc-dock-top">
            <span class="stc-dock-count" data-ref="dockCount" role="status" aria-live="polite">已选 0</span>
            <div class="stc-dock-helpers">
              <button type="button" class="stc-btn stc-btn-xs" data-batch="scope" data-ref="scopeBtn">整章</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="all">全选</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="invert">反选</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="range" data-ref="rangeBtn">连选</button>
              <button type="button" class="stc-btn stc-btn-xs" data-batch="clear">清空</button>
              <button type="button" class="stc-btn stc-btn-xs stc-btn-primary" data-act="exit-batch">完成</button>
            </div>
          </div>
          <div class="stc-dock-ops">
            <button type="button" class="stc-btn" data-op="tab"><i class="fa-regular fa-folder"></i> 归类</button>
            <button type="button" class="stc-btn" data-op="hide"><i class="fa-regular fa-eye-slash"></i> 隐藏</button>
            <button type="button" class="stc-btn" data-op="show"><i class="fa-regular fa-eye"></i> 显示</button>
            <button type="button" class="stc-btn stc-btn-danger" data-op="delete"><i class="fa-regular fa-trash-can"></i> 删除</button>
          </div>
        </div>

        <div class="stc-drawer-mask" data-ref="drawerMask"></div>
        <div class="stc-drawer" data-ref="drawer"></div>
      </div>
    `;

    refs = {
      heroSlot: rootEl.querySelector('[data-ref="heroSlot"]'),
      header: rootEl.querySelector('[data-ref="header"]'),
      subbarSlot: rootEl.querySelector('[data-ref="subbarSlot"]'),
      controls: rootEl.querySelector('[data-ref="controls"]'),
      searchRow: rootEl.querySelector('[data-ref="searchRow"]'),
      search: rootEl.querySelector('[data-ref="search"]'),
      searchClear: rootEl.querySelector('[data-ref="searchClear"]'),
      tabsRow: rootEl.querySelector('[data-ref="tabsRow"]'),
      list: rootEl.querySelector('[data-ref="list"]'),
      footerSlot: rootEl.querySelector('[data-ref="footerSlot"]'),
      dockCount: rootEl.querySelector('[data-ref="dockCount"]'),
      scopeBtn: rootEl.querySelector('[data-ref="scopeBtn"]'),
      rangeBtn: rootEl.querySelector('[data-ref="rangeBtn"]'),
      drawerMask: rootEl.querySelector('[data-ref="drawerMask"]'),
      drawer: rootEl.querySelector('[data-ref="drawer"]'),
    };

    bindPanelEvents();
    doc.body.appendChild(rootEl);
    addCleanup(() => {
      const node = doc.getElementById(ROOT_ID);
      if (node) node.remove();
      rootEl = null;
      isOpen = false;
    });

    return rootEl;
  }

  function buildChromeCtx() {
    const prefs = store.get();
    const totalItems = renderedItems.length;
    const totalFloors = cachedIndex?.totalFloors || 0;
    const totalWords = (cachedIndex?.catalogItems || []).reduce((acc, it) => acc + (it.charCount || 0), 0);
    const progressPct = totalFloors > 1 && currentMesId != null
      ? Math.min(100, Math.max(0, Math.round(((currentMesId + 1) / totalFloors) * 100)))
      : 0;
    return {
      prefs,
      charMeta: currentChar,
      totalItems,
      totalFloors,
      totalWords,
      progressPct,
      isBatch,
      isSearchOpen: isSearchOpen || searchQuery.length > 0,
    };
  }

  function renderThemeChrome() {
    if (!rootEl) return;
    const prefs = store.get();
    const theme = themeEngine.apply(rootEl, prefs);
    const chromeCtx = buildChromeCtx();

    // Hero slot
    const heroHtml = typeof theme?.renderHero === 'function' ? theme.renderHero(chromeCtx) : '';
    refs.heroSlot.innerHTML = heroHtml || '';
    refs.heroSlot.style.display = heroHtml ? '' : 'none';

    // Header slot (custom or default)
    if (typeof theme?.renderHeader === 'function') {
      const customHeader = theme.renderHeader(chromeCtx);
      refs.header.innerHTML = customHeader || '';
      refs.header.style.display = customHeader ? '' : 'none';
    } else {
      refs.header.style.display = '';
      refs.header.innerHTML = buildDefaultHeaderHtml(theme, prefs, chromeCtx.totalItems);
    }

    // Subbar slot
    const subbarHtml = typeof theme?.renderSubbar === 'function' ? theme.renderSubbar(chromeCtx) : '';
    refs.subbarSlot.innerHTML = subbarHtml || '';
    refs.subbarSlot.style.display = subbarHtml ? '' : 'none';

    // Footer slot
    const footerHtml = typeof theme?.renderFooter === 'function' ? theme.renderFooter(chromeCtx) : '';
    refs.footerSlot.innerHTML = footerHtml || '';
    refs.footerSlot.style.display = footerHtml ? '' : 'none';

    // Grid vs List layout class
    refs.list.classList.toggle('is-grid-2', Boolean(theme?.gridLayout === 2 && prefs.density !== 'compact'));
  }

  function collapseToolbar() {
    const tg = rootEl?.querySelector('[data-ref="toolGroup"]');
    if (!tg) return;
    tg.classList.remove('is-expanded');
    const icon = tg.querySelector('[data-tool="toggle-extras"] i');
    if (icon) icon.className = 'fa-solid fa-chevron-left';
  }

  function openDrawer() {
    collapseToolbar();
    refs.drawer.innerHTML = buildSettingsDrawerHtml(store.get());
    refs.drawerMask.classList.add('is-open');
    refs.drawer.classList.add('is-open');
  }

  function closeDrawer() {
    refs.drawerMask?.classList.remove('is-open');
    refs.drawer?.classList.remove('is-open');
  }

  // Target id arrays are precomputed once per item per render (see prepareItemTargets),
  // so a selection toggle never has to rebuild ranges in the hot path.
  function getItemTargetIds(item) {
    return item.__targets || item.__selfIds || [item.mesId];
  }

  function prepareItemTargets(items, prefs) {
    const chapterScope = prefs.viewMode === 'catalog' && prefs.chapterSelectScope === 'chapter';
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.__selfIds) {
        if (item.endMesId > item.mesId) {
          const ids = [];
          for (let k = item.mesId; k <= item.endMesId; k++) ids.push(k);
          item.__selfIds = ids;
        } else {
          item.__selfIds = [item.mesId];
        }
      }
      if (chapterScope && !item.isToolCall) {
        if (!item.__chapterIds) {
          if (item.chapterEndId > item.chapterStartId) {
            const ids = [];
            for (let k = item.chapterStartId; k <= item.chapterEndId; k++) ids.push(k);
            item.__chapterIds = ids;
          } else {
            item.__chapterIds = item.__selfIds;
          }
        }
        item.__targets = item.__chapterIds;
      } else {
        item.__targets = item.__selfIds;
      }
    }
  }

  function getRowSelectionState(item) {
    const ids = getItemTargetIds(item);
    if (ids.length === 1) return selectedIds.has(ids[0]) ? 'all' : 'none';
    let hits = 0;
    for (let i = 0; i < ids.length; i++) {
      if (selectedIds.has(ids[i])) hits++;
    }
    if (hits === 0) return 'none';
    if (hits === ids.length) return 'all';
    return 'partial';
  }

  function paintRowSelection(row, item) {
    if (!row || !item || !row.isConnected) return;
    const selState = isBatch ? getRowSelectionState(item) : 'none';
    const isStartStr = (isBatch && rangeMode && rangeStart === item.mesId) ? '1' : '0';
    if (row.dataset.selState === selState && row.dataset.isStart === isStartStr) return;

    if (row.dataset.isStart !== isStartStr) {
      row.dataset.isStart = isStartStr;
      row.classList.toggle('is-range-start', isStartStr === '1');
    }

    if (row.dataset.selState !== selState) {
      row.dataset.selState = selState;
      row.classList.toggle('is-selected', selState === 'all');
      row.classList.toggle('is-partial', selState === 'partial');
    }
  }

  function syncDockChrome() {
    if (!rootEl) return;
    const prefs = store.get();
    const isCatalog = prefs.viewMode === 'catalog';

    rootEl.classList.toggle('is-batch', isBatch);
    rootEl.querySelectorAll('[data-act="toggle-batch"]').forEach((b) => b.classList.toggle('is-active', isBatch));
    refs.rangeBtn.classList.toggle('is-active', rangeMode);
    refs.scopeBtn.style.display = isCatalog ? '' : 'none';
    refs.scopeBtn.textContent = prefs.chapterSelectScope === 'chapter' ? '整章' : '单楼';
    refs.scopeBtn.classList.toggle('is-active', prefs.chapterSelectScope === 'chapter');
    const label = `已选 ${selectedIds.size}`;
    if (refs.dockCount.textContent !== label) refs.dockCount.textContent = label;
  }

  function paintAllRows() {
    if (!rootEl) return;
    const kids = refs.list.children;
    for (let i = 0; i < kids.length; i++) {
      const row = kids[i];
      if (!row.classList.contains('stc-row')) continue;
      const item = renderedItems[Number(row.dataset.itemIdx)];
      if (item) paintRowSelection(row, item);
    }
  }

  function scheduleDockSync() {
    if (dockRaf) return;
    dockRaf = raf(() => {
      dockRaf = 0;
      syncDockChrome();
    });
  }

  // only: single-row fast path ({ row, item }) — avoids an O(N) walk on every tap
  function patchSelectionUI(opts = {}) {
    if (!rootEl) return;
    scheduleDockSync();
    if (opts.only) {
      paintRowSelection(opts.only.row, opts.only.item);
      return;
    }
    paintAllRows();
  }

  // Extensions decorate floors asynchronously (and ST lazy-loads old ones), so a
  // single scan at open only sees the tail. Watch the chat for new marks and
  // re-index, otherwise the badges and their counts stay permanently partial.
  const FLAG_MARK_SELECTOR = '[data-sttts-action],[data-sttts-line],[data-sttts-bar],[data-bbi-slot]';

  function isFlagMarkNode(node) {
    if (!node || node.nodeType !== 1) return false;
    try {
      if (node.matches && node.matches(FLAG_MARK_SELECTOR)) return true;
      return Boolean(node.querySelector && node.querySelector(FLAG_MARK_SELECTOR));
    } catch {
      return false;
    }
  }

  function sameFlagMap(a, b) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) {
      const other = b.get(k);
      if (!other) return false;
      // Compare every kind generically: naming image/voice here meant a late 段评
      // mark was treated as "nothing changed" and never repainted.
      for (const kind in v) if (!other[kind]) return false;
      for (const kind in other) if (!v[kind]) return false;
    }
    return true;
  }

  // 相册 keeps its 画卷 directory out of memory until asked. Newer builds answer
  // `ensureScrollWorks()`; ask on open so the marks are there a beat later instead of
  // after the user has opened the album. A `false` answer means "cannot read right now"
  // (drawing in progress, or the last save failed), so it is retried once — never in a
  // loop, and the directory is never cleared. Older builds have nothing to ask; the
  // refresh passes below cover them and the settings line says why comics may be missing.
  function warmUpComicSource() {
    const pending = ensureAlbumLoaded();
    if (!pending) return;
    pending.then((ok) => {
      if (!isOpen || lifecycle.disposed) return;
      if (ok) {
        invalidateComicCache();
        scheduleFlagRefresh(true);
        return;
      }
      if (comicWarmRetried) return;
      comicWarmRetried = true;
      host.setTimeout(() => {
        if (isOpen && !lifecycle.disposed) warmUpComicSource();
      }, 2500);
    });
  }

  function scheduleFlagRefresh(force) {
    if (!isOpen || lifecycle.disposed || flagRefreshTimer) return;
    if (!force && flagRefreshPasses >= FLAG_REFRESH_PASSES) return;
    const delay = Math.max(120, 500 - (Date.now() - flagLastRefresh));
    flagRefreshTimer = host.setTimeout(() => {
      flagRefreshTimer = 0;
      if (!isOpen || lifecycle.disposed) return;
      const tPass = stcPerf.now();
      flagRefreshPasses += 1;
      flagLastRefresh = Date.now();
      invalidateFloorFlagCache();
      // Cheap guard: plenty of DOM churn (waveform bars, redraws) does not change
      // which floors carry marks, and re-rendering for those would be pure waste.
      const next = collectFloorFlags(getSTContext()?.chat || [], rememberedForChat(String(getSTContext()?.chatId || 'default')));
      const changed = !sameFlagMap(floorFlags, next);
      if (changed) renderList({ preserveScroll: true });
      stcPerf.log('flagRefresh', tPass, `pass ${flagRefreshPasses} ${changed ? 'changed' : 'same'} ${next.size} flags`);
      // Extensions and their stores finish loading at different times (相册 reads the
      // 画卷 directory on demand, ST paints history in pages), so further passes are
      // scheduled regardless of whether this one changed anything — otherwise a late
      // source would never be noticed while the panel is open.
      if (flagRefreshPasses < FLAG_REFRESH_PASSES) {
        host.setTimeout(() => {
          if (isOpen && !lifecycle.disposed) scheduleFlagRefresh();
        }, 1000);
      }
    }, delay);
  }

  function bindFloorFlagObserver() {
    const chatEl = doc.getElementById('chat');
    if (!chatEl || typeof host.MutationObserver !== 'function') return;
    if (flagObserver) {
      try { flagObserver.disconnect(); } catch {}
    }
    flagObserver = new host.MutationObserver((records) => {
      if (!isOpen) return;
      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        if (rec.type !== 'childList') continue;
        for (let j = 0; j < rec.addedNodes.length; j++) {
          if (isFlagMarkNode(rec.addedNodes[j])) { scheduleFlagRefresh(); return; }
        }
        for (let j = 0; j < rec.removedNodes.length; j++) {
          if (isFlagMarkNode(rec.removedNodes[j])) { scheduleFlagRefresh(); return; }
        }
      }
    });
    flagObserver.observe(chatEl, { childList: true, subtree: true });
    // Registered once for the whole runtime: re-opening the panel used to push a
    // fresh cleanup closure every time, so the cleanup list grew without bound.
    if (!flagObserverCleanupRegistered) {
      flagObserverCleanupRegistered = true;
      addCleanup(() => {
        if (flagObserver) {
          try { flagObserver.disconnect(); } catch {}
          flagObserver = null;
        }
      });
    }
  }

  // The strip is rebuilt from state on every render — cheap (measured ~0.02ms) and it
  // keeps one source of truth — but the nodes are new ones, so keyboard focus would
  // fall back to <body>. Carry it across by which control it was.
  const FOCUS_ATTRS = ['data-filter', 'data-tab', 'data-floor-filter', 'data-act', 'data-tool', 'data-resume', 'data-tab-add', 'data-filter-clear'];

  function focusKeyOf(el) {
    if (!el || !el.getAttribute) return null;
    for (const attr of FOCUS_ATTRS) {
      if (el.hasAttribute(attr)) return [attr, el.getAttribute(attr)];
    }
    return null;
  }

  function renderTabsRow() {
    const focusKey = refs.tabsRow.contains(doc.activeElement) ? focusKeyOf(doc.activeElement) : null;
    const prefs = store.get();
    const searchVisible = isSearchOpen || searchQuery.length > 0;
    refs.searchRow.classList.toggle('is-open', searchVisible);
    rootEl.querySelectorAll('[data-act="toggle-search"]').forEach((b) => b.classList.toggle('is-active', searchVisible));

    refs.tabsRow.classList.remove('is-hidden');
    refs.controls.classList.remove('is-empty');

    const tools = buildTabToolsHtml();
    const wrap = (inner) => `<div class="stc-tabs-scroll">${inner}</div>${tools}`;

    if (prefs.viewMode === 'floors') {
      const filters = [
        { id: 'all', label: '全部' },
        { id: 'ai', label: '角色' },
        { id: 'user', label: '用户' },
        { id: 'hidden', label: '已隐藏' },
      ];
      refs.tabsRow.innerHTML = wrap(filters.map((f) => `
        <button type="button" class="stc-tab-pill ${floorFilter === f.id ? 'is-active' : ''}" data-floor-filter="${f.id}">
          ${f.label}
        </button>
      `).join(''));
      restoreTabFocus(focusKey);
      return;
    }

    const tabs = cachedIndex?.tabs || [];
    if (activeTab !== '__all__' && activeTab !== '__uncat__' && !tabs.includes(activeTab)) {
      activeTab = '__all__';
    }

    const pills = [
      `<button type="button" class="stc-tab-pill ${activeTab === '__all__' ? 'is-active' : ''}" data-tab="__all__">全部</button>`,
      ...tabs.map((t) => `<button type="button" class="stc-tab-pill ${activeTab === t ? 'is-active' : ''}" data-tab="${escapeHtml(t)}">${escapeHtml(t)}</button>`),
      tabs.length ? `<button type="button" class="stc-tab-pill ${activeTab === '__uncat__' ? 'is-active' : ''}" data-tab="__uncat__">未分组</button>` : '',
      `<button type="button" class="stc-tab-pill stc-tab-add" data-tab-add title="新建分组"><i class="fa-solid fa-plus"></i></button>`,
    ];
    refs.tabsRow.innerHTML = wrap(pills.join(''));
    restoreTabFocus(focusKey);
  }

  function restoreTabFocus(key) {
    if (!key) return;
    const [attr, value] = key;
    const next = value === null || value === ''
      ? refs.tabsRow.querySelector(`[${attr}]`)
      : refs.tabsRow.querySelector(`[${attr}="${value.replace(/["\\]/g, '\\$&')}"]`);
    try { next?.focus({ preventScroll: true }); } catch {}
  }

  // Compact tool cluster pinned to the right of the tab strip: icon-only filter
  // toggles (书签/有图/有音) and the resume shortcut, so the panel keeps one
  // control row instead of stacking three.
  function buildTabToolsHtml() {
    const defs = [
      { id: 'bm', icon: 'fa-solid fa-bookmark', label: '书签' },
      { id: 'img', icon: 'fa-regular fa-image', label: '有图' },
      { id: 'tts', icon: 'fa-solid fa-volume-high', label: '有音' },
      { id: 'cm', icon: 'fa-regular fa-comment', label: '段评' },
      { id: 'mc', icon: 'fa-regular fa-images', label: '漫画' },
    ];

    const chips = defs
      .filter((d) => activeFilters[d.id] || filterCounts[d.id] > 0)
      .map((d) => {
        const on = Boolean(activeFilters[d.id]);
        const count = filterCounts[d.id];
        return `<button type="button" class="stc-tool ${on ? 'is-on' : ''}" data-filter="${d.id}" title="${d.label} ${count}" aria-pressed="${on ? 'true' : 'false'}">
          <i class="${d.icon}"></i>
          ${count > 0 ? `<b class="stc-tool-n">${count}</b>` : ''}
        </button>`;
      })
      .join('');

    const ctx = getSTContext();
    const progress = getReadingProgress(String(ctx?.chatId || 'default'));
    const showResume = Boolean(progress) && Number(progress.mesId) !== Number(currentMesId);
    const resume = showResume
      ? `<button type="button" class="stc-tool stc-tool-resume" data-resume="${progress.mesId}" title="上次读到 #${progress.mesId}"><i class="fa-solid fa-clock-rotate-left"></i><b class="stc-tool-n">${progress.mesId}</b></button>`
      : '';

    const clear = Object.values(activeFilters).some(Boolean)
      ? '<button type="button" class="stc-tool is-clear" data-filter-clear="1" title="清除筛选"><i class="fa-solid fa-xmark"></i></button>'
      : '';

    if (!chips && !resume && !clear) return '';
    return `<div class="stc-tab-tools">${resume}${chips}${clear}</div>`;
  }

  function buildFilterPredicate(filters) {
    const bm = filters.bm;
    const img = filters.img;
    const tts = filters.tts;
    const cm = filters.cm;
    const mc = filters.mc;
    if (!bm && !img && !tts && !cm && !mc) return null;
    return (it) => {
      if (bm && !it.__bookmarked) return false;
      if (img && !it.__flags?.image) return false;
      if (tts && !it.__flags?.voice) return false;
      if (cm && !it.__flags?.comment) return false;
      if (mc && !it.__flags?.comic) return false;
      return true;
    };
  }

  // Per-floor markers are built here in a few skins-friendly shapes; each theme
  // decides where they sit and how they look.
  function buildMarksHtml(item) {
    const marks = [];
    const note = String(item.__bmNote || '').trim();
    if (item.__bookmarked) {
      marks.push({
        kind: 'bm',
        icon: 'fa-solid fa-bookmark',
        title: note ? `书签 · ${note}` : '已加书签',
      });
    }
    const f = item.__flags;
    if (f?.image) marks.push({ kind: 'img', icon: f.image.icon, title: f.image.label || '本楼有生图' });
    if (f?.voice) marks.push({ kind: 'tts', icon: f.voice.icon, title: f.voice.label || '本楼有语音' });
    if (f?.comment) marks.push({ kind: 'cm', icon: f.comment.icon, title: f.comment.label || '本楼有段评' });
    if (f?.comic) {
      marks.push({ kind: 'mc', icon: f.comic.icon, title: item.kind === 'catalog' ? '本章有漫画' : (f.comic.label || '本楼有漫画') });
    }
    if (marks.length === 0) return '';

    const badges = marks
      .map((m) => `<span class="stc-mk is-${m.kind}" title="${escapeHtml(m.title)}"><i class="${m.icon}"></i></span>`)
      .join('');

    // The note rides in the same row as the badges instead of taking a line of its
    // own: it is a flex sibling, so the badges keep their width and the text takes
    // whatever is left — long notes ellipsise, short rows simply show less.
    if (!note) return `<span class="stc-mks">${badges}</span>`;
    const shown = note.length > 120 ? `${note.slice(0, 120)}…` : note;
    return `<span class="stc-mks has-note">${badges}<span class="stc-bm-note" title="${escapeHtml(note)}">${escapeHtml(shown)}</span></span>`;
  }

  function createRowElement(item, itemIdx, q, theme, density, prefsNow) {
    prefsNow = prefsNow || store.get();
    const showHiddenMark = Boolean(item.isHidden) && (item.kind === 'floor' || prefsNow.showHiddenInCatalog !== false);
    const displayItem = showHiddenMark === Boolean(item.isHidden) ? item : { ...item, isHidden: false };

    const row = doc.createElement('div');
    const isCurrent = currentMesId != null && currentMesId >= item.chapterStartId && currentMesId <= item.chapterEndId;
    const selState = isBatch ? getRowSelectionState(item) : 'none';
    const isStart = isBatch && rangeMode && rangeStart === item.mesId;

    row.className = [
      'stc-row',
      isCurrent ? 'is-current' : '',
      showHiddenMark ? 'is-hidden-msg' : '',
      selState === 'all' ? 'is-selected' : '',
      selState === 'partial' ? 'is-partial' : '',
      isStart ? 'is-range-start' : '',
    ].filter(Boolean).join(' ');
    row.dataset.itemIdx = String(itemIdx);
    row.dataset.mesId = String(item.mesId);
    row.dataset.selState = selState;
    row.dataset.isStart = isStart ? '1' : '0';

    const floorLabel = item.endMesId > item.mesId ? `#${item.mesId}-${item.endMesId}` : `#${item.mesId}`;
    const prefixStyle = prefsNow.chapterPrefixStyle || 'none';
    const chPrefix = item.kind === 'catalog' && !item.isToolCall
      ? formatChapterPrefix(prefixStyle, item.chapterIndex, item.title)
      : '';
    const displayTitleText = chPrefix ? `${chPrefix}${item.title}` : item.title;
    const titleHtml = q ? highlightQueryHtml(displayTitleText, q) : escapeHtml(displayTitleText);
    // The tick / dash glyph is drawn by CSS from data-sel-state, so painting a
    // selection never rewrites innerHTML (that parse was the cost of 全选).
    const checkInner = '';
    const marksHtml = buildMarksHtml(item);

    let snippetsHtml = '';
    if (q) {
      const hits = extractSnippets(item.fullText, q, 30);
      if (hits.length > 0) {
        const renderHit = (h) => `
          <div class="stc-snippet-item">
            <span class="stc-snippet-text">${highlightQueryHtml(h.snippet, q)}</span>
            <button type="button" class="stc-snippet-go" data-go-mes="${item.mesId}" data-go-char="${h.charIndex}" data-go-len="${item.fullText.length}">定位</button>
          </div>
        `;
        const primaryHtml = hits.slice(0, 3).map(renderHit).join('');
        const extraHits = hits.slice(3);
        const extraHtml = extraHits.length > 0
          ? `<div class="stc-snippets-extra">${extraHits.map(renderHit).join('')}</div><button type="button" class="stc-snippets-toggle" data-act="toggle-snippets" data-extra-count="${extraHits.length}">展开其余 ${extraHits.length} 处</button>`
          : '';
        snippetsHtml = `<div class="stc-snippets">${primaryHtml}${extraHtml}</div>`;
      }
    }

    if (density !== 'compact' && typeof theme?.renderRow === 'function') {
      row.innerHTML = theme.renderRow({
        item: displayItem,
        itemIdx,
        orderNum: itemIdx + 1,
        floorLabel,
        titleHtml,
        checkInner,
        isCurrent,
        snippetsHtml,
        charMeta: currentChar,
        marksHtml: marksHtml,
      });
      return row;
    }

    const chips = [];
    chips.push(`<span class="stc-meta-chip stc-meta-floor">${floorLabel}</span>`);
    if (item.charCount > 0) chips.push(`<span class="stc-meta-chip">${item.charCount} 字</span>`);
    if (isCurrent) chips.push('<span class="stc-meta-chip is-accent">当前</span>');
    if (item.kind === 'floor') {
      chips.push(`<span class="stc-meta-chip">${escapeHtml(item.name)}</span>`);
    } else if (item.isToolCall) {
      chips.push('<span class="stc-meta-chip"><i class="fa-solid fa-wrench"></i> 工具</span>');
    }
    if (item.tab) chips.push(`<span class="stc-meta-chip">${escapeHtml(item.tab)}</span>`);
    if (showHiddenMark) chips.push('<span class="stc-meta-chip is-hidden-tag">已隐藏</span>');
    if (marksHtml) chips.push(marksHtml);

    row.innerHTML = `
      <div class="stc-row-main">
        <span class="stc-check">${checkInner}</span>
        <div class="stc-row-body">
          <div class="stc-row-title-line">
            <span class="stc-row-title">${titleHtml}</span>
          </div>
          <div class="stc-row-meta">${chips.join('')}</div>
        </div>
        <div class="stc-row-right">
          <span class="stc-floor-num-compact">${floorLabel}</span>
          <button type="button" class="stc-row-more" data-more-idx="${itemIdx}" aria-label="操作">
            <i class="fa-solid fa-ellipsis"></i>
          </button>
        </div>
      </div>
      ${snippetsHtml}
    `;
    return row;
  }

  function renderList({ preserveScroll = false, scrollToCurrent = false } = {}) {
    if (!rootEl) return;
    const tStart = stcPerf.now();
    const ctx = getSTContext();
    const prefs = store.get();
    const theme = themeEngine.get(prefs.themeId);
    cachedIndex = buildChatIndex(ctx, prefs);
    stcPerf.log('buildChatIndex', tStart, `${ctx?.chat?.length || 0} msgs`);

    const source = prefs.viewMode === 'floors' ? cachedIndex.floorItems : cachedIndex.catalogItems;
    const chatId = String(ctx?.chatId || 'default');
    bookmarkMap = getBookmarkMap(chatId);
    const rememberedFlags = rememberedForChat(chatId);
    floorFlags = prefs.showFloorFlags === false
      ? new Map()
      : collectFloorFlags(ctx?.chat || [], rememberedFlags);
    if (prefs.showFloorFlags !== false) rememberFlagsForChat(chatId, floorFlags);
    stcPerf.log('collectFloorFlags', tStart, `${floorFlags.size} flags`);

    // Stamp bookmarks/flags onto the cached items first so the tab filter, the
    // filter counts and the row markers all work off the same pass.
    const bmIds = bookmarkMap.size ? new Set(bookmarkMap.keys()) : null;
    for (let i = 0; i < source.length; i++) {
      const it = source[i];
      let marked = false;
      if (bmIds) {
        const start = Math.min(it.mesId, it.endMesId, it.chapterStartId);
        const end = Math.max(it.endMesId, it.chapterEndId, it.mesId);
        for (let k = start; k <= end; k++) {
          if (bmIds.has(k)) { marked = true; break; }
        }
      }
      it.__bookmarked = marked;
      it.__flags = floorFlags.get(it.mesId) || null;
      it.__bmNote = marked ? (bookmarkMap.get(it.mesId)?.note || '') : '';

      // A 目录 row covers a whole chapter, so its comic mark asks whether any floor of
      // it has a comic, not just the chapter's first floor.
      if (it.kind === 'catalog' && it.chapterEndId > it.chapterStartId) {
        if (!it.__flags?.comic && comicInRange(it.chapterStartId, it.chapterEndId)) {
          const provider = listFloorFlagProviders().find((p) => p.kind === 'comic');
          if (provider) it.__flags = Object.assign({}, it.__flags, { comic: provider });
        }
      }
    }

    // Only pay for lowercased full-text search when a query is actually typed.
    if (searchQuery.trim()) ensureSearchText(source);

    const baseItems = filterItems(source, {
      query: searchQuery,
      activeTab: prefs.viewMode === 'catalog' ? activeTab : '__all__',
      floorFilter: prefs.viewMode === 'floors' ? floorFilter : 'all',
      sortOrder: prefs.sortOrder,
    });

    // Counts follow the tab/search scope, so the chips never advertise floors
    // that the current view cannot show anyway.
    const counts = { bm: 0, img: 0, tts: 0, cm: 0, mc: 0 };
    for (let i = 0; i < baseItems.length; i++) {
      const it = baseItems[i];
      if (it.__bookmarked) counts.bm++;
      if (it.__flags?.image) counts.img++;
      if (it.__flags?.voice) counts.tts++;
      if (it.__flags?.comment) counts.cm++;
      if (it.__flags?.comic) counts.mc++;
    }
    filterCounts = counts;

    const predicate = buildFilterPredicate(activeFilters);
    renderedItems = predicate ? baseItems.filter(predicate) : baseItems;
    stcPerf.log('filterItems', tStart, `${baseItems.length} -> ${renderedItems.length}`);

    prepareItemTargets(renderedItems, prefs);

    renderThemeChrome();
    renderTabsRow();

    const anchor = preserveScroll ? captureListAnchor() : null;
    const prevScroll = preserveScroll ? refs.list.scrollTop : 0;
    anchorUserScrolled = false;
    renderToken += 1;
    const token = renderToken;
    rowByMesId.clear();
    refs.list.scrollTop = 0;
    refs.list.innerHTML = '';

    if (renderedItems.length === 0) {
      const emptyMsg = !cachedIndex.regexValid
        ? '正则表达式无效'
        : (searchQuery.trim()
          ? '无匹配结果'
          : (activeFilters.bm || activeFilters.img || activeFilters.tts || activeFilters.cm || activeFilters.mc ? '没有符合筛选的楼层' : '暂无内容'));
      refs.list.innerHTML = `<div class="stc-empty"><i class="fa-regular fa-folder-open"></i><span>${emptyMsg}</span></div>`;
      syncDockChrome();
      return;
    }

    const q = searchQuery.trim();
    const total = renderedItems.length;
    const density = prefs.density || 'card';
    const ratio = normalizeAnchorPercent(prefs.scrollAnchor) / 100;
    let anchorRestored = false;
    let positioned = false;

    // Two-column skins (小红书 / ChatHub / Pica) virtualise by grid line: items at
    // 2i and 2i+1 share one line whose height is the taller of the two.
    vCols = (theme?.gridLayout === 2 && density !== 'compact') ? 2 : 1;
    vMode = total > VIRTUAL_THRESHOLD;
    refs.list.classList.toggle('is-virtual', vMode);

    if (vMode) {
      vAvg = vCols === 2 ? 210 : (density === 'compact' ? 46 : 66);
      vGap = vCols === 2 ? 10 : (density === 'compact' ? 0 : 8);
      vStart = -1;
      vEnd = -1;
      fillers.top = doc.createElement('div');
      fillers.top.className = 'stc-vpad';
      fillers.bottom = doc.createElement('div');
      fillers.bottom.className = 'stc-vpad';
      refs.list.appendChild(fillers.top);
      refs.list.appendChild(fillers.bottom);
      vUpdateOffsets();

      // Size the pads from the estimate *before* scrolling. An empty bottom pad leaves
      // the list only one screen tall, so a scrollTop into the middle of a long chat
      // would clamp to 0 — the window then painted the top floors and the settle pass
      // had to jump to the real target, which read as the list "loading then moving".
      fillers.top.style.height = `${vOffsets[0]}px`;
      fillers.bottom.style.height = `${vOffsets[vLines]}px`;

      let targetIdx = scrollToCurrent && currentMesId != null ? findCurrentIndex() : -1;
      if (targetIdx >= 0) {
        const line = Math.floor(targetIdx / vCols);
        refs.list.scrollTop = Math.max(0, vOffsets[line] - refs.list.clientHeight * ratio);
      } else if (anchor) {
        const idx = vIndexOfMes(anchor.mesId);
        if (idx >= 0) refs.list.scrollTop = Math.max(0, vOffsets[Math.floor(idx / vCols)] - anchor.offset);
        else refs.list.scrollTop = prevScroll;
      } else {
        refs.list.scrollTop = 0;
      }

      vRenderWindow(true);

      if (targetIdx >= 0) {
        // Heights are estimates until the first window is measured, so settle once.
        // Not forced: the corrected offsets usually land on the very same window, and
        // rebuilding it would throw away ~15 freshly built rows for nothing.
        raf(() => {
          if (token !== renderToken || !vMode) return;
          const idx = findCurrentIndex();
          if (idx < 0) return;
          refs.list.scrollTop = Math.max(0, vOffsets[Math.floor(idx / vCols)] - refs.list.clientHeight * ratio);
          vRenderWindow(false);
        });
      }
      stcPerf.log('renderList(virtual)', tStart, `${total} items / ${vEnd - vStart} rows`);
      syncDockChrome();
      return;
    }

    const appendChunk = (startIdx) => {
      if (token !== renderToken || lifecycle.disposed) return;
      const frag = doc.createDocumentFragment();
      const endIdx = Math.min(total, startIdx + CHUNK_SIZE);
      for (let i = startIdx; i < endIdx; i++) {
        const item = renderedItems[i];
        const row = createRowElement(item, i, q, theme, density, prefs);
        rowByMesId.set(item.mesId, row);
        frag.appendChild(row);
      }
      refs.list.appendChild(frag);

      if (anchor && !anchorRestored && restoreListAnchor(anchor)) anchorRestored = true;

      // Jump as soon as the current row exists instead of waiting for the last chunk —
      // otherwise long chats flash the top of the list before settling.
      if (scrollToCurrent && !positioned && currentMesId != null) {
        if (refs.list.querySelector('.stc-row.is-current')) {
          positioned = true;
          anchorToCurrent(ratio);
        }
      }

      if (endIdx < total) {
        host.setTimeout(() => appendChunk(endIdx), 0);
      } else {
        const restored = anchor ? restoreListAnchor(anchor) : false;
        if (scrollToCurrent && currentMesId != null && !positioned) anchorToCurrent(ratio);
        else if (preserveScroll && !restored) refs.list.scrollTop = prevScroll;
        stcPerf.log('renderList', tStart, `${total} rows`);
      }
    };

    appendChunk(0);
    syncDockChrome();
  }

  // ——— Virtual window ———
  // Long chats keep only the visible slice in the DOM, so opening (or painting a
  // whole-list selection) costs O(viewport) instead of O(floors).
  function vUpdateOffsets() {
    const n = renderedItems.length;
    const lines = Math.max(1, Math.ceil(n / vCols));
    const offs = new Float64Array(lines + 1);
    let acc = 0;
    for (let line = 0; line < lines; line++) {
      offs[line] = acc;
      let h = 0;
      for (let c = 0; c < vCols; c++) {
        const idx = line * vCols + c;
        if (idx >= n) break;
        h = Math.max(h, vHeights.get(renderedItems[idx].mesId) || vAvg);
      }
      acc += (h || vAvg) + vGap;
    }
    offs[lines] = acc;
    vOffsets = offs;
    vLines = lines;
  }

  function vIndexAt(y) {
    const offs = vOffsets;
    let lo = 0;
    let hi = offs.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (offs[mid] <= y) lo = mid;
      else hi = mid - 1;
    }
    return Math.max(0, Math.min(lo, vLines - 1));
  }

  function vIndexOfMes(mesId) {
    for (let i = 0; i < renderedItems.length; i++) {
      if (renderedItems[i].mesId === mesId) return i;
    }
    return -1;
  }

  function findCurrentIndex() {
    if (currentMesId == null) return -1;
    for (let i = 0; i < renderedItems.length; i++) {
      const it = renderedItems[i];
      if (currentMesId >= it.chapterStartId && currentMesId <= it.chapterEndId) return i;
    }
    let best = -1;
    let bestStart = -Infinity;
    for (let i = 0; i < renderedItems.length; i++) {
      const it = renderedItems[i];
      if (it.chapterStartId <= currentMesId && it.chapterStartId > bestStart) {
        bestStart = it.chapterStartId;
        best = i;
      }
    }
    return best;
  }

  function vRenderWindow(force) {
    if (!vMode || !vOffsets || !fillers.top) return;
    const list = refs.list;
    const total = renderedItems.length;
    const scrollTop = list.scrollTop;
    const startLine = Math.max(0, vIndexAt(scrollTop) - V_BUFFER);
    const endLine = Math.min(vLines, vIndexAt(scrollTop + list.clientHeight) + V_BUFFER + 1);
    const start = startLine * vCols;
    const end = Math.min(total, endLine * vCols);
    if (!force && startLine === vStart && endLine === vEnd) return;

    const prefs = store.get();
    const theme = themeEngine.get(prefs.themeId);
    const q = searchQuery.trim();
    const density = prefs.density || 'card';

    vStart = startLine;
    vEnd = endLine;
    rowByMesId.clear();

    const kids = Array.from(list.children);
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      if (el !== fillers.top && el !== fillers.bottom) el.remove();
    }
    fillers.top.style.height = `${vOffsets[startLine]}px`;
    fillers.bottom.style.height = `${Math.max(0, vOffsets[vLines] - vOffsets[endLine])}px`;

    const frag = doc.createDocumentFragment();
    const created = [];
    for (let i = start; i < end; i++) {
      const item = renderedItems[i];
      const row = createRowElement(item, i, q, theme, density, prefs);
      rowByMesId.set(item.mesId, row);
      frag.appendChild(row);
      created.push(item.mesId, row);
    }
    list.insertBefore(frag, fillers.bottom);

    // Measure real heights; estimates only hold until the first paint. Lines take
    // the taller of their cells, which is what the grid row actually occupies.
    const topPad = vOffsets[startLine];
    let changed = false;
    for (let i = 0; i < created.length; i += 2) {
      const mesId = created[i];
      const row = created[i + 1];
      const h = row.getBoundingClientRect().height;
      if (h > 0 && Math.abs((vHeights.get(mesId) || -1) - h) > 0.5) {
        vHeights.set(mesId, h);
        changed = true;
      }
    }
    if (changed) {
      vUpdateOffsets();
      fillers.top.style.height = `${vOffsets[startLine]}px`;
      fillers.bottom.style.height = `${Math.max(0, vOffsets[vLines] - vOffsets[endLine])}px`;
      const delta = vOffsets[startLine] - topPad;
      if (delta) list.scrollTop = scrollTop + delta;
    }
  }

  function vScheduleWindow() {
    if (vScrollRaf) return;
    vScrollRaf = raf(() => {
      vScrollRaf = 0;
      vRenderWindow(false);
    });
  }

  // ——— Scroll anchoring ———
  // The current floor must land at a stable spot instead of drifting, so we anchor by
  // element rect (not scrollTop) and refine twice: browsers estimate heights for
  // content-visibility:auto rows, so the first measurement can be off by hundreds of px.
  function captureListAnchor() {
    const list = refs.list;
    if (!list) return null;
    const lr = list.getBoundingClientRect();
    const kids = list.children;
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      if (!el.classList || !el.classList.contains('stc-row')) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom > lr.top + 1) {
        return { mesId: Number(el.dataset.mesId), offset: r.top - lr.top };
      }
    }
    return { mesId: null, offset: 0, scrollTop: list.scrollTop };
  }

  function restoreListAnchor(anchor) {
    const list = refs.list;
    if (!list || !anchor) return false;
    if (anchor.mesId == null || Number.isNaN(anchor.mesId)) {
      list.scrollTop = anchor.scrollTop || 0;
      return true;
    }
    const el = rowByMesId.get(anchor.mesId);
    if (!el || !el.isConnected) return false;
    const lr = list.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const delta = (r.top - lr.top) - anchor.offset;
    if (Math.abs(delta) > 0.5) list.scrollTop += delta;
    return true;
  }

  // The floor at the top of the chat view may be a user message or fall between
  // chapters, so fall back to the nearest catalogue row at or above it.
  function findCurrentRow() {
    const list = refs.list;
    if (!list) return null;
    const exact = list.querySelector('.stc-row.is-current');
    if (exact) return exact;
    if (currentMesId == null) return null;

    let best = null;
    let bestStart = -Infinity;
    for (let i = 0; i < renderedItems.length; i++) {
      const it = renderedItems[i];
      if (it.chapterStartId > currentMesId) continue;
      if (it.chapterStartId > bestStart) {
        bestStart = it.chapterStartId;
        best = it;
      }
    }
    return best ? rowByMesId.get(best.mesId) || null : null;
  }

  function anchorToCurrent(ratio) {
    const list = refs.list;
    if (!list || currentMesId == null) return;

    if (vMode) {
      const idx = findCurrentIndex();
      if (idx < 0) return;
      vUpdateOffsets();
      const line = Math.floor(idx / vCols);
      list.scrollTop = Math.max(0, vOffsets[line] - list.clientHeight * ratio);
      vRenderWindow(true);
      return;
    }

    const el = findCurrentRow();
    if (!el) return;

    const targetOffset = list.clientHeight * ratio;
    const total = renderedItems.length || 1;
    const idx = Number(el.dataset.itemIdx);
    if (Number.isFinite(idx) && list.scrollHeight > list.clientHeight + 1) {
      list.scrollTop = Math.max(0, (idx / total) * list.scrollHeight - targetOffset);
    }

    // Settle over several frames: rows are appended in chunks and each append can
    // still move layout, so one measurement is never enough. Any user gesture
    // cancels the loop so the panel never yanks the list out from under them.
    const token = ++anchorSettleToken;
    const settle = (pass) => {
      if (token !== anchorSettleToken || anchorUserScrolled) return;
      if (!el.isConnected || !list.isConnected) return;
      const lr = list.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const delta = (r.top - lr.top) - targetOffset;
      if (Math.abs(delta) < 1.5 || pass >= 8) return;
      list.scrollTop += delta;
      raf(() => settle(pass + 1));
    };
    raf(() => settle(0));
  }

  const {
    handleCreateTab,
    handlePruneEmptyTabs,
    pickTabForIds,
    openRowSheet,
  } = createRowActions({
    getCachedIndex: () => cachedIndex,
    getActiveTab: () => activeTab,
    setActiveTab: (val) => { activeTab = val; },
    getItemTargetIds,
    closePanel: close,
    renderList,
    startRangeFrom: (item) => {
      isBatch = true;
      rangeMode = true;
      rangeStart = item.mesId;
      getItemTargetIds(item).forEach((id) => selectedIds.add(id));
      patchSelectionUI();
      notify('info', `起点 #${item.mesId}，请点击终点`);
    },
    getBookmark: (mesId) => bookmarkMap.get(Number(mesId)) || null,
    toggleBookmark: (mesId) => {
      const chatId = String(getSTContext()?.chatId || 'default');
      return toggleChatBookmark(chatId, mesId);
    },
    saveBookmarkNote: (mesId, note) => {
      const chatId = String(getSTContext()?.chatId || 'default');
      return setBookmarkNote(chatId, mesId, note);
    },
    onMessagesDeleted: (ids) => {
      const chatId = String(getSTContext()?.chatId || 'default');
      remapChatBookmarks(chatId, ids);
    },
  });

  function toggleRowSelection(item, shiftKey, row) {
    if (rangeMode) {
      if (rangeStart === null) {
        rangeStart = item.mesId;
        getItemTargetIds(item).forEach((id) => selectedIds.add(id));
        notify('info', `起点 #${item.mesId}，请点击终点`);
      } else {
        const a = Math.min(rangeStart, item.mesId);
        const b = Math.max(rangeStart, item.endMesId);
        for (let k = a; k <= b; k++) selectedIds.add(k);
        rangeStart = null;
        rangeMode = false;
      }
      patchSelectionUI();
      return;
    }

    if (shiftKey && rangeStart !== null) {
      const a = Math.min(rangeStart, item.mesId);
      const b = Math.max(rangeStart, item.endMesId);
      for (let k = a; k <= b; k++) selectedIds.add(k);
      rangeStart = item.mesId;
      patchSelectionUI();
      return;
    }

    const ids = getItemTargetIds(item);
    let allSelected = true;
    for (let i = 0; i < ids.length; i++) {
      if (!selectedIds.has(ids[i])) { allSelected = false; break; }
    }
    if (allSelected) {
      ids.forEach((id) => selectedIds.delete(id));
    } else {
      ids.forEach((id) => selectedIds.add(id));
    }
    rangeStart = item.mesId;
    // Only this row changed — no full-list walk.
    patchSelectionUI({ only: { row, item } });
  }

  function bindPanelEvents() {
    // Modal focus handling: Tab stays inside the dialog and closing returns the
    // caret to whatever had it before, which screen-reader users rely on.
    const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    rootEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !isOpen) return;
      const nodes = Array.from(rootEl.querySelectorAll(FOCUSABLE))
        .filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = doc.activeElement;
      if (!rootEl.contains(active)) {
        e.preventDefault();
        first.focus();
        return;
      }
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // Any real gesture on the list wins over the pending scroll-anchor settle loop.
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => {
      refs.list.addEventListener(type, () => {
        anchorUserScrolled = true;
        userScrolledSinceOpen = true;
      }, { passive: true });
    });
    refs.list.addEventListener('scroll', () => {
      if (vMode) vScheduleWindow();
    }, { passive: true });

    // Rotation / keyboard resize changes the viewport, which changes the window.
    onHostEvent(host, 'resize', () => {
      if (isOpen && vMode) vRenderWindow(true);
    });

    // Capture-phase image fallback replaces inline image error handlers across all themes
    rootEl.addEventListener('error', (e) => {
      if (e.target && e.target.tagName === 'IMG') {
        e.target.style.display = 'none';
      }
    }, true);

    // Unified delegated chrome action handler (works identically across every custom theme header/subbar/footer!)
    rootEl.addEventListener('click', async (e) => {
      if (!e.target.closest('[data-ref="toolGroup"]')) {
        collapseToolbar();
      }

      const actEl = e.target.closest('[data-act]');
      if (actEl) {
        const act = actEl.dataset.act;
        if (act === 'close') {
          close();
          return;
        }
        if (act === 'toggle-search') {
          isSearchOpen = !isSearchOpen;
          if (!isSearchOpen && searchQuery) {
            searchQuery = '';
            refs.search.value = '';
            refs.searchClear.classList.remove('is-visible');
            renderList();
          } else {
            renderTabsRow();
            if (isSearchOpen) {
              host.setTimeout(() => { try { refs.search.focus(); } catch {} }, 30);
            }
          }
          return;
        }
        if (act === 'toggle-batch') {
          isBatch = !isBatch;
          if (!isBatch) {
            rangeMode = false;
            rangeStart = null;
          }
          patchSelectionUI();
          return;
        }
        if (act === 'exit-batch') {
          isBatch = false;
          rangeMode = false;
          rangeStart = null;
          patchSelectionUI();
          return;
        }
        if (act === 'toggle-view') {
          const next = store.get().viewMode === 'floors' ? 'catalog' : 'floors';
          store.update({ viewMode: next });
          renderList({ scrollToCurrent: true });
          return;
        }
      }

      const viewEl = e.target.closest('[data-view]');
      if (viewEl) {
        const view = viewEl.dataset.view;
        if (store.get().viewMode !== view) {
          store.update({ viewMode: view });
          renderList({ scrollToCurrent: true });
        }
        return;
      }

      const toolEl = e.target.closest('[data-tool]');
      if (toolEl) {
        const tool = toolEl.dataset.tool;
        if (tool === 'toggle-extras') {
          const tg = rootEl.querySelector('[data-ref="toolGroup"]');
          if (tg) {
            const expanded = tg.classList.toggle('is-expanded');
            const icon = toolEl.querySelector('i');
            if (icon) icon.className = expanded ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left';
          }
        } else if (tool === 'density') {
          const next = store.get().density === 'compact' ? 'card' : 'compact';
          store.update({ density: next });
          renderList({ preserveScroll: true });
          collapseToolbar();
        } else if (tool === 'sort') {
          const next = store.get().sortOrder === 'asc' ? 'desc' : 'asc';
          store.update({ sortOrder: next });
          renderList();
          collapseToolbar();
        } else if (tool === 'settings') {
          openDrawer();
        } else if (tool === 'refresh') {
          toolEl.classList.add('is-spinning');
          invalidateParseCache();
          currentMesId = getCurrentReadingMesId();
          renderList({ preserveScroll: true });
          await checkAndHotReload({
            silent: false,
            onAfterCheck: () => toolEl.classList.remove('is-spinning'),
          });
          toolEl.classList.remove('is-spinning');
          collapseToolbar();
        }
      }
    });

    refs.search.addEventListener('input', () => {
      const val = refs.search.value;
      refs.searchClear.classList.toggle('is-visible', val.length > 0);
      host.clearTimeout(searchTimer);
      searchTimer = host.setTimeout(() => {
        searchQuery = val;
        renderList();
      }, 120);
    });

    refs.searchClear.addEventListener('click', () => {
      refs.search.value = '';
      refs.searchClear.classList.remove('is-visible');
      searchQuery = '';
      renderList();
      refs.search.focus();
    });

    refs.tabsRow.addEventListener('click', (e) => {
      const clearBtn = e.target.closest('[data-filter-clear]');
      if (clearBtn) {
        for (const key of Object.keys(activeFilters)) activeFilters[key] = false;
        renderList({ preserveScroll: false });
        return;
      }
      const chip = e.target.closest('[data-filter]');
      if (chip) {
        const key = chip.dataset.filter;
        if (key in activeFilters) {
          activeFilters[key] = !activeFilters[key];
          renderList({ preserveScroll: false });
        }
        return;
      }
      const resumeBtn = e.target.closest('[data-resume]');
      if (resumeBtn) {
        const mesId = Number(resumeBtn.dataset.resume);
        close();
        if (!Number.isNaN(mesId)) jumpToMessage(mesId);
        return;
      }
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        activeTab = tabBtn.dataset.tab;
        renderList();
        return;
      }
      const addBtn = e.target.closest('[data-tab-add]');
      if (addBtn) {
        handleCreateTab();
        return;
      }
      const filterBtn = e.target.closest('[data-floor-filter]');
      if (filterBtn) {
        floorFilter = filterBtn.dataset.floorFilter;
        renderList();
      }
    });

    refs.list.addEventListener('click', async (e) => {
      const toggleSnipBtn = e.target.closest('[data-act="toggle-snippets"]');
      if (toggleSnipBtn) {
        e.stopPropagation();
        const box = toggleSnipBtn.closest('.stc-snippets');
        if (box) {
          const expanded = box.classList.toggle('is-expanded');
          const n = toggleSnipBtn.dataset.extraCount || '';
          toggleSnipBtn.textContent = expanded ? '收起' : `展开其余 ${n} 处`;
        }
        return;
      }

      const goBtn = e.target.closest('[data-go-mes]');
      if (goBtn) {
        e.stopPropagation();
        const mesId = Number(goBtn.dataset.goMes);
        const charIndex = Number(goBtn.dataset.goChar || 0);
        const totalLength = Number(goBtn.dataset.goLen || 0);
        const q = searchQuery.trim();
        const itemsSnap = renderedItems.slice();
        close();
        if (q) {
          await findBar.open({
            query: q,
            items: itemsSnap,
            targetMesId: mesId,
            targetCharIndex: charIndex,
            reopenCatalog: () => open(),
          });
        } else {
          await jumpToMessage(mesId, { charIndex, totalLength });
        }
        return;
      }

      const moreBtn = e.target.closest('[data-more-idx]');
      if (moreBtn) {
        e.stopPropagation();
        const item = renderedItems[Number(moreBtn.dataset.moreIdx)];
        if (item) openRowSheet(item);
        return;
      }

      const row = e.target.closest('.stc-row');
      if (!row) return;
      const item = renderedItems[Number(row.dataset.itemIdx)];
      if (!item) return;

      if (isBatch) {
        toggleRowSelection(item, e.shiftKey, row);
      } else {
        close();
        await jumpToMessage(item.mesId);
      }
    });

    refs.list.addEventListener('contextmenu', (e) => {
      if (isBatch) return;
      const row = e.target.closest('.stc-row');
      if (!row) return;
      const item = renderedItems[Number(row.dataset.itemIdx)];
      if (!item) return;
      e.preventDefault();
      e.stopPropagation();
      openRowSheet(item);
    });

    rootEl.querySelector('[data-ref="batchDock"]').addEventListener('click', async (e) => {
      const helper = e.target.closest('[data-batch]');
      if (helper) {
        const act = helper.dataset.batch;
        if (act === 'scope') {
          const next = store.get().chapterSelectScope === 'chapter' ? 'single' : 'chapter';
          store.update({ chapterSelectScope: next });
          // Target ranges just changed for every item — rebuild once, then repaint.
          prepareItemTargets(renderedItems, store.get());
          patchSelectionUI();
        } else if (act === 'all') {
          renderedItems.forEach((it) => getItemTargetIds(it).forEach((id) => selectedIds.add(id)));
          patchSelectionUI();
        } else if (act === 'invert') {
          renderedItems.forEach((it) => {
            const ids = getItemTargetIds(it);
            const allIn = ids.every((id) => selectedIds.has(id));
            if (allIn) ids.forEach((id) => selectedIds.delete(id));
            else ids.forEach((id) => selectedIds.add(id));
          });
          patchSelectionUI();
        } else if (act === 'range') {
          rangeMode = !rangeMode;
          rangeStart = null;
          patchSelectionUI();
          if (rangeMode) notify('info', '请依次点击起点和终点');
        } else if (act === 'clear') {
          selectedIds.clear();
          rangeStart = null;
          rangeMode = false;
          patchSelectionUI();
        }
        return;
      }

      const opBtn = e.target.closest('[data-op]');
      if (!opBtn) return;
      const op = opBtn.dataset.op;
      const ids = Array.from(selectedIds).sort((a, b) => a - b);
      if (!ids.length) {
        notify('info', '请先选择楼层');
        return;
      }

      if (op === 'tab') {
        await pickTabForIds(ids);
      } else if (op === 'hide') {
        const tOp = stcPerf.now();
        const n = await setMessagesHiddenBatch(ids, false);
        stcPerf.log('hideBatch', tOp, `${n}/${ids.length}`);
        if (n > 0) notify('success', `已隐藏 ${n} 条`);
        renderList({ preserveScroll: true });
      } else if (op === 'show') {
        const tOp = stcPerf.now();
        const n = await setMessagesHiddenBatch(ids, true);
        stcPerf.log('unhideBatch', tOp, `${n}/${ids.length}`);
        if (n > 0) notify('success', `已显示 ${n} 条`);
        renderList({ preserveScroll: true });
      } else if (op === 'delete') {
        const ok = await openConfirmDialog({
          title: '批量删除',
          message: `确定永久删除选中的 ${ids.length} 条消息吗？`,
          confirmText: `删除 ${ids.length} 条`,
          danger: true,
        });
        if (!ok) return;
        const n = await deleteMessagesBatch(ids);
        const chatId = String(getSTContext()?.chatId || 'default');
        remapChatBookmarks(chatId, ids);
        selectedIds.clear();
        rangeStart = null;
        rangeMode = false;
        notify('success', `已删除 ${n} 条`);
        renderList({ preserveScroll: false });
      }
    });

    refs.drawerMask.addEventListener('click', closeDrawer);
    bindSettingsDrawerEvents(refs.drawer, {
      closeDrawer,
      onDataChanged: () => renderList({ preserveScroll: true }),
      onThemeChanged: () => renderList({ preserveScroll: true }),
      onAnchorChanged: (pct) => {
        anchorUserScrolled = false;
        if (currentMesId != null) anchorToCurrent(normalizeAnchorPercent(pct) / 100);
      },
      onEntryChanged: () => syncHostEntries(),
      onCreateTab: handleCreateTab,
      onPruneEmptyTabs: handlePruneEmptyTabs,
    });

    // 段评 (2.2.0+) says when its floors change, so a batch of comments lands without
    // polling. 'ready' covers the case where our first scan ran before it started.
    const onDuanpingChange = () => {
      invalidateDuanpingCache();
      if (isOpen) scheduleFlagRefresh();
    };
    onHostEvent(host, 'duanping:floors-changed', onDuanpingChange);
    onHostEvent(host, 'duanping:ready', onDuanpingChange);

    // 柏宝绘 paints comic floors in its own time; 'ready' means its API object exists
    // now, so the first scan of a session can pick it up without reopening.
    const onComicChange = () => {
      invalidateComicCache();
      if (isOpen) scheduleFlagRefresh();
    };
    onHostEvent(host, 'st-baibai-image:ready', onComicChange);
    onHostEvent(host, 'st-baibai-image:comic-changed', onComicChange);
    // The 画卷 directory lives in 相册, which loads on its own schedule.
    onHostEvent(host, 'st-baibai-album:ready', onComicChange);

    onHostEvent(doc, 'keydown', (e) => {
      if (!isOpen || e.key !== 'Escape') return;
      if (rootEl.querySelector('.stc-sub-overlay')) return;
      e.preventDefault();
      e.stopPropagation();
      if (refs.drawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        close();
      }
    }, true);
  }

  function open(opts = {}) {
    const tOpen = stcPerf.now();
    const ctx = getSTContext();
    if (!ctx?.chat?.length) {
      notify('info', '当前暂无消息');
      return;
    }

    ensureMounted();
    currentChar = getCurrentCharMeta();
    lastFocus = doc.activeElement;

    if (opts.viewMode === 'catalog' || opts.viewMode === 'floors') {
      store.update({ viewMode: opts.viewMode });
    }
    if (opts.mode === 'batch') {
      isBatch = true;
      selectedIds.clear();
      if (opts.mesId != null && !Number.isNaN(Number(opts.mesId))) {
        selectedIds.add(Number(opts.mesId));
      }
    } else if (opts.mode === 'browse') {
      isBatch = false;
    }

    currentMesId = opts.mesId != null ? Number(opts.mesId) : getCurrentReadingMesId();
    // SillyTavern answers "which floor am I reading" from the rendered chat. Hide the
    // floors around the reading position (or catch the chat mid-render) and it answers
    // null — which used to send the list to the top. Fall back to the saved reading
    // progress, then to wherever the list was the last time it settled.
    if (currentMesId == null) {
      const savedProgress = getReadingProgress(String(ctx?.chatId || 'default'));
      const savedId = Number(savedProgress?.mesId);
      if (Number.isFinite(savedId)) currentMesId = savedId;
    }
    if (currentMesId == null && lastTopAnchor && Number.isFinite(lastTopAnchor.mesId)) {
      currentMesId = lastTopAnchor.mesId;
    }

    // Remember the answer together with the chat offset it was derived from, so a
    // plain close (or a tap that jumps away) does not have to measure the chat again.
    openedReadingId = currentMesId;
    openedChatTop = doc.getElementById('chat')?.scrollTop ?? null;

    // Open the shell first: the entrance transform would otherwise skew every
    // measurement taken while positioning the current row.
    isOpen = true;
    rootEl.classList.add('is-open');
    void rootEl.offsetWidth;
    const shell = rootEl.querySelector('.stc-shell');
    if (shell) {
      try { shell.focus({ preventScroll: true }); } catch {}
    }

    userScrolledSinceOpen = false;
    flagRefreshPasses = 0;
    comicWarmRetried = false;
    bindFloorFlagObserver();
    // A fresh open must not inherit a flag snapshot taken up to two seconds ago.
    invalidateFloorFlagCache();
    invalidateIphonieVoiceCache();
    invalidateDuanpingCache();
    invalidateComicCache();
    stcPerf.log('open(pre-render)', tOpen);
    renderList({ scrollToCurrent: true });
    stcPerf.log('open(total)', tOpen);
    warmUpComicSource();

    // Extensions often finish decorating a beat after the panel opens.
    host.setTimeout(() => {
      if (isOpen && !lifecycle.disposed) scheduleFlagRefresh();
    }, 700);

    const chatId = String(ctx?.chatId || 'default');
    syncTTMeta(chatId).then((meta) => {
      if (!meta || !isOpen || lifecycle.disposed) return;
      invalidateParseCache();
      // A late TT-meta refresh must not strand the list at the top when it lands
      // before the opening anchor has settled.
      if (userScrolledSinceOpen) renderList({ preserveScroll: true });
      else renderList({ scrollToCurrent: true });
    });
  }

  function close() {
    if (!rootEl || !isOpen) return;
    const tClose = stcPerf.now();
    isOpen = false;

    // One measurement, taken while the list is still laid out: the top row is the
    // fallback for the next open when SillyTavern cannot name a reading floor.
    const seen = captureListAnchor();
    if (seen && Number.isFinite(seen.mesId)) lastTopAnchor = seen;
    stcPerf.log('close(anchor)', tClose);

    // Where the reader is now. If the chat has not moved since the panel opened, the
    // answer from open() is still exact — and asking the DOM again would force a
    // style/layout pass that used to sit between the tap and the jump.
    const ctx = getSTContext();
    const chatEl = doc.getElementById('chat');
    const chatTop = chatEl ? chatEl.scrollTop : null;
    const readingId = openedReadingId != null && chatTop != null && chatTop === openedChatTop
      ? openedReadingId
      : (getCurrentReadingMesId() ?? (lastTopAnchor ? lastTopAnchor.mesId : null));
    stcPerf.log('close(readingId)', tClose, String(readingId));

    closeDrawer();
    collapseToolbar();
    rootEl.classList.remove('is-open');
    stcPerf.log('close(teardown)', tClose);

    if (ctx && readingId != null) {
      setReadingProgress(String(ctx?.chatId || 'default'), readingId);
    }

    if (lastFocus && lastFocus.isConnected) {
      try { lastFocus.focus({ preventScroll: true }); } catch {}
    }
    lastFocus = null;
    stcPerf.log('close(total)', tClose);
  }

  function toggle(opts = {}) {
    if (isOpen) close();
    else open(opts);
  }

  function openBatch(initialMesId) {
    open({
      mode: 'batch',
      viewMode: 'floors',
      mesId: initialMesId,
    });
  }

  return { open, close, toggle, openBatch, isOpen: () => isOpen };
})();

// === src/ui/entries.js ===
// Host entry points: #extensionsMenu item and optional #qr--bar quick buttons

let _qrObserver = null;

function createQrButton(id, title, iconClass, onSingleClick, onDoubleClick = null) {
  const btn = doc.createElement('div');
  btn.id = id;
  btn.className = 'qr--button menu_button interactable';
  btn.tabIndex = 0;
  btn.setAttribute('role', 'button');
  btn.title = title;
  btn.innerHTML = `<i class="fa-solid ${iconClass}"></i>`;

  let lastTap = 0;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const now = Date.now();
    if (onDoubleClick && now - lastTap < 320) {
      lastTap = 0;
      onDoubleClick();
      return;
    }
    lastTap = now;
    onSingleClick();
  });

  return btn;
}

function syncExtMenuEntry(enabled) {
  const existing = doc.getElementById(EXT_MENU_ITEM_ID);
  if (!enabled) {
    if (existing) existing.remove();
    return;
  }
  const menu = doc.getElementById('extensionsMenu');
  if (!menu) return;
  if (existing && menu.contains(existing)) return;

  const item = doc.createElement('div');
  item.id = EXT_MENU_ITEM_ID;
  item.className = 'list-group-item flex-container flexGap5 interactable';
  item.tabIndex = 0;
  item.setAttribute('role', 'button');
  item.innerHTML = `
    <i class="fa-solid fa-book-open extensionsMenuExtensionButton"></i>
    <span>目录管理</span>
  `;
  item.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const extMenuBtn = doc.getElementById('extensionsMenuButton');
      if (extMenuBtn && menu.style.display !== 'none') {
        extMenuBtn.click();
      }
    } catch {}
    catalogPanel.open();
  });
  menu.appendChild(item);
}

function syncQrBarEntries(showToc, showJump) {
  const removeById = (id) => {
    const el = doc.getElementById(id);
    if (el) el.remove();
  };

  if (!showToc) removeById(QR_BTN_TOC_ID);
  if (!showJump) {
    removeById(QR_BTN_START_ID);
    removeById(QR_BTN_END_ID);
  }
  if (!showToc && !showJump) return;

  // Mount inside `#qr--bar .qr--buttons` so buttons stay on the same row as native QR buttons
  const btnContainer = doc.querySelector('#qr--bar .qr--buttons') || doc.getElementById('qr--bar');
  if (!btnContainer) return;

  // Desired left-to-right order: [ < ] [ 目录 ] [ > ]
  // Prepend in reverse order (end -> toc -> start) if missing
  if (showJump && !doc.getElementById(QR_BTN_END_ID)) {
    const btnEnd = createQrButton(
      QR_BTN_END_ID,
      '前往本楼底部',
      'fa-angle-right',
      () => scrollToCurrentMessageEdge('end'),
      () => scrollToChatEdge('end')
    );
    btnContainer.prepend(btnEnd);
  }

  if (showToc && !doc.getElementById(QR_BTN_TOC_ID)) {
    const btnToc = createQrButton(
      QR_BTN_TOC_ID,
      '目录管理',
      'fa-book-open',
      () => catalogPanel.toggle()
    );
    btnContainer.prepend(btnToc);
  }

  if (showJump && !doc.getElementById(QR_BTN_START_ID)) {
    const btnStart = createQrButton(
      QR_BTN_START_ID,
      '回到本楼顶部',
      'fa-angle-left',
      () => scrollToCurrentMessageEdge('start'),
      () => scrollToChatEdge('start')
    );
    btnContainer.prepend(btnStart);
  }
}

function syncHostEntries() {
  const prefs = store.get();
  syncExtMenuEntry(Boolean(prefs.showExtMenuEntry));
  syncQrBarEntries(Boolean(prefs.showQrToc), Boolean(prefs.showQrJump));
}

function setupHostEntryObservers() {
  syncHostEntries();

  const observeTarget = doc.getElementById('send_form') || doc.body;
  if (observeTarget && typeof host.MutationObserver === 'function') {
    let scheduled = false;
    _qrObserver = new host.MutationObserver(() => {
      if (scheduled || lifecycle.disposed) return;
      scheduled = true;
      host.setTimeout(() => {
        scheduled = false;
        if (!lifecycle.disposed) syncHostEntries();
      }, 150);
    });
    _qrObserver.observe(observeTarget, { childList: true, subtree: true });
  }

  addCleanup(() => {
    if (_qrObserver) {
      try { _qrObserver.disconnect(); } catch {}
      _qrObserver = null;
    }
    [EXT_MENU_ITEM_ID, QR_BTN_TOC_ID, QR_BTN_START_ID, QR_BTN_END_ID].forEach((id) => {
      const el = doc.getElementById(id);
      if (el) el.remove();
    });
  });
}

// === src/index.js ===
// Entry point, idempotent lifecycle bootstrap, and public host API (window.STCatalog)

function bindSTEvents() {
  const ctx = getSTContext();
  const es = ctx?.eventSource;
  const et = ctx?.eventTypes;
  if (!es || !et) return;

  const onChatChange = () => {
    invalidateParseCache();
    invalidateTTCache();
    invalidateFloorFlagCache();
    findBar.close();
  };
  const events = [
    et.CHAT_CHANGED,
    et.MESSAGE_RECEIVED,
    et.MESSAGE_SENT,
    et.MESSAGE_EDITED,
    et.MESSAGE_DELETED,
  ].filter(Boolean);

  events.forEach((evt) => {
    try { es.on(evt, onChatChange); } catch {}
  });

  addCleanup(() => {
    events.forEach((evt) => {
      try { es.removeListener(evt, onChatChange); } catch {}
    });
  });
}

function bindSTReaderBridge() {
  let unsubscribe = null;
  let retryTimer = null;
  let tries = 0;

  const syncAppearance = () => {
    if (lifecycle.disposed) return;
    const root = doc.getElementById(ROOT_ID);
    themeEngine.apply(root, store.get());
  };

  const trySubscribe = () => {
    const reader = host.STReader;
    if (!reader || typeof reader.onChange !== 'function') return false;
    unsubscribe = reader.onChange((_status, reason) => {
      if (reason === 'appearance' || reason === 'toggle' || reason === 'enable' || reason === 'disable') {
        syncAppearance();
      }
    });
    syncAppearance();
    return true;
  };

  if (!trySubscribe()) {
    retryTimer = host.setInterval(() => {
      if (lifecycle.disposed || trySubscribe() || ++tries >= 8) {
        host.clearInterval(retryTimer);
        retryTimer = null;
      }
    }, 1200);
  }

  addCleanup(() => {
    if (retryTimer) {
      host.clearInterval(retryTimer);
      retryTimer = null;
    }
    if (typeof unsubscribe === 'function') {
      try { unsubscribe(); } catch {}
      unsubscribe = null;
    }
  });
}

function bootstrap() {
  if (typeof host[RUNTIME_SYM] === 'function') {
    try {
      host[RUNTIME_SYM]();
    } catch (e) {
      console.warn('[ST-Catalog] Previous runtime cleanup warning:', e);
    }
  }

  host[RUNTIME_SYM] = disposeRuntime;
  window.addEventListener('unload', disposeRuntime, { once: true });

  trackStyle(STYLE_BASE_ID, STC_BASE_CSS);
  themeEngine.apply(null, store.get());
  setupHostEntryObservers();
  bindSTEvents();
  bindSTReaderBridge();

  store.hydrateFromIDB().then((hydrated) => {
    if (!hydrated || lifecycle.disposed) return;
    syncHostEntries();
    const root = doc.getElementById(ROOT_ID);
    if (root) themeEngine.apply(root, store.get());
  });

  host.STCatalog = {
    version: BUILD_HASH,
    open: (opts) => catalogPanel.open(opts),
    close: () => catalogPanel.close(),
    toggle: (opts) => catalogPanel.toggle(opts),
    openBatch: (mesId) => catalogPanel.openBatch(mesId),
    jumpTo: (mesId, opts) => jumpToMessage(mesId, opts),
    scrollToEdge: (edge, absolute = false) => (absolute ? scrollToChatEdge(edge) : scrollToCurrentMessageEdge(edge)),
    setJumpHandler,
    setMarkFocusHandler: (fn) => findBar.setMarkFocusHandler(fn),
    registerTheme: (theme) => themeEngine.register(theme),
    registerFloorFlag: (provider) => registerFloorFlagProvider(provider),
    floorFlags: () => listFloorFlagProviders(),
    bookmark: {
      toggle: (mesId) => toggleChatBookmark(String(getSTContext()?.chatId || 'default'), mesId),
      isBookmarked: (mesId) => isChatBookmarked(String(getSTContext()?.chatId || 'default'), mesId),
      list: () => getChatBookmarks(String(getSTContext()?.chatId || 'default')),
      note: (mesId, text) => setBookmarkNote(String(getSTContext()?.chatId || 'default'), mesId, text),
    },
    checkUpdate: () => checkAndHotReload({ silent: false }),
    profile: (on = true) => {
      stcPerf.enabled = Boolean(on);
      console.log(`[ST-Catalog] profiling ${stcPerf.enabled ? 'on' : 'off'}`);
      return stcPerf.enabled;
    },
    dispose: disposeRuntime,
  };

  addCleanup(() => {
    if (host.STCatalog && host.STCatalog.version === BUILD_HASH) {
      delete host.STCatalog;
    }
  });

  console.log(`[ST-Catalog] Initialized (build ${BUILD_HASH})`);
}

bootstrap();

})();
