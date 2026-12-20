import PropTypes from "prop-types";
import { ChevronDown, HelpCircle } from "lucide-react";
import { HOME_FAQ } from "../../seo/seoData.js";

// Visible FAQ. The same questions go out as FAQPage schema (seoData.js), so
// search engines and AI assistants can quote the answers. Uses <details> so
// the answers are in the HTML and open without JavaScript.
export default function FaqSection({ items = HOME_FAQ, title = "সাধারণ জিজ্ঞাসা", subtitle }) {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-blue-600 font-semibold text-sm uppercase tracking-widest">
            <HelpCircle className="w-4 h-4" aria-hidden="true" /> প্রশ্ন ও উত্তর
          </span>
          <h2 id="faq-heading" className="text-3xl sm:text-4xl font-black text-gray-900 mt-2 mb-3">{title}</h2>
          {subtitle && <p className="text-gray-500 max-w-xl mx-auto">{subtitle}</p>}
        </div>

        <div className="space-y-3">
          {items.map(({ q, a }, index) => (
            <details
              key={q}
              open={index === 0}
              className="group rounded-2xl border border-gray-200 bg-gray-50 open:bg-white open:shadow-md open:border-blue-200 transition-colors"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-bold text-gray-900 [&::-webkit-details-marker]:hidden">
                <h3 className="text-base sm:text-lg leading-snug">{q}</h3>
                <ChevronDown className="h-5 w-5 shrink-0 text-blue-600 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="px-5 pb-5 text-sm sm:text-base leading-relaxed text-gray-600">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

FaqSection.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({ q: PropTypes.string.isRequired, a: PropTypes.string.isRequired })),
  title: PropTypes.string,
  subtitle: PropTypes.string,
};
