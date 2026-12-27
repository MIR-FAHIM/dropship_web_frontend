import { useState } from "react";
import PropTypes from "prop-types";
import { Check, Copy } from "lucide-react";

/** Dark box with an example and a copy button. */
export function Code({ children, label }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false); // no clipboard access: the text can still be selected
    }
  };

  return (
    <div className="overflow-hidden rounded-xl bg-gray-900">
      <div className="flex items-center justify-between border-b border-gray-700 py-1 pl-4 pr-2 text-xs text-gray-300">
        <span>{label}</span>
        <button type="button" onClick={copy} aria-label={`Copy: ${label}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 font-semibold text-gray-200 hover:bg-gray-700">
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre tabIndex={0} aria-label={label} className="max-h-[28rem] overflow-auto p-4 text-xs leading-relaxed text-gray-100"><code>{children}</code></pre>
    </div>
  );
}
Code.propTypes = { children: PropTypes.string.isRequired, label: PropTypes.string.isRequired };

/** White card that the menu links to. */
export function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-6 space-y-4 rounded-2xl border border-gray-200 bg-white p-5 text-sm leading-relaxed text-gray-700 shadow-sm sm:p-7">
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}
Section.propTypes = { id: PropTypes.string.isRequired, title: PropTypes.string.isRequired, children: PropTypes.node };
