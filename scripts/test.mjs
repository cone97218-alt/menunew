// Zero-dependency regression test suite for pure parser & search utilities
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function loadPureSandbox() {
  const files = [
    'src/constants.js',
    'src/core/parser.js',
    'src/core/search.js',
  ];
  const src = files
    .map((rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8').replace(/^\uFEFF/, ''))
    .join('\n\n');

  const sandbox = {
    doc: { querySelectorAll: () => [] },
    host: { NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 } },
    store: { getChatTabs: () => [] },
    getCachedTTMeta: () => null,
    getTTMetaVersion: () => 0,
    escapeHtml: (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    escapeRegExp: (s) => String(s ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  };

  vm.createContext(sandbox);
  vm.runInContext(
    `${src}\nthis.__exports = { toChineseNumber, formatChapterPrefix, parseTagList, compileTagMatchers, countEffectiveChars, cleanMessageText, extractSnippets, filterItems, DEFAULT_PREFS, PERSIST_KEYS, normalizeAnchorPercent };`,
    sandbox
  );
  return sandbox.__exports;
}

const api = loadPureSandbox();

// 1. PERSIST_KEYS stays synced with DEFAULT_PREFS
for (const key of Object.keys(api.DEFAULT_PREFS)) {
  assert.equal(api.PERSIST_KEYS.has(key), true, `PERSIST_KEYS missing ${key}`);
}

// 1b. Anchor percent normalisation (word form -> percent, clamping)
assert.equal(api.normalizeAnchorPercent('top'), 0);
assert.equal(api.normalizeAnchorPercent('upper'), 30);
assert.equal(api.normalizeAnchorPercent('center'), 50);
assert.equal(api.normalizeAnchorPercent(45), 45);
assert.equal(api.normalizeAnchorPercent(-10), 0);
assert.equal(api.normalizeAnchorPercent(99), 70);
assert.equal(api.normalizeAnchorPercent('nonsense'), 30);

// 2. Chinese numeral conversionassert.equal(api.toChineseNumber(1), '一');
assert.equal(api.toChineseNumber(10), '十');
assert.equal(api.toChineseNumber(12), '十二');
assert.equal(api.toChineseNumber(20), '二十');
assert.equal(api.toChineseNumber(105), '一百零五');
assert.equal(api.toChineseNumber(1001), '一千零一');

// 3. Chapter prefix formatting & anti-duplication
assert.equal(api.formatChapterPrefix('none', 1, '序幕'), '');
assert.equal(api.formatChapterPrefix('zh-num', 3, '风暴前夜'), '第3章 ');
assert.equal(api.formatChapterPrefix('zh-cn', 12, '风暴前夜'), '第十二章 ');
assert.equal(api.formatChapterPrefix('en-num', 2, 'Awakening'), 'Chapter 2 ');
assert.equal(api.formatChapterPrefix('num-dot', 5, '黎明'), '05. ');
assert.equal(api.formatChapterPrefix('zh-dun', 4, '余烬'), '四、');
assert.equal(api.formatChapterPrefix('zh-cn', 1, '第一章 已有前缀'), '');
assert.equal(api.formatChapterPrefix('en-num', 2, 'Chapter 2 Already'), '');

// 4. Tag-aware word count
const prefs = { wordCountMode: 'clean', wordCountExcludeTags: 'think, status', wordCountIncludeTags: '' };
const matchers = api.compileTagMatchers(prefs);
assert.equal(
  api.countEffectiveChars('<think>内部思考一百字</think>正文四字<status>HP:100</status>', prefs, matchers),
  4
);

// 5. Search snippet extraction & filterItems
const hits = api.extractSnippets('前文省略目标词中段文字目标词尾段', '目标词', 10);
assert.equal(hits.length, 2);
assert.equal(hits[0].charIndex, 4);

const filtered = api.filterItems(
  [
    { mesId: 2, tab: '主线', role: 'ai', isHidden: false, searchText: '2 风暴' },
    { mesId: 1, tab: '', role: 'ai', isHidden: true, searchText: '1 序幕' },
  ],
  { query: '', activeTab: '__all__', floorFilter: 'all', sortOrder: 'desc' }
);
assert.equal(filtered.map((x) => x.mesId).join(','), '2,1');

// 6. Bookmark-only filter
const bmFiltered = api.filterItems(
  [
    { mesId: 3, tab: '', role: 'ai', isHidden: false, searchText: '3', __bookmarked: true },
    { mesId: 4, tab: '', role: 'ai', isHidden: false, searchText: '4', __bookmarked: false },
  ],
  { query: '', activeTab: '__all__', floorFilter: 'all', sortOrder: 'asc', bookmarkOnly: true }
);
assert.equal(bmFiltered.map((x) => x.mesId).join(','), '3');

// 6b. Custom predicate (combined marker filters)
const predFiltered = api.filterItems(
  [
    { mesId: 5, tab: '', role: 'ai', isHidden: false, searchText: '5', __flags: { image: {} } },
    { mesId: 6, tab: '', role: 'ai', isHidden: false, searchText: '6', __flags: { voice: {} } },
    { mesId: 7, tab: '', role: 'ai', isHidden: false, searchText: '7', __flags: { image: {}, voice: {} } },
  ],
  {
    query: '', activeTab: '__all__', floorFilter: 'all', sortOrder: 'asc',
    predicate: (it) => Boolean(it.__flags?.image),
  }
);
assert.equal(predFiltered.map((x) => x.mesId).join(','), '5,7');

// 7. Bookmarks / progress / floor-flag probes (stateful sandbox)
function loadStateSandbox() {
  const files = ['src/constants.js', 'src/core/bookmarks.js', 'src/core/floor-flags.js'];
  const src = files
    .map((rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8').replace(/^\uFEFF/, ''))
    .join('\n\n');
  const state = { chatBookmarks: {}, readingProgress: {} };
  const sandbox = {
    doc: { querySelectorAll: () => [] },
    store: {
      get: () => state,
      update: (patch) => Object.assign(state, patch),
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(
    `${src}\nthis.__x = { toggleChatBookmark, getChatBookmarks, remapChatBookmarks, getReadingProgress, setReadingProgress, registerFloorFlagProvider, collectFloorFlags };`,
    sandbox
  );
  return { api: sandbox.__x, state };
}

const bm = loadStateSandbox();
assert.equal(bm.api.toggleChatBookmark('c1', 5), true);
assert.equal(bm.api.getChatBookmarks('c1').length, 1);
assert.equal(bm.api.toggleChatBookmark('c1', 5), false);
assert.equal(bm.api.getChatBookmarks('c1').length, 0);

bm.api.toggleChatBookmark('c1', 2);
bm.api.toggleChatBookmark('c1', 4);
bm.api.toggleChatBookmark('c1', 7);
bm.api.remapChatBookmarks('c1', [3, 5]);
assert.equal(bm.api.getChatBookmarks('c1').map((e) => e.mesId).join(','), '2,3,5');

bm.api.setReadingProgress('c1', 9);
assert.equal(bm.api.getReadingProgress('c1').mesId, 9);

// built-in 柏宝绘 probe reads extra.bbiImage[swipeId]
const flags = bm.api.collectFloorFlags([
  { swipe_id: 0, extra: { bbiImage: { 0: { h1: [{}] } } } },
  { swipe_id: 1, extra: { bbiImage: { 0: { h1: [{}] } } } },
  { swipe_id: 0, extra: {} },
]);
assert.equal(Boolean(flags.get(0)?.image), true);
assert.equal(flags.has(1), false);
assert.equal(flags.has(2), false);

// pluggable provider
bm.api.registerFloorFlagProvider({ id: 'probe-x', kind: 'voice', test: ({ msg }) => msg.extra?.voiced === true });
const flags2 = bm.api.collectFloorFlags([{ extra: { voiced: true } }, {}]);
assert.equal(Boolean(flags2.get(0)?.voice), true);
assert.equal(flags2.has(1), false);

// 8. Store pruning keeps the most recently touched chats
function loadStoreSandbox() {
  const files = ['src/constants.js', 'src/store.js'];
  const src = files
    .map((rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8').replace(/^\uFEFF/, ''))
    .join('\n\n');
  const sandbox = {
    host: { localStorage: { getItem: () => null, setItem() {} } },
    window: {},
  };
  vm.createContext(sandbox);
  vm.runInContext(`${src}\nthis.__x = { pruneByRecency, MAX_CHAT_SCOPED_ENTRIES };`, sandbox);
  return sandbox.__x;
}
const storeApi = loadStoreSandbox();
const pruned = storeApi.pruneByRecency(
  {
    old: { at: 1000 },
    mid: { at: 3000 },
    fresh: { at: 9000 },
    arr: [{ at: 5000 }],
  },
  2
);
assert.equal(Object.keys(pruned).sort().join(','), 'arr,fresh');
assert.equal(typeof storeApi.MAX_CHAT_SCOPED_ENTRIES, 'number');

// 9. Bundle/version integrity check rejects mismatched payloads
function loadHotReloadSandbox() {
  const src = fs.readFileSync(path.join(rootDir, 'src/core/hot-reload.js'), 'utf8').replace(/^\uFEFF/, '');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`${src}\nthis.__x = { bundleBuildHash };`, sandbox);
  return sandbox.__x;
}
const hr = loadHotReloadSandbox();
assert.equal(
  hr.bundleBuildHash('// ST-Catalog Bundle | build ab5a4480 | 2026-12-09T00:00:00.000Z\n(function(){})();'),
  'ab5a4480'
);
assert.equal(hr.bundleBuildHash('// some other script\nSTCatalog.open()'), '');
assert.equal(hr.bundleBuildHash(''), '');

console.log('[test] All assertions passed!');