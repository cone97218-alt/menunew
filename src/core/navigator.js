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

// A steady ring rather than a fading one: a painted animation on a tall message means
// a full repaint per frame for its whole duration.
const JUMP_FLASH_MS = 560;

function flashTargetMessage(el) {
  if (!el) return;
  el.classList.add('stc-jump-flash');
  host.setTimeout(() => {
    try { el.classList.remove('stc-jump-flash'); } catch {}
  }, JUMP_FLASH_MS);
}

async function jumpToMessage(mesId, opts = {}) {
  const tJump = stcPerf.now();
  const targetId = Number(mesId);
  if (Number.isNaN(targetId) || targetId < 0) return false;

  const targetMes = await ensureMessageLoaded(targetId);
  stcPerf.log('jump(find mes)', tJump, `mesid=${targetId}`);

  // Allow companion reader scripts (e.g. ST-PageRed) to intercept jumps cleanly,
  // even if ST-Catalog was hot-reloaded after ST-PageRed initialized.
  if (_customJumpHandler) {
    try {
      const handled = await _customJumpHandler(targetId, opts);
      if (handled !== false) { stcPerf.log('jump(handler)', tJump); return true; }
    } catch (e) {
      console.warn('[ST-Catalog] Custom jump handler error:', e);
    }
  } else if (host.STReader?.isEnabled?.() && typeof host.STReader.jumpToMessage === 'function') {
    try {
      const handled = await host.STReader.jumpToMessage(targetId, opts);
      if (handled !== false) { stcPerf.log('jump(reader)', tJump); return true; }
    } catch (e) {
      console.warn('[ST-Catalog] STReader.jumpToMessage error:', e);
    }
  }

  const chatEl = doc.getElementById('chat');
  if (!chatEl) return false;

  if (targetMes && targetMes.getBoundingClientRect().height > 0) {
    targetMes.scrollIntoView({ behavior: 'auto', block: 'start' });
    stcPerf.log('jump(scrollIntoView)', tJump, `mesid=${targetId}`);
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
    stcPerf.log('jump(total)', tJump, `mesid=${targetId}`);
    return true;
  }

  // Fallback: locate nearest visible message if the target floor is hidden
  const rendered = Array.from(doc.querySelectorAll('#chat .mes'));
  stcPerf.log('jump(fallback scan)', tJump, `${rendered.length} nodes`);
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

  // A hit test answers "which floor is at the reading line" in constant time.
  // Measuring every rendered floor instead cost one forced layout plus a rect read
  // per node — 2.5ms at 3000 floors on a desktop, an order of magnitude more on a
  // phone, and it ran on every open *and* every tap that closes the panel.
  const probed = probeFloorAtReadingLine(chatEl);
  if (probed != null) return probed;

  // Only when nothing is hittable (floors hidden, gap between messages, chat still
  // empty) fall back to measuring, which also handles the "no visible floor" answer.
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

// Reading line = 35% down the chat viewport. A few sample rows thin out the cases
// where that exact pixel lands on a margin between messages.
const READING_LINE_SAMPLES = [0.35, 0.45, 0.28, 0.6];

function probeFloorAtReadingLine(chatEl) {
  if (typeof doc.elementsFromPoint !== 'function') return null;

  const r = chatEl.getBoundingClientRect();
  if (!(r.height > 0) || !(r.width > 0)) return null;
  const x = r.left + r.width * 0.5;

  for (let s = 0; s < READING_LINE_SAMPLES.length; s++) {
    const y = r.top + r.height * READING_LINE_SAMPLES[s];
    if (y < 0 || y > (host.innerHeight || r.bottom)) continue;
    const stack = doc.elementsFromPoint(x, y);
    for (let i = 0; i < stack.length; i++) {
      let el = stack[i];
      while (el && el !== chatEl && !el.classList?.contains('mes')) el = el.parentElement;
      if (!el || el === chatEl) continue;
      const id = parseInt(el.getAttribute('mesid'), 10);
      if (!Number.isNaN(id)) return id;
    }
  }
  return null;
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
