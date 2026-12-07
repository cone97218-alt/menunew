// Host entry points: #extensionsMenu item and optional #qr--bar quick buttons

let _qrObserver = null;

function createQrButton(id, title, iconClass, onSingleClick, onDoubleClick = null) {
  const btn = doc.createElement('div');
  btn.id = id;
  btn.className = 'qr--button menu_button interactable';
  btn.tabIndex = 0;
  btn.setAttribute('role', 'button');
  btn.title = title;
  btn.innerHTML = `<i class="fa-solid ${iconClass}"></i>`;

  let lastTap = 0;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const now = Date.now();
    if (onDoubleClick && now - lastTap < 320) {
      lastTap = 0;
      onDoubleClick();
      return;
    }
    lastTap = now;
    onSingleClick();
  });

  return btn;
}

function syncExtMenuEntry(enabled) {
  const existing = doc.getElementById(EXT_MENU_ITEM_ID);
  if (!enabled) {
    if (existing) existing.remove();
    return;
  }
  const menu = doc.getElementById('extensionsMenu');
  if (!menu) return;
  if (existing && menu.contains(existing)) return;

  const item = doc.createElement('div');
  item.id = EXT_MENU_ITEM_ID;
  item.className = 'list-group-item flex-container flexGap5 interactable';
  item.tabIndex = 0;
  item.setAttribute('role', 'button');
  item.innerHTML = `
    <i class="fa-solid fa-book-open extensionsMenuExtensionButton"></i>
    <span>目录管理</span>
  `;
  item.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const extMenuBtn = doc.getElementById('extensionsMenuButton');
      if (extMenuBtn && menu.style.display !== 'none') {
        extMenuBtn.click();
      }
    } catch {}
    catalogPanel.open();
  });
  menu.appendChild(item);
}

function syncQrBarEntries(showToc, showJump) {
  const removeById = (id) => {
    const el = doc.getElementById(id);
    if (el) el.remove();
  };

  if (!showToc) removeById(QR_BTN_TOC_ID);
  if (!showJump) {
    removeById(QR_BTN_START_ID);
    removeById(QR_BTN_END_ID);
  }
  if (!showToc && !showJump) return;

  // Mount inside `#qr--bar .qr--buttons` so buttons stay on the same row as native QR buttons
  const btnContainer = doc.querySelector('#qr--bar .qr--buttons') || doc.getElementById('qr--bar');
  if (!btnContainer) return;

  // Desired left-to-right order: [ < ] [ 目录 ] [ > ]
  // Prepend in reverse order (end -> toc -> start) if missing
  if (showJump && !doc.getElementById(QR_BTN_END_ID)) {
    const btnEnd = createQrButton(
      QR_BTN_END_ID,
      '前往本楼底部',
      'fa-angle-right',
      () => scrollToCurrentMessageEdge('end'),
      () => scrollToChatEdge('end')
    );
    btnContainer.prepend(btnEnd);
  }

  if (showToc && !doc.getElementById(QR_BTN_TOC_ID)) {
    const btnToc = createQrButton(
      QR_BTN_TOC_ID,
      '目录管理',
      'fa-book-open',
      () => catalogPanel.toggle()
    );
    btnContainer.prepend(btnToc);
  }

  if (showJump && !doc.getElementById(QR_BTN_START_ID)) {
    const btnStart = createQrButton(
      QR_BTN_START_ID,
      '回到本楼顶部',
      'fa-angle-left',
      () => scrollToCurrentMessageEdge('start'),
      () => scrollToChatEdge('start')
    );
    btnContainer.prepend(btnStart);
  }
}

function syncHostEntries() {
  const prefs = store.get();
  syncExtMenuEntry(Boolean(prefs.showExtMenuEntry));
  syncQrBarEntries(Boolean(prefs.showQrToc), Boolean(prefs.showQrJump));
}

function setupHostEntryObservers() {
  syncHostEntries();

  const observeTarget = doc.getElementById('send_form') || doc.body;
  if (observeTarget && typeof host.MutationObserver === 'function') {
    let scheduled = false;
    _qrObserver = new host.MutationObserver(() => {
      if (scheduled || lifecycle.disposed) return;
      scheduled = true;
      host.setTimeout(() => {
        scheduled = false;
        if (!lifecycle.disposed) syncHostEntries();
      }, 150);
    });
    _qrObserver.observe(observeTarget, { childList: true, subtree: true });
  }

  addCleanup(() => {
    if (_qrObserver) {
      try { _qrObserver.disconnect(); } catch {}
      _qrObserver = null;
    }
    [EXT_MENU_ITEM_ID, QR_BTN_TOC_ID, QR_BTN_START_ID, QR_BTN_END_ID].forEach((id) => {
      const el = doc.getElementById(id);
      if (el) el.remove();
    });
  });
}
