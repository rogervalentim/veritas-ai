# Design Tokens — Apple HIG (Tailwind CSS v4)

```css
@theme {
  /* Tipografia Apple System */
  --font-sans:
    -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text",
    "Helvetica Neue", system-ui, sans-serif;
  --font-mono:
    "SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Superfícies Dark Mode (macOS Elevated Dark) */
  --color-canvas: #141416;
  --color-sidebar: #1c1c1e;
  --color-surface: #242426;
  --color-surface-elevated: #2c2c2e;
  --color-separator: rgba(255, 255, 255, 0.09);

  /* Superfícies Light Mode (macOS Clean Light) */
  --color-canvas-light: #ffffff;
  --color-sidebar-light: #f5f5f7;
  --color-surface-light: #fbfbfd;
  --color-separator-light: rgba(0, 0, 0, 0.08);

  /* Tipografia */
  --color-label-primary: #f5f5f7;
  --color-label-secondary: #98989d;
  --color-label-tertiary: #636366;

  /* Apple System Semantic Colors */
  --color-apple-blue: #0a84ff;
  --color-apple-orange: #ff9f0a;
  --color-apple-green: #30d158;
  --color-apple-red: #ff453a;

  /* Raios de Borda Apple HIG */
  --radius-control: 8px;
  --radius-card: 10px;
  --radius-panel: 12px;
}
```
