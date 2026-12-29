# Checkout setup (Stripe, test mode first)

The code for checkout is finished on `develop`. It runs once these settings exist.
Every secret goes straight into Vercel by George. None of them is ever pasted into a chat.

## What the code does

1. **Buy button** (`/api/checkout`): reads the price, stock and shipping from Sanity on the server and opens Stripe Checkout.
   - A one-of-a-kind piece is held for 30 minutes while someone is paying, so two people can't buy it at once.
   - Shipping choices: **insured flat rate for the piece's parcel size** (small, medium, large), and **local pickup or in-person drop-off** when that is switched on. A "pickup only" piece offers only the local choice.
   - The note above the Pay button (no returns or exchanges, insured, care instructions) comes from the Shipping document in the editor.
   - The buyer's phone number is asked for whenever local pickup or drop-off is offered, so a handover can be arranged.
2. **After paying** (`/checkout/success`): shows the piece, the delivery choice and the total, read back from Stripe. It shows no address or contact details.
3. **Webhook** (`/api/stripe/webhook`), when Stripe says a payment went through:
   - It marks a one-of-a-kind piece **Sold** in Sanity, or takes one off a repeatable piece's stock.
   - It emails the shop what was bought, how it leaves the studio, the buyer's contact details and address, and a link to the payment.
   - It emails the buyer a confirmation, only if `ORDER_EMAILS_TO_BUYERS=1`. The wording is in the editor.
   - Each step is recorded on the payment in Stripe, so a repeated event does nothing twice. If the Sanity write fails, Stripe retries later.
4. **Refunds**: these are done in the Stripe Dashboard. The webhook then emails the shop. The piece stays Sold until someone changes it in the editor, because a refunded piece may not be coming back.

Customer details live only in Stripe and the shop inbox, never in Sanity.

## Vercel environment variables (Project → Settings → Environment Variables)

| Name | Where | Value |
|---|---|---|
| `STRIPE_SECRET_KEY` | Preview now; Production at launch | Stripe → Developers → API keys → Secret key (`sk_test_…` now, `sk_live_…` at launch) |
| `STRIPE_WEBHOOK_SECRET` | same | The signing secret of the webhook endpoint below (`whsec_…`) |
| `SANITY_API_WRITE_TOKEN` | same | sanity.io/manage → The Conchetta → API → Tokens → Add token, permission **Editor** |
| `RESEND_API_KEY`, `RESEND_FROM` | same | From Resend, once the account and domain exist |
| `ORDERS_TO` | optional | Defaults to the shop email in Site settings |
| `ORDER_EMAILS_TO_BUYERS` | optional | `1` to send buyer confirmations |

Mark each secret **Sensitive**. After adding them, redeploy the branch.

## Webhook endpoint (Stripe → Developers → Webhooks → Add endpoint)

- URL: `https://<site>/api/stripe/webhook`
- Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`
- Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.

**Private preview note:** Vercel's preview protection turns away Stripe's calls. For a test on the preview, turn on Vercel → Project → Settings → Deployment Protection → **Protection Bypass for Automation**. Then add `?x-vercel-protection-bypass=<that secret>` to the end of the webhook URL in Stripe. Production needs no bypass.

## Before the real test order (launch step 3)

- Shipping amounts per size: the drafts hold placeholders ($12 / $18 / $30, labelled "placeholder price").
- Drop-off: free by default. Set "Charge for local pickup or drop-off" if it should cost something.
- Payment methods: the sandbox currently offers card, Link, Klarna, Affirm, Cash App, Amazon Pay, WeChat Pay and crypto. Choose which to keep in Stripe → Settings → Payment methods.
- The name and branding on the Stripe page come from the Stripe account: the sandbox shows "The Conchetta sandbox". Set the public business name, logo and colours when the live account is activated.
- Sales tax: `STRIPE_AUTOMATIC_TAX` stays off until the tax registration decision (launch step 4).
- Checkout on production reads only published content, so drafts never go on sale there. On the private preview (with `PREVIEW_SHOW_DRAFTS=1` and a test key), checkout sells the draft placeholder pieces instead, so the whole flow can be tried without publishing anything. Publish the Shipping document and the real pieces before launch.

## Test cards (test mode only)

`4242 4242 4242 4242`, any future date, any CVC, any ZIP: payment succeeds.
`4000 0000 0000 9995`: card declined.
