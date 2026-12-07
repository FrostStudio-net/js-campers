# Design direction — approved rounded travel concept

Use `reference/approved-homepage.jpg` as the principal reference, not generic AI patterns. The approved reference shows an off-white navigation, wide rounded scenic image with a practical heading and an integrated enquiry bar, a compact row of benefits, and a split first content row (camper preview + trip inspiration). Preserve this structure. The red accent replaces the mockup's olive green. Pebble, Go Campers and Lightship informed the direction; do not copy their designs.

## Tokens

- Page: `#f6f5f1`; white surface `#fff`; text `#262823`; red `#d91f2b`; hover `#b71822`; borders `#deded8`.
- Use [Satoshi](https://www.fontshare.com/fonts/satoshi) throughout, with a system sans-serif fallback. The Fontshare variable stylesheet uses `font-display: swap`. Use 700 for page and hero headings, 600 for section headings, 500 for navigation and selected values, 500–600 for buttons, and 400 for body text and form labels. Keep the original JS Campers logo asset. See the [ITF Free Font License](https://www.fontshare.com/licenses/itf-ffl).
- Use `--radius` for large photos and panels (23px on desktop, 19px on mobile) and `--radius-control` (12px) for standard buttons, fields, and dropdowns. Preserve intentional pill and circle shapes.
- Desktop gutters 22–48px; sections compact (35–65px vertical separation). Mobile photo, headline and enquiry layout are intentionally rearranged.

## Header behaviour

The global header scrolls with the document. Its initial geometry is shared across routes, with the homepage image extending behind it. Open the mobile drawer below the visible header and lock background scrolling until it closes. The header is 74px tall from 768px up, with 12px vertical padding and 500-weight Satoshi navigation at 15.5px on desktop (1100px and up) and 14px on tablet. Tablet shows the phone icon. Below 768px, the 60px header shows the logo and menu button. The camper section navigation scrolls with the page and its links use the standard anchor inset.

## Do not reintroduce V1

No headings ending with decorative full stops, no eyebrow labels, no numbered sections, no generic slogans, no all-over dark overlays, no oversized hero heading, no redundant hero CTA pairs, no excessive arrows, no gratuitous animations. Keep photos bright and prominent. Use varied layouts for meaningful content, not repeated card grids. Red belongs mainly on key actions and selected icons. Do not place headline or quote bar over the vehicle when replacing the hero asset.

The hero photo is a placeholder; replace with a real wide photograph with open space left and camper right. Check at desktop and mobile breakpoints.
