import { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  AlarmClock, ArrowRight, Banknote, BriefcaseBusiness, CheckCircle2, FileCheck2, Flag, Globe, HandHelping, HeartHandshake,
  ImageIcon, KeyRound, LifeBuoy, MessageCircle, Package, PackageSearch, PhoneCall, ReceiptText, ShoppingBag, Store, UserPlus, Wallet, Warehouse,
} from "lucide-react";
import { useGetTodayTasksQuery } from "../../../redux/features/report";

/**
 * Top of the admin dashboard: what the team has to do now. The API sends only lines with work, most important first
 * (AdminTodoService); the first one is shown as the main task. A task disappears when its work is done.
 */

const SHOWN = 6; // the rest open with one tap

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const product = (t) => (t.product_id ? `/admin-panel/products/${t.product_id}` : "/admin-panel/products/focus-board");

// key from the API → what to do (the count comes first), and the page where it is done.
const TASKS = {
  orders: { icon: ShoppingBag, text: "টি নতুন অর্ডার প্রসেস করুন", to: "/admin-panel/orders?status=1" },
  withdraws: { icon: Banknote, text: "টি উইথড্র রিকোয়েস্টের টাকা পাঠান", to: "/admin-panel/all-withdraw-requests" },
  topups: { icon: Wallet, text: "টি ওয়ালেট রিচার্জ যাচাই করুন", to: "/admin-panel/wallet-topups" },
  support_tickets: { icon: LifeBuoy, text: "টি সাপোর্ট টিকিটের সমাধান করুন", to: "/admin-panel/support-tickets" },
  whatsapp: { icon: MessageCircle, text: "টি WhatsApp চ্যাটের উত্তর দিন", to: "/admin-panel/whatsapp" },
  login_help: { icon: KeyRound, text: " জন লগইন করতে পারছেন না, সাহায্য করুন", to: "/admin-panel/support-tickets?tab=login-help" },
  sourcing: { icon: PackageSearch, text: "টি প্রোডাক্ট রিকোয়েস্টের উত্তর দিন", to: "/admin-panel/sourcing-requests" },
  products: { icon: Package, text: "টি নতুন প্রোডাক্ট অনুমোদন করুন", to: "/admin-panel/products?approved=0" },
  new_dropshippers: { icon: UserPlus, text: " জন নতুন ড্রপশিপার অনুমোদন করুন", to: "/admin-panel/dropshippers" },
  new_vendors: { icon: Store, text: " জন নতুন ভেন্ডর অনুমোদন করুন", to: "/admin-panel/vendors/inactive" },
  new_marketers: { icon: UserPlus, text: " জন মার্কেটারের আবেদন দেখুন", to: "/admin-panel/marketers?status=pending" },
  kyc: { icon: FileCheck2, text: " জনের KYC যাচাই করুন", to: "/admin-panel/kyc-documents?status=submitted" },
  hires: { icon: BriefcaseBusiness, text: "টি হায়ার রিকোয়েস্ট এক্সপার্টকে দিন", to: "/admin-panel/freelance?status=to_assign" },
  hire_money: { icon: Banknote, text: "টি হায়ার কাজের টাকার হিসাব দেখুন", to: "/admin-panel/freelance?status=money" },
  hire_next: { icon: BriefcaseBusiness, text: "টি হায়ার কাজ এগিয়ে নিন (শুরু, খোঁজ নেওয়া বা শেষ করা)", to: "/admin-panel/freelance?status=needs_you" },
  expert_proofs: { icon: ImageIcon, text: "টি এক্সপার্টের ছবি যাচাই করুন", to: "/admin-panel/freelance?tab=freelancers" },
  marketer_documents: { icon: FileCheck2, text: "টি মার্কেটারের কাগজ (NID) যাচাই করুন", to: "/admin-panel/marketers?status=documents" },
  ad_reports: { icon: ImageIcon, text: "টি অ্যাডের দৈনিক রেজাল্ট যাচাই করুন", to: "/admin-panel/campaigns?tab=reports" },
  ad_reports_missing: { icon: AlarmClock, text: "টি ক্যাম্পেইনের রেজাল্ট আসেনি, মার্কেটারকে বলুন", to: "/admin-panel/campaigns?tab=missing" },
  campaign_help: { icon: HandHelping, text: " জন ক্যাম্পেইনে সাহায্য চেয়েছেন", to: (t) => (t.product_id ? `${product(t)}?view=resellers` : product(t)) },
  vendor_invoices: { icon: ReceiptText, text: "টি ভেন্ডর ইনভয়েসের পেমেন্ট যাচাই করুন", to: "/admin-panel/vendor-invoices?status=paid" },
  payout_flags: { icon: Flag, text: "টি পেআউটের হিসাব মিলছে না, দেখুন", to: "/admin-panel/delivery/carrybee-reconcile" },
  lead_calls: { icon: PhoneCall, text: "টি লিডকে আজ কল করুন", to: "/admin-panel/leads/manage?followup=today" },
  care_review: { icon: HeartHandshake, text: " জনের Take Care সেটআপ রিভিউ করুন", to: "/admin-panel/nursing" },
  stock_needed: { icon: Warehouse, text: "টি প্রোডাক্টের স্টক আনুন", to: product },
  ecommerce_leads: { icon: Globe, text: "টি ওয়েবসাইট লিডে যোগাযোগ করুন", to: "/admin-panel/leads/ecommerce" },
};

const waited = (iso) => {
  const hours = iso ? (Date.now() - new Date(iso).getTime()) / 3600000 : 0;
  if (!iso || hours < 0) return "";
  if (hours < 1) return "এইমাত্র এসেছে";
  return hours < 24 ? `${bn(Math.floor(hours))} ঘণ্টা ধরে অপেক্ষায়` : `${bn(Math.floor(hours / 24))} দিন ধরে অপেক্ষায়`;
};

const details = (t) => [
  t.amount > 0 && `৳${bn(t.amount)}`,
  waited(t.oldest_at) && (t.count > 1 ? `সবচেয়ে পুরনোটি ${waited(t.oldest_at)}` : waited(t.oldest_at)),
].filter(Boolean).join(" · ");

const linkOf = (t) => (typeof TASKS[t.key].to === "function" ? TASKS[t.key].to(t) : TASKS[t.key].to);

function Late({ count, dark }) {
  if (!count) return null;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${dark ? "bg-red-500 text-white" : "bg-red-100 text-red-800"}`}>
      <AlarmClock className="h-3 w-3" aria-hidden="true" />{bn(count)}টি দেরি
    </span>
  );
}
Late.propTypes = { count: PropTypes.number, dark: PropTypes.bool };

export default function TodayTasks() {
  const { data, isLoading, isError, refetch } = useGetTodayTasksQuery(undefined, { pollingInterval: 60000, refetchOnMountOrArgChange: true });
  // A key this version of the website does not know yet is left out.
  const tasks = (data?.data?.tasks || []).filter((t) => TASKS[t.key]);
  const [main, ...rest] = tasks;
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? rest : rest.slice(0, SHOWN);
  const MainIcon = main && TASKS[main.key].icon;
  const today = new Date().toLocaleDateString("bn-BD", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Dhaka" });

  return (
    <section aria-label="আজকের কাজ" className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="bg-gray-900 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="text-lg font-bold sm:text-xl">আজকের কাজ</h1>
          <p className="text-sm text-gray-300">{today}</p>
        </div>

        {isLoading ? (
          <div className="mt-4 h-20 animate-pulse rounded-xl bg-white/10" />
        ) : isError && !data ? (
          <p className="mt-4 text-sm text-gray-200">কাজের তালিকা লোড করা যায়নি। <button type="button" onClick={refetch} className="font-bold underline">আবার চেষ্টা করুন</button></p>
        ) : !main ? (
          <p className="mt-4 flex items-center gap-3 text-base font-semibold"><CheckCircle2 className="h-6 w-6 text-green-400" aria-hidden="true" />সব কাজ শেষ। এখন কিছু অপেক্ষায় নেই 🎉</p>
        ) : (
          <Link to={linkOf(main)} className="group mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-white/10 p-4 transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600"><MainIcon className="h-6 w-6" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1 basis-48">
              <span className="block text-xs font-semibold text-gray-300">সবার আগে করুন</span>
              <span className="block text-lg font-bold leading-snug sm:text-2xl">{bn(main.count)}{TASKS[main.key].text}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-300">{details(main)}<Late count={main.late} dark /></span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-gray-900">
              শুরু করুন<ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        )}
      </div>

      {rest.length > 0 && (
        <div className="p-3 sm:p-4">
          <h2 className="px-2 pb-1 text-sm font-bold text-gray-800">এরপর যা করবেন</h2>
          <ul className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
            {shown.map((t) => {
              const Icon = TASKS[t.key].icon;
              const info = details(t);
              return (
                <li key={t.key}>
                  <Link to={linkOf(t)} className="group flex items-center gap-3 rounded-lg p-2 transition hover:bg-gray-50">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${t.late ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-700"}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-gray-900"><b className="text-base">{bn(t.count)}</b>{TASKS[t.key].text}</span>
                      {(info || t.late > 0) && <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-600">{info}<Late count={t.late} /></span>}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-gray-700" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
          {rest.length > SHOWN && (
            <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="mt-2 w-full rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-200">
              {showAll ? "কম দেখুন" : `আরও ${bn(rest.length - SHOWN)} ধরনের কাজ দেখুন`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
