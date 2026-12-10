# Rekstra × JS Campers v0.7.9 — staging-only website adapter

## Source selection

The `js-campers-v2` upload is the newer frontend (`0.2.0`) with the completed two-step enquiry, custom calendar, dropdowns and responsive styling. The older `js-campers-demo` (`0.1.0`) remains untouched. **Apply the ZIP only to `~/Desktop/js-campers-v2`.**

## What it does

- **Default is demo:** without the explicit opt-in environment flag, the site still simulates the enquiry and sends nothing.
- **Opt-in staging:** the existing form loads category and pickup location data from Rekstra, quotes the requested dates on the server, then sends a booking request and shows its reference.
- The trip and customer details are sent only when the visitor chooses **Send booking request**. No payment, inventory hold or automatic booking confirmation is represented.
- Traveller count, country, transmission and equipment requests are stored as *unpriced preferences in the freeform notes*; only the category's Rekstra quote is displayed. Equipment is not silently added to the price.
- A stale quote returns the visitor to step 1. Retrying a lost response reuses the same request UUID while the payload is unchanged. Request-level duplicate protection is enforced by Rekstra.

## Apply and test (no deployment)

Back up first. Download and unzip the v0.7.9 ZIP into the `js-campers-v2` folder, **not the Rekstra folder**:

```sh
cd ~/Desktop/js-campers-v2
cp src/pages/Book.tsx ~/Downloads/js-campers-book-before-v079.tsx
cp src/styles.css ~/Downloads/js-campers-styles-before-v079.css
unzip -o ~/Downloads/js-campers-v079-integration.zip
npm install
npm run build
node --test tests/rekstra-public.node.test.mjs
npm run dev
```

The website stays in demo mode until you create a local `.env.local` with the **public identifiers only**:

```dotenv
VITE_REKSTRA_BOOKINGS_ENABLED=true
VITE_REKSTRA_PUBLIC_API_URL=http://127.0.0.1:YOUR_DISPOSABLE_SUPABASE_API_PORT/functions/v1/rental-public
VITE_REKSTRA_WEBSITE_ID=YOUR_DISPOSABLE_CHANNEL_UUID
```

Do **not** add `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, worker tokens or any privileged key to the Vite project. All `VITE_` values are public in the browser build. A website channel UUID is intentionally public and is **not** an authentication secret.

The corresponding Rekstra **Vefsíðutengingar** channel must be enabled *only in the disposable/staging database*, with the actual JS Campers test origin included, e.g. `http://localhost:5173` if that's the URL printed by Vite. The published `rental-public` Edge Function must be running in that isolated Supabase stack, with `verify_jwt=false`, and must resolve to the same database containing test fleet, rates and website channel. A local stack created by the temporary v0.7.8 validation runner is intentionally removed after testing; it cannot be reused for browser tests without a separate persistent staging environment.

After changing `.env.local`, restart Vite. The browser test order is: load catalog → choose dates/category/location → receive live ISK quote → enter **synthetic** contact information → submit pending request → verify **Bókunarbeiðnir** in the same isolated Rekstra tenant. The price is calculated server-side, and availability is rechecked at submission and staff confirmation. Do not use real customer data in this staging test.

## Safety and production prerequisites

This is **not live deployment**. Do not run `supabase db push`, link/deploy a hosted project, or expose the enabled website to real customers yet. Use a nonpublic staging host/preview with access control, since `noindex` is not a security mechanism. Before launch: verify JS Campers' real locations, season and opening hours, rental pricing and rules, equipment and transmission availability, photos and legal/consent notices; complete real browser tests, abuse/CAPTCHA protection, privacy and retention policies, verified email domain, deployment monitoring and cancellation terms. The V2 calendar currently enforces a provisional Apr 15–Oct 15 season: this must be reconciled with the company-specific Rekstra rental calendar before production.

The current public Rekstra API intentionally returns **category-level** availability; it does not identify or allocate a specific Toyota Hilux until staff confirms the request. If more than one camper category/location exists, the visitor must choose one.
