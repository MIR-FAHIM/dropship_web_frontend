import { useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { SITE } from "../../seo/seoData.js";
import AskClaude from "./AskClaude";
import EasyStart from "./PartnerApiEasyStart";
import { Code, Section } from "./GuideParts";
import { EXAMPLES, PARTNER_API_URL } from "./partnerApiExamples";

/** Public page /developers/partner-api (no login): first an easy part for shop owners in Bangla or English, then the full guide for developers. */
const EASY = [
  ["how", ["কীভাবে কাজ করে", "How it works"]],
  ["website", ["আপনার ওয়েবসাইট", "Your website"]],
  ["words", ["শব্দের মানে", "Simple words"]],
  ["faq", ["প্রশ্ন ও উত্তর", "Questions"]],
  ["claude", ["Claude AI-কে জিজ্ঞেস করুন", "Ask Claude AI"]],
];
const SECTIONS = [
  ["start", "Start"],
  ["products", "Products"],
  ["orders", "Send an order"],
  ["status", "Order status"],
  ["webhooks", "Webhooks"],
  ["money", "Money rules"],
  ["errors", "Errors"],
  ["checklist", "Before you go live"],
];

/** The same example in PHP and Node.js. */
function TwoLanguages({ php, node, label }) {
  const [language, setLanguage] = useState("PHP");
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {["PHP", "Node.js"].map((name) => (
          <button key={name} type="button" aria-pressed={language === name} onClick={() => setLanguage(name)}
            className={`min-h-9 rounded-lg border px-3 text-sm font-semibold ${language === name ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>
            {name}
          </button>
        ))}
      </div>
      <Code label={`${label} (${language})`}>{language === "PHP" ? php : node}</Code>
    </div>
  );
}
TwoLanguages.propTypes = { php: PropTypes.string.isRequired, node: PropTypes.string.isRequired, label: PropTypes.string.isRequired };

function Endpoint({ method, path, children }) {
  return (
    <div className="space-y-1">
      <h3 className="flex flex-wrap items-center gap-2">
        <span className={`rounded px-2 py-0.5 text-xs font-bold text-white ${method === "GET" ? "bg-emerald-700" : "bg-blue-700"}`}>{method}</span>
        <code className="break-all font-mono text-sm font-bold text-gray-900">{path}</code>
      </h3>
      <p>{children}</p>
    </div>
  );
}
Endpoint.propTypes = { method: PropTypes.string.isRequired, path: PropTypes.string.isRequired, children: PropTypes.node };

function Table({ head, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-900">
          <tr>{head.map((name) => <th key={name} scope="col" className="px-3 py-2 font-semibold">{name}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map(([name, ...cells]) => (
            <tr key={name}>
              <th scope="row" className="px-3 py-2 align-top font-mono text-xs font-semibold text-gray-900">{name}</th>
              {cells.map((cell, i) => <td key={i} className="px-3 py-2 align-top">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
Table.propTypes = { head: PropTypes.arrayOf(PropTypes.string).isRequired, rows: PropTypes.array.isRequired };

const LIST = "list-disc space-y-1.5 pl-5";

function Menu({ title, links }) {
  return (
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">{title}</p>
      <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
        {links.map(([id, name]) => (
          <li key={id}>
            <a href={`#${id}`} className="block rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-700 lg:border-transparent lg:bg-transparent lg:py-1.5">{name}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
Menu.propTypes = { title: PropTypes.string.isRequired, links: PropTypes.array.isRequired };

export default function PartnerApiGuide() {
  const [english, setEnglish] = useState(false);
  const guideRef = useRef(null);
  const t = ([bn, en]) => (english ? en : bn);
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <Link to="/" className="inline-block"><img src={SITE.logo} alt="ResellerBrain" className="h-9 w-auto" /></Link>
          <div className="mt-5 flex gap-2" role="group" aria-label="Language">
            {[["বাংলা", false], ["English", true]].map(([name, value]) => (
              <button key={name} type="button" aria-pressed={english === value} onClick={() => setEnglish(value)}
                className={`min-h-9 rounded-lg border px-3 text-sm font-semibold ${english === value ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>
                {name}
              </button>
            ))}
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
            {t(["আপনার ওয়েবসাইট ResellerBrain-এর সাথে কানেক্ট করুন", "Connect your website to ResellerBrain"])}
          </h1>
          <p className="mt-2 max-w-3xl text-gray-600">
            {t(["আপনার নিজের ওয়েবসাইটে ResellerBrain-এর প্রোডাক্ট দেখান, অর্ডার নিন, ডেলিভারি আমরা দেব। ওয়েবসাইট যে কেউ বানিয়ে থাকুক, সমস্যা নেই।",
              "Show ResellerBrain products on your own website and take orders. We deliver them. It does not matter who built your website."])}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="#website" className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">{t(["আমি দোকানের মালিক", "I own the shop"])}</a>
            <a href="#start" className="inline-flex min-h-11 items-center rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 hover:bg-gray-50">{t(["আমি ডেভেলপার", "I am the developer"])}</a>
            <Link to="/app/my-website" className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-blue-700 underline">{t(["API Key নিন (My Website)", "Get the API keys (My Website)"])}</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl gap-8 px-4 py-6 lg:grid lg:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="mb-6 lg:mb-0">
          <div className="space-y-4 lg:sticky lg:top-6">
            <Menu title={t(["সবার জন্য", "For everyone"])} links={EASY.map(([id, name]) => [id, t(name)])} />
            <Menu title={t(["ডেভেলপারদের জন্য", "For developers"])} links={SECTIONS} />
          </div>
        </nav>

        <main className="min-w-0 space-y-6">
          <EasyStart t={t} />
          <AskClaude t={t} guideRef={guideRef} />

          <div ref={guideRef} className="space-y-6">
          <div className="pt-4">
            <h2 className="text-2xl font-bold text-gray-900">{t(["ডেভেলপারদের জন্য", "For developers"])}</h2>
            <p className="mt-1 text-sm text-gray-600">{t(["এখান থেকে পুরো টেকনিক্যাল গাইড, ইংরেজিতে। যেকোনো প্রোগ্রামিং ভাষায় কাজ করে।", "The full technical guide. It works with every programming language."])}</p>
          </div>

          <Section id="start" title="1. Start">
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>The dropshipper signs in to ResellerBrain and opens <strong>My Website (API)</strong>.</li>
              <li>They type the store name and save. The page then shows the API Key, the API Secret and the Webhook Signing Secret.</li>
              <li>Keep all three in your server&apos;s settings (for example <code>.env</code>).</li>
            </ol>
            <Code label="Base address">{PARTNER_API_URL}</Code>
            <p>Send both keys as headers with every request. Requests and answers are JSON.</p>
            <Code label="Test your keys">{EXAMPLES.curl}</Code>
            <Code label="Answer">{EXAMPLES.verify}</Code>
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-gray-900">
              <strong>Call the API only from your server.</strong> Never put the keys in the browser, in JavaScript files or in a mobile app: anyone who has
              them can see wholesale prices and send orders. If a secret was seen by others, make a new one on the My Website page. The old one stops at once.
            </p>
          </Section>

          <Section id="products" title="2. Products">
            <Endpoint method="GET" path="/categories">All categories in one list. <code>parent_id</code> is 0 for a top category.</Endpoint>
            <Code label="Answer">{EXAMPLES.categories}</Code>
            <Endpoint method="GET" path="/products">Products that can be ordered, latest change first.</Endpoint>
            <Table head={["Parameter", "Meaning"]} rows={[
              ["page, per_page", "Default 24 per page, at most 100."],
              ["search", "Words from the name, or the SKU."],
              ["category_id", "Only this category."],
              ["in_stock_only", "Default 1. Send 0 to also get products without stock."],
              ["updated_after", "Only products changed since this time, in UTC, for example 2026-12-27 06:00:00."],
              ["ids", "Up to 100 product ids with commas between, for example 494,501. The other parameters are then ignored."],
            ]} />
            <Code label="Answer">{EXAMPLES.products}</Code>
            <Table head={["Field", "Meaning"]} rows={[
              ["admin_price", "The wholesale price the dropshipper pays. Never show it to customers."],
              ["suggested_price", "A selling price you can start with."],
              ["max_resell_price", "The highest selling price we recommend."],
              ["variants[].id", "Send this as attribute_id when the customer chooses a colour or size."],
              ["attributes", "An older copy of variants. Use variants."],
            ]} />
            <Endpoint method="GET" path="/products?ids=494,501">
              Use this to check the products you already have. Hide the ones in <code>unavailable_ids</code>.
            </Endpoint>
            <Code label="Answer">{EXAMPLES.productIds}</Code>
            <Endpoint method="GET" path="/products/{id}">One product by id or SKU, with the same fields in <code>data</code>. Use it to check price and stock before you take an order.</Endpoint>
          </Section>

          <Section id="orders" title="3. Send an order">
            <Endpoint method="POST" path="/orders/create">Send the order after the customer has confirmed it on your website.</Endpoint>
            <Code label="Body">{EXAMPLES.orderRequest}</Code>
            <Table head={["Field", "Needed", "Meaning"]} rows={[
              ["external_order_id", "Yes", "Your own order number. Only letters, numbers, dot, dash and underscore, at most 100. Must be different for every order of this account."],
              ["customer_name", "Yes", "At most 191 characters."],
              ["customer_phone", "Yes", "At most 20 characters."],
              ["shipping_address", "Yes", "Full address, at most 500 characters."],
              ["district", "Please send", "In English, for example Dhaka or Jashore. It decides the delivery charge: without it, or in Bangla, the charge is ৳130."],
              ["zone, area", "No", "More of the address, at most 100 characters each."],
              ["note", "No", "At most 500 characters."],
              ["pay_advance_from_wallet", "No", "true takes the deposit from the dropshipper's wallet, if one is needed (see Money rules)."],
              ["items[].product_id", "Yes", "Up to 50 items in one order."],
              ["items[].quantity", "Yes", "1 or more, and not more than the stock."],
              ["items[].selling_price", "Yes", "What your customer pays for one piece, without delivery. Not below admin_price."],
              ["items[].attribute_id", "If it has variants", "The id of the chosen variant."],
            ]} />
            <Code label="Answer (201)">{EXAMPLES.orderAnswer}</Code>
            <p>
              <strong>Safe to try again.</strong> If the connection breaks, send the same order with the same <code>external_order_id</code>. If we already
              have it, you get 409 with the order number, and no second order is made.
            </p>
            <Code label="Answer (409)">{EXAMPLES.orderDuplicate}</Code>
            <TwoLanguages label="Send an order" php={EXAMPLES.sendPhp} node={EXAMPLES.sendNode} />
          </Section>

          <Section id="status" title="4. Order status">
            <Endpoint method="GET" path="/orders/{order_number}/status">Works with our order number or with your <code>external_order_id</code>.</Endpoint>
            <Code label="Answer">{EXAMPLES.orderStatus}</Code>
            <ul className={LIST}>
              <li><code>courier</code> is empty until the parcel is booked. Then it has <code>consignment_id</code>, <code>tracking_code</code>, <code>delivery_fee</code> and <code>total_fee</code>.</li>
              <li>Show <code>status_name</code> to people. New statuses can be added, so your code must accept a name it does not know.</li>
              <li>An order can not be changed or cancelled through the API. Contact ResellerBrain for that.</li>
            </ul>
          </Section>

          <Section id="webhooks" title="5. Webhooks (optional)">
            <p>
              Save a <strong>Webhook URL</strong> on the My Website page and we send a POST to it when something changes. The test button there sends an
              event named <code>ping</code>.
            </p>
            <Code label="Order status changed">{EXAMPLES.webhookOrder}</Code>
            <Code label="Product changed">{EXAMPLES.webhookProduct}</Code>
            <p>After <code>product.updated</code>, get the product again to see its new price and stock.</p>
            <p>
              Check every message: the header <code>X-RB-Signature</code> is the HMAC-SHA256 (hex) of the raw body, made with your Webhook Signing Secret.
            </p>
            <TwoLanguages label="Check the signature" php={EXAMPLES.verifyPhp} node={EXAMPLES.verifyNode} />
            <p>
              Answer with 200 within 5 seconds. A message that fails is <strong>not sent again</strong>, so also check your products and open orders
              yourself, for example every 15 to 30 minutes.
            </p>
          </Section>

          <Section id="money" title="6. Money rules">
            <ul className={LIST}>
              <li><strong>Cash on delivery only.</strong> The courier collects <code>total_cod</code> from the customer. Do not send orders your customer already paid online: they would pay twice.</li>
              <li><strong>Delivery charge:</strong> ৳70 inside Dhaka, ৳130 elsewhere. ResellerBrain sets it, so show the same charge on your checkout page.</li>
              <li><strong>COD charge:</strong> 1% of the total. It comes out of the dropshipper&apos;s profit.</li>
              <li><strong>Deposit:</strong> until the dropshipper has 5 completed orders, each order needs a deposit equal to its delivery charge. <code>advance_required</code> and <code>advance_amount</code> tell you. It is the dropshipper&apos;s money, not an extra cost for your customer.</li>
            </ul>
            <Table head={["Example", "Amount"]} rows={[
              ["Selling price", "৳1,000"],
              ["Delivery (Jashore)", "+ ৳130"],
              ["Customer pays", "৳1,130"],
              ["Wholesale price", "− ৳750"],
              ["Delivery charge", "− ৳130"],
              ["COD charge (1% of 1,130)", "− ৳11.30"],
              ["Dropshipper's profit", <strong key="profit">৳238.70</strong>],
            ]} />
          </Section>

          <Section id="errors" title="7. Errors">
            <p>A refused request has <code>{'"status": "failed"'}</code>, a <code>message</code> you can read and sometimes <code>errors</code> with details.</p>
            <Table head={["Code", "Why", "What to do"]} rows={[
              ["401", "A key is missing or wrong.", "Check both headers. After a new secret, change it on your server too."],
              ["403", "The connection is switched off, or the dropshipper's account is not active.", "Switch it on in My Website, or contact ResellerBrain."],
              ["404", "The product or order was not found.", "Hide the product, or check the order number."],
              ["409", "This external_order_id was already received.", "Save the order number from errors. Do not send a new order."],
              ["422", "Something in the order is wrong: a missing field, no stock, a price too low, or not enough wallet balance for the deposit.", "Read message and errors, correct it and send again."],
              ["500", "A problem on our side.", "Wait a little and send the same order again."],
            ]} />
          </Section>

          <Section id="checklist" title="8. Before you go live">
            <ul className={LIST}>
              <li>The keys are only on your server, and <code>/auth/verify</code> answers with your store name.</li>
              <li>Customers never see <code>admin_price</code>.</li>
              <li>Your checkout shows the same delivery charge as ResellerBrain.</li>
              <li>You save our <code>order_number</code> with your order, and 409 is not treated as an error.</li>
              <li>Prices and stock are refreshed regularly.</li>
            </ul>
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-gray-900">
              <strong>There is no test mode.</strong> Every order you send is real. Agree on a test order with ResellerBrain first, so it can be cancelled.
            </p>
            <p>
              Need help? WhatsApp <a className="font-semibold text-blue-700 underline" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">{SITE.phone}</a>.
              Never send your API Secret in a message.
            </p>
          </Section>
          </div>
        </main>
      </div>
    </div>
  );
}
