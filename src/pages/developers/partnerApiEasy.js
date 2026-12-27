// The easy part of /developers/partner-api: for shop owners, in Bangla and English ([bn, en]).
import { PARTNER_API_URL } from "./partnerApiExamples";

export const TEXT = {
  how: ["কীভাবে কাজ করে", "How it works"],
  website: ["আপনার ওয়েবসাইট কোন ধরনের?", "What kind of website do you have?"],
  websiteIntro: [
    "ওয়েবসাইট যে কেউ বানিয়ে থাকুক, কানেক্ট করা যায়। নতুন করে বানাতে হবে না। আপনারটি বেছে নিন।",
    "Any website can be connected, whoever built it. You do not have to build it again. Choose yours.",
  ],
  owner: ["আপনি যা করবেন", "What you do"],
  developer: ["ডেভেলপার যা করবেন", "What the developer does"],
  words: ["সহজ ভাষায় শব্দগুলোর মানে", "The words, made simple"],
  mixed: ["নিজের প্রোডাক্টও বিক্রি করেন?", "Do you also sell your own products?"],
  faq: ["সাধারণ প্রশ্ন ও উত্তর", "Common questions and answers"],
  claude: ["Claude AI-কে জিজ্ঞেস করুন", "Ask Claude AI"],
  help: ["আরও সাহায্য লাগলে WhatsApp করুন:", "Need more help? WhatsApp:"],
};

/** Shop owners: Claude has the tools website_connection_guide and get_my_website (API: ConnectorTools). */
export const CLAUDE = {
  intro: ["কিছু বুঝতে না পারলে Claude AI-কে নিজের ভাষায় জিজ্ঞেস করুন। Claude এই গাইড থেকে সহজ করে বুঝিয়ে দেবে।", "If something is not clear, ask Claude AI in your own words. It explains this guide in a simple way."],
  ownerTitle: ["আপনি দোকানের মালিক হলে", "If you own the shop"],
  ownerSteps: [
    ["ResellerBrain-এ লগইন করে Claude AI পেজ খুলুন।", "Sign in to ResellerBrain and open the Claude AI page."],
    ["সেখানের ধাপ দেখে আপনার নিজের Claude অ্যাকাউন্ট যুক্ত করুন। ফ্রি অ্যাকাউন্টেও চলে।", "Follow the steps there to connect your own Claude account. A free account works too."],
    ["তারপর Claude-এ প্রশ্ন করুন, যেমন:", "Then ask in Claude, for example:"],
  ],
  questions: [
    ["ResellerBrain-এর সাথে আমার WordPress ওয়েবসাইট কীভাবে কানেক্ট করব?", "How do I connect my WordPress website to ResellerBrain?"],
    ["আমার ওয়েবসাইট কি ResellerBrain-এর সাথে কানেক্ট হয়েছে?", "Is my website connected to ResellerBrain?"],
    ["ওয়েবসাইটের অর্ডার ResellerBrain-এ আসছে না কেন?", "Why do my website's orders not arrive in ResellerBrain?"],
  ],
  ownerButton: ["Claude AI পেজ খুলুন", "Open the Claude AI page"],
  developerTitle: ["আপনি ডেভেলপার হলে", "If you are the developer"],
  developerText: ["ResellerBrain লগইন লাগবে না। নিচের বাটনে পুরো গাইড কপি করে Claude বা অন্য AI-তে পেস্ট করুন, তারপর আপনার প্রজেক্টের জন্য কোড লিখতে বলুন।", "You need no ResellerBrain login. Copy the whole guide with the button, paste it in Claude or another AI, and ask for code for your project."],
  developerButton: ["AI-এর জন্য গাইড কপি করুন", "Copy the guide for AI"],
  copied: ["কপি হয়েছে। এখন Claude-এ পেস্ট করুন।", "Copied. Now paste it in Claude."],
  failed: ["কপি করা যায়নি। লেখা সিলেক্ট করে নিজে কপি করুন।", "Could not copy. Select the text and copy it yourself."],
  warning: ["API Key, Secret বা পাসওয়ার্ড কখনও Claude বা অন্য কোনো চ্যাটে লিখবেন না। ডেভেলপারকেও আপনার ResellerBrain পাসওয়ার্ড দেবেন না।", "Never type an API Key, Secret or password in Claude or any other chat. Do not give your ResellerBrain password to a developer either."],
  prompt: "This is the guide of the ResellerBrain partner API. Help me connect my website with it. Ask me first what my website is built with. Keep the API keys on the server and never ask me to paste them here.",
};

export const STEPS = [
  [["প্রোডাক্ট আসে", "Products come in"], ["ResellerBrain-এর প্রোডাক্ট, ছবি, দাম ও স্টক আপনার ওয়েবসাইটে আসে।", "ResellerBrain products, photos, prices and stock come to your website."]],
  [["আপনি দাম দেন", "You set the price"], ["আপনি নিজের বিক্রয়মূল্য ঠিক করেন।", "You choose your own selling price."]],
  [["কাস্টমার অর্ডার করেন", "A customer orders"], ["অর্ডারটি আপনার ওয়েবসাইট থেকে নিজে নিজে ResellerBrain-এ চলে আসে।", "Your website sends the order to ResellerBrain by itself."]],
  [["আমরা ডেলিভারি দিই", "We deliver"], ["প্রোডাক্ট পাঠানো হয়, কুরিয়ার টাকা নেয়, আর লাভ আপনার ResellerBrain অ্যাকাউন্টে যোগ হয়।", "The product is sent, the courier collects the money, and your profit is added to your ResellerBrain account."]],
];

const KEYS = ["My Website পেজে স্টোরের নাম লিখে সেভ করুন। API Key ও Secret তৈরি হবে।", "Save your store name on the My Website page. It makes your API Key and Secret."];
const SEND = ["Key, Secret ও এই পেজের লিংক শুধু আপনার বিশ্বস্ত ডেভেলপারকে দিন।", "Give the keys and the link of this page only to a developer you trust."];

export const WEBSITES = [
  {
    id: "custom",
    name: ["নিজের বানানো (Laravel, PHP, Node.js, Python...)", "Custom built (Laravel, PHP, Node.js, Python...)"],
    answer: ["হ্যাঁ, কানেক্ট করা যায়। যেকোনো ভাষায় বানানো হলেও চলবে।", "Yes. It can be written in any language."],
    owner: [KEYS, SEND],
    developer: [
      ["Key দুটি সার্ভারের .env ফাইলে রাখুন এবং /auth/verify দিয়ে পরীক্ষা করুন।", "Put both keys in the server's .env file and test them with /auth/verify."],
      ["প্রোডাক্ট টেবিলে ResellerBrain-এর product id ও variant id রাখার জায়গা যোগ করুন, তারপর প্রোডাক্ট আনুন।", "Add fields for our product id and variant id to your products table, then import the products."],
      ["প্রতি ১৫ থেকে ৩০ মিনিটে দাম ও স্টক আপডেট করুন।", "Refresh prices and stock every 15 to 30 minutes."],
      ["অর্ডার কনফার্ম হলে সার্ভার থেকে /orders/create-এ পাঠান এবং আমাদের order_number সেভ করুন।", "When an order is confirmed, send it from the server to /orders/create and save our order_number."],
      ["স্ট্যাটাস পেতে Webhook চালু করুন, অথবা /orders/{number}/status দেখুন।", "Use a webhook for the status, or ask /orders/{number}/status."],
    ],
  },
  {
    id: "wordpress",
    name: ["WordPress / WooCommerce", "WordPress / WooCommerce"],
    answer: ["হ্যাঁ, কানেক্ট করা যায়। এখনও আমাদের রেডিমেড প্লাগইন নেই, তাই ডেভেলপার একটি ছোট প্লাগইন বানাবেন।", "Yes. We have no ready plugin yet, so a developer makes a small one."],
    owner: [KEYS, SEND],
    developer: [
      ["Key দুটি wp-config.php-তে রাখুন, থিমের ফাইলে নয়।", "Put both keys in wp-config.php, not in the theme."],
      ["প্রোডাক্ট আনুন। প্রতিটি প্রোডাক্ট বা ভ্যারিয়েশনে _rb_product_id ও _rb_variant_id মেটা রাখুন।", "Import the products. Save _rb_product_id and _rb_variant_id as meta on each product or variation."],
      ["WP-Cron বা সার্ভারের cron দিয়ে দাম ও স্টক আপডেট করুন।", "Refresh prices and stock with WP-Cron or the server's cron."],
      ["অর্ডার Processing হলে নিচের কোডের মতো করে পাঠান।", "Send the order when it becomes Processing, as in the code below."],
      ["আমাদের প্রোডাক্টের জন্য Cash on delivery রাখুন এবং ডেলিভারি চার্জ মিলিয়ে দিন।", "Use cash on delivery for our products and set the same delivery charge."],
    ],
    code: true,
  },
  {
    id: "shopify",
    name: ["Shopify", "Shopify"],
    answer: ["হ্যাঁ, তবে ডেভেলপারকে একটি Custom app ও একটি ছোট সার্ভার বানাতে হবে।", "Yes, but a developer has to make a custom app and a small server."],
    owner: [KEYS, SEND, ["Shopify-তে Cash on delivery চালু করুন।", "Turn on cash on delivery in Shopify."]],
    developer: [
      ["ResellerBrain-এর Key সার্ভারে রাখুন। থিমের Liquid বা JavaScript-এ কখনও নয়।", "Keep the ResellerBrain keys on the server, never in the theme's Liquid or JavaScript."],
      ["Shopify Admin API দিয়ে প্রোডাক্ট তৈরি করুন এবং আমাদের id metafield-এ রাখুন।", "Create the products with the Shopify Admin API and save our ids in metafields."],
      ["Shopify-এর নতুন অর্ডারের webhook সার্ভারে নিন, যাচাই করুন, তারপর /orders/create-এ পাঠান।", "Receive Shopify's new order webhook on the server, check it, then send the order to /orders/create."],
      ["নির্দিষ্ট সময় পরপর দাম ও স্টক আপডেট করুন।", "Refresh prices and stock on a schedule."],
    ],
  },
  {
    id: "builder",
    name: ["Wix বা অন্য ওয়েবসাইট বিল্ডার", "Wix or another website builder"],
    answer: ["নির্ভর করে। বিল্ডারে সার্ভার কোড চালানো গেলে হবে, না হলে আলাদা ছোট সার্ভার লাগবে।", "It depends. It works if the builder can run server code. If not, you need a small separate server."],
    owner: [["বিল্ডারের সাপোর্টকে জিজ্ঞেস করুন: “আমি কি সার্ভার থেকে বাইরের API-তে রিকোয়েস্ট পাঠাতে পারি?”", "Ask the builder's support: “Can I send requests to an outside API from the server?”"], KEYS, SEND],
    developer: [
      ["Key বিল্ডারের গোপন সেটিংসে (secrets) রাখুন, পেজের কোডে নয়।", "Keep the keys in the builder's secret settings, not in the page code."],
      ["সার্ভার কোড চালানো না গেলে মাঝখানে একটি ছোট সার্ভার বানান।", "If it can not run server code, put a small server in between."],
      ["তারপর নিচের গাইড অনুযায়ী প্রোডাক্ট, অর্ডার ও স্ট্যাটাস যোগ করুন।", "Then add products, orders and status as described in the guide below."],
    ],
  },
  {
    id: "static",
    name: ["শুধু HTML / React, সার্ভার নেই", "Only HTML or React, no server"],
    answer: ["সরাসরি নয়। আগে একটি ছোট সার্ভার লাগবে, কারণ ব্রাউজারে Key রাখলে যে কেউ তা দেখতে পাবে।", "Not directly. It needs a small server first, because anyone can read keys that are in the browser."],
    owner: [KEYS, SEND],
    developer: [
      ["একটি ছোট সার্ভার বা serverless function বানান এবং Key সেখানে রাখুন।", "Make a small server or a serverless function and keep the keys there."],
      ["ওয়েবসাইট শুধু আপনার সার্ভারের সাথে কথা বলবে, আর সার্ভার কথা বলবে ResellerBrain-এর সাথে।", "The website talks only to your server, and the server talks to ResellerBrain."],
      ["দাম ও মোট টাকা সার্ভারে হিসাব করুন। ব্রাউজার থেকে আসা দাম বিশ্বাস করবেন না।", "Work out prices and totals on the server. Do not trust a price that comes from the browser."],
      ["admin_price কখনও ব্রাউজারে পাঠাবেন না।", "Never send admin_price to the browser."],
    ],
  },
  {
    id: "none",
    name: ["এখনও ওয়েবসাইট নেই", "I have no website yet"],
    answer: ["ResellerBrain থেকেই ওয়েবসাইট নিতে পারেন। তখন আলাদা ডেভেলপার লাগবে না।", "You can get a website from ResellerBrain. Then you do not need your own developer."],
    owner: [["ResellerBrain-এ লগইন করে Get Ecommerce Website পেজটি দেখুন।", "Sign in to ResellerBrain and open the Get Ecommerce Website page."], ["পেজের নিচের নম্বরে আমাদের সাথে কথা বলুন।", "Talk to us at the number on this page."]],
    developer: [],
  },
];

export const MIXED = [
  ["আপনার নিজের প্রোডাক্ট আগের মতোই থাকবে। আমাদের কাছে শুধু ResellerBrain-এর প্রোডাক্টের অর্ডার পাঠাবেন।", "Your own products stay as they are. Send us only the ResellerBrain products of an order."],
  ["একজন কাস্টমার দুই রকম প্রোডাক্ট একসাথে কিনলে দুটি পার্সেল ও দুটি ডেলিভারি চার্জ হবে। এটি চেকআউটে আগেই জানান।", "If a customer buys both kinds together, there are two parcels and two delivery charges. Say so at checkout."],
  ["আমাদের প্রোডাক্টে শুধু Cash on delivery রাখুন। অনলাইনে টাকা নিলে কুরিয়ার আবার টাকা চাইবে।", "Use only cash on delivery for our products. If you take the money online, the courier will ask for it again."],
];

export const WORDS = [
  ["API", ["দুটি ওয়েবসাইটের কথা বলার রাস্তা।", "The way two websites talk to each other."]],
  ["API Key", ["আপনার স্টোরের পরিচয়, ইউজারনেমের মতো।", "It says which store you are, like a username."]],
  ["API Secret", ["আপনার স্টোরের পাসওয়ার্ড। কাউকে দেখাবেন না।", "The password of your store. Keep it private."]],
  ["Server", ["ওয়েবসাইটের পেছনের কম্পিউটার, যা কাস্টমার দেখতে পান না। Key এখানেই থাকে।", "The computer behind the website that customers do not see. The keys stay there."]],
  ["Webhook", ["কিছু বদলালে ResellerBrain আপনার ওয়েবসাইটকে নিজে থেকে খবর পাঠায়।", "ResellerBrain tells your website by itself when something changes."]],
  ["Sync", ["দাম ও স্টক দুই জায়গায় এক রাখা।", "Keeping prices and stock the same in both places."]],
  ["admin_price", ["আপনার কেনা দাম (পাইকারি)। কাস্টমারকে দেখাবেন না।", "Your buying price (wholesale). Do not show it to customers."]],
  ["COD", ["ক্যাশ অন ডেলিভারি: কাস্টমার পার্সেল পেয়ে টাকা দেন।", "Cash on delivery: the customer pays when the parcel arrives."]],
];

export const FAQ = [
  { group: ["শুরু করার আগে", "Before you start"], items: [
    [["আমার ওয়েবসাইট অন্য কেউ বানিয়েছে। কানেক্ট করা যাবে?", "Someone else built my website. Can I connect it?"], ["হ্যাঁ। ওয়েবসাইট কে বানিয়েছে তাতে সমস্যা নেই। শুধু সার্ভার থেকে রিকোয়েস্ট পাঠানোর ব্যবস্থা থাকতে হবে।", "Yes. It does not matter who built it. It only needs a server that can send requests."]],
    [["আমি কোডিং জানি না। নিজে করতে পারব?", "I can not code. Can I do it myself?"], ["Key তৈরি করতে পারবেন, কিন্তু কানেক্ট করতে একজন ডেভেলপার লাগবে। তাঁকে এই পেজের লিংক দিন।", "You can make the keys, but a developer has to connect them. Send them the link of this page."]],
    [["WordPress বা Shopify-এর রেডিমেড প্লাগইন আছে?", "Is there a ready plugin for WordPress or Shopify?"], ["এখনও নেই। ডেভেলপার এই গাইড দেখে নিজেই যোগ করবেন।", "Not yet. A developer adds the connection with this guide."]],
    [["আমার দুটি ওয়েবসাইট আছে। দুটিই কানেক্ট করা যাবে?", "I have two websites. Can I connect both?"], ["এক অ্যাকাউন্টে এক সেট Key ও একটি Webhook ঠিকানা। একই Key দুই সার্ভারে ব্যবহার করা যায়, তবে অর্ডার নম্বর আলাদা হতে হবে (যেমন A-1001 ও B-1001)।", "One account has one set of keys and one webhook address. Both servers can use the same keys, but their order numbers must differ (for example A-1001 and B-1001)."]],
  ] },
  { group: ["প্রোডাক্ট ও দাম", "Products and prices"], items: [
    [["আমি কি নিজের দামে বিক্রি করতে পারি?", "Can I sell at my own price?"], ["হ্যাঁ, তবে admin_price-এর নিচে নয়। দামের মধ্যে ১% COD চার্জও উঠতে হবে।", "Yes, but not below admin_price. The price must also cover the 1% COD charge."]],
    [["সব প্রোডাক্ট নিতে হবে?", "Do I have to take all products?"], ["না। যেগুলো বিক্রি করতে চান শুধু সেগুলো আনুন।", "No. Import only the ones you want to sell."]],
    [["স্টক শেষ হলে কী হবে?", "What if a product is sold out?"], ["অর্ডারটি নেওয়া হবে না এবং কারণ জানানো হবে। তাই স্টক নিয়মিত আপডেট করুন।", "The order is refused and the answer says why. So refresh the stock regularly."]],
  ] },
  { group: ["অর্ডার ও ডেলিভারি", "Orders and delivery"], items: [
    [["কাস্টমার অনলাইনে টাকা দিলে কী হবে?", "What if the customer pays online?"], ["আমাদের প্রোডাক্টে অনলাইন পেমেন্ট বন্ধ রাখুন। কুরিয়ার সবসময় পুরো টাকা নেয়, তাই কাস্টমারকে দুবার টাকা দিতে হবে।", "Turn online payment off for our products. The courier always collects the full amount, so the customer would pay twice."]],
    [["ডেলিভারি চার্জ কত?", "How much is the delivery charge?"], ["ঢাকায় ৳৭০, ঢাকার বাইরে ৳১৩০। জেলার নাম ইংরেজিতে (Dhaka) পাঠাতে হবে, না হলে ৳১৩০ ধরা হবে।", "৳70 in Dhaka and ৳130 elsewhere. Send the district in English (Dhaka), or ৳130 is used."]],
    [["অগ্রিম টাকা লাগবে?", "Is a deposit needed?"], ["আপনার ৫টি অর্ডার সম্পন্ন হওয়া পর্যন্ত প্রতি অর্ডারে ডেলিভারি চার্জের সমান ডিপোজিট লাগে। এটি আপনার টাকা, কাস্টমারের বাড়তি খরচ নয়।", "Until you have 5 completed orders, each order needs a deposit equal to its delivery charge. It is your money, not an extra cost for the customer."]],
    [["অর্ডার বাতিল বা বদলাতে চাইলে?", "How do I cancel or change an order?"], ["API দিয়ে করা যায় না। দ্রুত ResellerBrain-এর সাথে যোগাযোগ করুন।", "This is not possible through the API. Contact ResellerBrain quickly."]],
    [["একই অর্ডার দুবার গেলে?", "What if the same order is sent twice?"], ["একই external_order_id হলে দ্বিতীয় অর্ডার তৈরি হয় না।", "With the same external_order_id, no second order is made."]],
  ] },
  { group: ["সমস্যা ও নিরাপত্তা", "Problems and safety"], items: [
    [["ওয়েবসাইটের অর্ডার ResellerBrain-এ দেখা যাচ্ছে না। কেন?", "An order from my website is not in ResellerBrain. Why?"], ["ডেভেলপারকে API-এর উত্তর (message) দেখতে বলুন। সাধারণ কারণ: ভুল Key, স্টক নেই, দাম কম, বা ফোন/ঠিকানা নেই।", "Ask the developer to read the message in the API's answer. Common reasons: a wrong key, no stock, a price too low, or no phone or address."]],
    [["আগে কাজ করত, এখন হঠাৎ বন্ধ। কী করব?", "It worked before and suddenly stopped. What now?"], ["My Website পেজে সংযোগ চালু আছে কি না দেখুন। নতুন Secret তৈরি করলে সার্ভারেও বদলাতে হবে। তারপরও না হলে আমাদের জানান।", "Check that the connection is on in My Website. After making a new Secret, change it on the server too. If it still fails, tell us."]],
    [["Secret অন্য কেউ জেনে গেলে?", "What if someone else sees my Secret?"], ["সাথে সাথে My Website পেজে নতুন Secret তৈরি করুন। পুরোনোটি তখনই বন্ধ হয়ে যাবে। ডেভেলপার বদলালেও এটি করুন।", "Make a new one on the My Website page at once. The old one stops immediately. Do this too when you change developers."]],
    [["পরীক্ষা করার জন্য টেস্ট মোড আছে?", "Is there a test mode?"], ["না, প্রতিটি অর্ডার আসল। টেস্ট অর্ডার দেওয়ার আগে আমাদের জানান, যাতে সেটি বাতিল করা যায়।", "No, every order is real. Tell us before you send a test order, so it can be cancelled."]],
  ] },
];

export const WOOCOMMERCE_CODE = `<?php
/* Plugin Name: ResellerBrain Orders
   In wp-config.php: define('RB_API_KEY', '...'); define('RB_API_SECRET', '...');
   A starting point: test it on a copy of your shop first. */
if (!defined('ABSPATH')) exit;

add_action('woocommerce_order_status_processing', 'rb_send_order');

function rb_send_order($order_id) {
    $order = wc_get_order($order_id);
    if (!$order || $order->get_meta('_rb_order_number')) return; // already sent

    $items = [];
    foreach ($order->get_items() as $item) {
        $product = $item->get_product(); // the variation, if one was chosen
        if (!$product) continue;
        $rb_id = $product->get_meta('_rb_product_id');
        if (!$rb_id) continue; // your own product: not sent to ResellerBrain
        $line = [
            'product_id' => (int) $rb_id,
            'quantity' => (int) $item->get_quantity(),
            'selling_price' => round((float) $item->get_total() / $item->get_quantity(), 2),
        ];
        $variant = $product->get_meta('_rb_variant_id');
        if ($variant) $line['attribute_id'] = (int) $variant;
        $items[] = $line;
    }
    if (!$items) return;

    if ($order->get_payment_method() !== 'cod') {
        $order->add_order_note('Not sent to ResellerBrain: only cash on delivery is possible.');
        return;
    }

    // WooCommerce saves the district as a code such as BD-13. ResellerBrain needs the name, and Dhaka in English.
    $code = $order->get_shipping_state() ?: $order->get_billing_state();
    $districts = WC()->countries->get_states('BD') ?: [];
    $address = $order->get_shipping_address_1()
        ? [$order->get_shipping_address_1(), $order->get_shipping_address_2(), $order->get_shipping_city()]
        : [$order->get_billing_address_1(), $order->get_billing_address_2(), $order->get_billing_city()];

    $response = wp_remote_post('${PARTNER_API_URL}/orders/create', [
        'timeout' => 20,
        'headers' => [
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
            'X-RB-API-KEY' => RB_API_KEY,
            'X-RB-API-SECRET' => RB_API_SECRET,
        ],
        'body' => wp_json_encode([
            'external_order_id' => 'WC-' . $order->get_id(),
            'customer_name' => trim($order->get_shipping_first_name() . ' ' . $order->get_shipping_last_name()) ?: $order->get_formatted_billing_full_name(),
            'customer_phone' => $order->get_billing_phone(),
            'shipping_address' => implode(', ', array_filter($address)),
            'district' => $code === 'BD-13' ? 'Dhaka' : ($districts[$code] ?? $code),
            'items' => $items,
        ]),
    ]);

    $status = (int) wp_remote_retrieve_response_code($response);
    $answer = json_decode(wp_remote_retrieve_body($response), true);
    $number = $status === 201 ? $answer['data']['order_number'] : ($status === 409 ? $answer['errors']['order_number'] : null);

    if ($number) {
        $order->update_meta_data('_rb_order_number', $number);
        $order->save();
        $order->add_order_note("Sent to ResellerBrain: $number");
    } else {
        $order->add_order_note('ResellerBrain did not take the order: ' . ($answer['message'] ?? 'no answer. Please send it again.'));
    }
}`;
