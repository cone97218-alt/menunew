// Theme 1: Default SmartTheme-adaptive skin

themeEngine.register({
  id: 'smart-default',
  name: '灵动跟随',
  swatch: ['#3b82f6', '#e4e4e7'],
  css: `
#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="light"] {
  --stc-solid: #18181b;
  --stc-solid-ink: #ffffff;
  --stc-mark-bg: rgba(234, 179, 8, 0.28);
  --stc-mark-ink: inherit;
}

#${ROOT_ID}[data-stc-theme="smart-default"][data-stc-mode="dark"] {
  --stc-solid: #f4f4f5;
  --stc-solid-ink: #18181b;
  --stc-mark-bg: rgba(250, 204, 21, 0.24);
  --stc-mark-ink: #fef08a;
}
`,
});
