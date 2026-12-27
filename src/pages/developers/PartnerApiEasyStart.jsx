import { useState } from "react";
import PropTypes from "prop-types";
import { SITE } from "../../seo/seoData.js";
import { Code, Section } from "./GuideParts";
import { FAQ, MIXED, STEPS, TEXT, WEBSITES, WOOCOMMERCE_CODE, WORDS } from "./partnerApiEasy";

/** For shop owners: how it works, steps for their kind of website, simple words, questions. t picks the language. */
export function EasyStart({ t }) {
  const [chosen, setChosen] = useState(WEBSITES[0].id);
  const site = WEBSITES.find((w) => w.id === chosen);
  const steps = (title, list) => list.length > 0 && (
    <div>
      <h4 className="font-bold text-gray-900">{t(title)}</h4>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5">{list.map((step) => <li key={step[1]}>{t(step)}</li>)}</ol>
    </div>
  );

  return (
    <>
      <Section id="how" title={t(TEXT.how)}>
        <ol className="grid gap-3 sm:grid-cols-2">
          {STEPS.map(([title, text], i) => (
            <li key={title[1]} className="flex gap-3 rounded-xl border border-gray-200 p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600 text-sm font-bold text-white">{i + 1}</span>
              <div><p className="font-bold text-gray-900">{t(title)}</p><p>{t(text)}</p></div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="website" title={t(TEXT.website)}>
        <p>{t(TEXT.websiteIntro)}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {WEBSITES.map((w) => (
            <button key={w.id} type="button" aria-pressed={w.id === chosen} onClick={() => setChosen(w.id)}
              className={`min-h-11 rounded-xl border px-4 py-2 text-left font-semibold ${w.id === chosen ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"}`}>
              {t(w.name)}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="space-y-4 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
          <h3 className="text-base font-bold text-gray-900">{t(site.name)}</h3>
          <p className="font-semibold text-gray-900">{t(site.answer)}</p>
          {steps(TEXT.owner, site.owner)}
          {steps(TEXT.developer, site.developer)}
        </div>
        {site.code && <Code label="WooCommerce: send an order">{WOOCOMMERCE_CODE}</Code>}
        <h3 className="text-base font-bold text-gray-900">{t(TEXT.mixed)}</h3>
        <ul className="list-disc space-y-1.5 pl-5">{MIXED.map((line) => <li key={line[1]}>{t(line)}</li>)}</ul>
      </Section>

      <Section id="words" title={t(TEXT.words)}>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {WORDS.map(([word, meaning]) => (
            <div key={word}><dt className="font-bold text-gray-900">{word}</dt><dd>{t(meaning)}</dd></div>
          ))}
        </dl>
      </Section>

      <Section id="faq" title={t(TEXT.faq)}>
        {FAQ.map(({ group, items }) => (
          <div key={group[1]} className="space-y-2">
            <h3 className="text-base font-bold text-gray-900">{t(group)}</h3>
            {items.map(([q, a]) => (
              <details key={q[1]} className="rounded-xl border border-gray-200 px-4 open:bg-gray-50">
                <summary className="cursor-pointer py-3 font-semibold text-gray-900">{t(q)}</summary>
                <p className="pb-4">{t(a)}</p>
              </details>
            ))}
          </div>
        ))}
        <p>
          {t(TEXT.help)}{" "}
          <a className="font-semibold text-blue-700 underline" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">{SITE.phone}</a>
        </p>
      </Section>
    </>
  );
}
EasyStart.propTypes = { t: PropTypes.func.isRequired };

export default EasyStart;
