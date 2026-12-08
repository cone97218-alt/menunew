// Floating Word/Browser-style in-chat Find Bar with exact DOM text highlighting & prev/next navigation

const findBar = (() => {
  let barEl = null;
  let activeQuery = '';
  // entries: [{ mesId, occInMes }]
  let entries = [];
  let cursor = -1;
  let markedMarks = [];
  let onReopenCatalog = null;
  let customMarkFocusHandler = null;
  // 定位前的位置快照，用于「回到原处」
  let returnPoint = null;

  function setMarkFocusHandler(fn) {
    customMarkFocusHandler = typeof fn === 'function' ? fn : null;
  }

  function clearDomHighlights() {
    if (markedMarks.length === 0) return;
    const touchedParents = new Set();
    for (const mark of markedMarks) {
      try {
        const parent = mark.parentNode;
        if (!parent) continue;
        const textNode = doc.createTextNode(mark.textContent || '');
        parent.replaceChild(textNode, mark);
        touchedParents.add(parent);
      } catch {}
    }
    for (const p of touchedParents) {
      try { p.normalize(); } catch {}
    }
    markedMarks = [];
  }

  function highlightMatchesInMessage(mesEl, query) {
    clearDomHighlights();
    if (!mesEl || !query) return [];
    const container = mesEl.querySelector('.mes_text') || mesEl;
    const qLower = query.toLowerCase();
    const qLen = query.length;
    if (!qLen) return [];

    const textNodes = [];
    const walker = doc.createTreeWalker(container, host.NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return host.NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') {
          return host.NodeFilter.FILTER_REJECT;
        }
        if (p.closest('[hidden], details:not([open]), [style*="display: none"], [style*="display:none"]')) {
          return host.NodeFilter.FILTER_REJECT;
        }
        if (!node.nodeValue || !node.nodeValue.toLowerCase().includes(qLower)) {
          return host.NodeFilter.FILTER_SKIP;
        }
        return host.NodeFilter.FILTER_ACCEPT;
      },
    });

    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);

    const marks = [];
    for (const node of textNodes) {
      const val = node.nodeValue || '';
      const lower = val.toLowerCase();
      let idx = 0;
      let pos;
      const frag = doc.createDocumentFragment();
      while ((pos = lower.indexOf(qLower, idx)) !== -1) {
        if (pos > idx) frag.appendChild(doc.createTextNode(val.slice(idx, pos)));
        const mark = doc.createElement('mark');
        mark.className = 'stc-find-hit';
        mark.textContent = val.slice(pos, pos + qLen);
        frag.appendChild(mark);
        marks.push(mark);
        idx = pos + qLen;
      }
      if (idx < val.length) frag.appendChild(doc.createTextNode(val.slice(idx)));
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    }

    markedMarks = marks;
    return marks;
  }

  function buildEntriesFromItems(items, query) {
    const qLower = String(query || '').trim().toLowerCase();
    if (!qLower || !Array.isArray(items)) return [];
    const out = [];
    const seenMes = new Set();

    for (const item of items) {
      if (!item || seenMes.has(item.mesId)) continue;
      seenMes.add(item.mesId);
      const text = String(item.fullText || '').toLowerCase();
      let pos = 0;
      let occ = 0;
      while ((pos = text.indexOf(qLower, pos)) !== -1) {
        out.push({ mesId: item.mesId, occInMes: occ, charIndex: pos, totalLength: text.length });
        occ++;
        pos += qLower.length;
        if (occ >= 25) break;
      }
      if (occ === 0) {
        out.push({ mesId: item.mesId, occInMes: 0, charIndex: 0, totalLength: text.length });
      }
    }
    return out;
  }

  function updateBarUI() {
    if (!barEl) return;
    const qEl = barEl.querySelector('[data-fb="query"]');
    const cntEl = barEl.querySelector('[data-fb="count"]');
    if (qEl) qEl.textContent = activeQuery;
    if (cntEl) cntEl.textContent = entries.length > 0 ? `${cursor + 1}/${entries.length}` : '0/0';
  }

  async function focusCurrent() {
    if (cursor < 0 || cursor >= entries.length) return;
    const entry = entries[cursor];
    updateBarUI();

    const targetMes = await ensureMessageLoaded(entry.mesId);
    if (!targetMes) {
      await jumpToMessage(entry.mesId, { charIndex: entry.charIndex, totalLength: entry.totalLength });
      return;
    }

    // Highlight exact text occurrences in DOM and center the exact occurrence
    const marks = highlightMatchesInMessage(targetMes, activeQuery);
    if (marks.length > 0) {
      const targetMark = marks[Math.min(entry.occInMes, marks.length - 1)];
      for (const m of marks) m.classList.remove('is-active');
      targetMark.classList.add('is-active');

      let handled = false;
      if (customMarkFocusHandler) {
        try {
          handled = Boolean(await customMarkFocusHandler(targetMes, targetMark));
        } catch (e) {
          console.warn('[ST-Catalog] Custom mark focus handler error:', e);
        }
      } else if (host.STReader?.isEnabled?.() && typeof host.STReader.focusMark === 'function') {
        try {
          handled = Boolean(await host.STReader.focusMark(targetMes, targetMark));
        } catch (e) {
          console.warn('[ST-Catalog] STReader.focusMark error:', e);
        }
      }

      if (!handled) {
        targetMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      await jumpToMessage(entry.mesId, { charIndex: entry.charIndex, totalLength: entry.totalLength });
    }
  }

  function syncReturnBtn() {
    if (!barEl) return;
    const btn = barEl.querySelector('[data-fb-act="return"]');
    if (btn) btn.style.display = returnPoint ? '' : 'none';
  }

  async function returnToOrigin() {
    if (!returnPoint) return;
    const point = returnPoint;
    clearDomHighlights();
    const ok = await restoreViewPosition(point);
    if (!ok) {
      notify('warning', '无法回到定位前的位置，该楼层可能已不在当前聊天中');
      return;
    }
    close();
    notify('success', '已回到定位前的位置');
  }

  function ensureBar() {
    if (barEl && doc.body.contains(barEl)) return barEl;
    barEl = doc.createElement('div');
    barEl.id = FINDBAR_ID;
    barEl.innerHTML = `
      <span class="stc-fb-icon"><i class="fa-solid fa-magnifying-glass"></i></span>
      <span class="stc-fb-query" data-fb="query"></span>
      <span class="stc-fb-count" data-fb="count">0/0</span>
      <span class="stc-fb-sep"></span>
      <button type="button" class="stc-fb-btn" data-fb-act="prev" title="上一处"><i class="fa-solid fa-chevron-up"></i></button>
      <button type="button" class="stc-fb-btn" data-fb-act="next" title="下一处"><i class="fa-solid fa-chevron-down"></i></button>
      <button type="button" class="stc-fb-btn" data-fb-act="return" title="回到定位前的位置"><i class="fa-solid fa-rotate-left"></i></button>
      <button type="button" class="stc-fb-btn stc-fb-toc" data-fb-act="toc" title="返回目录"><i class="fa-solid fa-bars"></i></button>
      <button type="button" class="stc-fb-btn" data-fb-act="close" title="关闭查找"><i class="fa-solid fa-xmark"></i></button>
    `;

    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((evt) => {
      barEl.addEventListener(evt, (e) => e.stopPropagation(), { signal: lifecycle.signal });
    });

    barEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-fb-act]');
      if (!btn) return;
      const act = btn.dataset.fbAct;
      if (act === 'prev' && entries.length > 0) {
        cursor = (cursor - 1 + entries.length) % entries.length;
        focusCurrent();
      } else if (act === 'next' && entries.length > 0) {
        cursor = (cursor + 1) % entries.length;
        focusCurrent();
      } else if (act === 'return') {
        await returnToOrigin();
      } else if (act === 'toc') {
        const reopen = onReopenCatalog;
        if (typeof reopen === 'function') reopen();
      } else if (act === 'close') {
        close();
      }
    }, { signal: lifecycle.signal });

    doc.body.appendChild(barEl);
    return barEl;
  }

  async function open({ query, items, targetMesId, targetCharIndex = 0, reopenCatalog }) {
    const q = String(query || '').trim();
    if (!q) return;
    onReopenCatalog = reopenCatalog || null;
    activeQuery = q;
    // 记录“定位前”的位置（每次新搜索都重新记录）
    returnPoint = captureViewPosition();
    entries = buildEntriesFromItems(items, q);
    if (entries.length === 0) {
      entries = [{ mesId: Number(targetMesId), occInMes: 0, charIndex: targetCharIndex, totalLength: 0 }];
    }

    // Find closest entry matching targetMesId & targetCharIndex
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].mesId !== Number(targetMesId)) continue;
      const dist = Math.abs((entries[i].charIndex || 0) - Number(targetCharIndex || 0));
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    cursor = bestIdx;

    ensureBar();
    syncReturnBtn();
    themeEngine.syncFindBar(barEl, store.get());
    barEl.classList.add('is-open');
    await focusCurrent();
  }

  function close() {
    clearDomHighlights();
    activeQuery = '';
    entries = [];
    cursor = -1;
    returnPoint = null;
    if (barEl) {
      barEl.remove();
      barEl = null;
    }
  }

  addCleanup(close);

  return { open, close, setMarkFocusHandler };
})();
