# Acrylic Aura | Local catalog prototype

Run `node server.mjs` with Node 26 from this folder. Open [the shop](http://localhost:4380). The Studio admin link in the footer accepts the local key in `.admin`, generated at first start. Keep it private. Use fictional checkout data. Sign out of Studio to shop.

## Research and design decisions

This sample covers independent makers and specialist stores. It compares public buying flows only. Their internal tools and conversion rates are unknown.

| Shop | Observed buying decision | Implication for Acrylic Aura |
| --- | --- | --- |
| [HetAas Atelier, Ahmedabad](https://hetaas-atelier.aasthathakker.com/) | Delivery charge by PIN code or local pickup | Ask for location before promising a wedding delivery date. |
| [Next Romance, Melbourne](https://nextromance.com.au/jewellery/colour-pop-studs-choose-polymer-clay-colours/) | Named colours plus a custom request | Offer a short list of tested combinations per style. |
| [SiS Clay](https://sisclay.com/products/custom-earrings-made-to-order) | Maker confirms details and price for bespoke requests | Route new shapes and bespoke artwork to a quote before charging. |
| [Our Spare Change, San Clemente](https://oursparechange.com/products/build-your-own-charm-earrings) | Matching or different charms per ear | Start with identical spelling on both ears. Add separate left and right fields only for eligible designs. |
| [Ashiana London](https://ashianalondon.com/products/design-your-own-hoop-earrings) | Individual charms require explicit quantities | Show price per pair throughout. |

The reference set puts names first. Wedding titles need mixed scripts. Fixed slogans and novelty shapes need a design selector. Each group photo represents one listing with a curated subset of options. Confirm variants, pricing, rights to photos and branded designs, materials, size, fastening, production time and shipping before publishing. Catalog copy is drafted in catalog.mjs and editable in Studio. New uploads currently require manual copy.

## Architecture

Browser → same-origin Node server → SQLite. The browser keeps favourites and bag on the device. Sessions live in server memory and expire on restart. The server owns prices, coupon checks, required text and order snapshots. Guest orders have no account owner. Only Studio sees all orders. Product changes use a revision check to reject stale edits. The catalog is seeded once. Editing catalog.mjs does not overwrite a live shop.

## Path to launch

1. Move images to private staging and approved object storage. Split the single catalog document into products, variants, media and ranked collection entries. Store a photo per variant. Add draft, review and publish states for batch uploads and generated descriptions. Require maker confirmation of factual claims.
2. Add component inventory, quantity controls and a wedding-party grid with one row per name. Validate text length by design and supported script. Show a proof for approval. Keep quoted requests separate from priced orders.
3. Add PIN-based shipping, delivery estimates, tax calculation and hosted payment. Reserve stock on pending orders. Verify payment notifications, deduplicate retries and transition paid orders through production, dispatch and delivery. Add cancellation and refund records.
4. Expand the single storewide percentage code into scheduled offers with eligibility, redemption limits and stacking rules. Add reorderable home sections beyond product sorting.
5. Before public access add managed authentication, verified email, expiring sessions, staff permissions, rate limits, HTTPS, backups, audit logs, privacy controls and end-to-end payment tests.

## Campaign storefront and admin

Open [Admin](http://localhost:4380/#admin) using the generated key in the project file `.admin`. Use Products to add or edit pairs, change featured order or bulk import. Select Bulk upload, download the CSV template, and select the CSV and its corresponding photos together. The columns are file,name,type,price,description,options,prompt. Use whole rupees, one record per line, double quotes around fields containing commas, exact image filenames and one of Candy, Names, Pop, Wedding, Studio or Words. The optional prompt enables a required personalisation field. Confirm the preview before import. Uploads are embedded in the catalog with a 48 MB total request limit. A replacement photo removes the old generated model views.

The [lookbook](http://localhost:4380/#looks) and product cards use AI styling previews. Check spelling, colours, proportions and hardware against source photos. Before launch replace previews with approved photography. The front page uses catalog order for the edit. Search links can be shared with the query in the URL.

Analytics starts when the new client loads. Each browser profile uses a random local identifier. First touch attribution uses utm_source, then the referrer hostname, then Direct. No location tracking. Views include repeat opens, adds measure increases in cart quantity, and visitors with carts count distinct profiles with a nonempty snapshot in the last 30 days. Local storage resets, multiple devices and offline changes affect counts. The admin Refresh button reloads data. Test orders are never automatically marked paid. Sales records confirmed offline sales manually in rupees. Void removes an incorrect entry. No payment provider or automatic payment reconciliation is configured.

Use only for local testing. Before a public release, implement the launch controls above, a retention policy for visitor data and meaningful privacy notices. The SQLite file includes account and order data.
Run `sh tests/run.sh` from the project root with Playwright available to Node and Chrome installed. It uses port 4381 and an isolated in-memory database.

## Razorpay checkout

Set these values in a private .env file at the project root. Start with Razorpay test credentials. Never put secrets in public files or browser code.

```
RAZORPAY_KEY_ID=rzp_test_REPLACE
RAZORPAY_KEY_SECRET=REPLACE
RAZORPAY_WEBHOOK_SECRET=REPLACE
```

Run `node --env-file=.env server.mjs`. With no variables the localhost demo remains active. For a reverse proxy set PUBLIC_ORIGIN to the exact HTTPS storefront origin without a trailing slash. Keep localhost binding behind that proxy. For local testing expose just POST /webhook via an HTTPS endpoint forwarding the unchanged request body and x-razorpay-signature header. Do not expose the entire development site.

In the merchant dashboard enable UPI and cards, automatic capture, and a webhook targeting https://YOUR-HOST/webhook with the same dedicated webhook secret. Subscribe to payment.authorized, payment.captured, payment.failed, order.paid and refund.processed. Checkout uses the methods enabled and eligible in Standard Checkout. Use separate databases and credentials for test and live. Confirm actual provider test payments, cancellation, browser closure, duplicate notifications and refunds in test mode before launch.

Orders keep payment state and identifiers. The dashboard refreshes order changes every 10 seconds when visible. Live revenue includes captured INR less refunds before fees. Test captures are separate. Failed or abandoned payments can remain pending until another status check or event. Keep webhook delivery monitored. There is no scheduled settlement reconciliation. Do not fulfil pending or authorized orders.

Run `sh tests/pay.sh` with Playwright and Chrome to simulate the payment flow in memory. This uses no Razorpay account and does not move funds.

## Content from the old site

`old-site.mjs` holds the 42 products copied from acrylicaura.com on 28 December 2026. They join the shop once, the first time the server starts with them; after that, edit them in Studio. Their photos, plus the banner, customer and blog images, are in `public/old`. The About, Contact, Wholesale, FAQ, policy and blog text is in `public/pages.html`, one `<template>` per page.

Product pages are built from each description. The first line is the short intro. After it come paragraphs, then headings such as Highlights, Specifications, How to order, Good to know, In the box, Care and Perfect for, with each point on its own line starting `- `. `Q:` and `A:` lines become questions and answers. Reviews come only from signed-in customers, and the verified badge needs a captured payment for that product.

## Imported HD assets

The 42 imported products keep their source filenames in SQLite. The storefront requests hd- derivatives for product close-ups and high-density displays. Original photos remain in public/old. The 3 editorial covers and studio portrait are generated artwork. Small testimonial avatars are retained as customer references.

The optional offline builder assets/build-hd.cjs uses sharp 0.35.6, onnxruntime-node 1.22.0 and the ONNX Model Zoo super-resolution-10.onnx model. Pass the local model filename as its first argument. It skips existing derivatives. No model or image dependencies are needed to serve the prebuilt files.

## Hosted PostgreSQL

Set DATABASE_URL in Vercel Production to a dedicated pooled PostgreSQL connection with TLS. Redeploy to initialize empty tables and seed the 95 products. No local SQLite accounts, demo orders or edits are imported. Check shop settings and pricing before launch. Sessions expire in 24 hours. Production requires the database and all three Razorpay variables. Without either API key the site is a demo. Use a separate test database for test credentials.

The production webhook URL is https://acrylic-aura-studio.vercel.app/webhook. Register the same dedicated webhook secret in Razorpay and Vercel. Verify a captured payment and a refund in the merchant dashboard against Studio. Do not run development tests against production databases.
