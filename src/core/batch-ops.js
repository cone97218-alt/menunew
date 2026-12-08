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

  // Patch the parsed index in place; a full reparse would re-run the regex word
  // counter over every message in the chat for what is a boolean flip.
  if (!patchCachedHiddenState(ids, hide)) invalidateParseCache();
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
