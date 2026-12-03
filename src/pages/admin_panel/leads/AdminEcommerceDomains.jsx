import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Check, CheckCircle2, ChevronDown, Copy, ExternalLink, Globe, Loader2, RefreshCw, ShieldAlert, Store } from "lucide-react";
import { toast } from "sonner";
import { useGetEcommerceStoresQuery } from "../../../redux/features/ecommerceStores";

/**
 * Admin → Ecommerce Domains.
 * A client brings their own domain; the team connects it to the central storefront
 * (Cloudflare Pages project) and creates their store in the store API.
 * Top: the domains already connected. Below: the step-by-step guide the team follows.
 */

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

const CopyButton = ({ text, label = "Copy" }) => {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 1500);
    } catch {
      toast.error("Could not copy. Select the text and copy it yourself.");
    }
  };
  return (
    <button type="button" onClick={copy} className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-50">
      {done ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />} {done ? "Copied" : label}
    </button>
  );
};
CopyButton.propTypes = { text: PropTypes.string.isRequired, label: PropTypes.string };

const Code = ({ children, copy }) => (
  <div className="mt-2 flex items-start gap-2 rounded-lg bg-gray-900 px-3 py-2">
    <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-all font-mono text-[12px] leading-relaxed text-gray-100">{children}</pre>
    {copy && <CopyButton text={copy} />}
  </div>
);
Code.propTypes = { children: PropTypes.node.isRequired, copy: PropTypes.string };

const Step = ({ n, title, time, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal-600 text-sm font-bold text-white">{n}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-gray-900">{title}</span>
          {time && <span className="block text-[11px] text-gray-500">{time}</span>}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="space-y-2 border-t border-gray-100 px-4 py-3 text-[13px] leading-relaxed text-gray-700">{children}</div>}
    </section>
  );
};
Step.propTypes = { n: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired, title: PropTypes.string.isRequired, time: PropTypes.string, children: PropTypes.node.isRequired, defaultOpen: PropTypes.bool };

const Li = ({ children }) => <li className="flex gap-2"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" /><span>{children}</span></li>;
Li.propTypes = { children: PropTypes.node.isRequired };
const B = ({ children }) => <b className="font-semibold text-gray-900">{children}</b>;
B.propTypes = { children: PropTypes.node.isRequired };

/* ---------- connected list ---------- */
const ConnectedList = () => {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetEcommerceStoresQuery();
  const stores = data?.data?.stores || [];

  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-gray-900">
          <Store className="h-4 w-4 text-teal-600" /> Connected domains
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-700">{stores.length}</span>
        </h2>
        <button type="button" onClick={refetch} disabled={isFetching} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60">
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {data?.data && !data.data.secret_configured && (
        <p className="flex items-start gap-2 border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span><B>Security:</B> the store API has no provision secret. Anyone who knows its address can list or create stores. Set the same long random value as <code className="rounded bg-white px-1">PROVISION_SECRET</code> in the store API&apos;s .env and <code className="rounded bg-white px-1">STORE_API_PROVISION_SECRET</code> in the ResellerBrain API&apos;s .env.</span>
        </p>
      )}

      {isLoading ? (
        <p className="py-10 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
      ) : isError ? (
        <p className="px-4 py-8 text-center text-sm text-red-600">{error?.data?.message || "Could not load the connected domains."}</p>
      ) : stores.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-gray-500">No domain is connected yet. Follow the guide below for the first one.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-2 font-semibold">Domain</th>
                <th className="px-4 py-2 font-semibold">Store</th>
                <th className="px-4 py-2 font-semibold">ResellerBrain owner</th>
                <th className="px-4 py-2 text-right font-semibold">Products</th>
                <th className="px-4 py-2 text-right font-semibold">Orders</th>
                <th className="px-4 py-2 font-semibold">Status</th>
                <th className="px-4 py-2 font-semibold">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stores.map((s) => (
                <tr key={s.id ?? s.domain} className="align-top">
                  <td className="px-4 py-2.5">
                    <a href={`https://${s.domain}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
                      {s.domain} <ExternalLink className="h-3 w-3" />
                    </a>
                    <a href={`https://${s.domain}/admin`} target="_blank" rel="noreferrer" className="block text-[11px] text-gray-500 hover:underline">Owner admin →</a>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="font-medium text-gray-900">{s.store_name || "—"}</span>
                    {s.store_phone && <span className="block text-[11px] text-gray-500">{s.store_phone}</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    {s.owner ? (
                      <>
                        <span className="font-medium text-gray-900">{s.owner.business_name || s.owner.name}</span>
                        <span className="block text-[11px] text-gray-500">#{s.owner.id}{s.owner.phone ? ` · ${s.owner.phone}` : ""}</span>
                      </>
                    ) : (
                      <span className="text-[11px] text-amber-700">Partner key {s.partner_key_hint || "missing"} not found in ResellerBrain</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{s.products_count}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{s.orders_count}</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${s.is_active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"}`}>{s.is_active ? "Active" : "Inactive"}</span>
                    {s.last_synced_at && <span className="mt-1 block text-[11px] text-gray-500">Synced {fmtDate(s.last_synced_at)}</span>}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-600">{fmtDate(s.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

/* ---------- provision command builder ---------- */
const ProvisionBuilder = ({ apiUrl }) => {
  const [f, setF] = useState({ domain: "", store_name: "", store_phone: "" });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const domain = f.domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");

  const cmd = useMemo(() => {
    const body = {
      domain: domain || "clientdomain.com",
      store_name: f.store_name.trim() || "Client Store",
      store_phone: f.store_phone.trim() || "01XXXXXXXXX",
      rb_api_key: "PASTE_PARTNER_API_KEY",
      rb_api_secret: "PASTE_PARTNER_API_SECRET",
    };
    return `curl -X POST ${apiUrl}/provision/store \\\n  -H "Content-Type: application/json" -H "Accept: application/json" \\\n  -H "X-Provision-Secret: PASTE_PROVISION_SECRET" \\\n  -d '${JSON.stringify(body)}'`;
  }, [apiUrl, domain, f.store_name, f.store_phone]);

  const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm";
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label className="text-xs font-semibold text-gray-700">Client domain
          <input value={f.domain} onChange={set("domain")} placeholder="clientdomain.com" className={field} />
        </label>
        <label className="text-xs font-semibold text-gray-700">Store name
          <input value={f.store_name} onChange={set("store_name")} placeholder="JashoreBro" className={field} />
        </label>
        <label className="text-xs font-semibold text-gray-700">Store phone
          <input value={f.store_phone} onChange={set("store_phone")} placeholder="01XXXXXXXXX" className={field} />
        </label>
      </div>
      <p className="text-xs text-gray-500">Replace the three <code>PASTE_…</code> values in the command before you run it. Never put the keys in chat or a ticket.</p>
      <Code copy={cmd}>{cmd}</Code>
    </div>
  );
};
ProvisionBuilder.propTypes = { apiUrl: PropTypes.string.isRequired };

/* ---------- page ---------- */
const AdminEcommerceDomains = () => {
  const { data } = useGetEcommerceStoresQuery();
  const apiUrl = data?.data?.store_api_url || "https://store-api.resellerbrain.com/api";
  const pages = data?.data?.pages_hostname || "resellerbrain-store.pages.dev";
  const project = pages.replace(/\.pages\.dev$/, "");

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><Globe className="h-5 w-5 text-teal-600" /> Ecommerce domains</h1>
        <p className="mt-1 text-xs text-gray-600">
          ক্লায়েন্ট নিজের ডোমেইন নিয়ে আসলে আমরাই সেটি ResellerBrain-এর ইকমার্স সাইটের সাথে কানেক্ট করে দিই। সব ডোমেইন একই ওয়েবসাইট (<B>{pages}</B>) দেখায়; ডোমেইন দেখে স্টোর API ঠিক করে কোন ক্লায়েন্টের পণ্য ও অর্ডার দেখাবে।
        </p>
      </div>

      <ConnectedList />

      <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
        <h2 className="text-sm font-bold text-teal-900">নতুন ডোমেইন কানেক্ট করার গাইড</h2>
        <p className="mt-1 text-xs text-teal-900/80">মোট সময়: আমাদের কাজ ~১৫ মিনিট + DNS আপডেটের জন্য অপেক্ষা (সাধারণত ৩০ মিনিট, সর্বোচ্চ ২৪ ঘণ্টা)। নিচের ধাপগুলো ক্রমানুসারে করুন।</p>
        <ol className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-teal-900 sm:grid-cols-3">
          {["ক্লায়েন্টের তথ্য সংগ্রহ", "Cloudflare-এ ডোমেইন যোগ", "রেজিস্ট্রারে নেমসার্ভার বদল", "ওয়েবসাইটে ডোমেইন যুক্ত", "স্টোর তৈরি (Provision)", "চেক করে ক্লায়েন্টকে হস্তান্তর"].map((t, i) => (
            <li key={t} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-teal-600 text-[10px] font-bold text-white">{i + 1}</span>{t}</li>
          ))}
        </ol>
      </div>

      <div className="space-y-3">
        <Step n={1} title="ক্লায়েন্টের কাছ থেকে যা যা নিতে হবে" time="ক্লায়েন্টের সাথে কথা বলে" defaultOpen>
          <ul className="space-y-1.5">
            <Li><B>ডোমেইনের নাম</B>: যেমন <code>jashorebro.com</code> (www ছাড়া)।</Li>
            <Li><B>ডোমেইন কোথা থেকে কেনা</B> (Namecheap, GoDaddy, Hostinger, BD ডোমেইন সেলার ইত্যাদি) এবং সেই অ্যাকাউন্টের লগইন। ক্লায়েন্ট না জানলে তাকে স্ক্রিন শেয়ার করে লগইন করতে বলুন; পাসওয়ার্ড চ্যাটে নেবেন না।</Li>
            <Li><B>স্টোরের নাম, ফোন নম্বর</B>, লোগো (থাকলে)।</Li>
            <Li><B>ResellerBrain ড্রপশিপার অ্যাকাউন্ট</B>: ক্লায়েন্টের অবশ্যই একটি সক্রিয় ড্রপশিপার অ্যাকাউন্ট থাকতে হবে। ওই অ্যাকাউন্ট থেকে <B>My Website (API)</B> পেজে (<code>/app/my-website</code>) একটি Partner API Key ও Secret তৈরি করুন। এগুলো দিয়েই সাইট পণ্য দেখায় এবং অর্ডার ResellerBrain-এ পাঠায়।</Li>
            <Li>ডোমেইনে ইমেইল (যেমন info@domain.com) চালু থাকলে জেনে নিন; পরের ধাপে MX রেকর্ড রেখে দিতে হবে।</Li>
          </ul>
        </Step>

        <Step n={2} title="Cloudflare-এ ডোমেইন যোগ করুন" time="~৫ মিনিট · dash.cloudflare.com (ResellerBrain অ্যাকাউন্ট)">
          <ol className="list-decimal space-y-1.5 pl-5">
            <li><B>Account home → Domains → Add a domain → Connect a domain</B>।</li>
            <li>ডোমেইনের নাম লিখুন (www ছাড়া) → <B>Continue</B>।</li>
            <li>প্ল্যান: <B>Free ($0)</B> → Select plan। কোনো টাকা লাগবে না।</li>
            <li><B>Review your DNS records</B> পেজে:
              <ul className="mt-1 space-y-1">
                <Li><code>@</code> বা <code>www</code>-এর পুরোনো <B>A / CNAME</B> রেকর্ড (পার্কিং পেজ, পুরোনো হোস্টিং) <B>Delete</B> করুন।</Li>
                <Li><B>MX ও TXT</B> রেকর্ড রেখে দিন: এগুলো ক্লায়েন্টের ইমেইলের জন্য।</Li>
              </ul>
            </li>
            <li><B>Continue to activation</B> চাপুন। Cloudflare দুটি নেমসার্ভার দেখাবে (যেমন <code>ivan.ns.cloudflare.com</code>)। এগুলো কপি করে রাখুন: প্রতিটি ডোমেইনের নেমসার্ভার আলাদা হতে পারে।</li>
          </ol>
        </Step>

        <Step n={3} title="ডোমেইন রেজিস্ট্রারে নেমসার্ভার বদলান" time="~৩ মিনিট · ক্লায়েন্টের ডোমেইন অ্যাকাউন্টে">
          <ul className="space-y-1.5">
            <Li><B>Namecheap</B>: Domain List → <B>Manage</B> → Nameservers → <B>Custom DNS</B> → পুরোনো দুটি (<code>dns1/dns2.registrar-servers.com</code>) মুছে Cloudflare-এর দুটি দিন → সবুজ ✓ চাপুন।</Li>
            <Li><B>GoDaddy</B>: My Products → ডোমেইন → <B>DNS → Nameservers → Change</B> → &quot;I&apos;ll use my own nameservers&quot;।</Li>
            <Li><B>Hostinger / অন্যান্য</B>: ডোমেইন সেটিংসে &quot;Nameservers&quot; / &quot;Change nameservers&quot; খুঁজুন; একই কাজ।</Li>
            <Li>সাধারণত ১০–৩০ মিনিটে Cloudflare-এ ডোমেইন <B>Active</B> হয় (ইমেইলও আসে)। কখনো ২৪ ঘণ্টা লাগতে পারে।</Li>
          </ul>
        </Step>

        <Step n={4} title="ওয়েবসাইটে (Cloudflare Pages) ডোমেইন যুক্ত করুন" time="~২ মিনিট">
          <ol className="list-decimal space-y-1.5 pl-5">
            <li><B>Compute → Workers &amp; Pages → {project} → Custom domains → Set up a custom domain</B>।</li>
            <li><code>clientdomain.com</code> লিখুন → Continue → <B>Activate domain</B>।</li>
            <li>আবার <B>Set up a custom domain</B> চেপে <code>www.clientdomain.com</code>-ও একইভাবে যোগ করুন।</li>
            <li>দুটিই প্রথমে <B>Verifying</B> দেখাবে, কিছুক্ষণ পর <B>Active</B> হবে। Cloudflare নিজেই DNS রেকর্ড ও SSL (https) তৈরি করে।</li>
          </ol>
          <p className="text-xs text-gray-500">ডোমেইন Cloudflare-এ না এনে শুধু www চালাতে চাইলে: ক্লায়েন্টের DNS-এ <code>www</code> CNAME → <code>{pages}</code> দিন। মূল ডোমেইন (www ছাড়া) তখন কাজ করবে না।</p>
        </Step>

        <Step n={5} title="স্টোর তৈরি করুন (Provision)" time="~২ মিনিট · স্টোর API-তে একটি কমান্ড">
          <p>এই ধাপে স্টোর API-কে জানানো হয় যে এই ডোমেইনটি কোন ক্লায়েন্টের। কমান্ডটি স্টোর তৈরি করে এবং ResellerBrain থেকে ক্যাটাগরি ও পণ্য সিঙ্ক করে। তথ্য দিন, তারপর কমান্ড কপি করে সার্ভারের টার্মিনালে (cPanel → Terminal) চালান।</p>
          <ProvisionBuilder apiUrl={apiUrl} />
          <ul className="space-y-1.5">
            <Li>উত্তরে <code>&quot;Store provisioned successfully!&quot;</code> এলে কাজ শেষ। এরপর উপরের <B>Connected domains</B> তালিকায় ডোমেইনটি দেখা যাবে (Refresh চাপুন)।</Li>
            <Li><B>ডোমেইন বদল</B> (যেমন সাবডোমেইন থেকে নিজস্ব ডোমেইনে): এই কমান্ড চালাবেন না; এটা নতুন খালি স্টোর বানাবে। সার্ভারে স্টোর API ফোল্ডারে চালান:</Li>
          </ul>
          <Code copy={`php artisan tinker --execute="DB::table('store_settings')->where('domain','old-domain.com')->update(['domain'=>'new-domain.com']);"`}>
            {`php artisan tinker --execute="DB::table('store_settings')->where('domain','old-domain.com')->update(['domain'=>'new-domain.com']);"`}
          </Code>
        </Step>

        <Step n={6} title="চেক করে ক্লায়েন্টকে হস্তান্তর করুন" time="~৫ মিনিট">
          <ul className="space-y-1.5">
            <Li><code>https://clientdomain.com</code> ও <code>https://www.clientdomain.com</code> খুলুন: স্টোরের নাম ও পণ্য দেখা যাচ্ছে কি না দেখুন। সাদা পেজ দেখালে একবার <B>Ctrl + F5</B> চাপুন।</Li>
            <Li>একটি পণ্যে ঢুকে দেখুন দাম ঠিক আছে কি না; চাইলে একটি টেস্ট অর্ডার দিয়ে দেখুন অর্ডার ResellerBrain-এ আসছে কি না (পরে বাতিল করুন)।</Li>
            <Li>ক্লায়েন্টকে দিন: সাইটের লিংক, অ্যাডমিন লিংক <code>https://clientdomain.com/admin</code> এবং লগইন তথ্য (প্রথম লগইনের পর পাসওয়ার্ড বদলাতে বলুন)।</Li>
          </ul>
        </Step>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-gray-900"><CheckCircle2 className="h-4 w-4 text-teal-600" /> সমস্যা ও সমাধান</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
              <tr><th className="px-3 py-2 font-semibold">যা দেখছেন</th><th className="px-3 py-2 font-semibold">কারণ / সমাধান</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              <tr><td className="px-3 py-2 font-medium">&quot;No store found for domain …&quot;</td><td className="px-3 py-2">স্টোর API-তে ডোমেইনটি নেই বা বানান ভুল। ধাপ ৫ আবার করুন (www ছাড়া ডোমেইন দিন)।</td></tr>
              <tr><td className="px-3 py-2 font-medium">সাদা / ফাঁকা পেজ</td><td className="px-3 py-2">ব্রাউজারে পুরোনো ক্যাশ: Ctrl + F5। সবার জন্য ফাঁকা হলে Pages-এ শেষ আপলোডে <code>assets</code> ফোল্ডার যায়নি: dist-এর ভেতরের ফাইলগুলো zip করে আবার আপলোড করুন।</td></tr>
              <tr><td className="px-3 py-2 font-medium">Custom domain অনেকক্ষণ &quot;Verifying&quot;</td><td className="px-3 py-2">নেমসার্ভার এখনো বদলায়নি বা ডোমেইন Cloudflare-এ Active হয়নি। রেজিস্ট্রারে নেমসার্ভার আবার চেক করুন; ২৪ ঘণ্টা পর্যন্ত লাগতে পারে।</td></tr>
              <tr><td className="px-3 py-2 font-medium">https কাজ করছে না / নিরাপদ নয় দেখায়</td><td className="px-3 py-2">SSL তৈরি হচ্ছে; Custom domain Active হলে ঠিক হবে।</td></tr>
              <tr><td className="px-3 py-2 font-medium">পণ্য দেখাচ্ছে না</td><td className="px-3 py-2">Partner API Key/Secret ভুল বা ড্রপশিপার অ্যাকাউন্ট নিষ্ক্রিয়। ক্লায়েন্টের অ্যাডমিন প্যানেল থেকে ResellerBrain Sync চালান বা নতুন Key দিয়ে ধাপ ৫ আবার করুন।</td></tr>
              <tr><td className="px-3 py-2 font-medium">ক্লায়েন্টের ইমেইল বন্ধ হয়ে গেছে</td><td className="px-3 py-2">ধাপ ২-এ MX রেকর্ড মুছে ফেলা হয়েছে। Cloudflare → ডোমেইন → DNS-এ পুরোনো MX রেকর্ড আবার যোগ করুন।</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          ওয়েবসাইটের ডিজাইন আপডেট করলে: <code>ecom_web_ui_dropship</code>-এ <code>npm run build</code> চালান, তারপর <B>{project} → Create deployment</B>-এ dist-এর ভেতরের ফাইলগুলো (index.html, assets ফোল্ডার ইত্যাদি) zip করে আপলোড করুন। সব ক্লায়েন্টের সাইট একসাথে আপডেট হবে।
        </p>
      </section>
    </div>
  );
};

export default AdminEcommerceDomains;
