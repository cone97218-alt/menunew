// Constants, identifiers, default preferences, and regex presets

const SCRIPT_ID = 'st-catalog';
const RUNTIME_SYM = Symbol.for('st-catalog-runtime');
const ROOT_ID = 'st-cat-root';
const FINDBAR_ID = 'st-cat-findbar';
const STYLE_BASE_ID = 'st-cat-base-style';
const STYLE_THEME_ID = 'st-cat-theme-style';
const STYLE_ENTRY_ID = 'st-cat-entry-style';

const EXT_MENU_ITEM_ID = 'st-cat-ext-menu-item';
const QR_BTN_TOC_ID = 'st-cat-qr-toc';
const QR_BTN_START_ID = 'st-cat-qr-start';
const QR_BTN_END_ID = 'st-cat-qr-end';

const STORAGE_KEY = 'st_catalog_prefs_v1';
const IDB_NAME = 'st_catalog_db';
const IDB_STORE = 'kv';
const IDB_PREFS_KEY = 'prefs_v1';

const REPO_OWNER = 'cone97218-alt';
const REPO_NAME = 'menunew';
const REPO_BRANCH = 'main';
const BUNDLE_PATH = 'dist/st-catalog.bundle.js';
const VERSION_PATH = 'dist/version.json';

const REGEX_PRESETS = [
  { id: 'none', label: '无正则', pattern: '' },
  { id: 'zh-chapter', label: '中文章节', pattern: '^\\s*(第[零一二三四五六七八九十百千万0-9]+[章节回卷集篇][^\\r\\n]*)' },
  { id: 'md-heading', label: '标题标记', pattern: '^\\s*#{1,3}\\s+([^\\r\\n]+)' },
  { id: 'bracket', label: '方括号标题', pattern: '^\\s*[【\\[]([^】\\]\\r\\n]{1,40})[】\\]]' },
];

const CHAPTER_PREFIX_STYLES = [
  { id: 'none', label: '关闭' },
  { id: 'zh-num', label: '第1章' },
  { id: 'zh-cn', label: '第一章' },
  { id: 'en-num', label: 'Chapter 1' },
  { id: 'num-dot', label: '01.' },
  { id: 'zh-dun', label: '一、' },
];

const DEFAULT_PREFS = {
  viewMode: 'catalog',        // 'catalog' | 'floors'
  density: 'card',            // 'card' | 'compact'
  windowMode: 'modal',        // 'modal' | 'fullscreen'
  sortOrder: 'asc',           // 'asc' | 'desc'
  scrollAnchor: 30,           // percent of viewport height where the current floor lands on open
  themeId: 'smart-default',   // extensible theme registry ID
  colorMode: 'auto',          // 'auto' | 'light' | 'dark'
  customRegex: '',
  chapterPrefixStyle: 'none', // 'none' | 'zh-num' | 'zh-cn' | 'en-num' | 'num-dot' | 'zh-dun'
  toolCallMode: 'hide',       // 'hide' | 'merge' | 'show'
  wordCountMode: 'clean',     // 'clean' | 'raw'
  wordCountExcludeTags: 'think, details, status, tips, disclaimer',
  wordCountIncludeTags: '',
  ignoreHiddenContent: true,  // skip regex-hidden / collapsed DOM & excluded tags in search & auto-titles
  chapterSelectScope: 'chapter', // 'chapter' | 'single'
  showExtMenuEntry: true,
  showQrToc: false,
  showQrJump: false,
  hideScrollbar: true,
  showHiddenInCatalog: true,
  showFloorFlags: true,       // per-floor badges (柏宝绘 image / ST-iPhonie voice)
  chatTabs: {},               // { [chatId]: string[] }
  chatBookmarks: {},          // { [chatId]: [{ mesId, note, at }] }
  readingProgress: {},        // { [chatId]: { mesId, at } }
  chatFlags: {},              // { [chatId]: { at, kinds: [], voice: [mesId...] } } — marks seen before lazy-load
};

const PERSIST_KEYS = new Set(Object.keys(DEFAULT_PREFS));

// Anchor prefs used to be words ('top' | 'upper' | 'center' | 'lower'); keep old
// installs working by mapping them to the newer percentage value.
const ANCHOR_LEGACY = { top: 0, upper: 30, center: 50, lower: 72 };

function normalizeAnchorPercent(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.min(70, Math.max(0, Math.round(value)));
  }
  if (typeof value === 'string' && value in ANCHOR_LEGACY) return ANCHOR_LEGACY[value];
  return 30;
}
