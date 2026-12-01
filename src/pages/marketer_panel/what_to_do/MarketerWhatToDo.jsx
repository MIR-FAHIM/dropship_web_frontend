import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, CheckCircle2, Copy, Flame, Link2, Mail, PackageSearch, Rocket, Target, TrendingUp, UserPlus, Users, Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useGetMarketerOverviewQuery } from "../../../redux/features/marketerCommission";
import { PageHeading, SectionHeading } from "../partnerWorkspace";
import { panel, primary, secondary, workspacePath } from "../partnerWorkspaceData";
import { useNumber, usePartnerPrefs } from "../partnerPrefs";

/**
 * Marketer Panel → What To Do.
 * The opportunity (5,000+ dropshippers who need marketing help), how the partner earns
 * (their live rate and the panel's worked example), the three ways to connect with
 * dropshippers, and a simple action plan.
 */
export default function MarketerWhatToDo() {
  const { t } = usePartnerPrefs();
  const num = useNumber();
  const { data } = useGetMarketerOverviewQuery({ period: "all" });
  const o = data?.data;
  const rate = o?.commission_rate ?? null;
  const perOrder = o?.formula?.commission ?? null; // ৳ per order in the worked example
  const platformProfit = o?.formula?.platform_profit ?? 75;
  const refCode = o?.ref_code;
  const refLink = refCode ? `${window.location.origin}/app/marketer-partnership?ref=${encodeURIComponent(refCode)}` : "";
  const activeClients = o?.totals?.active_clients ?? 0;

  // Example income: clients × orders a day × 30 days × commission per order.
  const [clients, setClients] = useState(10);
  const [ordersPerDay, setOrdersPerDay] = useState(3);
  const monthly = perOrder ? Math.round(clients * ordersPerDay * 30 * perOrder) : null;

  const copy = async (text, done) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(done);
    } catch {
      toast.error(t("Could not copy. Select and copy it manually.", "কপি করা যায়নি। নিজে সিলেক্ট করে কপি করুন।"));
    }
  };

  const needs = [
    [t("Facebook ad setup & boosting", "ফেসবুক অ্যাড সেটআপ ও বুস্টিং"), t("Right budget, right customers", "সঠিক বাজেটে সঠিক কাস্টমার")],
    [t("Picking winning products", "উইনিং প্রোডাক্ট বাছাই"), t("What sells right now", "এখন কোন পণ্য চলছে")],
    [t("Ad creatives & hooks", "অ্যাড ক্রিয়েটিভ ও হুক"), t("Images, videos and words that stop the scroll", "যে ছবি, ভিডিও ও কথা কাস্টমারকে থামায়")],
    [t("Page growth & conversion", "পেজ গ্রোথ ও কনভার্সন"), t("More orders from the same messages", "একই মেসেজ থেকে বেশি অর্ডার")],
  ];

  const plan = [
    { icon: Users, title: t("Complete your profile", "প্রোফাইল সম্পূর্ণ করুন"), desc: t("Photo, agency logo and page link build trust with dropshippers.", "ছবি, এজেন্সির লোগো ও পেজ লিংক দিলে ড্রপশিপাররা বেশি ভরসা করে।"), to: `${workspacePath}/profile`, cta: t("Open profile", "প্রোফাইল খুলুন") },
    { icon: Link2, title: t("Share your referral link", "রেফারেল লিংক শেয়ার করুন"), desc: t("Post it in your Facebook groups, page and WhatsApp.", "ফেসবুক গ্রুপ, পেজ ও হোয়াটসঅ্যাপে পোস্ট করুন।") },
    { icon: Flame, title: t("Pick 3 winning products", "৩টি উইনিং প্রোডাক্ট বাছাই করুন"), desc: t("Ready ad hooks and angles help your clients start fast.", "রেডি অ্যাড হুক ও অ্যাঙ্গেল দিয়ে ক্লায়েন্ট দ্রুত শুরু করতে পারবে।"), to: `${workspacePath}/winning`, cta: t("See products", "প্রোডাক্ট দেখুন") },
    { icon: Target, title: t("Run each client's first ad", "প্রতিটি ক্লায়েন্টের প্রথম অ্যাড চালান"), desc: t("The first orders keep a new dropshipper motivated.", "প্রথম অর্ডারগুলোই নতুন ড্রপশিপারকে উৎসাহ দেয়।") },
    { icon: PackageSearch, title: t("Request missing products", "দরকারি পণ্য রিকোয়েস্ট করুন"), desc: t("A client needs a product we don't have? Our sourcing team will look.", "ক্লায়েন্টের দরকারি পণ্য না থাকলে সোর্সিং টিম খুঁজে দেবে।"), to: `${workspacePath}/sourcing`, cta: t("Request", "রিকোয়েস্ট") },
    { icon: Wallet, title: t("Check earnings every week", "প্রতি সপ্তাহে আয় দেখুন"), desc: t("See which clients grow and who needs more help.", "কোন ক্লায়েন্ট বাড়ছে আর কার আরও সাহায্য দরকার দেখুন।"), to: `${workspacePath}/earnings`, cta: t("Earnings", "আয়") },
  ];

  return <div className="space-y-5">
    <PageHeading
      featured
      icon={Rocket}
      eyebrow={t("What To Do", "করণীয়")}
      title={t("Your opportunity with ResellerBrain", "ResellerBrain-এর সাথে আপনার সুযোগ")}
      description={t(
        "Thousands of dropshippers sell our products but need an expert to grow their ads. Help them grow, and earn on every successful order they make.",
        "হাজারো ড্রপশিপার আমাদের পণ্য বিক্রি করছে, কিন্তু অ্যাড বড় করতে একজন এক্সপার্ট দরকার। তাদের বড় হতে সাহায্য করুন, আর তাদের প্রতিটি সফল অর্ডারে আয় করুন।"
      )}
      action={<a href="#connect" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-teal-700 hover:bg-teal-50">
        {t("Start connecting", "কানেক্ট করা শুরু করুন")} <ArrowRight className="h-4 w-4" />
      </a>}
    />

    {/* 1. The opportunity */}
    <section className={`${panel} grid gap-6 p-5 sm:p-7 lg:grid-cols-2`} aria-labelledby="wtd-opportunity">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-amber-600">{t("The opportunity", "সুযোগ")}</p>
        <p className="mt-2 text-5xl font-black leading-none text-teal-700 dark:text-teal-300 sm:text-6xl">{t("5,000+", "৫,০০০+")}</p>
        <h2 id="wtd-opportunity" className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          {t("ResellerBrain dropshippers always need marketing support", "ResellerBrain ড্রপশিপারদের সবসময় মার্কেটিং সাপোর্ট দরকার")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {t(
            "They have products, delivery and payments handled by ResellerBrain. What most of them lack is someone who can run ads that sell. That's you.",
            "পণ্য, ডেলিভারি আর পেমেন্ট ResellerBrain সামলায়। বেশিরভাগের যা নেই তা হলো এমন কেউ যে বিক্রি হওয়ার মতো অ্যাড চালাতে পারে। সেটাই আপনি।"
          )}
        </p>
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900/60 dark:bg-amber-950/30">
        <p className="mb-3 text-sm font-bold text-slate-800 dark:text-slate-100">{t("What they are looking for", "তারা যে সাপোর্ট খুঁজছে")}</p>
        <ul className="space-y-2.5">
          {needs.map(([title, desc]) => <li key={title} className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
            <span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">{desc}</span></span>
          </li>)}
        </ul>
      </div>
    </section>

    {/* 2. How you benefit */}
    <section className={`${panel} p-5 sm:p-7`} aria-labelledby="wtd-benefit">
      <SectionHeading id="wtd-benefit" icon={TrendingUp} tone="mint"
        title={t("How you benefit", "আপনি কীভাবে লাভবান হবেন")}
        description={t("You earn a share of ResellerBrain's profit on every successful order your clients make.", "আপনার ক্লায়েন্টদের প্রতিটি সফল অর্ডারে ResellerBrain-এর প্রফিটের একটি অংশ আপনি পান।")} />
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-teal-100 bg-teal-50/70 p-4 dark:border-teal-900/60 dark:bg-teal-950/40">
          <p className="text-xs font-semibold text-teal-800 dark:text-teal-200">{t("Your commission rate", "আপনার কমিশন রেট")}</p>
          <p className="mt-1 text-3xl font-black text-teal-700 dark:text-teal-300">{rate != null ? `${num(rate)}%` : t("15–20%", "১৫–২০%")}</p>
          <p className="text-xs text-teal-800/80 dark:text-teal-200/80">{t("of ResellerBrain's profit per order", "প্রতি অর্ডারে ResellerBrain-এর প্রফিটের")}</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4 dark:border-sky-900/60 dark:bg-sky-950/40">
          <p className="text-xs font-semibold text-sky-800 dark:text-sky-200">{t("Example per order", "প্রতি অর্ডারে উদাহরণ")}</p>
          <p className="mt-1 text-3xl font-black text-sky-700 dark:text-sky-300">{perOrder != null ? `৳${num(perOrder, { decimals: 2 })}` : "—"}</p>
          <p className="text-xs text-sky-800/80 dark:text-sky-200/80">{t(`when ResellerBrain earns ৳${platformProfit} on an order`, `যখন একটি অর্ডারে ResellerBrain-এর প্রফিট ৳${num(platformProfit)}`)}</p>
        </div>
        <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-4 dark:border-violet-900/60 dark:bg-violet-950/40">
          <p className="text-xs font-semibold text-violet-800 dark:text-violet-200">{t("Your active clients", "আপনার সক্রিয় ক্লায়েন্ট")}</p>
          <p className="mt-1 text-3xl font-black text-violet-700 dark:text-violet-300">{num(activeClients)}</p>
          <p className="text-xs text-violet-800/80 dark:text-violet-200/80">{t("Every new client adds to your income", "প্রতিটি নতুন ক্লায়েন্ট আপনার আয় বাড়ায়")}</p>
        </div>
      </div>

      {/* Example income: an illustration, clearly labelled */}
      {perOrder != null && <div className="mt-5 rounded-2xl border border-slate-200 p-4 dark:border-slate-700 sm:p-5">
        <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{t("Example: what could you earn in a month?", "উদাহরণ: মাসে কত আয় হতে পারে?")}</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-3 sm:items-end">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {t("Active clients", "সক্রিয় ক্লায়েন্ট")}: <b className="text-slate-900 dark:text-white">{num(clients)}</b>
            <input type="range" min="1" max="100" value={clients} onChange={(e) => setClients(Number(e.target.value))} className="mt-2 w-full accent-teal-600" />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {t("Orders per client per day", "প্রতি ক্লায়েন্টের দৈনিক অর্ডার")}: <b className="text-slate-900 dark:text-white">{num(ordersPerDay)}</b>
            <input type="range" min="1" max="20" value={ordersPerDay} onChange={(e) => setOrdersPerDay(Number(e.target.value))} className="mt-2 w-full accent-teal-600" />
          </label>
          <div className="rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 p-4 text-white">
            <p className="text-xs text-teal-50">{t("Monthly commission", "মাসিক কমিশন")}</p>
            <p className="text-2xl font-black">৳{num(monthly)}</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          {t(
            `${num(clients)} clients × ${num(ordersPerDay)} orders a day × 30 days × ৳${num(perOrder, { decimals: 2 })}. An example only; real profit per order depends on the product. Try real numbers in the `,
            `${num(clients)} ক্লায়েন্ট × দৈনিক ${num(ordersPerDay)} অর্ডার × ৩০ দিন × ৳${num(perOrder, { decimals: 2 })}। শুধু উদাহরণ; আসল প্রফিট পণ্যের উপর নির্ভর করে। আসল হিসাব করুন `
          )}
          <Link to={`${workspacePath}/pitch`} className="font-bold text-teal-700 underline dark:text-teal-300">{t("Pitch Calculator", "পিচ ক্যালকুলেটরে")}</Link>.
        </p>
      </div>}
    </section>

    {/* 3. How to connect with dropshippers */}
    <section id="connect" className={`${panel} scroll-mt-24 p-5 sm:p-7`} aria-labelledby="wtd-connect">
      <SectionHeading id="wtd-connect" icon={UserPlus} tone="sky"
        title={t("How to connect with dropshippers", "ড্রপশিপারদের সাথে কীভাবে কানেক্ট করবেন")}
        description={t("Three ways. Once a dropshipper is connected, their orders count toward your commission.", "তিনটি উপায়। ড্রপশিপার কানেক্ট হলে তাদের অর্ডার আপনার কমিশনে যোগ হবে।")} />
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <article className="flex flex-col rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white"><Link2 className="h-5 w-5" /></span>
          <h3 className="mt-3 font-extrabold text-slate-900 dark:text-white">{t("1. Share your referral link", "১. রেফারেল লিংক শেয়ার করুন")}</h3>
          <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{t("Dropshippers open your link (or enter your code) in their panel and join your team.", "ড্রপশিপার আপনার লিংক খুলে (বা কোড দিয়ে) তাদের প্যানেল থেকে আপনার টিমে যুক্ত হবে।")}</p>
          {refCode ? <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
              <code className="truncate text-sm font-extrabold tracking-wide text-slate-900 dark:text-white">{refCode}</code>
              <button type="button" onClick={() => copy(refCode, t("Referral code copied!", "রেফারেল কোড কপি হয়েছে!"))} className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300"><Copy className="h-3.5 w-3.5" />{t("Copy", "কপি")}</button>
            </div>
            <button type="button" onClick={() => copy(refLink, t("Invite link copied! Send it to your client.", "ইনভাইট লিংক কপি হয়েছে! ক্লায়েন্টকে পাঠান।"))} className={`${primary} w-full justify-center`}>
              <Link2 className="h-4 w-4" />{t("Copy invite link", "ইনভাইট লিংক কপি করুন")}
            </button>
          </div> : <p className="mt-3 text-xs text-slate-500">{t("Your referral code appears here once it is ready.", "রেফারেল কোড তৈরি হলে এখানে দেখাবে।")}</p>}
        </article>

        <article className="flex flex-col rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-500 text-white"><Mail className="h-5 w-5" /></span>
          <h3 className="mt-3 font-extrabold text-slate-900 dark:text-white">{t("2. Invite by email", "২. ইমেইলে ইনভাইট করুন")}</h3>
          <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{t("Already know a ResellerBrain dropshipper? Send an invitation to the email they sign in with; they accept from their account.", "পরিচিত ResellerBrain ড্রপশিপার আছে? তার লগইন ইমেইলে ইনভাইট পাঠান; সে তার অ্যাকাউন্ট থেকে গ্রহণ করবে।")}</p>
          <Link to={`${workspacePath}/invitations#invite-client`} className={`${secondary} mt-3 justify-center`}><Mail className="h-4 w-4" />{t("Send an invitation", "ইনভাইট পাঠান")}</Link>
        </article>

        <article className="flex flex-col rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white"><UserPlus className="h-5 w-5" /></span>
          <h3 className="mt-3 font-extrabold text-slate-900 dark:text-white">{t("3. Open an account for them", "৩. তাদের জন্য অ্যাকাউন্ট খুলুন")}</h3>
          <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{t("Someone new who wants to start dropshipping? Create their dropshipper account yourself; they join your team right away.", "নতুন কেউ ড্রপশিপিং শুরু করতে চায়? আপনি নিজেই তার ড্রপশিপার অ্যাকাউন্ট খুলে দিন; সাথে সাথে আপনার টিমে যুক্ত হবে।")}</p>
          <Link to={`${workspacePath}/clients?new=1`} className={`${secondary} mt-3 justify-center`}><UserPlus className="h-4 w-4" />{t("Create a client account", "ক্লায়েন্ট অ্যাকাউন্ট খুলুন")}</Link>
        </article>
      </div>
    </section>

    {/* 4. Action plan */}
    <section className={`${panel} p-5 sm:p-7`} aria-labelledby="wtd-plan">
      <SectionHeading id="wtd-plan" icon={Target} tone="peach"
        title={t("Your action plan", "আপনার অ্যাকশন প্ল্যান")}
        description={t("Do these, in order, and your first commissions follow.", "ধাপে ধাপে এগুলো করুন, প্রথম কমিশন চলে আসবে।")} />
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {plan.map(({ icon: Icon, title, desc, to, cta }, i) => <li key={title} className="flex gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-50 text-sm font-black text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">{num(i + 1)}</span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white"><Icon className="h-4 w-4 text-teal-600" />{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{desc}</p>
            {to && <Link to={to} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline dark:text-teal-300">{cta} <ArrowRight className="h-3.5 w-3.5" /></Link>}
          </div>
        </li>)}
      </ol>
    </section>
  </div>;
}
