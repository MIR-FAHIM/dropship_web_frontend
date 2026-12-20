import { useEffect } from "react";
import PropTypes from "prop-types";
import { DEFAULT_SEO, seoForPath } from "./seoData.js";
import { applySeo } from "./applySeo.js";

/**
 * Title, description, social preview and schema.org data for a public page.
 *
 *   <Seo path="/about-us" />            // static page from seoData.js PAGES
 *   <Seo {...productSeo(product)} />    // any page with its own data
 *
 * When the page closes the index.html defaults come back.
 */
export default function Seo({ path, ready = true, ...overrides }) {
  const key = JSON.stringify([path, overrides]);

  useEffect(() => {
    if (!ready) return undefined;
    const base = seoForPath(path) ?? {};
    applySeo({ ...base, ...overrides, path: overrides.path ?? base.path ?? path });
    return () => applySeo(DEFAULT_SEO);
    // `key` covers path and overrides.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);

  return null;
}

Seo.propTypes = {
  path: PropTypes.string,
  ready: PropTypes.bool,
  title: PropTypes.string,
  description: PropTypes.string,
  image: PropTypes.string,
  index: PropTypes.bool,
  canonical: PropTypes.string,
  jsonLd: PropTypes.array,
  type: PropTypes.string,
  lang: PropTypes.string,
};
