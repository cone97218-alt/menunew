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
