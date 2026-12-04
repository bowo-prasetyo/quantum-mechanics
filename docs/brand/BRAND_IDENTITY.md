# Quantica brand identity

<p align="center"><img src="quantica-stacked-on-light.svg#gh-light-mode-only" alt="Quantica" height="150"><img src="quantica-stacked-on-dark.svg#gh-dark-mode-only" alt="Quantica" height="150"></p>

## Concept

The Quantica symbol is a **Q drawn as a detector screen seen face-on**.

- **The ring is the screen.** A short stroke crossing its lower right makes it a Q. The stroke crosses the ring rather than hanging from it, so the symbol does not read as a magnifying glass.
- **The dots inside are single detections.** Each is one particle arriving at one place, and together they build interference fringes. That is the app's defining experience: single random events that build a distribution the theory predicts. The dots are sampled from a two-slit intensity with a fixed seed, as the app's own runs are, so the files come out the same every time.
- **One amber point is the latest detection,** the thing to watch. It sits on the central bright fringe.
- **The wordmark** is "Quantica" in Inter Display SemiBold, converted to outlines so the files look the same on every device.

Like Physica's symbol (a P traced as a worldline), it is a letter made from the subject's own picture. Glass Qubit's is the Bloch sphere.

## Assets

| File | Use |
|---|---|
| `public/favicon.svg` | Browser tab and the app's top bar. A simplified symbol for 16–32 px: the fringes become three bars |
| `public/apple-touch-icon.png` | Home-screen icon on phones and tablets (180 × 180) |
| `public/quantica-mark.svg` | The full symbol, 48 px and up (avatars, app icons) |
| `public/quantica-logo.svg` | Horizontal logo on light backgrounds, served with the site |
| `docs/brand/quantica-logo-on-light.svg` | Horizontal logo on light backgrounds (documents, slides) |
| `docs/brand/quantica-logo-on-dark.svg` | Horizontal logo on dark backgrounds |
| `docs/brand/quantica-stacked-on-light.svg` | Stacked logo for square or narrow spaces, on light backgrounds |
| `docs/brand/quantica-stacked-on-dark.svg` | Stacked logo on dark backgrounds |
| `docs/brand/quantica-mark-512.png` | The symbol as a 512 × 512 PNG, for places that take no SVG |
| `docs/brand/social-preview.png` | GitHub social preview card, 1280 × 640 (Settings → General → Social preview), from `docs/brand/social-preview.svg` |

In the app, the name next to the symbol is text, not the wordmark, so that it follows the theme and screen readers read it.

## Brand palette

Deep indigo is the foundation, violet the restrained secondary colour, and amber is rare.

| Colour | Hex | Role |
|---|---|---|
| Deep Indigo | `#24204F` | The foundation: the symbol's tile, the wordmark on light backgrounds, primary buttons, the browser's theme colour |
| Indigo | `#3F3FA3` | Links, focus rings and accents in the light theme |
| Violet | `#6B3FA0` | The restrained secondary: postulates in *Meaning*, secondary emphasis |
| Lavender | `#B4B6FF` | The screen and its detections; links, accents and primary buttons in the dark theme |
| Mist | `#EEEEFF` | The wordmark on dark backgrounds |
| Detection amber | `#FFC44D` | One detection: the thing to watch. Use it sparingly |

Contrast, measured with the WCAG formula:

| Pair | Ratio |
|---|---|
| Deep Indigo on white | 15.1 : 1 |
| Indigo on white | 8.6 : 1 |
| Violet on white | 7.4 : 1 |
| Lavender on Deep Indigo | 7.9 : 1 |
| Mist on Deep Indigo | 13.1 : 1 |
| Detection amber on Deep Indigo | 9.5 : 1 |
| Lavender on the dark page (`#0F0F1C`) | 10.0 : 1 |

## Application theme

The app's tokens are in `src/styles/main.css`. The brand colours are the same in both themes. Pages and cards stay neutral, with a slight indigo tint, so that experiments, plots and text stay easy to read.

| Token | Light theme | Dark theme | Use |
|---|---|---|---|
| `--brand-ink` | Deep Indigo | Deep Indigo | Brand anchor; primary buttons in the light theme |
| `--brand-indigo`, `--brand-violet`, `--brand-lavender`, `--brand-mist` | as the palette | as the palette | Brand colours for components and graphics |
| `--brand-amber` | Detection amber | Detection amber | One highlighted detection or event. Never text |
| `--brand-amber-ink` | `#8A5A00` | | Amber for text and lines on light surfaces (5.9 : 1 on white) |
| `--accent` | Indigo | Lavender | Links, focus indicators, interactive accents |
| `--primary-bg` | Deep Indigo | Lavender | Primary buttons |
| `--violet` | Violet | `#D2B6FF` | Postulates in *Meaning* |
| `--teal` | `#0B7A75` | `#6FD6D2` | A second outcome in plots, beside `--accent` (Stern–Gerlach's lower spot). Not amber, so amber stays rare |

Semantic colours (`--success`, `--warn`) keep their own meaning and are not brand colours. The `src/brand.test.ts` test checks that the palette is the same in the generator, the CSS and this document.

## Amber in the experiments

Inside the app, Detection amber has one job, the same as in the symbol: it marks **the newest single detection** on a screen where single events build a pattern.

- **Double slit:** the newest electron on the screen.
- **Stern–Gerlach:** the newest atom on the screen.

Each experiment shows **at most one amber point** at a time, never a category of results. It is drawn with the shared classes in `src/styles/lesson.css`: `.newest-detection` (an amber point with a Deep Indigo edge) inside `.newest-ring` (a ring in the text colour, Mist on the always-dark double-slit screen). It is never colour alone:

- It is larger than the other detections and ringed, so it reads by shape too.
- A legend entry names it: *Newest detection* or *Newest atom*.
- The screen's accessible description says where it is: its position in millimetres, or which spot it landed in.
- The ring keeps at least 3 : 1 contrast against both screens, which the amber alone does not on a light screen (1.4 : 1).

Other outcomes on the same plot use no warm colour: Stern–Gerlach's lower spot uses `--teal`. A new experiment that shows single detections may use the same pattern for its newest one, and only for that.

## Accessibility

- Never use the bright Detection amber or Lavender as text or thin lines on a light surface. Their contrast on white is 1.6 : 1 and 1.9 : 1. Use `--brand-amber-ink` or `--accent`.
- Never let colour alone carry meaning: pair it with a label, a shape or a line style. The amber point in the symbol is decoration. In the app, a highlighted result always has a label too.
- Keep visible keyboard focus indicators.

## Family

Quantica is a sister app of Physica and Glass Qubit (see [the family document](../product/FAMILY.md)). Each keeps its own name, logo and palette, and one trait is shared on purpose: **a single amber point marks the thing to watch**.

- In Quantica's symbol it is a single detection on the screen (Detection amber `#FFC44D`).
- In Physica's it is an event on a worldline (`#FFC857`).
- In Glass Qubit's it is the qubit's state on the Bloch sphere (`#FFC24B`).

Keep amber rare so it keeps that meaning.

## Usage

- Keep clear space around the logo at least as wide as the ring's stroke, doubled.
- Use the full symbol at 48 px and larger, and the favicon below that. Never add detail to the favicon.
- Don't stretch, rotate or recolour the logo, add shadows, outlines or effects, or set "Quantica" in another font next to the symbol.
- Use the on-light and on-dark versions on the backgrounds they are made for. The symbol carries its own Deep Indigo tile, so it works on both.

## Regenerating

The SVG and PNG files are generated, so change `scripts/brand/make-brand.py` rather than editing them by hand. From the repository root:

```bash
pip install fonttools
```

```bash
python3 scripts/brand/make-brand.py
```

```bash
node scripts/brand/make-png.mjs
```

`make-brand.py` reads Inter Display (SIL Open Font License) from `/usr/share/fonts/opentype/inter`, or from the folder in the `INTER_DIR` environment variable. `make-png.mjs` uses Playwright, which CI's browser job installs; it is not a project dependency.
