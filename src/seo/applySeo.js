import { headTags } from "./seoData.js";

// Every tag this file manages carries data-seo, so the tags already in the HTML
// (index.html defaults or a pre-rendered page) are updated in place, never doubled.
function upsert(selector, create) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  return el;
}

export function applySeo(meta) {
  if (typeof document === "undefined") return;
  const tags = headTags(meta);

  document.title = tags.title;
  document.documentElement.lang = tags.lang;

  for (const [attr, key, value] of tags.meta) {
    const selector = `meta[${attr}="${key}"]`;
    if (value == null || value === "") {
      document.head.querySelectorAll(selector).forEach((el) => el.remove());
      continue;
    }
    const el = upsert(selector, () => {
      const m = document.createElement("meta");
      m.setAttribute(attr, key);
      return m;
    });
    el.setAttribute("content", String(value));
    el.setAttribute("data-seo", "");
  }

  if (tags.canonical) {
    const link = upsert('link[rel="canonical"]', () => {
      const l = document.createElement("link");
      l.rel = "canonical";
      return l;
    });
    link.href = tags.canonical;
    link.setAttribute("data-seo", "");
  } else {
    document.head.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
  }

  const ldSelector = 'script[type="application/ld+json"][data-seo]';
  if (tags.jsonLd) {
    const script = upsert(ldSelector, () => {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.setAttribute("data-seo", "");
      return s;
    });
    script.textContent = tags.jsonLd;
  } else {
    document.head.querySelectorAll(ldSelector).forEach((el) => el.remove());
  }

  // The build script waits for this before saving a page (scripts/prerender.mjs).
  if (meta?.path) document.documentElement.setAttribute("data-seo-path", meta.path);
  else document.documentElement.removeAttribute("data-seo-path");
}
