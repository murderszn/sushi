# SUSHI.

A one-page gummy sushi concept store. Open `index.html` directly or serve the folder locally with `python3 -m http.server 8080` and visit <http://localhost:8080>. No build step, API keys or external assets are required.

## Storefront

- `main.js` contains the eight pieces and three flights, their prices, menu filters, the featured carousel, sound effects and box selection.
- `tray.js` and `tray.css` handle product details and the takeout tray. Only quantities and product identifiers are saved to local storage. Checkout clears the tray and displays a simulated receipt. It does not collect payment or send an order.
- `style.css` controls typography, theme colors and responsive layouts. `crystals.js` draws projected sugar crystals on a canvas for fine pointers, with reduced-motion support.
- Use the arrows or swipe to change the featured piece. Select its name to open product details.

## Art and type

The featured pieces, box and craft scenes are generated campaign imagery in `images/*.webp`. The menu uses WebP versions of the original product photos. The original JPGs and earlier cinematic video are retained as source material.

Sushi Block is a custom uppercase display face for this page. To rebuild its WOFF2 file, run `python3 scripts/build_font.py` with FontTools and Brotli installed. Geist and IBM Plex Mono are bundled locally with their licenses in `fonts/`.

The original [Riverside reference templates](https://github.com/murderszn/riverside/pull/5) remain in `templates/` for design reference.
