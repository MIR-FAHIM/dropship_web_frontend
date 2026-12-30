import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { CHANNELS } from "../../../utils/marketingSource";
import { SITE } from "../../../seo/seoData";

const PAGES = [
  { path: "/take-care", label: "Take Care page" },
  { path: "/register", label: "Registration" },
  { path: "/", label: "Home page" },
  { path: "/passive-income", label: "Passive income" },
];

const HINTS = {
  fb_comment: "Facebook often hides comments with links. Put the link only where it fits, or write “ResellerBrain লিখে সার্চ করুন”.",
  yt_comment: "YouTube often holds back comments with links from strangers. Naming ResellerBrain without a link is safer.",
  yt_video: "Put it in the first two lines of the description and in your pinned comment.",
  fb_post: "A link in the first comment is easier to change later than one in the post.",
  chatgpt_ads: "Use this as the landing page address of the ad.",
  fb_ads: "Use this as the website address of the ad.",
};

const slug = (text) => text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

/** One link per channel, so every visit and registration can be counted for it. */
const LinkMaker = () => {
  const [channel, setChannel] = useState("fb_post");
  const [path, setPath] = useState("/take-care");
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const campaign = slug(name);
  const link = `${SITE.url}${path}?src=${channel}${campaign ? `&cmp=${campaign}` : ""}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy. Press and hold the link to copy it.");
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4" aria-labelledby="mk-links">
      <h2 id="mk-links" className="text-base font-bold text-gray-900">Make a link</h2>
      <p className="mt-0.5 text-sm text-gray-600">Always share the link made for that place. That is how it gets counted.</p>

      <fieldset className="mt-3">
        <legend className="text-sm font-semibold text-gray-800">Where will you share it?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {CHANNELS.filter((c) => c.tag).map((c) => (
            <button key={c.key} type="button" aria-pressed={channel === c.key} onClick={() => setChannel(c.key)}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${channel === c.key ? "border-blue-700 bg-blue-700 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-blue-400"}`}>
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold text-gray-800">
          Page to open
          <select value={path} onChange={(e) => setPath(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-normal">
            {PAGES.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-gray-800">
          Name (optional, English)
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. eid offer video 2" className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-normal" />
          {name.trim() && !campaign && <span className="mt-1 block text-xs font-normal text-amber-800">Use English letters or numbers.</span>}
        </label>
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-lg bg-gray-100 p-3 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 select-all break-all font-mono text-sm text-gray-900" data-testid="made-link">{link}</p>
        <button type="button" onClick={copy} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      {HINTS[channel] && <p className="mt-2 text-sm text-gray-600">{HINTS[channel]}</p>}
    </section>
  );
};

export default LinkMaker;
