# JS Campers — website concept V2

A standalone React + TypeScript + Vite website redesign based on the approved rounded homepage mockup. This is a new project; it does not modify V1 or Kavren.

## Start on your Mac

```bash
npm install
npm run dev
```

Open the localhost URL printed by Vite. If port 5173 is occupied, Vite automatically chooses another port. To verify production: `npm run build` and `npm run preview`.

## Pages

- `/` — homepage, trip planner, camper preview, trip inspiration and interior gallery
- `/campers` — single camper overview, exterior and interior galleries, equipment, and specifications
- `/explore` — travel inspiration and links to official travel information
- `/about` — company introduction
- `/faq` — expandable questions
- `/contact` — contact details
- `/book` — two-step simulated rental enquiry

The homepage passes dates, times and traveller count to the local enquiry route. Contact details stay in form memory and are cleared on demo confirmation. The camper page and its quote controls are available in English and Icelandic. The language menu on that page switches between them. The rest of the demo uses English.

## Rental enquiry settings

- `src/data/enquiry.ts` contains the typed trip and contact model, provisional April 15–October 15 season, and demo time options. The demo uses 09:00–17:00 Iceland local time at 30-minute intervals, with 10:00 preselected. These are temporary UI values.
- `src/data/submitEnquiry.ts` is the in-memory demo adapter. Either an email workflow or Kavren can be connected behind the typed submission boundary in the future.

## Change the design with Codex

Read `AGENTS.md` and `DESIGN.md` first. `reference/approved-homepage.jpg` is the approved concept before changing accents from olive green to JS red. The homepage is `src/pages/Home.tsx`, shared navigation/footer are `src/components/Layout.tsx`, the date form is `src/components/QuoteBar.tsx`, and styles are in `src/styles.css`.

## Photography and content

All image assets are local, with no hotlink dependencies. Most temporary photos are crops from the generated mockups created in this conversation, not verified images of the real fleet. The panoramic hero is a temporary composited illustration. Some other images are crops from the previous website screenshots. Replace these with client-approved real photographs before publishing. No inferred equipment or vehicle detail should be taken from the generated images.

Replace image paths and alt text in `src/data/images.ts`; image files live in `public/images/`. `logo.webp` is the uploaded original; `logo-dark.webp` retains its red mark and uses dark lettering for the light background. Verify client copy, specifications, address and rental terms before launch. No fabricated reviews or prices.

## Deployment

For Vercel, import the project, use Vite's default build settings (`npm run build`, output `dist`). A rewrite is provided for direct access to subpages. Keep the demo private or access-controlled; the `noindex,nofollow` directive is not an access-control mechanism.

See `TESTING.md` for what was actually verified.
