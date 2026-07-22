# Calculator

A fully responsive calculator built with plain HTML, CSS, and vanilla JavaScript — no frameworks, no build step, no dependencies. Styled as a desk calculator with a phosphor-green LCD-style display.

## Features

- Addition, subtraction, multiplication, division, and percentage
- Live-updating display with a secondary "history" line showing the pending operation
- Clear (`AC`) and single-character delete (`DEL`)
- Full keyboard support (see below)
- Smooth hover and press animations on every button
- Responsive layout that adapts from small phones up through desktop
- Divide-by-zero and overflow protection (shows `Error` instead of crashing)
- Semantic, human-readable class/ID names (`.calculator`, `.display-screen`, `.btn-add`, `.btn-equals`, etc.)

## Project structure

```
calculator-app/
├── index.html    # Markup and structure
├── style.css     # All styling, layout, animations, and responsive rules
├── script.js     # Calculator logic and event handling
└── README.md     # This file
```

Each file is commented so the responsibilities of each section (state, rendering, input handling, keyboard support) are easy to follow and extend.

## Running it locally

No installation or build tools are required.

**Option 1 — just open it**
Double-click `index.html` (or right-click → Open with → your browser).

**Option 2 — local server (recommended for consistent font loading)**
From inside the `calculator-app` folder, run one of:

```bash
# Python 3
python3 -m http.server 8000

# Node.js
npx serve .
```

Then visit `http://localhost:8000` (or whatever port your tool prints) in your browser.

## Keyboard controls

| Key(s)                | Action              |
|------------------------|--------------------|
| `0`–`9`                | Enter a digit       |
| `.`                    | Decimal point       |
| `+` `-` `*` `/`        | Operators           |
| `%`                    | Percent             |
| `Enter` or `=`         | Calculate result    |
| `Backspace`            | Delete last digit   |
| `Escape` or `Delete`   | Clear everything    |

## Browser support

Works in all modern evergreen browsers (Chrome, Firefox, Safari, Edge). Uses standard CSS Grid, Flexbox, and ES6 JavaScript — no polyfills needed.
