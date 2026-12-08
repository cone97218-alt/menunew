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

function getSignal() {
  return lifecycle.ac.signal;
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
