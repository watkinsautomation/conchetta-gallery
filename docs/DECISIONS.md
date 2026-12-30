# DECISIONS (draft, 2026-12-29)

Reversible decisions made in Phase 0, one line each with the reason. Decisions that need George are in the plan's question list, not here.

- Shop-first stage order (stage S before art direction): George said yes on 2026-12-29; file 03 needs a version that can sell before the gallery.
- Online payment through Stripe Checkout (hosted page): file 02 names Stripe Checkout; hosted page keeps card data off our site.
- Inquiry stays for commissions, price-on-request, reserved and sold works: the build prompt defaults to inquiry, and these cases cannot be bought.
- Prices are read from Sanity on the server when the Checkout Session is made: the browser can never set a price.
- Order, payment and customer data live only in Stripe; form messages go to email only: file 01 privacy rule bans customer details in Sanity.
- One-of-a-kind works are reserved for 30 minutes during checkout: prevents two buyers paying for one piece.
- A refund does not put a piece back on sale automatically: the piece may not be back yet; George decides.
- Shipping is flat rate by size band plus free local pickup, no Shippo: George asked not to connect Shippo yet.
- Ship to US addresses only in Checkout: file 02 (placeholder), changeable in Sanity settings.
- Tax collection built as a switch, off by default: the decision belongs to launch step 4.
- Spam protection with honeypot and timing check: needs no new account.
- New routes `/work/[slug]` with 301s from `/portfolio/[slug]`: keeps old links and search results working.
- Categories follow file 01 (Enamels, Jewelry, Leather, Beadwork, Textiles, Ceramics, Paintings): the live site files beadwork under Textiles. Final list is George's to edit in Sanity.
- Stage 1 3D proof uses a neutral plinth: no artwork 3D model exists, and a fake model of a real piece is not allowed.
- Text on plinths and captions is DOM, not canvas text: keeps stega click-to-edit and accessibility.
- Node 22 LTS: Sanity 7 requires Node >= 22.21.
- TypeScript pinned to 6.0.3 rather than 7.1.2: 7 is the new native compiler; held until Next and Sanity typegen are confirmed with it.
- Tailwind v4 tokens as CSS variables fed by Sanity presets: lets presets change the look without code.
- Motion (Framer Motion) limited to small interface states; GSAP owns scroll and camera: build prompt rule, avoids two engines on one element.
- Production build fails if a published document holds a placeholder marker: file 02 says placeholders never go live.
- Build prompt treated as "version 2": George left the choice to us (2026-12-29).
- Sanity project 7tso1loi "The Conchetta", dataset production: George asked for a new project (2026-12-29); the old 5ave8l4g is left untouched.
- Shop name "The Conchetta"; customer email theconchettagallery@gmail.com: George, 2026-12-29.
- Hosting on Vercel Hobby (free): George's choice, 2026-12-29. Vercel's Hobby terms say personal or non-commercial use only; Pro is $20/month if that changes.
- No migration from the live site's Sanity project now: George has the domain but not that data; real photos come from originals.
- Studio embedded at `/studio` (not standalone): the build prompt asks for it. Sanity now recommends standalone; revisit if build times hurt.
- Draft previews relay "content changed" through `/api/live` with `browserToken: false`: keeps the Viewer token on the server (Sanity's guidance for shared preview links).
- Test-only Draft Mode switch `/api/draft-mode/test-enable`: works only with `EDITABILITY_TEST_SECRET` set and never when `VERCEL_ENV=production`; lets the editability test run without a Studio login.
- `data-sanity` attributes are rendered only in Draft Mode: visitors get clean markup (prompt rule 9).
- Presets are named radio choices mapped to CSS tokens in `src/app/theme.css`: no raw numbers for the artist.
- Placeholder photo for seeds is a grey box from placehold.co labelled "[Placeholder: photo of piece]": never a stock photo of a piece.
- Vercel project not linked to Git: Vercel's GitHub app is installed on gwatkins2090 only, not on watkinsautomation. Previews are uploaded file by file for now.
- `SKIP_TYPECHECK=1` on Vercel Preview only: uploaded previews omit the generated types file; type checking runs locally and in CI.

## 2026-12-29 art direction pass (George asked to see it filled with placeholders)
- Default wall is "Gallery black" (new `night` preset); rooms can pick charcoal, indigo, clay or plaster. Dark walls make enamel colour read as lit.
- Type: Cormorant Garamond (display) and Inter (body), via next/font, self-hosted at build.
- Selected works is one long wall: pinned and scrubbed sideways by GSAP ScrollTrigger on screens 900px and wider; native swipe with scroll snap on phones, in the editor and with reduced motion. Native scroll position drives everything.
- Transition between Arrival and Selected works: two wall panels slide apart, scrubbed to scroll. Shown only while the scroll timeline runs.
- Lenis smooths the wheel only; GSAP owns scroll timelines. Both load after first paint, only on the home page.
- Room index: a small "Rooms" button bottom-left opening a list of room links; Escape closes it and returns focus.
- `PREVIEW_SHOW_DRAFTS=1` (Vercel Preview only) makes private previews render draft content without a Studio sign-in, so placeholder seed data can be reviewed. The code also requires VERCEL_ENV=preview, so Production can never show drafts.
- Placeholder pictures are generated abstract studies stamped "PLACEHOLDER", made by `seed/placeholder-images/make-placeholders.py`. They are not pictures of real pieces.

## 2026-12-29 opening mockups (George: "a little dull", wants a $50k studio feel)
- `/mockup/opening?d=frit|molten|kiln` shows three WebGL openings over the same placeholder content, followed by the Selected works room. Preview only: the route returns 404 when VERCEL_ENV is production, and is noindex.
- 1 Enamel powder: ~20k points sampled from the featured photo's pixels drift as glass powder and fuse into the piece on scroll; a light sweep crosses it; grains then blow past the camera.
- 2 Molten enamel: one full-screen fragment shader (domain-warped fbm, normals from derivatives, pointer light, softbox streak); a glowing kiln door opens to show the piece.
- 3 The lit room: R3F scene, kiln-orange light warming to white on a clearcoat photo plane on a lacquer plinth, drei Environment Lightformers for reflections, volumetric spotlight, camera on a Catmull-Rom path into a wall of works.
- All three load after first paint, render only while on screen, cap DPR at 1.5 to 1.75, and fall back to a still opening for reduced motion or no WebGL.
- No postprocessing library added yet; bloom would come with the chosen direction.

## Home page opening (George, 2026-12-29)
- George chose **Enamel powder** "for now" and asked to keep the other two on deck.
- Arrival room → **Opening** in the editor: Enamel powder (default), Molten enamel, The lit room, or Still. Switching needs no deploy.
- Private previews only: `/?opening=powder|molten|room` tries one without saving.
- The editor, reduced-motion visitors and browsers without WebGL always get the still Arrival room, so every word stays click-to-edit.
- Real photos with full backgrounds: powder feathers the edges; the lit room cuts out only photos shot on a dark backdrop, others hang whole.
- The /mockup/opening route was removed.
- Open: the still Arrival room's plinth looks detached under photos with a background (it was designed for cut-out pieces on black).
