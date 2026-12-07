// Entry point, idempotent lifecycle bootstrap, and public host API (window.STCatalog)

function bindSTEvents() {
  const ctx = getSTContext();
  const es = ctx?.eventSource;
  const et = ctx?.eventTypes;
  if (!es || !et) return;

  const onChatChange = () => {
    invalidateParseCache();
    invalidateTTCache();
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
    registerTheme: (theme) => themeEngine.register(theme),
    checkUpdate: () => checkAndHotReload({ silent: false }),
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
