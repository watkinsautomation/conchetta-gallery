# PLAN: The Conchetta Gallery website (Phase 0)

Status: George answered the Phase 0 questions on 2026-12-29; waiting on his go-ahead to start stage 1. No application code has been written. No repo, Sanity dataset, Vercel project or Stripe object has been created.

## 1. Inputs used

- Build prompt (`gallery-site-build-prompt.md`). It carries no version mark, so whether it is the "version 2" in launch step 3 is an open question.
- George's files 01 (rules), 02 (facts), 03 (launch steps), 04 (routines).
- Live site www.theconchetta.com, read on 2026-12-29, and the "Live shop inventory, Dec 2026" doc.
- "Conchetta policy page drafts" doc (shipping, returns, commissions, care).
- Read-only account checks: Sanity, Vercel, Stripe (test sandbox), Gmail, GitHub.

## 2. Project inputs

| Input | Value | Source |
|---|---|---|
| Artist name | Jennifer Watkins | file 02, *placeholder* |
| Shop name | The Conchetta | George, 2026-12-29 |
| One-line positioning | TBD. Live site: "Mixed media artist crafting enamels, ceramics, leather goods, paintings, and textile works from the heart of New Orleans." Not approved. | live site |
| City / region | New Orleans, Louisiana | file 02 |
| Studio address, public? | None shown; local pickup by appointment | file 02, *placeholder* |
| Domain | theconchetta.com (in Vercel team, Cloudflare nameservers) | file 02, Vercel |
| Folder of artwork photos | TBD (launch step 2) | — |
| 3D models (.glb) | TBD; none known | — |
| Bio, artist statement, CV | TBD. Live statement text exists; exhibitions, awards, residency, grant are unconfirmed and left out | live site, file 02 |
| Checkout | Online payment with Stripe Checkout, plus inquiry for commissions and price-on-request works | file 02 (tools) |
| Inquiry email recipient | theconchettagallery@gmail.com | George, 2026-12-29 |
| Newsletter provider | Resend | file 02 |
| Commission terms | 50% deposit, about 6 weeks, from $500 | file 02, *placeholder* |
| Sanity project ID and dataset | 7tso1loi "The Conchetta", dataset production (created 2026-12-29 on George's ask) | George, 2026-12-29 |
| Ships to / handling time / returns | US; 5 business days; 14 days unused, none on custom | file 02, *placeholder* |

Placeholders are used to plan and to seed Sanity drafts labelled "uses placeholder". None goes live until George gives the real value.

## 3. Build order (shop first)

File 03 asks for a version that can sell first, with the cinematic gallery later (step 5). The build prompt puts art direction second. Recommended order, which keeps the prompt's riskiest-first gate and meets file 03:

| Stage | What | Gate | File 03 step |
|---|---|---|---|
| 0 | This plan and questions | George approves | 3 |
| 1 | Editable foundation: scaffold, tokens, all schemas, seed data, Presentation tool, `editability.spec.ts` in CI. One plain room with text, image, price and a 3D plinth | Clicking each of the four opens the right field; edits show live; test passes | 3 |
| S | Shop that sells: simple home page, shop index with filters, a page per work, Stripe Checkout, sold/reserved logic, inquiry and commission forms, policy pages, About, Contact, 404, SEO basics. DOM only, no WebGL, fully editable | End-to-end tests for checkout success/failure and both forms; a sold work cannot be bought; editability test passes on every route | 3 |
| T | George places a real order and refunds it | Order worked, piece shows Sold, refund went through | 3 |
| L | Launch prep: Google free listings feed (structured data), welcome/order/thank-you emails wired to Resend, production checks | George approves going live | 4 |
| 2 | Art direction: Arrival and one Selected Works room to final quality | George approves the look | 5 |
| 3 | Full gallery walk, index, inspect mode, quality tiers, reduced motion, archive | Touch/mouse/keyboard; editability on every route | 5 |
| 5 | Editor experience pass (the eight artist tasks) | All eight tasks without code | 5 |
| 6 | Harden and hand over (budgets, audit, guides) | Section 7 done; ask before production | 5 |

Phase 4 (business features) is split: forms, availability logic, SEO and structured data move into stage S; newsletter drops, editions and social images follow in stage L. The simple home page stays until George approves the gallery replacing it.

Why this works: the shop pages read the same Sanity documents the gallery will use, so nothing is rebuilt. The gallery is a new `/` page made of room blocks; shop, work pages and forms stay as they are.

## 4. Architecture

- One Next.js App Router app, TypeScript strict, Tailwind v4 with design tokens (CSS variables) driven by Sanity theme presets.
- Sanity Studio embedded at `/studio`, with the Presentation tool as the artist's default screen.
- Content: `next-sanity` `defineLive` (`sanityFetch` + `<SanityLive />`), Draft Mode via `defineEnableDraftMode`, `<VisualEditing />` only when Draft Mode is on. Stega for text; `createDataAttribute` for images, numbers, booleans, presets and containers.
- Stega off in `generateStaticParams`, `generateMetadata`, structured data, Stripe line items and URLs; `stegaClean` everywhere a string is compared or split.
- Commerce: Stripe Checkout Sessions created server-side from the price held in Sanity (never from the browser). Webhook (`checkout.session.completed`, `checkout.session.expired`, `charge.refunded`) updates availability in Sanity with a server-only write token. Order, customer and payment data stay in Stripe only (file 01 privacy rule).
- Email: Resend for inquiry and commission form delivery, newsletter list and order emails, sending from a verified theconchetta.com subdomain. Stripe sends its own receipts.
- Hosting: Vercel, team "George Watkins' projects". Preview deployments for review; production only with George's yes.
- Route map:
  - `/` simple home now, gallery walk later
  - `/shop`, `/shop?category=…` (category, medium, availability filters; sort)
  - `/work/[slug]` with 301 redirects from the live `/portfolio/[slug]` paths
  - `/about`, `/commissions`, `/contact`, `/shipping`, `/returns`, `/care`, `/terms`, `/privacy`
  - `/checkout/success`, `/checkout/cancelled`
  - `/archive` (stage 3), `/studio`, `/api/draft-mode/*`, `/api/checkout`, `/api/stripe/webhook`, `/api/inquiry`, `/api/newsletter`
- Redirects: `/portfolio` → `/shop` (or `/archive` later), `/portfolio/[slug]` → `/work/[slug]` for any slug that still exists.

### Pinned versions (checked on npm, 2026-12-29)

| Package | Version | Note |
|---|---|---|
| Node.js | 22 LTS (≥ 22.21) | Sanity 7 requires ≥ 22.21 |
| next | 16.5.3 | |
| react, react-dom | 19.3.1 | Sanity 7 needs ≥ 19.3.1; R3F needs < 19.4 |
| typescript | 6.0.3 | 7.1.2 is the native compiler; held back until Next and typegen tooling are confirmed against it |
| sanity, @sanity/vision | 7.1.0 | |
| next-sanity | 13.6.1 | peers: next 16, sanity 5.29–7, @sanity/client 7.28+ or 8.11+ |
| @sanity/client | 8.18.0 | |
| @sanity/visual-editing | 6.3.0 | |
| @sanity/image-url | 2.2.0 | |
| styled-components | 6.7.0 | Studio peer |
| three | 0.188.0 | |
| @react-three/fiber | 9.8.2 | |
| @react-three/drei | 10.7.9 | |
| gsap / @gsap/react | 3.15.1 / 2.1.2 | |
| lenis | 1.3.32 | |
| motion (Framer Motion) | 15.0.3 | micro-interactions only |
| tailwindcss | 4.3.5 | |
| stripe / @stripe/stripe-js | 23.4.0 / 10.5.1 | Checkout is a redirect, so stripe-js may not be needed |
| resend | 6.51.2 | |
| @playwright/test | 1.66.1 | |

Sanity's App Router visual editing guide (read 2026-12-29) lists Next 16, next-sanity ≥ 13.1.5 and sanity 6 or 7, consistent with this set. The set is installed and checked with a clean `npm ci`, type check and build at the start of stage 1 (the editable foundation); any conflict is fixed then and recorded in DECISIONS.md.

## 5. Sanity schema

Labels shown to the artist are plain language. Required fields are kept to the minimum for the 3-minute "add a work" target: photo, title, price (or price on request), availability.

- **work**: title; slug; main image (hotspot, alt text required); more images (each with alt text and a role: front, back, detail, worn/in room, scale); year; category (reference); materials (array of short strings); dimensions (width, height, depth, unit, plus free note such as chain length); series (reference); availability (available, reserved, sold, not for sale); kind (original, made to order, edition/print, repeatable); quantity in stock (repeatables and editions, default 1); price (USD, whole dollars) or "price on request"; packed weight (used only for shipping rate band); shipping band (small, medium, large, pickup only); how it was made (portable text); care (reference to a care note); 3D model (file, optional, with poster); edition details; featured; hidden; SEO fields. No material cost, hours or customer data (file 01).
- **category**: Enamels, Jewelry, Leather, Beadwork, Textiles, Ceramics, Paintings (file 01 list; replaces the live site's five; final list is George's).
- **series**
- **gallery**: ordered array of room blocks (arrival, selectedWorks, process, studio, available, commissions, contact, custom). Each room: shown/hidden, wall tone preset, lighting preset, layout preset, plinth preset, accent preset, works (references, ordered).
- **processStory**: title, media (image/video with poster), text, related works.
- **about**: statement, bio, CV entries (type, title, place, year, confirmed flag; only confirmed entries render), photographs.
- **commissions**: steps, starting prices, deposit, typical time, form fields (labels, help, options).
- **event**: open-studio dates (hidden room until one exists).
- **policyPage**: shipping, returns, commissions, care, terms, privacy (portable text, effective date).
- **interfaceText**: navigation, buttons, form labels, placeholders, helper text, success/error messages, status labels ("Sold", "Reserved", "Price on request"), cookie notice, 404 page, footer.
- **siteSettings**: site name, artist name, positioning line, contact email, phone (optional, hidden when empty), city, social links, newsletter copy, theme presets, default SEO and social image, Google free listings toggle.
- **shippingRates** (singleton): rate per shipping band, ships-to countries, handling time, local pickup on/off and wording. Values George sets; Checkout reads them.

Seed data: one complete example of each type, every value a clearly marked placeholder such as `[Artist statement]` or a file 02 placeholder labelled "uses placeholder: …". Seeds go in as drafts in the new dataset only after George approves the plan; nothing is published without his yes.

## 6. Selling, checkout and shipping without Shippo

- Buy button only when availability is "available" and the price is set. Reserved, sold, not-for-sale and price-on-request works show "Ask about this piece" (inquiry form, work pre-filled).
- Checkout flow: `/api/checkout` re-reads the work from Sanity, refuses if not available, creates a Checkout Session (price from Sanity, US shipping address only, shipping options from `shippingRates`, 30-minute expiry), and marks a one-of-a-kind work "reserved" with the session id. Webhook marks it "sold" on payment, back to "available" on expiry. Repeatables decrement quantity and show Sold at 0. Idempotent webhook handling so a retried event cannot double-count.
- Refund: done in the Stripe Dashboard. On `charge.refunded` the site does not put the piece back on sale by itself; it flags it for George, since a refunded piece may not be returned yet.
- Shipping without Shippo: flat rates by shipping band, charged in Checkout, plus free local pickup by appointment. Labels are bought by hand for now. Shippo can be added later behind the same `shippingRates` model.
- Taxes: Checkout is built so tax collection can be switched on without code changes. The decision belongs to launch step 4.
- Forms: server-side validation, honeypot plus a time check for spam (no third-party captcha account needed; Cloudflare Turnstile is an option later), success shown only after Resend accepts the message. Form messages go to email only; nothing is stored in Sanity.
- Newsletter: double opt-in through a Resend audience.

## 7. Scroll and camera approach (stage 2 onward)

- Native scroll drives everything; Lenis smooths it and GSAP ScrollTrigger maps scroll progress to a camera timeline. The page is a tall document whose height is computed from the rooms, so the scrollbar, back button, deep links (`/#room-slug`) and find-in-page keep working.
- Movement: the camera travels mainly sideways and forward through a corridor of rooms; each room transition is an architectural move (wall slides, door opens, light shifts) tied to scroll, not a fade.
- A small fixed index (DOM `<nav>`) lists rooms from Sanity and jumps with `scrollTo`.
- One shared R3F canvas behind DOM content. Rooms mount near the camera and dispose when far. `frameloop="demand"` when idle; paused when the tab is hidden.
- Quality tiers: high (full PBR, reflections, soft shadows), medium (baked lighting, fewer reflections), low (designed image gallery, no WebGL). Picked from device hints, then adjusted by measured frame rate over the first seconds.
- `prefers-reduced-motion`: no camera travel; rooms become a composed, still sequence with crossfaded light only.
- Edit mode: scroll hijack, pinning and autoplay off; camera held at a room's resting pose; a "Preview full experience" toggle turns motion back on.
- LCP is always DOM text or an image; 3D code loads after first paint and only on the gallery page.

## 8. Editing approach for 3D

- Every editable 3D thing (artwork photo panel or model, plinth label, wall, light) has a DOM "hit target": an absolutely positioned element carrying `createDataAttribute` for its document and field, sized and placed each frame from the object's projected bounding box.
- Projection runs in one `useFrame` pass that writes transforms to a small pool of DOM elements (no React re-render per frame). In edit mode the camera is still, so targets are steady.
- Plinth labels and captions are DOM text, not canvas text, so stega works and they stay accessible.
- Walls and lighting edit through presets (references to preset names), opened from their hit targets.
- Artwork in 3D: photographs shown in a lit scene by default. A .glb is used only when a real scan or model of that exact piece exists. No invented 3D versions of real pieces.
- The stage 1 proof uses a neutral plinth as the 3D object, so no artwork is faked.
- `editability.spec.ts` resolves every visible element, including hit targets, to a document id and field path; exemptions live in an allowlist with reasons.

## 9. What carries over from the live site

- Carry over: route names (via redirects), category and filter idea, form fields and subject list, the four works with real photos (Enamel Color Wheel, Enameled Water Meter, beaded necklace, Heart Pendant), if George confirms them and their photos can be copied from the live site's Sanity project.
- Needs George's word before reuse: artist statement and bio text, positioning line, prices, sizes, descriptions.
- Not carried over: all Unsplash stock photos and the 27 works that rely on them (unless George confirms the piece exists and sends real photos), exhibitions, awards, residency, grant, "private collections", workshops, certificate of authenticity, worldwide shipping, white-glove couriers, 4–12 week commission time, the current terms and privacy text (replaced by the new policy drafts), the partly masked phone number.

## 10. Accounts and setup (each needs George's yes or George's own sign-up)

1. GitHub: new private repo (proposed `conchetta-gallery`) in George's account.
2. Sanity: new dataset `gallery` in project 5ave8l4g (free plan allows two public datasets), API tokens (read for preview, write for the webhook), CORS origin for the preview URL. Invite Jennifer as editor.
3. Vercel: new project linked to the repo; environment variables; theconchetta.com attached only at go-live. Hobby plan terms allow personal or non-commercial use only, so Pro ($20/month) is needed before the shop takes real orders.
4. Stripe: live account activation by George (identity and bank details are his to enter); test mode keeps working meanwhile.
5. Resend: account (George, launch step 2), then DNS records for a sending subdomain added in Cloudflare.
6. Shippo: not now.

## 11. Risks

- **Live content is in a Sanity project we can't see** (tjnr133a). The four real photos sit there. Without access, Jennifer needs to send the original files.
- **Too few real pieces with real photos.** Stage S can be built and tested on seed data, but launch needs the 15 real pieces from step 2.
- **Vercel Hobby is non-commercial.** Selling on it breaks the terms; budget $20/month for Pro.
- **Overselling one-of-a-kind pieces.** Mitigated by the reservation on checkout and webhook-driven status, tested end to end.
- **Visual editing churn.** Sanity's tooling changes often; versions are pinned and checked against current docs at each stage.
- **TypeScript 7 native compiler** is current but newer than the tools around it; plan pins 6.0.3 and records it.
- **3D hit targets drifting** from objects; held still in edit mode and tested by the editability spec.
- **Performance budget on the gallery page.** Real score reported with the tradeoff, per the prompt.
- **Domain cutover.** The live site's host is unknown; the domain is on Cloudflare DNS. Cutover plan needs to know who hosts the live site and must keep email records intact.
- **Placeholders leaking.** CI check fails a production build if any published document still holds a `[placeholder]` or "uses placeholder" marker.

## 12. George's answers (2026-12-29)

1. Build order: shop first, gallery later. Yes.
2. Prompt version: George left it to us. Treated as version 2.
3. Repo: new private repo. API creation was refused by the GitHub integration, so George creates `conchetta-gallery` himself and I attach it.
4. Sanity: new project. Created "The Conchetta", id 7tso1loi, dataset production, CORS http://localhost:3000.
5. Live site data: not reachable now; migrate later. Real photos come from Jennifer's original files.
6. Customer email: theconchettagallery@gmail.com.
7. Shop name: The Conchetta.
8. Shipping: flat charge per size band. Amounts still needed.
9. Hosting: free Vercel (Hobby), George's choice. Hobby terms say personal or non-commercial use only; recorded in DECISIONS.md.

Still open: the three shipping amounts; George's go-ahead to start stage 1 code.
