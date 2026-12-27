// Examples of the public guide /developers/partner-api. They follow PartnerApiController and
// PartnerWebhookService in the API repo: when an answer changes there, change it here too.
import { baseUrl } from "../../../config";

export const PARTNER_API_URL = `${baseUrl}/api/partner/v1`;

const json = (value) => JSON.stringify(value, null, 2);

const PRODUCT = {
  id: 494,
  available: true,
  name: "Rice Cooker 1.8L",
  slug: "rice-cooker-18l",
  sku: "p494v63",
  admin_price: 750,
  suggested_price: 975,
  max_resell_price: 1125,
  current_stock: 20,
  in_stock: true,
  min_qty: 1,
  weight: 1.5,
  primary_image_url: "https://.../cooker.jpg",
  gallery_images: ["https://.../cooker.jpg", "https://.../cooker-2.jpg"],
  description: "<p>...</p>",
  category: { id: 12, name: "Kitchen", slug: "kitchen" },
  variants: [{ id: 881, attribute_id: 3, attribute: "Color", value: "Red", color_code: "#ff0000", stock: 8, is_active: true }],
  updated_at: "2026-12-27T06:00:00+00:00",
};

export const EXAMPLES = {
  curl: `curl "${PARTNER_API_URL}/auth/verify" \\
  -H "Accept: application/json" \\
  -H "X-RB-API-KEY: rb_live_pk_..." \\
  -H "X-RB-API-SECRET: rb_live_sk_..."`,

  verify: json({
    status: "success",
    message: "Partner authenticated successfully",
    data: {
      store: {
        id: 7, store_name: "My Shop", store_domain: "myshop.com", store_url: "https://myshop.com", is_active: true,
        webhook_url: "https://myshop.com/webhooks/resellerbrain", last_sync_at: "2026-12-27T06:00:00+00:00",
      },
      dropshipper: { id: 120, name: "...", email: "...", phone: "...", balance: 500, available_balance: 500, banned: false },
    },
  }),

  categories: json({
    status: "success",
    message: "Categories fetched successfully",
    data: [{ id: 12, parent_id: 0, level: 0, order_level: 1, name: "Kitchen", slug: "kitchen", icon: null, banner: null }],
  }),

  products: json({
    status: "success",
    message: "Products retrieved successfully",
    data: { current_page: 1, per_page: 24, total: 310, last_page: 13, products: [PRODUCT] },
  }),

  productIds: json({
    status: "success",
    message: "Products retrieved successfully",
    data: { products: ["... same product fields as above ..."], unavailable_ids: [501] },
  }),

  orderRequest: json({
    external_order_id: "WEB-1001",
    customer_name: "Rahim Uddin",
    customer_phone: "01700000000",
    shipping_address: "House 1, Road 2, Jashore Sadar",
    district: "Jashore",
    note: "Call before delivery",
    pay_advance_from_wallet: false,
    items: [{ product_id: 494, quantity: 1, selling_price: 1000, attribute_id: 881 }],
  }),

  orderAnswer: json({
    status: "success",
    message: "Order received and successfully queued for fulfillment in ResellerBrain",
    data: {
      order_number: "ORD-P7-20261227-AB12C",
      external_order_id: "WEB-1001",
      status: "Pending",
      customer_name: "Rahim Uddin",
      delivery_charge: 130,
      total_cod: 1130,
      cod_fee: 11.3,
      reseller_profit: 238.7,
      advance_required: true,
      advance_amount: 130,
      advance_status: "pending",
      items_count: 1,
      created_at: "2026-12-27T06:00:00+00:00",
    },
  }),

  orderDuplicate: json({
    status: "failed",
    message: "Order with external_order_id [WEB-1001] was already received.",
    errors: { order_number: "ORD-P7-20261227-AB12C", status: "Pending" },
  }),

  orderStatus: json({
    status: "success",
    message: "Order status retrieved successfully",
    data: {
      order_number: "ORD-P7-20261227-AB12C",
      status_id: 1,
      status_name: "Pending",
      status_type: "pending",
      payment_status: "unpaid",
      customer_name: "Rahim Uddin",
      customer_phone: "01700000000",
      subtotal: 1000,
      shipping_fee: 130,
      total: 1130,
      reseller_profit: 238.7,
      courier: null,
      items_count: 1,
      created_at: "2026-12-27T06:00:00+00:00",
      updated_at: "2026-12-27T06:00:00+00:00",
    },
  }),

  webhookOrder: json({
    event: "order.status_changed",
    timestamp: "2026-12-27T09:30:00+00:00",
    store_id: 7,
    data: {
      order_number: "ORD-P7-20261227-AB12C",
      external_order_id: "WEB-1001",
      status_id: 10,
      status_name: "Delivered",
      status_type: "delivered",
      payment_status: "unpaid",
      updated_at: "2026-12-27T09:30:00+00:00",
    },
  }),

  webhookProduct: json({
    event: "product.updated",
    timestamp: "2026-12-27T09:30:00+00:00",
    store_id: 7,
    data: { product_id: 494, available: true, updated_at: "2026-12-27T09:30:00+00:00" },
  }),

  verifyPhp: `<?php
$body = file_get_contents('php://input'); // the raw body, before json_decode
$sent = $_SERVER['HTTP_X_RB_SIGNATURE'] ?? '';
$ours = hash_hmac('sha256', $body, getenv('RB_WEBHOOK_SECRET'));

if (!hash_equals($ours, $sent)) {
    http_response_code(401);
    exit;
}

$event = json_decode($body, true);
http_response_code(200); // answer within 5 seconds, do slow work later`,

  verifyNode: `import crypto from "node:crypto";
import express from "express";

const app = express();

app.post("/webhooks/resellerbrain", express.raw({ type: "application/json" }), (req, res) => {
  const ours = crypto.createHmac("sha256", process.env.RB_WEBHOOK_SECRET).update(req.body).digest();
  const sent = Buffer.from(req.get("X-RB-Signature") || "", "hex");
  if (sent.length !== ours.length || !crypto.timingSafeEqual(sent, ours)) return res.sendStatus(401);

  const event = JSON.parse(req.body);
  res.sendStatus(200); // answer within 5 seconds, do slow work later
});`,

  sendPhp: `<?php
$ch = curl_init('${PARTNER_API_URL}/orders/create');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 20,
    CURLOPT_HTTPHEADER => [
        'Accept: application/json',
        'Content-Type: application/json',
        'X-RB-API-KEY: ' . getenv('RB_API_KEY'),
        'X-RB-API-SECRET: ' . getenv('RB_API_SECRET'),
    ],
    CURLOPT_POSTFIELDS => json_encode($order), // the body shown above
]);
$answer = json_decode(curl_exec($ch), true);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if ($code === 201) {
    $number = $answer['data']['order_number'];
} elseif ($code === 409) {
    $number = $answer['errors']['order_number']; // already received: not an error
} else {
    error_log('ResellerBrain: ' . ($answer['message'] ?? "HTTP $code"));
}`,

  sendNode: `const response = await fetch("${PARTNER_API_URL}/orders/create", {
  method: "POST",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-RB-API-KEY": process.env.RB_API_KEY,
    "X-RB-API-SECRET": process.env.RB_API_SECRET,
  },
  body: JSON.stringify(order), // the body shown above
});
const answer = await response.json();

let number;
if (response.status === 201) number = answer.data.order_number;
else if (response.status === 409) number = answer.errors.order_number; // already received: not an error
else console.error("ResellerBrain:", answer.message, answer.errors);`,
};
