// Mobile-first SmartTheme-adaptive base styles, GPU floating toolbar, card & compact densities

const STC_BASE_CSS = `
/* Subtle locate flash on target message in #chat.
   Deliberately not animated: animating box-shadow repaints the whole message every
   frame, and a tall message with an image dropped the page from 60fps to ~20fps for a
   full second after every jump (measured). A steady ring costs two paints instead. */
#chat .mes.stc-jump-flash {
  box-shadow: inset 0 0 0 2px var(--SmartThemeUnderlineColor, #3b82f6);
}

#${ROOT_ID} {
  --stc-ink: var(--SmartThemeBodyColor, #18181b);
  --stc-muted: color-mix(in srgb, var(--stc-ink) 56%, transparent);
  --stc-faint: color-mix(in srgb, var(--stc-ink) 36%, transparent);
  --stc-accent: var(--SmartThemeUnderlineColor, var(--SmartThemeQuoteColor, #3b82f6));
  --stc-bg: var(--SmartThemeChatTintColor, rgba(244, 244, 246, 0.96));
  --stc-glass: var(--SmartThemeBlurTintColor, rgba(255, 255, 255, 0.88));
  --stc-shell-bg: color-mix(in srgb, var(--stc-bg) 94%, var(--stc-glass));
  --stc-drawer-bg: color-mix(in srgb, var(--stc-bg) 96%, var(--stc-glass));
  --stc-card: color-mix(in srgb, var(--stc-glass) 84%, color-mix(in srgb, var(--stc-ink) 3%, transparent));
  --stc-card-hover: color-mix(in srgb, var(--stc-glass) 92%, color-mix(in srgb, var(--stc-ink) 7%, transparent));
  --stc-recessed: color-mix(in srgb, var(--stc-ink) 6%, transparent);
  --stc-pill: color-mix(in srgb, var(--stc-ink) 7%, transparent);
  --stc-pill-hover: color-mix(in srgb, var(--stc-ink) 13%, transparent);
  --stc-line: color-mix(in srgb, var(--stc-ink) 10%, transparent);
  --stc-line-strong: color-mix(in srgb, var(--stc-ink) 20%, transparent);
  --stc-shadow: color-mix(in srgb, var(--SmartThemeShadowColor, #000) 18%, transparent);
  --stc-shadow-deep: color-mix(in srgb, var(--SmartThemeShadowColor, #000) 34%, transparent);
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-danger: #ef4444;
  --stc-danger-bg: rgba(239, 68, 68, 0.14);
  --stc-radius-shell: 24px;
  --stc-radius-card: 14px;
  --stc-radius-pill: 999px;
  --stc-mono: ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace;
  --stc-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Microsoft YaHei", sans-serif;
  --stc-ease: cubic-bezier(0.22, 1, 0.36, 1);

  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  height: 100dvh !important;
  z-index: 30100 !important;
  display: flex !important;
  align-items: center;
  justify-content: center;
  padding: clamp(10px, 2.5vw, 24px);
  box-sizing: border-box;
  font-family: var(--stc-sans);
  font-size: 14px;
  line-height: 1.45;
  color: var(--stc-ink);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s var(--stc-ease);
  -webkit-tap-highlight-color: transparent;
}

@supports (color: rgb(from #000 r g b / 1)) {
  #${ROOT_ID} {
    --stc-shell-bg: rgb(from var(--stc-bg) r g b / 0.96);
    --stc-drawer-bg: rgb(from var(--stc-bg) r g b / 0.99);
    --stc-card: color-mix(in srgb, rgb(from var(--stc-bg) r g b / 0.92) 88%, var(--stc-ink) 3.5%);
    --stc-card-hover: color-mix(in srgb, rgb(from var(--stc-bg) r g b / 0.96) 84%, var(--stc-ink) 7%);
  }
}

#${ROOT_ID}.is-open {
  opacity: 1;
  pointer-events: auto;
}

/* The dialog container receives focus on open; it is not itself interactive. */
#${ROOT_ID} .stc-shell:focus {
  outline: none;
}

@media (prefers-reduced-motion: reduce) {
  #${ROOT_ID},
  #${ROOT_ID} *,
  #${ROOT_ID} *::before,
  #${ROOT_ID} *::after {
    transition-duration: 0.001ms !important;
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
  }
}

#${ROOT_ID} *, #${ROOT_ID} *::before, #${ROOT_ID} *::after {
  box-sizing: border-box;
}

#${ROOT_ID}[data-stc-scrollbar="hidden"],
#${ROOT_ID}[data-stc-scrollbar="hidden"] * {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
#${ROOT_ID}[data-stc-scrollbar="hidden"]::-webkit-scrollbar,
#${ROOT_ID}[data-stc-scrollbar="hidden"] *::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}

/* Force Font Awesome 6 Free weights */
#${ROOT_ID} i.fa-regular {
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 400 !important;
  font-style: normal !important;
}
#${ROOT_ID} i.fa-solid {
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 900 !important;
  font-style: normal !important;
}

/* Backdrop — Pure alpha scrim (no delayed backdrop-filter pop-in on mobile WebView) */
#${ROOT_ID} .stc-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.46);
}

/* Shell */
#${ROOT_ID} .stc-shell {
  position: relative;
  z-index: 1;
  width: min(680px, 100%);
  height: min(86vh, 760px);
  max-height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: var(--stc-radius-shell);
  background: var(--stc-shell-bg);
  border: 1px solid var(--stc-line-strong);
  box-shadow:
    0 24px 64px -20px var(--stc-shadow-deep),
    0 8px 20px -10px var(--stc-shadow),
    inset 0 1px 0 color-mix(in srgb, #fff 24%, transparent);
  overflow: hidden;
  transform: translate3d(0, 10px, 0) scale(0.985);
  transition: transform 0.2s var(--stc-ease);
}

#${ROOT_ID}.is-open .stc-shell {
  transform: translate3d(0, 0, 0) scale(1);
}

/* Optional Compact Hero Background (e.g. Veil Atelier masked character portrait) */
#${ROOT_ID} .stc-hero-bg-slot {
  position: relative;
  flex-shrink: 0;
}

/* Slim Single-Row Header */
#${ROOT_ID} .stc-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--stc-line);
  flex-shrink: 0;
}

#${ROOT_ID} .stc-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

#${ROOT_ID} .stc-theme-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-header-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

/* Segmented Mode Switcher */
#${ROOT_ID} .stc-seg {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-recessed);
  border: 1px solid var(--stc-line);
  gap: 2px;
}

#${ROOT_ID} .stc-seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13px;
  font-weight: 600;
  padding: 5px 13px;
  border-radius: var(--stc-radius-pill);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, color 0.16s ease;
}

#${ROOT_ID} .stc-seg-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  box-shadow: 0 2px 8px -2px var(--stc-shadow-deep);
}

#${ROOT_ID} .stc-count-badge {
  font-family: var(--stc-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--stc-muted);
  padding: 2px 8px;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-pill);
  white-space: nowrap;
  flex-shrink: 0;
}

/* Pure GPU Floating Capsule Toolbar (Zero Header Reflow) */
#${ROOT_ID} .stc-tool-group {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--stc-radius-pill);
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  flex-shrink: 0;
  z-index: 30;
}

#${ROOT_ID} .stc-tool-extras {
  position: absolute;
  right: calc(100% + 6px);
  top: 50%;
  z-index: 35;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--stc-radius-pill);
  border: 1px solid var(--stc-line-strong);
  background: var(--stc-drawer-bg);
  box-shadow: 0 10px 28px -8px var(--stc-shadow-deep), 0 2px 8px -2px var(--stc-shadow);
  transform: translate3d(10px, -50%, 0) scale(0.92);
  transform-origin: right center;
  opacity: 0;
  pointer-events: none;
  transition: transform 0.13s cubic-bezier(0.2, 0, 0, 1), opacity 0.11s ease;
  will-change: transform, opacity;
}

#${ROOT_ID} .stc-tool-group.is-expanded .stc-tool-extras {
  transform: translate3d(0, -50%, 0) scale(1);
  opacity: 1;
  pointer-events: auto;
}

#${ROOT_ID} .stc-icon-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--stc-muted);
  font-size: 13.5px;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.14s var(--stc-ease), background-color 0.14s ease, color 0.14s ease;
}

#${ROOT_ID} .stc-icon-btn:hover {
  color: var(--stc-ink);
  background: var(--stc-pill);
}

#${ROOT_ID} .stc-icon-btn:active {
  transform: scale(0.9);
}

#${ROOT_ID} .stc-icon-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
}

@keyframes stcSpin {
  to { transform: rotate(360deg); }
}
#${ROOT_ID} .stc-icon-btn.is-spinning i {
  animation: stcSpin 0.8s linear infinite;
}

/* Collapsible Search & Optional Tabs Area (Zero wasted vertical space when collapsed!) */
#${ROOT_ID} .stc-controls {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--stc-line);
  flex-shrink: 0;
}

#${ROOT_ID} .stc-controls.is-empty {
  display: none;
}

#${ROOT_ID} .stc-search-row {
  display: none;
  align-items: center;
  gap: 8px;
}

#${ROOT_ID} .stc-search-row.is-open {
  display: flex;
}

#${ROOT_ID} .stc-tabs-row.is-hidden {
  display: none;
}

#${ROOT_ID} .stc-search-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-recessed);
  border: 1px solid var(--stc-line);
  transition: border-color 0.16s ease;
}

#${ROOT_ID} .stc-search-box:focus-within {
  border-color: var(--stc-accent);
}

#${ROOT_ID} .stc-search-box i {
  color: var(--stc-faint);
  font-size: 13px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-search-input {
  flex: 1;
  min-width: 0;
  height: 100% !important;
  min-height: 0 !important;
  line-height: 1.2 !important;
  border: none !important;
  background: transparent !important;
  color: var(--stc-ink) !important;
  font-size: 13.5px !important;
  outline: none !important;
  padding: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
  vertical-align: middle !important;
}

#${ROOT_ID} .stc-search-input::placeholder {
  color: var(--stc-faint);
}

#${ROOT_ID} .stc-search-clear {
  appearance: none;
  border: none;
  background: var(--stc-pill);
  color: var(--stc-muted);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: none;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  cursor: pointer;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-search-clear.is-visible {
  display: inline-flex;
}

#${ROOT_ID} .stc-quick-batch-btn {
  appearance: none;
  height: 36px;
  padding: 0 12px;
  border-radius: var(--stc-radius-pill);
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  color: var(--stc-ink);
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

#${ROOT_ID} .stc-quick-batch-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

/* Pill Tabs Row */
#${ROOT_ID} .stc-tabs-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  min-width: 0;
}

#${ROOT_ID} .stc-tabs-scroll {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  flex: 1;
  min-width: 0;
  padding-bottom: 1px;
}

#${ROOT_ID} .stc-tab-tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding-left: 8px;
  border-left: 1px solid var(--stc-line);
}

#${ROOT_ID} .stc-tab-pill {
  appearance: none;
  border: 1px solid var(--stc-line);
  background: transparent;
  color: var(--stc-muted);
  font-size: 12px;
  font-weight: 500;
  padding: 4px 11px;
  border-radius: var(--stc-radius-pill);
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

#${ROOT_ID} .stc-tab-pill:hover {
  background: var(--stc-pill);
  color: var(--stc-ink);
}

#${ROOT_ID} .stc-tab-pill.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
  font-weight: 600;
}

#${ROOT_ID} .stc-tab-add {
  width: 26px;
  height: 26px;
  padding: 0;
  justify-content: center;
}

#${ROOT_ID} .stc-list.is-virtual {
  display: block;
}

#${ROOT_ID} .stc-list.is-virtual .stc-row {
  margin-bottom: 8px;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-list.is-virtual .stc-row {
  margin-bottom: 0;
}

/* Two-column skins keep a real grid; spacer blocks span both columns so the
   scroll height stays exact while only the visible lines are rendered. */
#${ROOT_ID} .stc-list.is-virtual.is-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: max-content;
  align-content: start;
  align-items: start;
  gap: 10px;
}

#${ROOT_ID} .stc-list.is-virtual.is-grid-2 .stc-row {
  margin-bottom: 0;
}

#${ROOT_ID} .stc-list.is-virtual.is-grid-2 .stc-vpad {
  grid-column: 1 / -1;
}

#${ROOT_ID} .stc-vpad {
  width: 100%;
  pointer-events: none;
}

/* Main List Container */
#${ROOT_ID} .stc-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-behavior: auto;
  padding: 10px 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

#${ROOT_ID}:not([data-stc-density="compact"]) .stc-list.is-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: max-content;
  align-content: start;
  align-items: start;
  gap: 10px;
}

#${ROOT_ID}:not([data-stc-density="compact"]) .stc-list.is-grid-2 .stc-row {
  display: block;
  gap: 0;
  height: auto;
  min-width: 0;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-list {
  padding: 4px 0 12px;
  gap: 0;
}

/* Optional Theme Subbar & Footer Slots */
#${ROOT_ID} .stc-subbar-slot,
#${ROOT_ID} .stc-footer-slot {
  flex-shrink: 0;
}

#${ROOT_ID}.is-batch .stc-footer-slot {
  display: none;
}

/* Row Card (Comfortable Density) */
#${ROOT_ID} .stc-row {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 11px 13px;
  border-radius: var(--stc-radius-card);
  background: var(--stc-card);
  border: 1px solid var(--stc-line);
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
  user-select: none;
}

#${ROOT_ID} .stc-row:hover {
  background: var(--stc-card-hover);
  border-color: var(--stc-line-strong);
}

#${ROOT_ID} .stc-row.is-current {
  border-color: var(--stc-accent);
  box-shadow: inset 3px 0 0 var(--stc-accent);
}

#${ROOT_ID} .stc-row.is-selected {
  background: color-mix(in srgb, var(--stc-accent) 12%, var(--stc-card));
  border-color: color-mix(in srgb, var(--stc-accent) 55%, transparent);
}

#${ROOT_ID} .stc-row.is-range-start {
  border-style: dashed;
  border-color: var(--stc-accent);
}

#${ROOT_ID} .stc-row.is-hidden-msg .stc-row-title {
  opacity: 0.5;
  text-decoration: line-through;
}

#${ROOT_ID} .stc-row-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

/* Custom Checkbox (hidden unless batch mode active) */
#${ROOT_ID} .stc-check {
  display: none;
  width: 19px;
  height: 19px;
  border-radius: 6px;
  border: 1.5px solid var(--stc-line-strong);
  background: transparent;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--stc-solid-ink);
  font-size: 11px;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

#${ROOT_ID}.is-batch .stc-check {
  display: inline-flex;
}

#${ROOT_ID} .stc-row.is-selected .stc-check {
  background: var(--stc-accent);
  border-color: var(--stc-accent);
  color: #ffffff;
}

#${ROOT_ID} .stc-row.is-partial .stc-check {
  background: color-mix(in srgb, var(--stc-accent) 32%, transparent);
  border-color: var(--stc-accent);
  color: var(--stc-ink);
}

/* Selection glyphs are CSS-only so a whole-list paint never rewrites DOM text */
#${ROOT_ID} .stc-row[data-sel-state="all"] .stc-check::before {
  content: "\\2713";
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

#${ROOT_ID} .stc-row[data-sel-state="partial"] .stc-check::before {
  content: "\\2212";
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

#${ROOT_ID} .stc-row-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

#${ROOT_ID} .stc-row-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

#${ROOT_ID} .stc-row-title {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--stc-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Per-floor markers (书签 / 有图 / 有音) — each skin places .stc-mks where it fits */
#${ROOT_ID} .stc-mks {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  line-height: 1;
}

/* With a bookmark note the group has to give way instead of overflowing: the badges
   keep their width and the text eats the remainder, then ellipsises. */
#${ROOT_ID} .stc-mks.has-note {
  flex-shrink: 1;
  min-width: 0;
  max-width: 100%;
  gap: 5px;
  margin-right: 2px;
}

#${ROOT_ID} .stc-mks.has-note .stc-mk {
  flex: 0 0 auto;
}

/* In the title line the note must not push the title off the row. */
#${ROOT_ID} .stc-row-title-line .stc-mks.has-note {
  max-width: 55%;
}

/* Bookmark note, inline with the badges (never its own line). The em cap keeps it
   from swallowing a skin whose badge slot is not a flex row; flex rows shrink it
   further, so a row with images/voice simply shows less text. */
#${ROOT_ID} .stc-bm-note {
  display: inline-block;
  /* 3em floor: a note squeezed to one character reads as a glitch, so it either
     gets a few characters or the row's flexible bits (leader, title) give way. */
  min-width: 3em;
  max-width: 14em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
  font-size: 11px;
  line-height: 1.2;
  color: var(--stc-muted);
  opacity: 0.92;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-bm-note {
  font-size: 10px;
}

/* Skins that wrap the marks in their own span: make the wrapper shrinkable, or the
   note pushes the footer row wider than the card. */
#${ROOT_ID} .stc-xhs-marks,
#${ROOT_ID} .stc-ph-marks {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

/* Those footers also carry the author and a counter, so the note gets a tighter cap
   there than the 14em used by roomier skins. */
#${ROOT_ID} .stc-xhs-marks .stc-bm-note,
#${ROOT_ID} .stc-ph-marks .stc-bm-note {
  max-width: 10em;
}

/* Tile skins put the episode label on the badge line: it must not wrap around the
   note, so it keeps its width and the note truncates instead. */
#${ROOT_ID} .stc-pica-ep,
#${ROOT_ID} .stc-pica-fl {
  flex: 0 0 auto;
  white-space: nowrap;
}

#${ROOT_ID} .stc-pica-tile-top .stc-bm-note {
  max-width: 8em;
}

#${ROOT_ID} .stc-mk {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  line-height: 1;
  color: var(--stc-faint);
  opacity: 0.9;
}

#${ROOT_ID} .stc-mk.is-bm {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-mk.is-img {
  color: color-mix(in srgb, var(--stc-accent) 55%, var(--stc-muted));
}

#${ROOT_ID} .stc-mk.is-tts {
  color: color-mix(in srgb, var(--stc-accent) 30%, var(--stc-muted));
}

#${ROOT_ID} .stc-mk.is-cm {
  color: color-mix(in srgb, var(--stc-accent) 42%, var(--stc-muted));
}

#${ROOT_ID} .stc-mk.is-mc {
  color: color-mix(in srgb, var(--stc-accent) 68%, var(--stc-muted));
}

#${ROOT_ID} .stc-row.is-current .stc-mk {
  opacity: 1;
}

#${ROOT_ID} .stc-row-title-line .stc-mks {
  margin-left: auto;
}

/* Compact tool cluster in the tab strip: icon-only toggles with a count badge */
#${ROOT_ID} .stc-tool {
  position: relative;
  appearance: none;
  width: 26px;
  height: 26px;
  padding: 0;
  flex-shrink: 0;
  border-radius: var(--stc-radius-pill);
  border: 1px solid transparent;
  background: transparent;
  color: var(--stc-muted);
  font-size: 11.5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

#${ROOT_ID} .stc-tool:hover {
  background: var(--stc-pill);
  color: var(--stc-ink);
}

#${ROOT_ID} .stc-tool.is-on {
  background: color-mix(in srgb, var(--stc-accent) 15%, transparent);
  border-color: color-mix(in srgb, var(--stc-accent) 42%, transparent);
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-tool-n {
  position: absolute;
  top: -2px;
  right: -3px;
  padding: 0;
  background: none;
  border: none;
  color: inherit;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

#${ROOT_ID} .stc-tool.is-on .stc-tool-n {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-tool-resume {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-tool.is-clear {
  width: 22px;
  height: 22px;
  font-size: 9px;
  border-color: var(--stc-line);
}

#${ROOT_ID} .stc-tool.is-clear:hover {
  border-color: var(--stc-line-strong);
}

/* Anchor slider in the settings drawer */
#${ROOT_ID} .stc-anchor-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  justify-content: flex-end;
}

#${ROOT_ID} .stc-range {
  appearance: none;
  -webkit-appearance: none;
  width: 110px;
  height: 18px;
  background: transparent;
  cursor: pointer;
}

#${ROOT_ID} .stc-range::-webkit-slider-runnable-track {
  height: 3px;
  border-radius: 2px;
  background: var(--stc-line-strong);
}

#${ROOT_ID} .stc-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 13px;
  height: 13px;
  margin-top: -5px;
  border-radius: 50%;
  background: var(--stc-accent);
  border: 2px solid var(--stc-drawer-bg);
}

#${ROOT_ID} .stc-range::-moz-range-track {
  height: 3px;
  border-radius: 2px;
  background: var(--stc-line-strong);
}

#${ROOT_ID} .stc-range::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--stc-accent);
  border: 2px solid var(--stc-drawer-bg);
}

#${ROOT_ID} .stc-range-val {
  min-width: 32px;
  text-align: right;
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-muted);
  font-variant-numeric: tabular-nums;
}

/* Per-skin placement voices for the floor markers */
#${ROOT_ID}[data-stc-theme="jjwxc"] .stc-jj-subrow .stc-mks {
  margin-left: 6px;
}

#${ROOT_ID}[data-stc-theme="veil-atelier"] .stc-va-sub .stc-mks {
  margin-left: 8px;
  vertical-align: middle;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-pb-entry .stc-mks {
  margin: 0 6px;
}

#${ROOT_ID}[data-stc-theme="paper-book"] .stc-mk,
#${ROOT_ID}[data-stc-theme="kindle"] .stc-mk {
  color: var(--stc-muted);
}

#${ROOT_ID}[data-stc-theme="kindle"] .stc-mk {
  font-size: 10px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-marks {
  margin-left: auto;
  margin-right: 8px;
}

#${ROOT_ID}[data-stc-theme="xiaohongshu"] .stc-xhs-marks .stc-mk {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--stc-ink) 7%, transparent);
  font-size: 9.5px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-marks {
  position: absolute;
  top: 6px;
  left: 6px;
  display: inline-flex;
  gap: 4px;
}

#${ROOT_ID}[data-stc-theme="ph-hub"] .stc-ph-marks .stc-mk {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.55);
  color: #ffffff;
  font-size: 9.5px;
}

#${ROOT_ID}[data-stc-theme="pica-comic"] .stc-pica-tile-top .stc-mks {
  margin-left: 6px;
}

#${ROOT_ID}[data-stc-theme="x-timeline"] .stc-x-actions .stc-mks,
#${ROOT_ID}[data-stc-theme="ao3-archive"] .stc-ao3-stats .stc-mks {
  margin-left: auto;
}

#${ROOT_ID}[data-stc-theme="bilibili"] .stc-mk.is-img {
  color: var(--stc-bili-blue, var(--stc-accent));
}

#${ROOT_ID} .stc-row-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 11.5px;
  color: var(--stc-muted);
}

#${ROOT_ID} .stc-meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--stc-pill);
  color: var(--stc-muted);
  font-size: 11px;
  white-space: nowrap;
}

#${ROOT_ID} .stc-meta-chip.is-accent {
  background: color-mix(in srgb, var(--stc-accent) 14%, transparent);
  color: var(--stc-accent);
  font-weight: 600;
}

#${ROOT_ID} .stc-meta-chip.is-hidden-tag {
  background: var(--stc-danger-bg);
  color: var(--stc-danger);
}

#${ROOT_ID} .stc-row-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-floor-num-compact {
  display: none;
  font-family: var(--stc-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--stc-muted);
  white-space: nowrap;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-floor-num-compact {
  display: inline-block;
}

#${ROOT_ID} .stc-meta-floor {
  font-family: var(--stc-mono);
  font-weight: 600;
  color: var(--stc-muted);
}

#${ROOT_ID} .stc-row.is-current .stc-meta-floor,
#${ROOT_ID} .stc-row.is-current .stc-floor-num-compact {
  color: var(--stc-accent);
}

#${ROOT_ID} .stc-row-more {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-faint);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.14s ease, color 0.14s ease;
}

#${ROOT_ID} .stc-row-more:hover {
  background: var(--stc-pill);
  color: var(--stc-ink);
}

#${ROOT_ID}.is-batch .stc-row-more {
  display: none;
}

/* Compact / Minimalist Density (Original TOC spirit) */
#${ROOT_ID}[data-stc-density="compact"] .stc-row {
  padding: 9px 16px;
  border-radius: 0;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--stc-line);
  gap: 4px;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row:hover {
  background: var(--stc-pill);
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row.is-selected {
  background: color-mix(in srgb, var(--stc-accent) 12%, transparent);
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row-title {
  font-size: 13.5px;
  font-weight: 500;
}

#${ROOT_ID}[data-stc-density="compact"] .stc-row-meta {
  display: none;
}

/* Search Context Snippets */
#${ROOT_ID} .stc-snippets {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 9px;
  border-radius: 9px;
  background: var(--stc-recessed);
  border-left: 2px solid var(--stc-accent);
}

#${ROOT_ID} .stc-snippet-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--stc-muted);
}

#${ROOT_ID} .stc-snippet-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

#${ROOT_ID} .stc-mark {
  background: var(--stc-mark-bg, rgba(59, 130, 246, 0.22));
  color: var(--stc-mark-ink, inherit);
  font-weight: 700;
  padding: 0 2px;
  border-radius: 3px;
}

#${ROOT_ID} .stc-snippet-go {
  appearance: none;
  border: none;
  background: var(--stc-pill);
  color: var(--stc-ink);
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--stc-radius-pill);
  cursor: pointer;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-snippet-go:hover {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
}

#${ROOT_ID} .stc-snippets-extra {
  display: none;
  flex-direction: column;
  gap: 4px;
}

#${ROOT_ID} .stc-snippets.is-expanded .stc-snippets-extra {
  display: flex;
}

#${ROOT_ID} .stc-snippets-toggle {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-accent);
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 0 0;
  cursor: pointer;
  align-self: flex-start;
}

/* Empty State */
#${ROOT_ID} .stc-empty {
  padding: 48px 20px;
  text-align: center;
  color: var(--stc-faint);
  font-size: 13.5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

#${ROOT_ID} .stc-empty i {
  font-size: 24px;
  opacity: 0.6;
}

/* Batch Action Dock (Bottom) */
#${ROOT_ID} .stc-batch-dock {
  display: none;
  flex-direction: column;
  gap: 8px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--stc-line-strong);
  background: var(--stc-drawer-bg);
  flex-shrink: 0;
}

#${ROOT_ID}.is-batch .stc-batch-dock {
  display: flex;
}

#${ROOT_ID} .stc-dock-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
}

#${ROOT_ID} .stc-dock-count {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--stc-ink);
  white-space: nowrap;
}

#${ROOT_ID} .stc-dock-helpers {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

#${ROOT_ID} .stc-dock-ops {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

#${ROOT_ID} .stc-btn {
  appearance: none;
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  color: var(--stc-ink);
  border-radius: 10px;
  padding: 7px 10px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
}

#${ROOT_ID} .stc-btn:hover {
  background: var(--stc-card-hover);
  border-color: var(--stc-line-strong);
}

#${ROOT_ID} .stc-btn:active {
  transform: scale(0.96);
}

#${ROOT_ID} .stc-btn-xs {
  padding: 4px 9px;
  font-size: 12px;
  border-radius: var(--stc-radius-pill);
}

#${ROOT_ID} .stc-btn.is-active {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

#${ROOT_ID} .stc-btn-primary {
  background: var(--stc-solid);
  color: var(--stc-solid-ink);
  border-color: var(--stc-solid);
}

#${ROOT_ID} .stc-btn-danger {
  background: var(--stc-danger-bg);
  color: var(--stc-danger);
  border-color: rgba(239, 68, 68, 0.3);
}

#${ROOT_ID} .stc-btn-danger:hover {
  background: var(--stc-danger);
  color: #ffffff;
  border-color: var(--stc-danger);
}

/* Settings Drawer (Slide-over inside shell) */
#${ROOT_ID} .stc-drawer-mask {
  position: absolute;
  inset: 0;
  z-index: 60;
  background: rgba(0, 0, 0, 0.36);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease;
}

#${ROOT_ID} .stc-drawer-mask.is-open {
  opacity: 1;
  pointer-events: auto;
}

#${ROOT_ID} .stc-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(340px, 88%);
  z-index: 65;
  background: var(--stc-drawer-bg);
  border-left: 1px solid var(--stc-line-strong);
  display: flex;
  flex-direction: column;
  transform: translate3d(100%, 0, 0);
  transition: transform 0.22s var(--stc-ease);
  will-change: transform;
}

#${ROOT_ID} .stc-drawer.is-open {
  transform: translate3d(0, 0, 0);
}

#${ROOT_ID} .stc-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--stc-line);
  flex-shrink: 0;
}

#${ROOT_ID} .stc-drawer-title {
  font-size: 15px;
  font-weight: 700;
}

#${ROOT_ID} .stc-drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px calc(20px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 16px;
}

#${ROOT_ID} .stc-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

#${ROOT_ID} .stc-section-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--stc-muted);
  letter-spacing: 0.04em;
}

#${ROOT_ID} .stc-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--stc-card);
  border: 1px solid var(--stc-line);
}

#${ROOT_ID} .stc-setting-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--stc-ink);
}

/* Integration status (settings drawer): a phone has no console. */
#${ROOT_ID} .stc-status-row {
  flex-wrap: wrap;
}

#${ROOT_ID} .stc-status-row.has-note {
  row-gap: 2px;
}

#${ROOT_ID} .stc-status {
  font-size: 12px;
}

#${ROOT_ID} .stc-status.is-on {
  color: color-mix(in srgb, var(--stc-accent) 72%, var(--stc-ink));
}

#${ROOT_ID} .stc-status.is-off {
  color: var(--stc-faint);
}

#${ROOT_ID} .stc-status-note {
  flex: 0 0 100%;
  font-family: var(--stc-mono);
  font-size: 10.5px;
  line-height: 1.35;
  color: var(--stc-faint);
  word-break: break-word;
}

#${ROOT_ID} .stc-build {
  margin-top: 2px;
  font-family: var(--stc-mono);
  font-size: 11px;
  color: var(--stc-faint);
  text-align: right;
}

/* Custom Capsule Switch (Explicitly defeats ST global checkbox ::before) */
#${ROOT_ID} .stc-switch {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 22px;
  flex-shrink: 0;
}

#${ROOT_ID} .stc-switch input {
  appearance: none !important;
  -webkit-appearance: none !important;
  position: absolute;
  inset: 0;
  margin: 0 !important;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

#${ROOT_ID} .stc-switch input::before,
#${ROOT_ID} .stc-switch input:checked::before {
  content: none !important;
  display: none !important;
}

#${ROOT_ID} .stc-switch-track {
  position: absolute;
  inset: 0;
  border-radius: var(--stc-radius-pill);
  background: var(--stc-pill-hover);
  border: 1px solid var(--stc-line-strong);
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

#${ROOT_ID} .stc-switch-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--stc-ink);
  transition: transform 0.16s var(--stc-ease), background-color 0.16s ease;
}

#${ROOT_ID} .stc-switch input:checked + .stc-switch-track {
  background: var(--stc-accent);
  border-color: var(--stc-accent);
}

#${ROOT_ID} .stc-switch input:checked + .stc-switch-track::after {
  transform: translate3d(18px, 0, 0);
  background: #ffffff;
}

#${ROOT_ID} .stc-input {
  width: 100%;
  height: 36px !important;
  min-height: 36px !important;
  line-height: 36px !important;
  padding: 0 11px !important;
  margin: 0 !important;
  border-radius: 10px;
  border: 1px solid var(--stc-line-strong) !important;
  background: var(--stc-recessed) !important;
  color: var(--stc-ink) !important;
  font-size: 13px !important;
  outline: none !important;
  box-shadow: none !important;
}

#${ROOT_ID} .stc-input:focus {
  border-color: var(--stc-accent) !important;
}

#${ROOT_ID} .stc-chip-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

#${ROOT_ID} .stc-skin-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

#${ROOT_ID} .stc-skin-card {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 11px;
  border: 1px solid var(--stc-line);
  background: var(--stc-card);
  color: var(--stc-ink);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.14s ease, background-color 0.14s ease, transform 0.1s ease;
}

#${ROOT_ID} .stc-skin-card:hover {
  background: var(--stc-card-hover);
  border-color: var(--stc-line-strong);
}

#${ROOT_ID} .stc-skin-card:active {
  transform: scale(0.97);
}

#${ROOT_ID} .stc-skin-card.is-active {
  border-color: var(--stc-accent);
  box-shadow: inset 0 0 0 1px var(--stc-accent);
}

#${ROOT_ID} .stc-skin-swatch {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid var(--stc-line-strong);
}

#${ROOT_ID} .stc-code-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--stc-card);
  border: 1px solid var(--stc-line);
}

#${ROOT_ID} .stc-code-preview {
  flex: 1;
  min-width: 0;
  font-family: var(--stc-mono);
  font-size: 11.5px;
  color: var(--stc-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Built-in Modal & Bottom Action Sheet */
#${ROOT_ID} .stc-sub-overlay {
  position: fixed;
  inset: 0;
  z-index: 30200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.46);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  opacity: 0;
  transition: opacity 0.16s ease;
}

#${ROOT_ID} .stc-sub-overlay.is-open {
  opacity: 1;
}

#${ROOT_ID} .stc-sub-overlay.is-sheet {
  align-items: flex-end;
  padding: 0;
}

#${ROOT_ID} .stc-dialog {
  width: min(380px, 100%);
  border-radius: 18px;
  background: var(--stc-drawer-bg);
  border: 1px solid var(--stc-line-strong);
  box-shadow: 0 20px 50px -16px var(--stc-shadow-deep);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transform: translate3d(0, 8px, 0) scale(0.97);
  transition: transform 0.18s var(--stc-ease);
}

#${ROOT_ID} .stc-sub-overlay.is-open .stc-dialog {
  transform: translate3d(0, 0, 0) scale(1);
}

#${ROOT_ID} .stc-dialog-title {
  font-size: 15px;
  font-weight: 700;
}

#${ROOT_ID} .stc-dialog-msg {
  font-size: 13.5px;
  color: var(--stc-muted);
  line-height: 1.5;
}

#${ROOT_ID} .stc-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

#${ROOT_ID} .stc-sheet {
  width: min(520px, 100%);
  border-radius: 20px 20px 0 0;
  background: var(--stc-drawer-bg);
  border-top: 1px solid var(--stc-line-strong);
  padding: 10px 14px calc(16px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 4px;
  transform: translate3d(0, 100%, 0);
  transition: transform 0.2s var(--stc-ease);
}

#${ROOT_ID} .stc-sub-overlay.is-open .stc-sheet {
  transform: translate3d(0, 0, 0);
}

#${ROOT_ID} .stc-sheet-handle {
  width: 36px;
  height: 4px;
  border-radius: 99px;
  background: var(--stc-line-strong);
  margin: 0 auto 8px;
}

#${ROOT_ID} .stc-sheet-title {
  font-size: 12.5px;
  color: var(--stc-muted);
  padding: 2px 8px 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

#${ROOT_ID} .stc-sheet-item {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--stc-ink);
  width: 100%;
  padding: 12px 10px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  text-align: left;
}

#${ROOT_ID} .stc-sheet-item:hover {
  background: var(--stc-pill);
}

#${ROOT_ID} .stc-sheet-item.is-danger {
  color: var(--stc-danger);
}

#${ROOT_ID} .stc-sheet-item i {
  width: 18px;
  text-align: center;
  opacity: 0.82;
}

/* Mobile Viewport Adaptation: Modal vs Fullscreen */
@media (max-width: 720px) {
  #${ROOT_ID}[data-stc-window="fullscreen"] {
    padding: 0;
  }
  #${ROOT_ID}[data-stc-window="fullscreen"] .stc-shell {
    width: 100vw !important;
    height: 100vh !important;
    height: 100dvh !important;
    max-height: 100dvh !important;
    border-radius: 0;
    border: none;
    padding-top: env(safe-area-inset-top, 0px);
  }
  #${ROOT_ID}[data-stc-window="modal"] {
    padding: 12px;
  }
  #${ROOT_ID}[data-stc-window="modal"] .stc-shell {
    width: calc(100vw - 24px) !important;
    height: min(82dvh, 700px) !important;
    max-height: 86dvh !important;
  }
  #${ROOT_ID} .stc-header {
    padding: 10px 14px;
  }
  #${ROOT_ID} .stc-controls {
    padding: 8px 14px;
  }
}

/* Floating In-Chat Find Bar (Word / Browser Ctrl+F Style) */
#st-cat-findbar {
  position: fixed;
  top: calc(12px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translate3d(-50%, -12px, 0);
  z-index: 2147483005;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: calc(100vw - 20px);
  padding: 6px 8px 6px 12px;
  border-radius: 999px;
  background: rgb(from var(--SmartThemeBlurTintColor, #1e2026) r g b / 0.96);
  color: var(--SmartThemeBodyColor, #f1f3f5);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif;
  font-size: 13px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

#st-cat-findbar.is-open {
  opacity: 1;
  pointer-events: auto;
  transform: translate3d(-50%, 0, 0);
}

#st-cat-findbar .stc-fb-icon {
  font-size: 12px;
  opacity: 0.72;
  flex-shrink: 0;
}

#st-cat-findbar .stc-fb-query {
  max-width: 110px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
}

#st-cat-findbar .stc-fb-count {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  opacity: 0.78;
  white-space: nowrap;
  flex-shrink: 0;
}

#st-cat-findbar .stc-fb-sep {
  width: 1px;
  height: 16px;
  background: currentColor;
  opacity: 0.18;
  flex-shrink: 0;
}

#st-cat-findbar .stc-fb-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: inherit;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12.5px;
  flex-shrink: 0;
  transition: background-color 0.12s ease;
}

#st-cat-findbar .stc-fb-btn:hover,
#st-cat-findbar .stc-fb-btn:active {
  background: rgba(128, 128, 128, 0.24);
}

/* Exact In-Chat Highlighted Match */
mark.stc-find-hit {
  background: rgba(250, 204, 21, 0.36);
  color: inherit;
  border-radius: 3px;
  padding: 0 1px;
}

mark.stc-find-hit.is-active {
  background: #f59e0b;
  color: #111111;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.42);
}
`;
