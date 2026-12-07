# 翻页阅读拓展适配笔记（待后续重构翻页插件时接入）

本文件记录后续重构翻页阅读插件时，与 `ST-Catalog`（目录与批量消息管理）对接所需的 3 个挂钩点，方便届时直接回查实现。

---

## 1. 现状说明
- `ST-Catalog` 目前默认按 SillyTavern 原生**竖排滚动**实现：
  - 目录跳转：`jumpToMessage(mesId, { charIndex, totalLength })`
  - 回顶 / 回底：`scrollToCurrentMessageEdge('start' | 'end')`（单击单楼）与 `scrollToChatEdge('start' | 'end')`（双击全聊）
- 在旧版横排多栏翻页阅读模式下，聊天容器被改造成横向分页（`scrollLeft` + 列宽 `colStep`），原生 `scrollIntoView` 与竖排 `scrollTop` 无法正确定位。

---

## 2. 预留扩展接口（`window.STCatalog`）

### (1) 章节 / 楼层跳转钩子（已预留）
```js
window.STCatalog.setJumpHandler((mesId, opts) => {
  // opts = { charIndex?: number, totalLength?: number }
  // 翻页拓展在这里：
  // 1. 激活该 mesId 对应的虚拟窗口（如有）
  // 2. 计算该消息在横排分栏中的列偏移，若有 charIndex 则进一步计算目标页码
  // 3. 更新翻页状态栏 / 当前页锚点
  // 返回 true 表示已接管跳转；返回 false 则回退到 ST-Catalog 默认竖排跳转
  return true;
});
```

### (2) 回顶 / 回底边缘滚动钩子（后续翻页重构时在 `navigator.js` 补挂）
需要区分 4 种动作：
1. **单击回顶**：跳到当前阅读楼层的**第一页**（横排下对齐该楼层起始列）
2. **单击回底**：跳到当前阅读楼层的**最后一页**（横排下对齐该楼层末尾列）
3. **双击回顶**：跳到整段聊天的**第一页**（`scrollLeft = 0`）
4. **双击回底**：跳到整段聊天的**最后一页**（`scrollLeft = scrollWidth - clientWidth`）

### (3) 搜索命中页码徽章（可选增强）
- 后续翻页插件暴露 `getMessagePageCount(mesId)` / `getPageForCharIndex(mesId, charIndex, totalLength)` 后，可在 `ST-Catalog` 的搜索片段行直接显示 `P.3` 页码徽章并精确翻到该页。
