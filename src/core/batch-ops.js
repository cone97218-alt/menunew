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
  if (typeof ctx.saveChat === 'function') {
    await ctx.saveChat();
  }

  invalidateParseCache();
  return deleteSet.size;
}

async function setMessagesHiddenBatch(targetIds, unhide) {
  if (!targetIds || targetIds.length === 0) return 0;
  const sorted = Array.from(new Set(targetIds)).sort((a, b) => a - b);
  const chatsMod = await importST('/scripts/chats.js');

  if (chatsMod && typeof chatsMod.hideChatMessageRange === 'function') {
    let start = sorted[0];
    let prev = sorted[0];
    for (let i = 1; i <= sorted.length; i++) {
      const cur = sorted[i];
      if (cur === prev + 1) {
        prev = cur;
      } else {
        await chatsMod.hideChatMessageRange(start, prev, unhide);
        start = cur;
        prev = cur;
      }
    }
    invalidateParseCache();
    return sorted.length;
  }

  notify('error', '无法调用隐藏接口');
  return 0;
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

  if (changed > 0 && typeof ctx.saveChat === 'function') {
    await ctx.saveChat();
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

  if (typeof ctx.saveChat === 'function') {
    await ctx.saveChat();
  }
  invalidateParseCache();
  return true;
}
