// Entry point, idempotent lifecycle bootstrap, and public host API (window.STCatalog)

function bindSTEvents() {
  const ctx = getSTContext();
  const es = ctx?.eventSource;
  const et = ctx?.eventTypes;
  if (!es || !et) return;

  const onChatChange = () => {
    invalidateParseCache();
    invalidateTTCache();
    invalidateFloorFlagCache();
    findBar.close();
  };
  const events = [
    et.CHAT_CHANGED,
    et.MESSAGE_RECEIVED,
    et.MESSAGE_SENT,
    et.MESSAGE_EDITED,
    et.MESSAGE_DELETED,
  ].filter(Boolean);

  events.forEach((evt) => {
    try { es.on(evt, onChatChange); } catch {}
  });

  addCleanup(() => {
    events.forEach((evt) => {
      try { es.removeListener(evt, onChatChange); } catch {}
    });
  });
}

function bindSTReaderBridge() {
  let unsubscribe = null;
  let retryTimer = null;
  let tries = 0;

  const syncAppearance = () => {
    if (lifecycle.disposed) return;
    const root = doc.getElementById(ROOT_ID);
    themeEngine.apply(root, store.get());
  };

  const trySubscribe = () => {
    const reader = host.STReader;
    if (!reader || typeof reader.onChange !== 'function') return false;
    unsubscribe = reader.onChange((_status, reason) => {
      if (reason === 'appearance' || reason === 'toggle' || reason === 'enable' || reason === 'disable') {
        syncAppearance();
      }
    });
    syncAppearance();
    return true;
  };

  if (!trySubscribe()) {
    retryTimer = host.setInterval(() => {
      if (lifecycle.disposed || trySubscribe() || ++tries >= 8) {
        host.clearInterval(retryTimer);
        retryTimer = null;
      }
    }, 1200);
  }

  addCleanup(() => {
    if (retryTimer) {
      host.clearInterval(retryTimer);
      retryTimer = null;
    }
    if (typeof unsubscribe === 'function') {
      try { unsubscribe(); } catch {}
      unsubscribe = null;
    }
  });
}

function bootstrap() {
  if (typeof host[RUNTIME_SYM] === 'function') {
    try {
      host[RUNTIME_SYM]();
    } catch (e) {
      console.warn('[ST-Catalog] Previous runtime cleanup warning:', e);
    }
  }

  host[RUNTIME_SYM] = disposeRuntime;
  window.addEventListener('unload', disposeRuntime, { once: true });

  trackStyle(STYLE_BASE_ID, STC_BASE_CSS);
  themeEngine.apply(null, store.get());
  setupHostEntryObservers();
  bindSTEvents();
  bindSTReaderBridge();

  store.hydrateFromIDB().then((hydrated) => {
    if (!hydrated || lifecycle.disposed) return;
    syncHostEntries();
    const root = doc.getElementById(ROOT_ID);
    if (root) themeEngine.apply(root, store.get());
  });

  host.STCatalog = {
    version: BUILD_HASH,
    open: (opts) => catalogPanel.open(opts),
    close: () => catalogPanel.close(),
    toggle: (opts) => catalogPanel.toggle(opts),
    openBatch: (mesId) => catalogPanel.openBatch(mesId),
    jumpTo: (mesId, opts) => jumpToMessage(mesId, opts),
    scrollToEdge: (edge, absolute = false) => (absolute ? scrollToChatEdge(edge) : scrollToCurrentMessageEdge(edge)),
    setJumpHandler,
    setMarkFocusHandler: (fn) => findBar.setMarkFocusHandler(fn),
    registerTheme: (theme) => themeEngine.register(theme),
    registerFloorFlag: (provider) => registerFloorFlagProvider(provider),
    floorFlags: () => listFloorFlagProviders(),
    bookmark: {
      toggle: (mesId) => toggleChatBookmark(String(getSTContext()?.chatId || 'default'), mesId),
      isBookmarked: (mesId) => isChatBookmarked(String(getSTContext()?.chatId || 'default'), mesId),
      list: () => getChatBookmarks(String(getSTContext()?.chatId || 'default')),
      note: (mesId, text) => setBookmarkNote(String(getSTContext()?.chatId || 'default'), mesId, text),
    },
    checkUpdate: () => checkAndHotReload({ silent: false }),
    profile: (on = true) => {
      stcPerf.enabled = Boolean(on);
      console.log(`[ST-Catalog] profiling ${stcPerf.enabled ? 'on' : 'off'}`);
      return stcPerf.enabled;
    },
    dispose: disposeRuntime,
  };

  addCleanup(() => {
    if (host.STCatalog && host.STCatalog.version === BUILD_HASH) {
      delete host.STCatalog;
    }
  });

  console.log(`[ST-Catalog] Initialized (build ${BUILD_HASH})`);
}

bootstrap();
