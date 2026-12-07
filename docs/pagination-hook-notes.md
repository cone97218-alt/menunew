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

### (4) 悬浮查找条（`find-bar.js`）横排自动翻页钩子
- **现象记录**：在横排多栏翻页阅读下，悬浮查找条点击「上一处 / 下一处」时，当前可见页内的命中词会正常高亮（黄/橙 `<mark class="stc-find-hit">`），但后续位于下一页或跨楼层的命中词调用原生 `targetMark.scrollIntoView()` 无法触发横向翻页。
- **后续重构对接方案**：在 `window.STCatalog` 暴露 `setMarkFocusHandler((mesEl, markEl) => boolean)`：
  1. 翻页插件根据 `markEl.getBoundingClientRect()` 与 `colStep` 计算该高亮词所在的横向页码；
  2. 直接更新 `chatContainer.scrollLeft` 并同步当前页码状态栏；
  3. 跨楼层命中时先激活目标楼层窗口，再定位到目标高亮词所在页。

### (5) 纯净书页配色自动同步（对接 `ST-PageRed`）
- **背景**：新版翻页脚本 `ST-PageRed`（`cone97218-alt/pagered`）支持「纯净书页」模式与 6 套护眼书纸 / 本地壁纸专属配色，并已通过 `window.STReader` 公开调色板接口。
- **对接方式**（在 `menunew` 侧实现，保持双方 DOM 零耦合）：
  ```js
  // 读取当前翻页视觉模式与书纸色板
  const mode = window.STReader?.getVisualMode?.(); // 'theme' | 'pure'
  const pal = window.STReader?.getPurePalette?.(); // { paper, ink, quote, bgEnabled }

  // 订阅翻页模式/书纸切换，实时刷新目录面板配色
  window.STReader?.onChange?.((status, reason) => {
    if (reason === 'appearance') {
      // 若目录开启了「跟随书页」主题，将 --stc-bg / --stc-fg / --stc-accent 映射至 pal.paper / pal.ink / pal.quote
    }
  });
  ```
- **建议体验**：在 `menunew` 新增一套「跟随书页」皮肤选项——当 `STReader` 处于 `pure` 模式时自动同步当前护眼书纸配色，处于 `theme` 模式或未开启翻页时自动回落 `smart-default` 跟随酒馆全局美化。

