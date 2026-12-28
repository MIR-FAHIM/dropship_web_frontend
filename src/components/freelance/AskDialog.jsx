/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { makeT } from "./freelanceData";

/**
 * A question before something important, in place of the browser's own pop-up: what will happen, and a reason when it is needed.
 *   const [ask, dialog] = useAsk("bn");
 *   const answer = await ask({ title, points: ["what happens"], reason: { label, required, quick: ["ready answers"] }, yes: "Yes, stop", danger: true });
 *   if (!answer) return;   // closed or "no"
 *   answer.reason          // the text, "" when none
 */
function AskDialog({ title, text, points, reason, yes, no, danger = false, lang = "en", onDone }) {
  const t = makeT(lang);
  const [value, setValue] = useState(reason?.value || "");
  const [missing, setMissing] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const before = document.activeElement;
    box.current?.querySelector("textarea, button[type=submit]")?.focus();
    // Capture: Esc closes only this question, not the panel behind it.
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      onDone(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      before?.focus?.();
    };
  }, [onDone]);

  const submit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (reason?.required && !value.trim()) {
      setMissing(true);
      box.current?.querySelector("textarea")?.focus();
      return;
    }
    onDone({ reason: value.trim() });
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} onClick={() => onDone(null)} className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/50 p-3 sm:items-center">
      <form ref={box} onSubmit={submit} noValidate onClick={(e) => e.stopPropagation()} className="max-h-full w-full max-w-md space-y-3 overflow-y-auto rounded-2xl bg-white p-5 text-gray-900 shadow-2xl">
        <h2 className="text-base font-bold">{title}</h2>
        {text && <p className="whitespace-pre-line text-sm text-gray-700">{text}</p>}
        {points?.length > 0 && <ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-700">{points.filter(Boolean).map((p) => <li key={p}>{p}</li>)}</ul>}
        {reason && (
          <div>
            {reason.quick?.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {reason.quick.map((q) => (
                  <button key={q} type="button" onClick={() => { setValue(q); setMissing(false); }} aria-pressed={value === q}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${value === q ? "border-teal-600 bg-teal-50 text-teal-800" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>{q}</button>
                ))}
              </div>
            )}
            <label className="block text-xs font-semibold text-gray-700">{reason.label}{reason.required && " *"}
              <textarea value={value} onChange={(e) => { setValue(e.target.value); setMissing(false); }} rows={3} maxLength={1000} placeholder={reason.placeholder} aria-invalid={missing}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm font-normal ${missing ? "border-rose-500" : "border-gray-300"}`} />
            </label>
            {missing && <p className="text-[11px] font-semibold text-rose-600">{t("Please write this first.", "এটি আগে লিখুন।")}</p>}
          </div>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => onDone(null)} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">{no || t("Go back", "ফিরে যান")}</button>
          <button type="submit" className={`rounded-lg px-4 py-2.5 text-sm font-bold text-white ${danger ? "bg-rose-600 hover:bg-rose-700" : "bg-teal-600 hover:bg-teal-700"}`}>{yes}</button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
AskDialog.propTypes = {
  title: PropTypes.string.isRequired, text: PropTypes.string, points: PropTypes.array, yes: PropTypes.string.isRequired, no: PropTypes.string, danger: PropTypes.bool, lang: PropTypes.string, onDone: PropTypes.func.isRequired,
  reason: PropTypes.shape({ label: PropTypes.string.isRequired, required: PropTypes.bool, quick: PropTypes.array, placeholder: PropTypes.string, value: PropTypes.string }),
};

export function useAsk(lang = "en") {
  const [question, setQuestion] = useState(null);
  const ask = useCallback((options) => new Promise((resolve) => { setQuestion({ options, resolve }); }), []);
  const done = useCallback((answer) => {
    question?.resolve(answer);
    setQuestion(null);
  }, [question]);
  return [ask, question ? <AskDialog {...question.options} lang={lang} onDone={done} /> : null];
}
