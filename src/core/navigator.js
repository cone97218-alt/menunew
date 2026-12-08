// Floor navigation, lazy history loading, edge scrolling, and optional external jump hook

let _customJumpHandler = null;

function setJumpHandler(fn) {
  _customJumpHandler = typeof fn === 'function' ? fn : null;
}

async function ensureMessageLoaded(mesId) {
  let target = doc.querySelector(`#chat .mes[mesid="${mesId}"]`);
  if (target) return target;

  const firstMes = doc.querySelector('#chat .mes');
  if (!firstMes) return null;

  const firstId = parseInt(firstMes.getAttribute('mesid'), 10);
  if (Number.isNaN(firstId)) return null;

  if (mesId < firstId) {
    const count = firstId - mesId;
    const scriptMod = await importST('/script.js');
    if (scriptMod && typeof scriptMod.showMoreMessages === 'function') {
      try {
        await scriptMod.showMoreMessages(count);
      } catch (e) {
        console.warn('[ST-Catalog] showMoreMessages failed:', e);
      }
    } else {
      const showMoreBtn = doc.getElementById('show_more_messages');
      if (showMoreBtn) {
        showMoreBtn.click();
        await new Promise((r) => host.setTimeout(r, 150));
      }
    }
  }

  return doc.querySelector(`#chat .mes[mesid="${mesId}"]`);
}

function flashTargetMessage(el) {
  if (!el) return;
  el.classList.remove('stc-jump-flash');
  void el.offsetWidth;
  el.classList.add('stc-jump-flash');
  host.setTimeout(() => {
    try { el.classList.remove('stc-jump-flash'); } catch {}
  }, 1100);
}

async function jumpToMessage(mesId, opts = {}) {
  const targetId = Number(mesId);
  if (Number.isNaN(targetId) || targetId < 0) return false;

  const targetMes = await ensureMessageLoaded(targetId);

  // Allow companion reader scripts (e.g. ST-PageRed) to intercept jumps cleanly,
  // even if ST-Catalog was hot-reloaded after ST-PageRed initialized.
  if (_customJumpHandler) {
    try {
      const handled = await _customJumpHandler(targetId, opts);
      if (handled !== false) return true;
    } catch (e) {
      console.warn('[ST-Catalog] Custom jump handler error:', e);
    }
  } else if (host.STReader?.isEnabled?.() && typeof host.STReader.jumpToMessage === 'function') {
    try {
      const handled = await host.STReader.jumpToMessage(targetId, opts);
      if (handled !== false) return true;
    } catch (e) {
      console.warn('[ST-Catalog] STReader.jumpToMessage error:', e);
    }
  }

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return false;

  if (targetMes && targetMes.getBoundingClientRect().height > 0) {
    targetMes.scrollIntoView({ behavior: 'auto', block: 'start' });
    const charIndex = Number(opts?.charIndex || 0);
    const totalLength = Number(opts?.totalLength || 0);
    if (charIndex > 0 && totalLength > 0) {
      const ratio = Math.max(0, Math.min(0.95, charIndex / totalLength));
      const mesText = targetMes.querySelector('.mes_text') || targetMes;
      const rect = mesText.getBoundingClientRect();
      const chatRect = chatEl.getBoundingClientRect();
      if (rect.height > chatRect.height * 0.8) {
        const extraOffset = Math.max(0, rect.height * ratio - chatRect.height * 0.25);
        chatEl.scrollTop += extraOffset;
      }
    }
    flashTargetMessage(targetMes);
    return true;
  }

  // Fallback: locate nearest visible message if the target floor is hidden
  const rendered = Array.from(doc.querySelectorAll('#chat .mes'));
  let nearest = null;
  let minDiff = Infinity;
  for (const el of rendered) {
    if (el.getBoundingClientRect().height <= 0) continue;
    const id = parseInt(el.getAttribute('mesid'), 10);
    if (Number.isNaN(id)) continue;
    const diff = Math.abs(id - targetId);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = { el, id };
    }
  }

  if (nearest) {
    nearest.el.scrollIntoView({ behavior: 'auto', block: 'start' });
    flashTargetMessage(nearest.el);
    notify('info', `目标楼层已隐藏，已定位至 #${nearest.id}`);
    return true;
  }

  notify('error', '无法定位目标楼层');
  return false;
}

function getCurrentReadingMesId() {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled()) {
      const status = typeof reader.getStatus === 'function' ? reader.getStatus() : null;
      if (status && status.mesId != null) {
        const id = parseInt(status.mesId, 10);
        if (!Number.isNaN(id)) return id;
      }
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return null;
  const chatRect = chatEl.getBoundingClientRect();
  const centerY = chatRect.top + chatRect.height * 0.35;

  const nodes = doc.querySelectorAll('#chat .mes');
  let bestId = null;
  let bestDist = Infinity;

  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0) continue;
    if (rect.bottom < chatRect.top || rect.top > chatRect.bottom) continue;
    const midY = rect.top + rect.height / 2;
    const dist = Math.abs(midY - centerY);
    if (dist < bestDist) {
      bestDist = dist;
      const id = parseInt(el.getAttribute('mesid'), 10);
      if (!Number.isNaN(id)) bestId = id;
    }
  }
  return bestId;
}

function scrollToCurrentMessageEdge(edge) {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled() && typeof reader.goEdge === 'function') {
      if (reader.goEdge(edge, 'message')) return;
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return;
  const curId = getCurrentReadingMesId();
  const mes = curId != null ? doc.querySelector(`#chat .mes[mesid="${curId}"]`) : doc.querySelector('#chat .mes:last-of-type');
  if (!mes) return;

  const chatRect = chatEl.getBoundingClientRect();
  const rect = mes.getBoundingClientRect();
  const curTop = chatEl.scrollTop;
  const nextTop = edge === 'start'
    ? rect.top - chatRect.top + curTop
    : rect.bottom - chatRect.bottom + curTop;
  const isFar = Math.abs(nextTop - curTop) > 1600;
  chatEl.scrollTo({ top: Math.max(0, nextTop), behavior: isFar ? 'auto' : 'smooth' });
}

function scrollToChatEdge(edge) {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled() && typeof reader.goEdge === 'function') {
      if (reader.goEdge(edge, 'chat')) return;
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return;
  chatEl.scrollTo({
    top: edge === 'start' ? 0 : chatEl.scrollHeight,
    behavior: 'auto',
  });
}

// === Return-to-origin support ===
// Snapshot the reader position *before* a search jump. Prefers ST-PageRed's exact
// position API (message + page/scroll); otherwise falls back to the plain chat scroll
// offset of the topmost visible message, which survives arbitrary re-layouts.
function captureViewPosition() {
  try {
    const reader = host.STReader;
    if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled()) {
      if (typeof reader.getPosition === 'function') {
        const pos = reader.getPosition();
        if (pos && pos.mesId != null) return { kind: 'reader', pos };
      }
      // 旧版阅读器没有 getPosition：至少记住楼层，返回时跳回该楼
      if (typeof reader.getStatus === 'function') {
        const status = reader.getStatus();
        if (status && status.mesId != null) {
          const id = Number(status.mesId);
          if (Number.isFinite(id)) return { kind: 'readerLegacy', mesId: id };
        }
      }
    }
  } catch {}

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return null;
  const chatRect = chatEl.getBoundingClientRect();
  let topMes = null;
  const nodes = chatEl.querySelectorAll('.mes');
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0) continue;
    if (rect.bottom <= chatRect.top + 1) continue;
    const id = parseInt(el.getAttribute('mesid'), 10);
    if (Number.isNaN(id)) continue;
    topMes = { mesId: id, offset: rect.top - chatRect.top };
    break;
  }
  return {
    kind: 'plain',
    scrollTop: chatEl.scrollTop,
    mesId: topMes ? topMes.mesId : null,
    offset: topMes ? topMes.offset : 0,
  };
}

async function restoreViewPosition(point) {
  if (!point) return false;

  if (point.kind === 'readerLegacy') {
    try {
      return Boolean(await jumpToMessage(point.mesId));
    } catch {
      return false;
    }
  }

  if (point.kind === 'reader') {
    try {
      const reader = host.STReader;
      if (reader && typeof reader.isEnabled === 'function' && reader.isEnabled() && typeof reader.restorePosition === 'function') {
        await ensureMessageLoaded(Number(point.pos.mesId));
        const ok = await reader.restorePosition(point.pos);
        if (ok) return true;
      }
    } catch (e) {
      console.warn('[ST-Catalog] restore reading position failed:', e);
    }
    // 阅读器已关闭或恢复失败：至少跳回原来那一楼
    try {
      return Boolean(await jumpToMessage(point.pos.mesId));
    } catch {
      return false;
    }
  }

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return false;
  if (point.mesId != null) {
    const mes = await ensureMessageLoaded(Number(point.mesId));
    if (mes) {
      const chatRect = chatEl.getBoundingClientRect();
      const rect = mes.getBoundingClientRect();
      const delta = (rect.top - chatRect.top) - Number(point.offset || 0);
      if (Number.isFinite(delta) && Math.abs(delta) > 2) chatEl.scrollTop += delta;
      return true;
    }
  }
  chatEl.scrollTop = Number(point.scrollTop) || 0;
  return true;
}
