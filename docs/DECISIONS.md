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
