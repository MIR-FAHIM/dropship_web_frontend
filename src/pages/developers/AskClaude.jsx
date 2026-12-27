import { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Section } from "./GuideParts";
import { CLAUDE, TEXT } from "./partnerApiEasy";

/** Shop owners ask in their own Claude, connected to ResellerBrain; developers give the guide's text to any AI. */
export default function AskClaude({ t, guideRef }) {
  const [state, setState] = useState("");
  const copyGuide = async () => {
    // The page as text, without the labels of its own buttons.
    const text = guideRef.current.innerText.split("\n").filter((line) => !["Copy", "Copied", "PHP", "Node.js"].includes(line.trim())).join("\n");
    try {
      await navigator.clipboard.writeText(`${CLAUDE.prompt}\n\n${text}`);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <Section id="claude" title={t(TEXT.claude)}>
      <p>{t(CLAUDE.intro)}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-gray-200 p-4">
          <h3 className="text-base font-bold text-gray-900">{t(CLAUDE.ownerTitle)}</h3>
          <ol className="list-decimal space-y-1.5 pl-5">{CLAUDE.ownerSteps.map((step) => <li key={step[1]}>{t(step)}</li>)}</ol>
          <ul className="space-y-1.5">
            {CLAUDE.questions.map((q) => <li key={q[1]} className="rounded-lg bg-gray-50 px-3 py-2 text-gray-900">“{t(q)}”</li>)}
          </ul>
          <Link to="/app/claude-ai" className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700">{t(CLAUDE.ownerButton)}</Link>
        </div>
        <div className="space-y-3 rounded-xl border border-gray-200 p-4">
          <h3 className="text-base font-bold text-gray-900">{t(CLAUDE.developerTitle)}</h3>
          <p>{t(CLAUDE.developerText)}</p>
          <button type="button" onClick={copyGuide} className="min-h-11 rounded-xl border border-gray-300 bg-white px-4 font-semibold text-gray-800 hover:bg-gray-50">{t(CLAUDE.developerButton)}</button>
          <p role="status" className="font-semibold text-gray-900">{state === "copied" ? t(CLAUDE.copied) : state === "failed" ? t(CLAUDE.failed) : ""}</p>
        </div>
      </div>
      <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 font-semibold text-gray-900">{t(CLAUDE.warning)}</p>
    </Section>
  );
}
AskClaude.propTypes = { t: PropTypes.func.isRequired, guideRef: PropTypes.object.isRequired };
