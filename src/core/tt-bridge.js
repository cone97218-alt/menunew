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

async function searchTTMessages(query, roleFilter = null) {
  if (!query || !query.trim()) return null;
  const handle = await getTTHandle();
  if (!handle || typeof handle.searchMessages !== 'function') return null;
  try {
    const req = { query: query.trim(), limit: 300 };
    if (roleFilter === 'assistant' || roleFilter === 'user') {
      req.filters = { role: roleFilter };
    }
    const hits = await handle.searchMessages(req);
    if (!Array.isArray(hits)) return null;
    const map = new Map();
    for (const h of hits) {
      if (typeof h?.index === 'number') map.set(h.index, h);
    }
    return map;
  } catch (e) {
    console.warn('[ST-Catalog] TT Rust search failed, using JS fallback:', e);
    return null;
  }
}
