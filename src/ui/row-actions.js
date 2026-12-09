// Extracted row context sheet & tab management actions (keeps panel.js focused on rendering & orchestration)

function createRowActions({
  getCachedIndex,
  getActiveTab,
  setActiveTab,
  getItemTargetIds,
  closePanel,
  renderList,
  startRangeFrom,
  getBookmark = () => null,
  toggleBookmark = () => false,
  saveBookmarkNote = () => false,
  onMessagesDeleted = () => {},
}) {
  async function handleCreateTab() {
    const name = await openPromptDialog({
      title: '新建分组',
      placeholder: '输入分组名称',
      confirmText: '创建',
    });
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    if (trimmed === '全部' || trimmed === '未分组') {
      notify('warning', '该名称不可用');
      return;
    }
    const ctx = getSTContext();
    const chatId = ctx?.chatId || 'default';
    const existing = store.getChatTabs(chatId);
    if (existing.includes(trimmed)) {
      notify('info', '分组已存在');
      return;
    }
    store.setChatTabs(chatId, [...existing, trimmed]);
    invalidateParseCache();
    setActiveTab(trimmed);
    renderList();
  }

  function handlePruneEmptyTabs() {
    const ctx = getSTContext();
    const chat = ctx?.chat || [];
    const chatId = String(ctx?.chatId || 'default');
    const ttMeta = getCachedTTMeta(chatId);
    const used = new Set();
    for (let i = 0; i < chat.length; i++) {
      const t = ttMeta?.tabs?.[String(i)] ?? chat[i]?.extra?.twtMuluTab;
      if (t) used.add(t);
    }
    const current = store.getChatTabs(chatId);
    const kept = current.filter((t) => used.has(t));
    const removed = current.length - kept.length;
    if (removed === 0) {
      notify('info', '没有空分组');
      return;
    }
    store.setChatTabs(chatId, kept);
    const activeTab = getActiveTab();
    if (activeTab !== '__all__' && activeTab !== '__uncat__' && !kept.includes(activeTab)) {
      setActiveTab('__all__');
    }
    invalidateParseCache();
    renderList();
    notify('success', `已清理 ${removed} 个空分组`);
  }

  async function pickTabForIds(targetIds) {
    const tabs = getCachedIndex()?.tabs || [];
    const items = [
      { key: '__clear__', label: '移出分组', icon: 'fa-solid fa-folder-minus' },
      ...tabs.map((t) => ({ key: `tab:${t}`, label: t, icon: 'fa-regular fa-folder' })),
      { key: '__new__', label: '新建分组', icon: 'fa-solid fa-plus' },
    ];
    const choice = await openActionSheet({ title: '归类分组', items });
    if (!choice) return;

    if (choice === '__clear__') {
      await setMessagesTabBatch(targetIds, '');
      notify('success', '已移出分组');
      renderList({ preserveScroll: true });
    } else if (choice === '__new__') {
      const name = await openPromptDialog({ title: '新建分组', placeholder: '输入分组名称', confirmText: '确定' });
      if (!name || !name.trim()) return;
      const trimmed = name.trim();
      const ctx = getSTContext();
      const chatId = ctx?.chatId || 'default';
      store.setChatTabs(chatId, [...store.getChatTabs(chatId), trimmed]);
      await setMessagesTabBatch(targetIds, trimmed);
      notify('success', `已归类至 ${trimmed}`);
      renderList({ preserveScroll: true });
    } else if (choice.startsWith('tab:')) {
      const tabName = choice.slice(4);
      await setMessagesTabBatch(targetIds, tabName);
      notify('success', `已归类至 ${tabName}`);
      renderList({ preserveScroll: true });
    }
  }

  async function openRowSheet(item) {
    const bookmark = getBookmark(item.mesId);
    // Read the flag from the chat itself: the cached item can be a render behind (or
    // was hidden from SillyTavern's own eye icon), and then the sheet offers 隐藏 on
    // an already hidden floor and the toast contradicts it.
    const msg = getSTContext()?.chat?.[item.mesId];
    const hidden = Boolean(msg && (msg.is_system || msg.extra?.is_system));
    const items = [
      { key: 'jump', label: '定位跳转', icon: 'fa-solid fa-location-arrow' },
      item.kind === 'floor' || item.kind === 'catalog'
        ? {
            key: 'bookmark',
            label: bookmark ? '移除书签' : '加入书签',
            icon: bookmark ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark',
          }
        : null,
      bookmark
        ? { key: 'bookmark-note', label: bookmark.note ? '编辑书签备注' : '添加书签备注', icon: 'fa-regular fa-pen-to-square' }
        : null,
      { key: 'rename', label: '重命名', icon: 'fa-regular fa-pen-to-square' },
      { key: 'tab', label: '归类分组', icon: 'fa-regular fa-folder' },
      {
        key: 'toggle-hide',
        label: hidden ? '显示楼层' : '隐藏楼层',
        icon: hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash',
      },
      { key: 'range-from', label: '从此连选', icon: 'fa-solid fa-arrows-left-right-to-line' },
      { key: 'delete', label: '删除楼层', icon: 'fa-regular fa-trash-can', danger: true },
    ].filter(Boolean);

    const choice = await openActionSheet({
      title: `#${item.mesId} · ${item.title}`,
      items,
    });
    if (!choice) return;

    if (choice === 'jump') {
      closePanel();
      await jumpToMessage(item.mesId);
    } else if (choice === 'bookmark') {
      const added = toggleBookmark(item.mesId);
      notify('success', added ? '已加入书签' : '已移除书签');
      renderList({ preserveScroll: true });
    } else if (choice === 'bookmark-note') {
      const next = await openPromptDialog({
        title: '书签备注',
        placeholder: '写点什么…',
        defaultValue: bookmark?.note || '',
        confirmText: '保存',
      });
      if (next !== null) {
        saveBookmarkNote(item.mesId, next);
        renderList({ preserveScroll: true });
      }
    } else if (choice === 'rename') {
      const next = await openPromptDialog({
        title: '重命名',
        placeholder: '留空恢复默认标题',
        defaultValue: item.hasCustomTitle ? item.title : '',
        confirmText: '保存',
      });
      if (next !== null) {
        await renameMessageTitle(item.mesId, next);
        renderList({ preserveScroll: true });
      }
    } else if (choice === 'tab') {
      await pickTabForIds(getItemTargetIds(item));
    } else if (choice === 'toggle-hide') {
      await setMessagesHiddenBatch([item.mesId], hidden);
      notify('success', hidden ? '已显示' : '已隐藏');
      renderList({ preserveScroll: true });
    } else if (choice === 'range-from') {
      startRangeFrom(item);
    } else if (choice === 'delete') {
      const ok = await openConfirmDialog({
        title: '删除楼层',
        message: `确定永久删除 #${item.mesId} 吗？`,
        confirmText: '删除',
        danger: true,
      });
      if (!ok) return;
      await deleteMessagesBatch([item.mesId]);
      onMessagesDeleted([item.mesId]);
      notify('success', '已删除');
      renderList({ preserveScroll: true });
    }
  }

  return {
    handleCreateTab,
    handlePruneEmptyTabs,
    pickTabForIds,
    openRowSheet,
  };
}
