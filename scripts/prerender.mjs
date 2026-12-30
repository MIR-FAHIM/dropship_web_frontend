// After `vite build`: makes the public pages readable for search engines and
// AI assistants (GEO). Runs as part of `npm run build`.
//
//   dist/robots.txt         who may crawl what (AI crawlers welcome, panels blocked)
//   dist/sitemap.xml        every public page + public product pages
//   dist/llms.txt           short plain-text guide to ResellerBrain for AI tools
//   dist/llms-full.txt      the same with the full FAQ and product list
//   dist/prerendered/*.html each public page as ready-made HTML. public/.htaccess
//                           serves these for /, /about-us, /products-detail-home/494 …
//                           so crawlers that do not run JavaScript still see the
//                           page. React takes over as usual in a browser.
//
// The pages are rendered in a headless Chrome/Edge already on the machine (or
// CHROME_PATH). Without one, each page still gets its own title, meta and
// schema tags, just not the rendered body. Nothing here ever fails the build.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  API_BASE,
  HOME_FAQ,
  PAGES,
  PRIVATE_PREFIXES,
  SITE,
  absoluteUrl,
  injectHead,
  plainText,
  productPath,
  productSeo,
} from "../src/seo/seoData.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const outDir = path.join(dist, "prerendered");
const log = (...args) => console.log("[seo]", ...args);
const warn = (...args) => console.warn("[seo] warning:", ...args);

/* ------------------------------------------------------------------ data */

async function fetchJson(url, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** The products shown publicly on the home page (same list the site uses). */
async function loadProducts() {
  const products = [];
  try {
    for (let pageNo = 1; pageNo <= 10; pageNo += 1) {
      const json = await fetchJson(`${API_BASE}/products/list-home-product?page=${pageNo}&per_page=100`);
      const pageData = json?.data;
      products.push(...(pageData?.data ?? []));
      if (!pageData || pageNo >= (pageData.last_page ?? 1)) break;
    }
  } catch (error) {
    warn(`could not load products (${error.message}); product pages skipped this build.`);
  }
  return products.filter((p) => p?.id && p?.name);
}

const staticPages = Object.values(PAGES);
const indexable = staticPages.filter((p) => p.index && p.sitemap);
const today = new Date().toISOString().slice(0, 10);
const isoDate = (value) => {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : today;
};
const xml = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ------------------------------------------------- robots / sitemap / llms */

function robotsTxt() {
  // AI assistants and their search crawlers are named so it is explicit that
  // they are welcome; everyone is kept out of the signed-in panels.
  const aiBots = [
    "GPTBot", "OAI-SearchBot", "ChatGPT-User",
    "ClaudeBot", "Claude-User", "Claude-SearchBot",
    "PerplexityBot", "Perplexity-User",
    "Google-Extended", "Applebot", "Applebot-Extended",
    "Bingbot", "meta-externalagent", "CCBot",
  ];
  const disallow = PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`).join("\n");
  return [
    "# ResellerBrain — https://resellerbrain.com",
    "# Public pages are open to search engines and AI assistants.",
    "# Plain-text summary for AI tools: https://resellerbrain.com/llms.txt",
    "",
    "User-agent: *",
    "Allow: /",
    disallow,
    "",
    ...aiBots.flatMap((bot) => [`User-agent: ${bot}`, "Allow: /", disallow, ""]),
    `Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    "",
  ].join("\n");
}

function sitemapXml(products) {
  const urls = [
    ...indexable.map((p) => ({
      loc: absoluteUrl(p.path),
      lastmod: today,
      changefreq: p.sitemap.changefreq,
      priority: p.sitemap.priority,
    })),
    ...products.map((p) => ({
      loc: absoluteUrl(productPath(p)),
      lastmod: isoDate(p.updated_at),
      changefreq: "weekly",
      priority: 0.6,
      image: productSeo(p).image,
      title: p.name,
    })),
  ];
  const body = urls
    .map((u) =>
      [
        "  <url>",
        `    <loc>${xml(u.loc)}</loc>`,
        `    <lastmod>${u.lastmod}</lastmod>`,
        `    <changefreq>${u.changefreq}</changefreq>`,
        `    <priority>${Number(u.priority).toFixed(1)}</priority>`,
        u.image
          ? `    <image:image><image:loc>${xml(u.image)}</image:loc><image:title>${xml(u.title)}</image:title></image:image>`
          : null,
        "  </url>",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`;
}

function llmsTxt(products, full = false) {
  const link = (p) => `- [${p.title}](${absoluteUrl(p.path)}): ${p.description}`;
  const main = ["/", "/about-us", "/register", "/take-care", "/passive-income"].map((p) => PAGES[p]);
  const partners = ["/vendor", "/vendor-register", "/partner", "/partner/register"].map((p) => PAGES[p]);
  const legal = ["/terms-and-conditions", "/supplier-terms-and-conditions", "/privacy-policy", "/data-deletion"].map((p) => PAGES[p]);

  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    SITE.descriptionBn,
    "",
    "## Key facts",
    "",
    "- Country: Bangladesh (nationwide delivery to all 64 districts, cash on delivery everywhere).",
    "- Who it is for: resellers / dropshippers who sell online (Facebook, Instagram, TikTok, WhatsApp) without buying stock; suppliers (vendors) who want a reseller network; marketers who bring in dropshippers.",
    "- Cost to join as a reseller: free registration, no stock to buy.",
    "- How it works: pick a verified product → post it at your own price → submit the customer's order in the ResellerBrain panel → ResellerBrain packs, ships and collects cash on delivery → your profit is added to your balance after delivery.",
    "- Delivery charge: ৳70 inside the supplier's district (usually Dhaka), ৳130 outside; one charge for several products to the same address.",
    "- New resellers pay the delivery charge in advance until 5 orders are delivered; after that no advance is needed.",
    "- Profit: added to the balance the night the order is delivered; withdraw to bKash or Nagad, usually paid within 1 hour.",
    "- Marketer partners earn 15–20% of the admin profit on every successful order of the dropshippers they bring in.",
    `- Contact: ${SITE.phone} (WhatsApp), ${SITE.email}, ${SITE.address.streetAddress}, ${SITE.address.addressLocality}-${SITE.address.postalCode}.`,
    `- Social: ${SITE.sameAs.join(", ")}`,
    "",
    "## Main pages",
    "",
    ...main.map(link),
    "",
    "## Suppliers and marketers",
    "",
    ...partners.map(link),
    "",
  ];

  if (full) {
    lines.push("## Frequently asked questions (বাংলা)", "");
    for (const { q, a } of HOME_FAQ) lines.push(`### ${q}`, "", a, "");
  } else {
    lines.push("## FAQ", "", `- [সাধারণ জিজ্ঞাসা / FAQ](${absoluteUrl("/")}#faq): delivery charge, advance, profit payout, COD, how to start.`, "");
  }

  if (products.length) {
    lines.push("## Products resellers can sell (sample)", "");
    const list = full ? products : products.slice(0, 20);
    for (const p of list) {
      const seo = productSeo(p);
      const extra = full ? ` — ${plainText(p.description).replace(/\s+/g, " ").slice(0, 300)}` : "";
      lines.push(`- [${p.name}](${absoluteUrl(seo.path)})${p.category?.name ? ` (${p.category.name})` : ""}${extra}`);
    }
    lines.push("");
  }

  lines.push("## Policies", "", ...legal.map(link), "");
  if (!full) lines.push("## Optional", "", `- [Full text for AI tools](${absoluteUrl("/llms-full.txt")}): every FAQ answer and the full product list.`, "");
  return lines.join("\n");
}

/* --------------------------------------------------------------- rendering */

const outFile = (route) =>
  route === "/" ? path.join(outDir, "index.html") : path.join(outDir, `${route.replace(/^\/+|\/+$/g, "")}.html`);

async function writePage(route, html) {
  const file = outFile(route);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html, "utf8");
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  return candidates.find((p) => p && existsSync(p)) ?? null;
}

/** Saves each page with only its head tags (no browser available). */
async function writeHeadOnly(routes, shell) {
  for (const { route, meta } of routes) await writePage(route, injectHead(shell, meta));
}

async function renderWithBrowser(routes, shell, productsById) {
  const executablePath = findBrowser();
  if (process.env.SKIP_PRERENDER === "1" || !executablePath) {
    warn(executablePath ? "SKIP_PRERENDER=1" : "no Chrome/Edge found (set CHROME_PATH)", "— saving pages with head tags only.");
    await writeHeadOnly(routes, shell);
    return { rendered: 0, headOnly: routes.length };
  }

  let puppeteer;
  let vite;
  try {
    puppeteer = (await import("puppeteer-core")).default;
    vite = await import("vite");
  } catch (error) {
    warn(`puppeteer-core not installed (${error.message}) — saving pages with head tags only.`);
    await writeHeadOnly(routes, shell);
    return { rendered: 0, headOnly: routes.length };
  }

  // Serve dist/ the way production does (unknown paths → index.html).
  const server = await vite.preview({
    root,
    logLevel: "silent",
    preview: { port: 4321, strictPort: false, open: false },
  });
  const origin = (server.resolvedUrls?.local?.[0] ?? "http://localhost:4321/").replace(/\/$/, "");
  const apiHost = new URL(API_BASE).host;
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--lang=bn-BD"],
  });

  let rendered = 0;
  let headOnly = 0;
  try {
    for (const { route, meta } of routes) {
      const tab = await browser.newPage();
      try {
        await tab.setViewport({ width: 1280, height: 900 });
        await tab.setRequestInterception(true);
        tab.on("request", (req) => {
          const url = new URL(req.url());
          // No analytics/pixels, and nothing written to the API during the build.
          if (/facebook\.(net|com)|google-analytics|googletagmanager|doubleclick|hotjar|clarity\.ms/.test(url.host)) return req.abort();
          if (url.host === apiHost && req.method() !== "GET") return req.abort();
          // Product details would log a product click; answer from the public list instead.
          const details = url.host === apiHost && url.pathname.match(/\/products\/details\/(\d+)$/);
          if (details) {
            const product = productsById.get(Number(details[1]));
            if (product) {
              return req.respond({
                status: 200,
                contentType: "application/json",
                headers: { "Access-Control-Allow-Origin": "*" },
                body: JSON.stringify({ status: "success", message: "Product fetched successfully", data: product }),
              });
            }
          }
          return req.continue();
        });

        await tab.goto(`${origin}${route}`, { waitUntil: "networkidle0", timeout: 60000 });
        await tab.waitForFunction((p) => document.documentElement.getAttribute("data-seo-path") === p, { timeout: 20000 }, meta.path);
        await new Promise((r) => setTimeout(r, 300));

        const html = await tab.evaluate(() => {
          // Keep only the app's own entry script; drop anything added while running
          // (preload hints stay, they are harmless).
          document.querySelectorAll("script").forEach((s) => {
            const keep = s.type === "application/ld+json" || (s.type === "module" && /\/assets\//.test(s.src || ""));
            if (!keep) s.remove();
          });
          document.querySelectorAll("iframe, [data-sonner-toaster], .Toastify").forEach((el) => el.remove());
          return `<!DOCTYPE html>\n${document.documentElement.outerHTML}`;
        });
        if (!html.includes('id="root"') || html.length < 2000) throw new Error("page looked empty");
        await writePage(route, html.replaceAll(origin, SITE.url));
        rendered += 1;
      } catch (error) {
        warn(`${route}: ${error.message} — saved with head tags only.`);
        await writePage(route, injectHead(shell, meta));
        headOnly += 1;
      } finally {
        await tab.close().catch(() => {});
      }
    }
  } finally {
    await browser.close().catch(() => {});
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
  return { rendered, headOnly };
}

/* -------------------------------------------------------------------- main */

async function main() {
  const shellPath = path.join(dist, "index.html");
  if (!existsSync(shellPath)) {
    warn("dist/index.html not found — run vite build first.");
    return;
  }
  const shell = await fs.readFile(shellPath, "utf8");
  const products = await loadProducts();

  await fs.writeFile(path.join(dist, "robots.txt"), robotsTxt(), "utf8");
  await fs.writeFile(path.join(dist, "sitemap.xml"), sitemapXml(products), "utf8");
  await fs.writeFile(path.join(dist, "llms.txt"), llmsTxt(products), "utf8");
  await fs.writeFile(path.join(dist, "llms-full.txt"), llmsTxt(products, true), "utf8");
  log(`robots.txt, sitemap.xml (${indexable.length + products.length} URLs), llms.txt, llms-full.txt written.`);

  const routes = [
    ...staticPages.filter((p) => p.prerender).map((meta) => ({ route: meta.path, meta })),
    ...products.map((p) => ({ route: productPath(p), meta: productSeo(p) })),
  ];
  await fs.rm(outDir, { recursive: true, force: true });
  const productsById = new Map(products.map((p) => [Number(p.id), p]));
  const { rendered, headOnly } = await renderWithBrowser(routes, shell, productsById);
  log(`pre-rendered ${rendered} page(s)${headOnly ? `, ${headOnly} with head tags only` : ""} → dist/prerendered/`);
}

main().catch((error) => {
  // SEO extras must never break a deploy.
  warn(error?.stack || error?.message || String(error));
});
