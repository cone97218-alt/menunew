// Integration harness: runs the real bundle against a jsdom chat so dangerous
// batch operations (delete / hide / range select / bookmark remap) are exercised
// on synthetic data instead of the user's archives.
import fs from 'node:fs';
import path from 'node:path';
let JSDOM;
try {
  ({ JSDOM } = await import('jsdom'));
} catch {
  console.error('[sim] jsdom is required: npm i -D jsdom');
  process.exit(2);
}

const root = process.argv[2] || new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '');
const bundle = fs.readFileSync(path.join(root, 'dist/st-catalog.bundle.js'), 'utf8');

let pass = 0;
let fail = 0;
function ok(cond, label, extra) {
  if (cond) { pass++; console.log('  PASS', label); }
  else { fail++; console.log('  FAIL', label, extra === undefined ? '' : JSON.stringify(extra)); }
}
function eq(actual, expected, label) {
  ok(Object.is(actual, expected), label, { actual, expected });
}

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function settle(window, rounds = 6) {
  for (let i = 0; i < rounds; i++) { await tick(4); }
  await new Promise((r) => window.requestAnimationFrame(() => r()));
  await tick(4);
}

function makeChat(count) {
  const chat = [];
  for (let i = 0; i < count; i++) {
    chat.push({
      mes: `第 ${i} 楼正文内容。`,
      is_user: i % 2 === 0,
      is_system: false,
      name: i % 2 === 0 ? '用户' : '角色',
      extra: {},
      swipe_id: 0,
    });
  }
  return chat;
}

function boot(chat, opts = {}) {
  const dom = new JSDOM(
    `<!doctype html><html><head></head><body>
       <div id="chat"></div>
       <div id="extensionsMenu"></div>
       <div id="send_form"></div>
       <div id="qr--bar"><div class="qr--buttons"></div></div>
     </body></html>`,
    { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' }
  );
  const { window } = dom;

  const chatEl = window.document.getElementById('chat');
  for (let i = 0; i < chat.length; i++) {
    const el = window.document.createElement('div');
    el.className = 'mes';
    el.setAttribute('mesid', String(i));
    const text = window.document.createElement('div');
    text.className = 'mes_text';
    text.textContent = chat[i].mes;
    el.appendChild(text);
    chatEl.appendChild(el);
  }

  const state = { saves: 0, emitted: [], errors: [], successes: [] };
  const ctx = {
    chat,
    chatId: 'sim-chat',
    chatMetadata: {},
    characters: [],
    name2: '用户',
    eventSource: { on() {}, removeListener() {}, emit(...a) { state.emitted.push(a); } },
    eventTypes: {
      CHAT_CHANGED: 'chat_changed',
      MESSAGE_RECEIVED: 'message_received',
      MESSAGE_SENT: 'message_sent',
      MESSAGE_EDITED: 'message_edited',
      MESSAGE_DELETED: 'message_deleted',
      MESSAGE_UPDATED: 'message_updated',
    },
    saveChat: async () => { state.saves++; },
  };

  window.SillyTavern = { getContext: () => ctx };
  window.toastr = {
    info() {},
    success(msg) { state.successes.push(msg); },
    error(msg) { state.errors.push(msg); },
    warning() {},
  };
  if (opts.saveChatConditional) {
    window.__stcSimSaveConditional = true;
  }

  window.eval(bundle);
  return { dom, window, ctx, chatEl, state };
}

function rowsOf(window) {
  const list = window.document.querySelector('#st-cat-root .stc-list');
  return list ? Array.from(list.querySelectorAll('.stc-row')) : [];
}

function dockCount(window) {
  const el = window.document.querySelector('[data-ref="dockCount"]');
  return el ? el.textContent.trim() : '';
}

async function openBatch(window) {
  window.STCatalog.open({ mode: 'batch', viewMode: 'floors' });
  await settle(window);
  const clear = window.document.querySelector('[data-batch="clear"]');
  if (clear) {
    clear.click();
    await settle(window);
  }
}

async function click(window, el) {
  el.click();
  await settle(window);
}

async function confirmDialog(window) {
  const okBtn = window.document.querySelector('.stc-sub-overlay.is-open [data-act="ok"]');
  if (!okBtn) return false;
  await click(window, okBtn);
  return true;
}

// ---------------------------------------------------------------- scenarios
async function scenarioDeleteMiddle() {
  console.log('\n[scenario] 删除中间 5 条（10-14）+ 书签重映射');
  const chat = makeChat(40);
  const { window, ctx } = boot(chat);
  await openBatch(window);

  // bookmark floors 3, 12, 20, then delete 10..14
  window.STCatalog.bookmark.toggle(3);
  window.STCatalog.bookmark.toggle(12);
  window.STCatalog.bookmark.toggle(20);
  window.STCatalog.bookmark.note(20, '伏笔');

  const rows = rowsOf(window);
  ok(rows.length === 40, '楼层视图渲染 40 行', rows.length);

  for (const idx of [10, 11, 12, 13, 14]) await click(window, rows[idx]);
  eq(dockCount(window), '已选 5', '选中计数');

  const delBtn = window.document.querySelector('[data-op="delete"]');
  ok(Boolean(delBtn), '删除按钮存在');
  delBtn.click();
  await settle(window);
  const confirmed = await confirmDialog(window);
  ok(confirmed, '出现删除确认框并确认');
  await settle(window);

  eq(ctx.chat.length, 35, '删除后聊天长度 40-5');
  eq(ctx.chat[9].mes === '第 9 楼正文内容。', true, '第 9 楼保持原位');
  eq(ctx.chat[10].mes === '第 15 楼正文内容。', true, '第 10 位变成原第 15 楼');

  const bm = window.STCatalog.bookmark.list().map((e) => e.mesId).sort((a, b) => a - b);
  eq(bm.join(','), '3,15', '书签重编号：3 不动、12 被删、20→15');
  const moved = window.STCatalog.bookmark.list().find((e) => e.mesId === 15);
  eq(moved && moved.note, '伏笔', '备注跟随楼层一起前移');
  eq(window.document.querySelectorAll('#chat .mes').length, 35, '聊天 DOM 同步移除');

  const remainingRows = rowsOf(window);
  eq(remainingRows.length, 35, '列表重建为 35 行');
  eq(dockCount(window), '已选 0', '删除后清空选中');
}

async function scenarioDeleteAll() {
  console.log('\n[scenario] 全选后全部删除');
  const chat = makeChat(12);
  const { window, ctx } = boot(chat);
  await openBatch(window);

  await click(window, window.document.querySelector('[data-batch="all"]'));
  eq(dockCount(window), '已选 12', '全选 12 条');

  window.document.querySelector('[data-op="delete"]').click();
  await settle(window);
  await confirmDialog(window);
  await settle(window);

  eq(ctx.chat.length, 0, '聊天清空');
  const empty = window.document.querySelector('#st-cat-root .stc-empty');
  ok(Boolean(empty), '显示空状态');
}

async function scenarioHideShow() {
  console.log('\n[scenario] 全选隐藏 / 全选显示');
  const chat = makeChat(30);
  const { window, ctx, state } = boot(chat);
  await openBatch(window);
  state.saves = 0;

  await click(window, window.document.querySelector('[data-batch="all"]'));
  window.document.querySelector('[data-op="hide"]').click();
  await settle(window);

  eq(ctx.chat.filter((m) => m.is_system).length, 30, '30 条全部 is_system=true');
  eq(window.document.querySelectorAll('#chat .mes[is_system="true"]').length, 30, 'DOM 属性同步');

  // the write is deferred past the paint on purpose
  await new Promise((r) => setTimeout(r, 300));
  eq(state.saves, 1, '隐藏后异步保存一次');

  window.document.querySelector('[data-op="show"]').click();
  await settle(window);
  eq(ctx.chat.filter((m) => m.is_system).length, 0, '全部恢复显示');
  await new Promise((r) => setTimeout(r, 300));
  eq(state.saves, 2, '显示后异步保存一次');
}

async function scenarioSaveCoalescing() {
  console.log('\n[scenario] 连续隐藏→显示只写一次盘');
  const chat = makeChat(20);
  const { window, ctx, state } = boot(chat);
  await openBatch(window);
  state.saves = 0;

  await click(window, window.document.querySelector('[data-batch="all"]'));
  window.document.querySelector('[data-op="hide"]').click();
  await new Promise((r) => setTimeout(r, 10));
  window.document.querySelector('[data-op="show"]').click();
  await new Promise((r) => setTimeout(r, 400));

  eq(state.saves, 1, '两次操作合并为一次保存');
  eq(ctx.chat.filter((m) => m.is_system).length, 0, '最终状态为未隐藏');
}

async function scenarioRangeSelect() {
  console.log('\n[scenario] 连选 5→12 后隐藏');
  const chat = makeChat(20);
  const { window, ctx } = boot(chat);
  await openBatch(window);

  await click(window, window.document.querySelector('[data-batch="range"]'));
  const rows = rowsOf(window);
  await click(window, rows[5]);
  await click(window, rows[12]);
  eq(dockCount(window), '已选 8', '连选 5..12 共 8 条');

  window.document.querySelector('[data-op="hide"]').click();
  await settle(window);
  const hidden = ctx.chat.map((m, i) => (m.is_system ? i : -1)).filter((i) => i >= 0);
  eq(hidden.join(','), '5,6,7,8,9,10,11,12', '隐藏区间正确');
}

async function scenarioChapterScope() {
  console.log('\n[scenario] 目录视图整章勾选');
  const chat = makeChat(20);
  const { window, ctx } = boot(chat);
  window.STCatalog.open({ viewMode: 'catalog', mesId: 0 });
  await settle(window);
  window.STCatalog.openBatch(0);
  await settle(window);

  const rootEl = window.document.getElementById('st-cat-root');
  const rows = rowsOf(window);
  ok(rows.length > 0, '目录视图有行', rows.length);

  const scopeBtn = window.document.querySelector('[data-batch="scope"]');
  ok(Boolean(scopeBtn), '整章/单楼切换按钮存在');
  await click(window, scopeBtn);
  await click(window, rows[1]);
  ok(dockCount(window).startsWith('已选'), '切换 scope 后可继续勾选');
  ok(rootEl.classList.contains('is-batch'), '批量模式样式生效');
}

async function scenarioFilters() {
  console.log('\n[scenario] 书签/有图 筛选不破坏列表');
  const chat = makeChat(20);
  const { window } = boot(chat);
  await openBatch(window);

  window.STCatalog.bookmark.toggle(4);
  window.STCatalog.bookmark.toggle(9);
  await openBatch(window);

  const bmChip = window.document.querySelector('[data-filter="bm"]');
  ok(Boolean(bmChip), '书签筛选芯片存在');
  await click(window, bmChip);
  eq(rowsOf(window).length, 2, '筛选后只剩 2 条书签');

  await click(window, window.document.querySelector('[data-filter="bm"]'));
  eq(rowsOf(window).length, 20, '取消筛选恢复 20 条');
}

async function scenarioSaveFailure() {
  console.log('\n[scenario] 写盘失败必须提示用户');
  const chat = makeChat(12);
  const { window, ctx, state } = boot(chat);
  await openBatch(window);

  // make the write fail the way a full disk / dropped server would
  ctx.saveChat = async () => { throw new Error('disk full'); };

  await click(window, window.document.querySelector('[data-batch="all"]'));
  window.document.querySelector('[data-op="hide"]').click();
  await new Promise((r) => setTimeout(r, 400));

  ok(state.errors.some((m) => String(m).includes('保存聊天失败')), '写盘失败时弹出错误提示', state.errors);
  eq(ctx.chat.filter((m) => m.is_system).length, 12, '内存中的改动仍然生效');
}

const scenarios = [
  scenarioDeleteMiddle,
  scenarioDeleteAll,
  scenarioHideShow,
  scenarioSaveCoalescing,
  scenarioSaveFailure,
  scenarioRangeSelect,
  scenarioChapterScope,
  scenarioFilters,
];

async function benchOne(count) {
  const chat = makeChat(count);
  const t0 = performance.now();
  const { window } = boot(chat);
  await openBatch(window);
  const tOpen = performance.now() - t0;

  const t1 = performance.now();
  await click(window, window.document.querySelector('[data-batch="all"]'));
  const tSelect = performance.now() - t1;

  const t2 = performance.now();
  window.document.querySelector('[data-op="hide"]').click();
  await settle(window);
  const tHide = performance.now() - t2;

  const t3 = performance.now();
  await click(window, window.document.querySelector('[data-batch="all"]'));
  window.document.querySelector('[data-op="delete"]').click();
  await settle(window);
  await confirmDialog(window);
  await settle(window);
  const tDelete = performance.now() - t3;

  console.log(
    `  n=${String(count).padStart(4)} | open ${tOpen.toFixed(0)}ms | selectAll ${tSelect.toFixed(0)}ms | hideAll ${tHide.toFixed(0)}ms | deleteAll ${tDelete.toFixed(0)}ms`
  );
}

if (process.argv.includes('--bench')) {
  console.log('\n[bench] jsdom (slower than a browser, ratios still meaningful)');
  for (const n of [100, 300, 600, 1200]) {
    await benchOne(n);
  }
  process.exit(fail ? 1 : 0);
}

for (const fn of scenarios) {
  try {
    await fn();
  } catch (err) {
    fail++;
    console.log('  FAIL (threw)', fn.name, err && err.stack ? err.stack.split('\n')[0] : err);
  }
}

console.log(`\n[sim] ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
