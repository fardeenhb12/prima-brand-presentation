# Prima & PrimaCloud Brand Presentation — Agent Guide

Static, zero-build scroll-driven 16:9 brand presentation (`index.html`, `styles.css`, `app.js`).
Preview locally with `python3 -m http.server 8000` and open `http://localhost:8000` (supports `?scene=1..9&p=0..1&notes=1` deep links).

Read [`BRAND.md`](BRAND.md) before changing on-screen copy, presenter scripts, palette tokens, typography, or adding/swapping scene artwork.

## Non-negotiable brand rules

- **Exact logo geometry:** Use the inline SVG symbol and wordmark `<defs>` in `index.html` copied verbatim from `Prima.svg` and `PrimaCloud.svg`. Preserve proportions and geometry; never redraw or distort either mark.
- **Prima Core identity:** The green center dot is always named and treated as **Prima Core**—the permanent element shared across every Prima product logo. In Scene 6, highlight **Prima Core** first; keep the shared database framed strictly as a PrimaCloud product feature, never as a label for the dot.
- **Brand hierarchy & reveals:** Scene 4 introduces PrimaCloud by name only; reserve the PrimaCloud logo reveal for Scene 5 (bridged by the Prima Core dot). If *PrimaDrive* appears, label it explicitly as a future example.
- **Presenter scripts stay separate:** Keep presenter scripts in `SCENES` inside `app.js` (surfaced only in the toggleable `N` script drawer), separate from on-screen copy.

## Assets & swap slots

- **Root SVGs:** `Prima.svg` & `PrimaCloud.svg` (approved logos), `1.svg` (Prima hero), `2.svg` (Prima breakdown), `3.svg` (palette), `4.svg` (brand shapes), `5.svg` (Gilroy specimen), `6.svg` (PrimaCloud hero), `7.svg` (PrimaCloud breakdown), `gemini-code-1797847671809 1.svg` (mesh backdrop).
- **Legacy raster labels in `2.svg` and `7.svg`:** Both files contain outdated rasterized labels (e.g., *"Active data"* in `7.svg`). Scenes 3 and 6 recreate their atmospheric background in CSS and render crisp vector breakdown symbols with the approved labels—do not drop `2.svg` or `7.svg` directly onto the stage.
- **Extracted & local assets:** `assets/media/bg-prima-hero.png` (from `1.svg`), `assets/media/bg-primacloud-hero.jpg` (from `6.svg`), and self-hosted Gilroy weights (`200`–`700`) in `assets/fonts/`.
- **Scene 7 mockup slots:** Scene 7 panels carry `data-asset-slot` attributes (`one-platform`, `desktop-mockup`, `mobile-mockup`, `icon-favicon-mockup`) with live vector UI mockups ready to be swapped when approved mockup assets are added to the folder.

## Technical guardrails

- **Sticky scroll:** Keep `overflow-x: clip` on `body` in `styles.css`. Switching to `overflow-x: hidden` breaks `position: sticky` in Chromium.
- **Motion & accessibility:** Animate only `transform`, `opacity`, and `filter`, keep `prefers-reduced-motion: reduce` intact, and preserve keyboard navigation (`Space`/Arrows, `1`–`9`, `C`, `N`, `F`, `Esc`) and fullscreen support.

## Verification

Run before finishing any UI change:
- Design check: `/Users/fardeen.bhuiyan/.gemini/config/skills/impeccable/scripts/impeccable detect --json index.html styles.css`
- Visual check: serve the folder locally and capture `1440x810` and `390x844` via `impeccable shot <url> --viewport 1440x810,390x844 --out <dir>`, plus walk through scroll transitions in the browser.
