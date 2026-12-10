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

// 柏宝绘 (ST-BaiBai-Image 0.5.9+) can hand over every floor it has drawn comic pages
// for, from data — floors SillyTavern has not rendered included. Only the floor list
// is read here; pages, tags and panel text stay in the extension.
function baiBaiComicApi() {
  // The extension registers itself on the window it runs in. SillyTavern scripts can
  // end up in a sandbox, so look where a global could plausibly live before deciding
  // the integration is missing.
  const candidates = [];
  try { candidates.push(host.STBaiBaiImage); } catch {}
  try { if (host !== window) candidates.push(window.STBaiBaiImage); } catch {}
  try { candidates.push(host.parent?.STBaiBaiImage); } catch {}
  try { candidates.push(host.top?.STBaiBaiImage); } catch {}
  for (let i = 0; i < candidates.length; i++) {
    const api = candidates[i];
    if (api && typeof api.listComicFloors === 'function') return api;
  }
  return null;
}

let _comicCache = { at: 0, set: null, counts: null, raw: null, source: 'none', extraKeys: null };
const COMIC_CACHE_MS = 1200;
// Comic data also sits in the message itself (the extension keeps the raw `nai5-comic`
// object per floor), so the floors can be found without asking anyone. The key has
// changed between builds, hence a pattern rather than an exact name.
const COMIC_EXTRA_RE = /(comic|manga|nai5)/i;

function invalidateComicCache() {
  _comicCache = { at: 0, set: null, counts: null, raw: null, source: 'none', extraKeys: null };
}

// Floors whose message data carries a comic-ish key. Also reports which keys were seen,
// which is what the settings drawer needs to explain a mismatch — including "there are
// no comic-ish keys at all, here is what the data does carry".
function comicFloorsInMessages(chat) {
  const hits = new Set();
  const keys = new Map();
  const allKeys = new Map();
  if (!Array.isArray(chat)) return { hits, keys, allKeys };
  for (let i = 0; i < chat.length; i++) {
    const extra = chat[i]?.extra;
    if (!extra || typeof extra !== 'object') continue;
    for (const key in extra) {
      if (!extra[key]) continue;
      allKeys.set(key, (allKeys.get(key) || 0) + 1);
      if (!COMIC_EXTRA_RE.test(key)) continue;
      keys.set(key, (keys.get(key) || 0) + 1);
      hits.add(i);
    }
  }
  return { hits, keys, allKeys };
}

function comicFloorSet(chat) {
  const now = Date.now();
  if (_comicCache.set && now - _comicCache.at < COMIC_CACHE_MS) return _comicCache.set;

  let messages = chat;
  if (!Array.isArray(messages)) {
    try { messages = getSTContext()?.chat || []; } catch { messages = []; }
  }

  const api = baiBaiComicApi();
  let apiSet = null;
  let raw = null;
  if (api) {
    try {
      // 0.5.9 answers { floors, scanned, chatId }; tolerate a bare array as well.
      const result = api.listComicFloors();
      const list = Array.isArray(result) ? result : (Array.isArray(result?.floors) ? result.floors : null);
      if (list) {
        raw = list.length;
        apiSet = new Set();
        const counts = new Map();
        for (let i = 0; i < list.length; i++) {
          const entry = list[i];
          const id = Number(entry && typeof entry === 'object'
            ? (entry.floor ?? entry.mesId ?? entry.index ?? entry.id)
            : entry);
          if (!Number.isFinite(id)) continue;
          apiSet.add(id);
          const pages = Array.isArray(entry?.pages) ? entry.pages.length : 0;
          if (pages > 0) counts.set(id, pages);
        }
        if (apiSet.size > 0) {
          _comicCache = { at: now, set: apiSet, counts, raw, source: 'api', extraKeys: null };
          return apiSet;
        }
      }
    } catch (e) {
      console.warn('[ST-Catalog] STBaiBaiImage.listComicFloors failed:', e);
    }
  }

  // The API answered "none" (or is not there): fall back to the message data, which is
  // where the comic actually lives. An empty API answer must not hide real comics.
  const fromMessages = comicFloorsInMessages(messages);
  if (fromMessages.hits.size > 0) {
    _comicCache = {
      at: now,
      set: fromMessages.hits,
      counts: new Map(),
      raw,
      source: 'data',
      extraKeys: fromMessages.keys,
    };
    return fromMessages.hits;
  }

  if (!api) return null;
  _comicCache = {
    at: now,
    set: apiSet || new Set(),
    counts: new Map(),
    raw,
    source: 'api',
    // Nothing comic-ish in the data: report what the messages do carry instead, so the
    // drawer can be specific about what is missing.
    extraKeys: fromMessages.keys.size ? fromMessages.keys : fromMessages.allKeys,
  };
  return _comicCache.set;
}

// Page count for one floor, taken from the scan above so painting a row never calls
// into the extension: 0 means "no comic" or "unknown".
function comicPageCount(mesId) {
  if (!baiBaiComicApi()) return 0;
  comicFloorSet();
  const counts = _comicCache.counts;
  if (!counts) return 0;
  return counts.get(Number(mesId)) || 0;
}

// One 目录 row stands for a whole chapter, so there the useful fact is "this chapter
// has N comic pages", not "the first floor of it has none". Summed over the range from
// the same cached scan; the floors view never asks.
function comicSummaryForRange(start, end) {
  const set = comicFloorSet();
  if (!set || set.size === 0) return null;
  const provider = _floorFlagProviders.find((p) => p.kind === 'comic');
  if (!provider) return null;
  let pages = 0;
  let first = -1;
  for (let id = Number(start); id <= Number(end); id++) {
    if (!set.has(id)) continue;
    if (first < 0) first = id;
    pages += comicPageCount(id) || 1;
  }
  if (first < 0) return null;
  return { provider, pages, floor: first };
}

registerFloorFlagProvider({
  id: 'baibai-comic',
  kind: 'comic',
  icon: 'fa-regular fa-images',
  label: '本楼有漫画',
  // Bulk only: getComicFloor() deep-copies a floor's pages, so asking it once per
  // floor would be far more expensive than the one whole-chat scan.
  bulk: (chat) => comicFloorSet(chat),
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

  const voiceApi = iphoniApi();
  if (voiceApi) {
    const set = iphoniVoiceSet();
    push('ST-iPhonie 语音', true, set ? set.size : 0, '');
  } else {
    const dom = _collectDomHits('[data-sttts-action],[data-sttts-line],[data-sttts-bar]');
    push('ST-iPhonie 语音', dom.size > 0, dom.size,
      dom.size > 0 ? '旧版：只认出已渲染的楼层' : '需要 ST-iPhonie 1.0.71+');
  }

  const dp = duanpingApi();
  const dpSet = dp ? duanpingFloorSet() : null;
  push('段评', Boolean(dp), dpSet ? dpSet.size : 0, dp ? '' : '需要 DuanPing 2.2.0+');

  const comic = baiBaiComicApi();
  let comicSet = null;
  if (comic || chat.length) comicSet = comicFloorSet(chat);
  const comicCount = comicSet ? comicSet.size : 0;
  let comicNote = '';
  if (!comic) comicNote = '需要柏宝绘 0.5.9+';
  else if (comicCount === 0) {
    // Neither source had anything: say what the interface answered and which keys the
    // message data actually carries, so a shape mismatch is diagnosable from the UI.
    const raw = _comicCache.raw;
    const extraKeys = _comicCache.extraKeys;
    const keyList = extraKeys && extraKeys.size
      ? Array.from(extraKeys.entries()).slice(0, 4).map(([k, n]) => `${k}(${n})`).join(' ')
      : '无 comic 键';
    comicNote = `接口 ${raw == null ? '未应答' : `${raw} 条`} · 楼层数据：${keyList}`;
  } else if (_comicCache.source === 'data') {
    comicNote = '来自楼层数据（接口没报）';
  }
  push('柏宝绘漫画', Boolean(comic) || comicCount > 0, comicCount, comicNote);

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
