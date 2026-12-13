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
