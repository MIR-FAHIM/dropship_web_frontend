// Writes the text version of /developers/partner-api that dropshipper Claude reads (tool website_connection_guide).
// Run after changing the guide's texts or examples:
//   node scripts/partner-guide-for-claude.mjs F:/laravel_projects/dropship_api/resources/guides/partner-api.md
import { writeFileSync } from "node:fs";
import { build } from "vite";

const target = process.argv[2];
if (!target) throw new Error("Give the path of partner-api.md in the API project");

const bundle = async (file) => {
  const out = await build({ configFile: false, logLevel: "error", build: { write: false, minify: false, lib: { entry: file, formats: ["es"], fileName: "x" } } });
  return import("data:text/javascript;base64," + Buffer.from(out[0].output[0].code).toString("base64"));
};
const { EXAMPLES: E, PARTNER_API_URL } = await bundle("src/pages/developers/partnerApiExamples.js");
const { FAQ, MIXED, STEPS, WEBSITES, WOOCOMMERCE_CODE, WORDS } = await bundle("src/pages/developers/partnerApiEasy.js");

const list = (rows) => rows.map((r) => `- ${r}`).join("\n");
const code = (title, text) => `${title}:\n\`\`\`\n${text}\n\`\`\``;

const topics = {
  start: ["How it works, getting the keys, testing them, safety, go-live checklist", [
    list(STEPS.map(([t, d], i) => `Step ${i + 1}: ${t[1]}. ${d[1]}`)),
    "Keys: sign in to ResellerBrain, open My Website (API) at /app/my-website, type the store name and save. The page shows the API Key, API Secret and Webhook Signing Secret. A developer keeps them in the server's settings (for example .env).",
    `Base address: ${PARTNER_API_URL}\nSend X-RB-API-KEY and X-RB-API-SECRET as headers with every request, only from a server. Never put them in the browser, JavaScript, a theme or a mobile app. Never paste them in a chat, also not in Claude. A new secret can be made on the My Website page; the old one stops at once.`,
    code("Test the keys", E.curl),
    "Before going live:\n" + list([
      "The keys are only on the server and /auth/verify answers with the store name.",
      "Customers never see admin_price (the wholesale price).",
      "The checkout shows the same delivery charge as ResellerBrain.",
      "order_number is saved with each order, and 409 is not treated as an error.",
      "Prices and stock are refreshed every 15 to 30 minutes.",
      "There is no test mode: every order is real. Agree on a test order with ResellerBrain first.",
    ]),
    "Words:\n" + list(WORDS.map(([w, m]) => `${w}: ${m[1]}`)),
  ]],
  website_types: ["Can my website connect? Steps for custom sites, WordPress/WooCommerce, Shopify, Wix, HTML/React only, or no website; also selling own products", [
    ...WEBSITES.map((w) => [
      `## ${w.name[1]}`, w.answer[1], "The shop owner:\n" + list(w.owner.map((s) => s[1])),
      w.developer.length ? "The developer:\n" + list(w.developer.map((s) => s[1])) : "",
    ].filter(Boolean).join("\n")),
    "## Also selling own products\n" + list(MIXED.map((m) => m[1])),
  ]],
  questions: ["Common questions and answers", FAQ.map(({ group, items }) => `## ${group[1]}\n` + items.map(([q, a]) => `Q: ${q[1]}\nA: ${a[1]}`).join("\n"))],
  products: ["For developers: categories, products, stock, variants", [
    "GET /categories: all categories in one list; parent_id 0 is a top category.",
    "GET /products: products that can be ordered, latest change first. Parameters: page, per_page (default 24, at most 100), search (name words or SKU), category_id, in_stock_only (default 1; 0 also gives products without stock), updated_after (UTC, for example 2026-12-27 06:00:00).",
    code("Answer", E.products),
    "admin_price is what the dropshipper pays: never show it to customers. suggested_price is a selling price to start with, max_resell_price the highest recommended one. Send variants[].id as attribute_id in an order. attributes is an older copy of variants.",
    "GET /products?ids=494,501: check up to 100 products you already have. Hide the ones in unavailable_ids.",
    "GET /products/{id}: one product by id or SKU, 404 when it is not on sale.",
  ]],
  orders: ["For developers: sending an order, every field, PHP and Node.js code, order status", [
    "POST /orders/create, after the customer confirmed the order.", code("Body", E.orderRequest),
    list([
      "external_order_id (required): the shop's own order number, letters, numbers, dot, dash, underscore, at most 100. Different for every order of this account.",
      "customer_name (at most 191), customer_phone (20), shipping_address (500): required.",
      "district: in English, for example Dhaka or Jashore. Without it, or in Bangla, the outside-Dhaka charge is used.",
      "zone, area (100 each), note (500): optional.",
      "pay_advance_from_wallet: true takes the deposit from the dropshipper's wallet, if one is needed.",
      "items (1 to 50): product_id, quantity (not more than the stock), selling_price for one piece without delivery and not below admin_price, attribute_id when the product has variants.",
    ]),
    code("Answer 201", E.orderAnswer),
    "Safe to try again: the same external_order_id never makes a second order.", code("Answer 409", E.orderDuplicate),
    code("PHP", E.sendPhp), code("Node.js", E.sendNode),
    "GET /orders/{order_number}/status: works with the ResellerBrain number or external_order_id.", code("Answer", E.orderStatus),
    "courier is null until the parcel is booked, then it has consignment_id, tracking_code, delivery_fee and total_fee. New status names can be added. Orders can not be changed or cancelled through the API.",
  ]],
  woocommerce_code: ["For developers: WordPress/WooCommerce plugin code that sends orders", [
    "A starting point that must be tested on a copy of the shop first. Each ResellerBrain product or variation needs the meta _rb_product_id (and _rb_variant_id).", code("Plugin", WOOCOMMERCE_CODE),
  ]],
  webhooks: ["For developers: messages about status and product changes, checking the signature", [
    "Optional. Save a Webhook URL on the My Website page; the test button there sends an event named ping.",
    code("Order status changed", E.webhookOrder), code("Product changed (get the product again to see price and stock)", E.webhookProduct),
    "X-RB-Signature is the HMAC-SHA256 (hex) of the raw body, made with the Webhook Signing Secret.", code("PHP", E.verifyPhp), code("Node.js", E.verifyNode),
    "Answer 200 within 5 seconds. A message that fails is not sent again, so also check products and open orders every 15 to 30 minutes.",
  ]],
  money: ["Delivery charge, COD charge, deposit, profit example", [
    list([
      "Cash on delivery only: the courier collects total_cod. Do not send orders already paid online, or the customer pays twice.",
      "Delivery charge: ৳70 inside Dhaka, ৳130 elsewhere. ResellerBrain sets it.",
      "COD charge: 1% of the total, from the dropshipper's profit.",
      "Deposit: until 5 completed orders, each order needs a deposit equal to its delivery charge. It is the dropshipper's money, not an extra cost for the customer.",
      "Example outside Dhaka: selling price ৳1,000 + delivery ৳130 = customer pays ৳1,130. Minus wholesale ৳750, delivery ৳130 and COD ৳11.30 = profit ৳238.70.",
    ]),
  ]],
  errors: ["Error codes and what to do", [
    list([
      "401: a key is missing or wrong. Check both headers; after making a new secret, change it on the server too.",
      "403: the connection is switched off on the My Website page, or the dropshipper's account is not active.",
      "404: product or order not found. Hide the product, or check the number.",
      "409: this external_order_id was already received. Save the order number from errors; do not send a new order.",
      "422: something in the order is wrong: missing field, no stock, price too low, or not enough wallet balance for the deposit. Read message and errors.",
      "500: a problem at ResellerBrain. Wait a little and send the same order again.",
    ]),
  ]],
};

const text = Object.entries(topics).map(([key, [about, parts]]) => `=== ${key} | ${about}\n${parts.join("\n\n")}\n`).join("\n");
writeFileSync(target, text);
console.log(`${Object.keys(topics).length} topics, ${text.length} characters → ${target}`);
