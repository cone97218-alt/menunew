// Floor feature probes (柏宝绘 images / ST-iPhonie voice / third-party extensions)
//
// Two cheap sources, in order:
//   1. message.extra — authoritative, works even for floors SillyTavern has not rendered
//   2. one DOM pass per provider selector — for marks that only exist live
// Providers are pluggable, so a new extension needs no edit here.

const _floorFlagProviders = [];

function registerFloorFlagProvider(provider) {
  if (!provider || !provider.id || typeof provider.test !== 'function') return false;
  if (_floorFlagProviders.some((p) => p.id === provider.id)) return false;
  _floorFlagProviders.push({
    id: provider.id,
    kind: provider.kind || provider.id,
    icon: provider.icon || 'fa-solid fa-circle-dot',
    label: provider.label || '',
    domSelector: provider.domSelector || '',
    test: provider.test,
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

// ST-iPhonie decorates each voiced line/floor with data-sttts-* marks
registerFloorFlagProvider({
  id: 'iphone-voice',
  kind: 'voice',
  icon: 'fa-solid fa-volume-high',
  label: '本楼有语音',
  domSelector: '[data-sttts-action],[data-sttts-line],[data-sttts-bar]',
  test: ({ hasDom }) => hasDom === true,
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
 */
function collectFloorFlags(chat) {
  const out = new Map();
  if (!Array.isArray(chat) || chat.length === 0 || _floorFlagProviders.length === 0) return out;

  const domHits = _floorFlagProviders.map((p) => _collectDomHits(p.domSelector));

  for (let mesId = 0; mesId < chat.length; mesId++) {
    const msg = chat[mesId];
    if (!msg) continue;
    let flags = null;
    for (let p = 0; p < _floorFlagProviders.length; p++) {
      const provider = _floorFlagProviders[p];
      let hit = false;
      try {
        hit = Boolean(provider.test({ msg, mesId, hasDom: domHits[p].has(mesId) }));
      } catch {
        hit = false;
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

function getFloorFlagProvider(kind) {
  return _floorFlagProviders.find((p) => p.kind === kind) || null;
}

function listFloorFlagProviders() {
  return _floorFlagProviders.slice();
}
