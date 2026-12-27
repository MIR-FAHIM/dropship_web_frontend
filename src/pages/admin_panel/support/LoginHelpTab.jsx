/* eslint-disable react/prop-types */
import { useState } from "react";
import { Check, KeyRound, Loader2, MessageCircle, RefreshCw, Search, X } from "lucide-react";
import DropshipperLink from "../../../components/shared/DropshipperLink";
import WaTemplateSendModal from "../../../components/shared/WaTemplateSendModal";
import { useGetLoginHelpQuery } from "../../../redux/features/support";
import AdminResetPasswordCard from "../dropshippers/AdminResetPasswordCard";

const PERIODS = [
  { days: 1, label: "Last 24 hours" },
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
];

const STATUSES = [
  { key: "all", label: "All" },
  { key: "waiting", label: "Not messaged" },
  { key: "messaged", label: "Messaged" },
];

// {name|ভাই} and {admin_name} are filled in by the server; the admin can edit before sending.
const HELP_MESSAGE = [
  "আসসালামু আলাইকুম {name|ভাই}!",
  "",
  "আমরা দেখলাম আপনি ResellerBrain-এ লগইন করার চেষ্টা করেছেন, কিন্তু পাসওয়ার্ড না মেলায় লগইন হয়নি।",
  "",
  "আমরা কি আপনাকে সাহায্য করব, নাকি আপনার পাসওয়ার্ড রিসেট করে দেব?",
  "",
  "নিজে রিসেট করতে চাইলে এই লিংকে যান:",
  `👉 ${window.location.origin}/forgot-password`,
  "",
  "ধন্যবাদ,",
  "{admin_name}, ResellerBrain Team",
].join("\n");

const TYPE_LABELS = { dropshipper: "Dropshipper", vendor: "Vendor", marketer: "Marketer" };

const fmt = (v) =>
  v ? new Date(v).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }) : "—";

const Pill = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-full border px-3.5 py-1 text-xs font-medium ${active ? "border-red-600 bg-red-600 text-white" : "border-gray-300 bg-white hover:bg-gray-50"}`}
  >
    {children}
  </button>
);

/** People who typed a wrong password and have not signed in since. They leave the list when they sign in. */
const LoginHelpTab = () => {
  const [days, setDays] = useState(30);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [messageTo, setMessageTo] = useState(null);
  const [resetFor, setResetFor] = useState(null);

  const { data, isLoading, isFetching, isError, refetch } = useGetLoginHelpQuery(
    { days },
    { refetchOnMountOrArgChange: true, pollingInterval: 60000 }
  );
  const { people = [], total = 0, not_messaged: notMessaged = 0 } = data?.data || {};

  const needle = search.trim().toLowerCase();
  const rows = people.filter(
    (p) =>
      (status === "all" || (status === "messaged") === Boolean(p.messaged_at)) &&
      (!needle || `${p.name} ${p.phone} ${p.email} ${p.user_id}`.toLowerCase().includes(needle))
  );

  return (
    <div className="space-y-4 text-sm text-gray-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">
            {total} {total === 1 ? "person" : "people"} could not log in · {notMessaged} not messaged yet
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            They typed a wrong password and have not logged in since. When they log in, they leave this list by themselves.
          </p>
        </div>
        <button
          type="button"
          onClick={refetch}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {STATUSES.map((s) => (
          <Pill key={s.key} active={status === s.key} onClick={() => setStatus(s.key)}>{s.label}</Pill>
        ))}
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          aria-label="Period"
          className="rounded-lg border border-gray-300 bg-white py-1.5 pl-3 pr-8 text-xs"
        >
          {PERIODS.map((p) => <option key={p.days} value={p.days}>{p.label}</option>)}
        </select>
        <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-gray-300 bg-white px-2.5 sm:max-w-xs">
          <Search className="h-3.5 w-3.5 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, phone, email or ID"
            aria-label="Search"
            className="w-full border-0 bg-transparent py-1.5 text-xs outline-none focus:ring-0"
          />
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <p className="flex items-center justify-center gap-2 py-12 text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading...</p>
        ) : isError ? (
          <p className="py-12 text-center text-red-600">Could not load the list. Press Refresh to try again.</p>
        ) : rows.length === 0 ? (
          <p className="py-12 text-center text-gray-500">{people.length ? "Nobody matches this filter." : "Nobody is stuck at login right now."}</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {rows.map((p) => (
              <li key={p.user_id} className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    <DropshipperLink id={p.user_id} userType={p.user_type}>{p.name || `#${p.user_id}`}</DropshipperLink>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-normal text-gray-600">{TYPE_LABELS[p.user_type] || p.user_type || "User"}</span>
                    {!p.is_active && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-normal text-amber-800" title="The right password will not let them in until the account is activated">
                        Account not active
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 break-all text-xs text-gray-500">{[p.phone, p.email].filter(Boolean).join(" · ") || "No phone or email"}</p>
                </div>
                <div className="text-xs lg:w-44">
                  <p className="font-medium text-red-700">{p.attempts} wrong {p.attempts === 1 ? "try" : "tries"}</p>
                  <p className="text-gray-500">Last: {fmt(p.last_failed_at)}</p>
                </div>
                <div className="space-y-0.5 text-xs lg:w-52">
                  {p.messaged_at ? (
                    <p className="flex items-center gap-1 text-emerald-700"><Check className="h-3.5 w-3.5 shrink-0" /> Messaged {fmt(p.messaged_at)}{p.messaged_by ? `, ${p.messaged_by}` : ""}</p>
                  ) : (
                    <p className="text-gray-500">Not messaged yet</p>
                  )}
                  {p.password_reset_at && (
                    <p className="flex items-center gap-1 text-blue-700"><KeyRound className="h-3.5 w-3.5 shrink-0" /> Password changed {fmt(p.password_reset_at)}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 lg:w-64 lg:justify-end">
                  {p.user_type === "dropshipper" && (
                    <button
                      type="button"
                      onClick={() => setResetFor(p)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
                    >
                      <KeyRound className="h-3.5 w-3.5" /> Reset password
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setMessageTo(p)}
                    disabled={!p.phone}
                    title={p.phone ? undefined : "This account has no phone number"}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {total > people.length && <p className="text-xs text-gray-500">Showing the latest {people.length} of {total}. Choose a shorter period to see fewer.</p>}

      <WaTemplateSendModal
        open={Boolean(messageTo)}
        onClose={() => setMessageTo(null)}
        targetType="user"
        targetId={messageTo?.user_id}
        phone={messageTo?.phone}
        name={messageTo?.name}
        defaultBody={HELP_MESSAGE}
      />

      {resetFor && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label="Reset password">
          <div className="absolute inset-0 bg-black/50" onClick={() => setResetFor(null)} />
          <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-5 py-3">
              <div>
                <h2 className="text-base font-bold">Reset password</h2>
                <p className="text-xs text-gray-500">{resetFor.name} · {resetFor.phone || resetFor.email}</p>
              </div>
              <button type="button" onClick={() => setResetFor(null)} aria-label="Close" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><X className="h-5 w-5" /></button>
            </div>
            <AdminResetPasswordCard dropshipper={{ id: resetFor.user_id, name: resetFor.name }} onDone={() => setResetFor(null)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginHelpTab;
