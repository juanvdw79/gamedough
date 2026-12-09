# GameDough

The website for [gamedough.ca](https://gamedough.ca): free, silly browser games for kids.

It is a plain static site: every page is a single HTML file, with no build step.

- `index.html`: home page
- `games/`: the games list, and one folder per game
- `build/`, `parents/`, `privacy/`: information pages
- `404.html`: shown for pages that do not exist

## Publishing

Cloudflare Pages deploys this repository automatically. Every push to `main` goes live within about a minute.
In Cloudflare: Workers & Pages, Create, Pages, Connect to Git, pick this repository, leave the build command empty and the output directory as `/`.

## NeuroDough subscriptions (Stripe)
Set these as Secrets in Cloudflare (Workers > gamedough > Settings > Variables and Secrets):
- `STRIPE_SECRET_KEY`: a Stripe restricted key (rk_...) with write access to Checkout Sessions and Customer portal, and read access to Subscriptions, Charges and Customers
- `STRIPE_WEBHOOK_SECRET`: signing secret of the webhook pointing at https://neurodough.ca/api/stripe/webhook (whsec_...)
- `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`: the price IDs (price_...) for C$7.50/month and C$75/year
Webhook events: checkout.session.completed, checkout.session.async_payment_succeeded, customer.subscription.updated, customer.subscription.deleted, invoice.paid, invoice.payment_failed, charge.dispute.created, charge.refunded, radar.early_fraud_warning.created.
Checkout always turns on Stripe Tax; tax is only added where a registration is recorded in Stripe.
