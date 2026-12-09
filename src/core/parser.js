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
// changes, so the parsed index can be patched instead of thrown away and rebuilt.
function patchCachedHiddenState(ids, hide) {
  const data = _parseCache.data;
  if (!data) return false;
  const set = new Set(Array.from(ids, Number).filter((n) => !Number.isNaN(n)));

  if (Array.isArray(data.floorItems)) {
    for (let i = 0; i < data.floorItems.length; i++) {
      const it = data.floorItems[i];
      if (set.has(it.mesId)) it.isHidden = hide;
    }
  }
  if (Array.isArray(data.catalogItems)) {
    for (let i = 0; i < data.catalogItems.length; i++) {
      const it = data.catalogItems[i];
      if (set.has(it.mesId)) {
        it.isHidden = hide;
        continue;
      }
      if (it.endMesId > it.mesId) {
        for (let k = it.mesId + 1; k <= it.endMesId; k++) {
          if (set.has(k)) { it.isHidden = hide; break; }
        }
      }
    }
  }
  return true;
}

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

/** Live hidden flag for one floor — the row sheet must not trust the cached item. */
function isFloorHidden(mesId) {
  const msg = getSTContext()?.chat?.[Number(mesId)];
  return Boolean(msg && (msg.is_system || msg.extra?.is_system));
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
