# PROGRESS

Updated 2026-12-29 04:30 UTC.

- Phase: stage 1 (editable foundation), code done, live checks not yet run.
- Done:
  - Next.js 16 app, Studio embedded at `/studio` with the Presentation tool first ("Edit the site").
  - Full content model (works, categories, series, gallery rooms, process stories, about, commissions, events, policy pages, site settings, words on buttons, shipping).
  - Draft Mode with a server-only Viewer token (`SANITY_API_READ_TOKEN`), live draft refresh through `/api/live` (token never reaches the browser).
  - One plain room: title (stega), photo (data-sanity on `mainImage`), price (data-sanity on `price`), 3D plinth (R3F) with a DOM hit target that follows it (data-sanity on `rooms[_key].plinth`).
  - Editor bar (calm by default, "preview full experience" toggle), "Add…" targets for empty optional fields, visitors get no editing markup.
  - Placeholder seed drafts in Sanity 7tso1loi/production (nothing published): one of each type, every value marked.
  - Tests: `tests/editability.spec.ts` (every visible text/media/control resolves to a document and field; 3D hit targets; the four stage 1 elements map to the right fields; visitors get no stega or data-sanity), `tests/screenshots.spec.ts` (390/820/1440).
  - CI workflow: typegen check, typecheck, lint, build, editability, screenshots.
- Verified: `npm run typecheck` and `npm run lint` pass locally. Typegen up to date.
- Not verified yet, and why:
  - Build and tests need to reach `*.sanity.io`. This session's network blocks those hosts, so the app cannot run here.
  - CI cannot run the editability test until the repo has the Actions secrets `SANITY_API_READ_TOKEN` and `EDITABILITY_TEST_SECRET` (this session cannot set Actions secrets).
  - Vercel: project `conchetta-gallery` created (protected, no domain, env vars set for Preview). The first upload was marked Production by Vercel although no target was set; it was cancelled before it finished building, so nothing was served. A second upload was blocked pending George's decision.
- Next: George picks how to run the stage 1 checks (see the stage 1 report). Meanwhile, stage S code (shop index, work page, checkout, inquiry form, policy pages).
- Still open: flat shipping charge per size band; Stripe test keys in Vercel; Resend account for form email.
