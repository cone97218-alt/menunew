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
