import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  useGetAdminMarketersQuery,
  useCreateAdminMarketerMutation,
  useUpdateMarketerSuspensionMutation,
  useGetAdminMarketerClientsQuery,
  useEndAdminMarketerClientLinkMutation,
} from "../../../redux/features/marketer";
import { Users, PlusCircle, ChevronLeft, ChevronRight, X, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { imgBaseUrl } from "../../../../config";
import { useApprovePartnerMutation, useRejectPartnerMutation, useSetPartnerLevelMutation } from "../../../redux/features/partnerProfile";
import { CAMPAIGN_TYPES, NICHES, labelOf } from "../../marketer_panel/partnerOptions";

const AdminMarketerClientsPanel = ({ marketerId }) => {
  const [page, setPage] = useState(1);
  const [confirmEnd, setConfirmEnd] = useState(null);

  const { data, isLoading } = useGetAdminMarketerClientsQuery({
    id: marketerId,
    page,
    per_page: 10,
  });
  const [endLink, { isLoading: isEnding }] = useEndAdminMarketerClientLinkMutation();

  const clients = data?.data?.data || [];
  const lastPage = data?.data?.last_page || 1;

  const handleEnd = async () => {
    if (!confirmEnd) return;
    try {
      await endLink({ id: confirmEnd }).unwrap();
      toast.success("ক্লায়েন্ট লিঙ্ক শেষ করা হয়েছে");
      setConfirmEnd(null);
    } catch (err) {
      toast.error(err?.data?.message || "লিঙ্ক শেষ করতে সমস্যা হয়েছে");
      setConfirmEnd(null);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("bn-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) return <div className="p-4 text-sm text-gray-400">লোড হচ্ছে...</div>;

  if (clients.length === 0)
    return <div className="p-4 text-sm text-gray-500">এই মার্কেটারের কোনো ক্লায়েন্ট নেই।</div>;

  return (
    <div className="border-t border-gray-100">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-2 font-medium text-gray-500">ক্লায়েন্ট নাম</th>
              <th className="text-left px-4 py-2 font-medium text-gray-500">সংযুক্তির তারিখ</th>
              <th className="text-right px-4 py-2 font-medium text-gray-500">পদক্ষেপ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {clients.map((rel) => (
              <tr key={rel.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-gray-800">{rel.dropshipper?.name || "—"}</td>
                <td className="px-4 py-2 text-gray-600">{formatDate(rel.accepted_at)}</td>
                <td className="px-4 py-2 text-right">
                  <button
                    onClick={() => setConfirmEnd(rel.id)}
                    className="text-red-600 hover:text-red-800 text-xs font-medium border border-red-200 px-2 py-1 rounded hover:bg-red-50 transition"
                  >
                    লিঙ্ক শেষ করুন
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {lastPage > 1 && (
        <div className="px-4 py-2 flex items-center justify-between border-t border-gray-100">
          <span className="text-xs text-gray-400">পৃষ্ঠা {page}/{lastPage}</span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1 rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-100"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
              disabled={page === lastPage}
              className="p-1 rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-100"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Confirm end modal */}
      {confirmEnd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">ক্লায়েন্ট লিঙ্ক শেষ করবেন?</h3>
            <p className="text-sm text-gray-600 mb-5">
              এই মার্কেটার ও ক্লায়েন্টের সংযোগ স্থায়ীভাবে শেষ হবে।
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmEnd(null)}
                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                বাতিল
              </button>
              <button
                onClick={handleEnd}
                disabled={isEnding}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {isEnding ? "শেষ হচ্ছে..." : "হ্যাঁ, শেষ করুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- Partner application + level (Partner Portal F8) ---------- */
const imgUrl = (p) => (!p ? "" : /^https?:\/\//i.test(p) ? p : `${imgBaseUrl}/${p}`);
const LEVEL_BADGE = { pro: ["Upper Level (Pro)", "bg-emerald-100 text-emerald-800"], mid: ["Mid Level", "bg-amber-100 text-amber-800"] };
const APP_BADGE = { pending: ["আবেদন অপেক্ষমান", "bg-amber-100 text-amber-800"], rejected: ["আবেদন বাতিল", "bg-gray-200 text-gray-700"] };

const MarketerApplicationPanel = ({ marketer }) => {
  const p = marketer.marketer_profile;
  const [setLevel, { isLoading }] = useSetPartnerLevelMutation();
  const changeLevel = async (level) => {
    try {
      await setLevel({ id: marketer.id, level }).unwrap();
      toast.success("লেভেল আপডেট হয়েছে — নতুন ডেলিভারড অর্ডারে রেট প্রযোজ্য");
    } catch (err) {
      toast.error(err?.data?.message || "লেভেল আপডেট করা যায়নি");
    }
  };
  if (!p) {
    return (
      <div className="border-t border-gray-100 bg-gray-50 px-4 py-3 text-xs text-gray-600">
        অ্যাডমিন তৈরি করা মার্কেটার — আবেদনের তথ্য নেই। লেভেল:{" "}
        <select disabled={isLoading} defaultValue="" onChange={(e) => e.target.value && changeLevel(e.target.value)} className="rounded border border-gray-300 px-1 py-0.5">
          <option value="">নির্ধারিত নয়</option><option value="pro">Upper Level (Pro)</option><option value="mid">Mid Level</option>
        </select>
      </div>
    );
  }
  const rows = [
    ["WhatsApp", p.whatsapp],
    ["Facebook", p.facebook_page && <a href={p.facebook_page} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline break-all">{p.facebook_page}</a>],
    ["Portfolio", p.portfolio_url ? <a href={p.portfolio_url} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline break-all">{p.portfolio_url}</a> : "—"],
    ["মোট অ্যাড খরচ", `$${Number(p.ad_spend_usd || 0).toLocaleString("en-US")}`],
    ["মোট ক্যাম্পেইন", Number(p.campaigns_run || 0).toLocaleString("en-US")],
    ["নিশ", labelOf(NICHES, p.niche)],
    ["ক্যাম্পেইনের ধরন", labelOf(CAMPAIGN_TYPES, p.campaign_type)],
  ];
  return (
    <div className="space-y-3 border-t border-gray-100 bg-gray-50/70 px-4 py-4 text-sm">
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex gap-2">
          {p.avatar ? <img src={imgUrl(p.avatar)} alt="" className="h-14 w-14 rounded-full border border-gray-200 object-cover" /> : null}
          {p.agency_logo ? <img src={imgUrl(p.agency_logo)} alt="" className="h-14 w-14 rounded-lg border border-gray-200 bg-white object-contain" /> : null}
        </div>
        <dl className="grid flex-1 grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
          {rows.map(([k, v]) => (<div key={k} className="flex gap-2"><dt className="w-28 shrink-0 text-gray-500">{k}</dt><dd className="font-medium text-gray-800">{v || "—"}</dd></div>))}
        </dl>
        {p.campaign_screenshot && (
          <a href={imgUrl(p.campaign_screenshot)} target="_blank" rel="noreferrer" className="shrink-0 text-center text-[11px] text-gray-600">
            <img src={imgUrl(p.campaign_screenshot)} alt="Campaign screenshot" className="h-20 w-32 rounded-lg border border-gray-200 object-cover" />ক্যাম্পেইন স্ক্রিনশট
          </a>
        )}
      </div>
      {p.application_status === "rejected" && p.rejection_reason && <p className="rounded bg-gray-100 px-3 py-2 text-xs text-gray-700">বাতিলের কারণ: {p.rejection_reason}</p>}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-gray-700">লেভেল:</span>
        <select disabled={isLoading} value={p.level_source === "admin" ? p.level : "auto"} onChange={(e) => changeLevel(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-2 py-1">
          <option value="auto">স্বয়ংক্রিয় ({p.level === "pro" ? "Pro" : "Mid"} — খরচ/ক্যাম্পেইন অনুযায়ী)</option>
          <option value="pro">Upper Level (Pro) — ২০%</option>
          <option value="mid">Mid Level — ১৫%</option>
        </select>
        <span className="text-gray-500">কাস্টম কমিশন রেট থাকলে সেটিই প্রযোজ্য (Marketer Commissions)।</span>
      </div>
    </div>
  );
};

const ApplicationActions = ({ marketer }) => {
  const [approve, { isLoading: approving }] = useApprovePartnerMutation();
  const [reject, { isLoading: rejecting }] = useRejectPartnerMutation();
  const onApprove = async () => {
    try {
      await approve(marketer.id).unwrap();
      toast.success("পার্টনার অনুমোদিত — ইমেইল পাঠানো হয়েছে");
    } catch (err) {
      toast.error(err?.data?.message || "অনুমোদন করা যায়নি");
    }
  };
  const onReject = async () => {
    const reason = window.prompt("আবেদন বাতিলের কারণ লিখুন (আবেদনকারী দেখতে পাবেন):", "");
    if (reason === null) return;
    if (reason.trim().length < 3) { toast.error("কারণ লিখুন"); return; }
    try {
      await reject({ id: marketer.id, reason: reason.trim() }).unwrap();
      toast.success("আবেদন বাতিল করা হয়েছে");
    } catch (err) {
      toast.error(err?.data?.message || "বাতিল করা যায়নি");
    }
  };
  return (
    <>
      <button type="button" onClick={onApprove} disabled={approving || rejecting} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50">অনুমোদন করুন</button>
      <button type="button" onClick={onReject} disabled={approving || rejecting} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">বাতিল</button>
    </>
  );
};

const AdminMarketers = () => {
  const [page, setPage] = useState(1);
  const [params] = useSearchParams();
  const [status, setStatus] = useState(params.get("status") || "all"); // partner applications (F8)
  const [expandedId, setExpandedId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", business_name: "" });
  const [formError, setFormError] = useState("");

  const { data, isLoading, isError, refetch } = useGetAdminMarketersQuery({ page, per_page: 20, status });
  const [createMarketer, { isLoading: isCreating }] = useCreateAdminMarketerMutation();
  const [updateSuspension] = useUpdateMarketerSuspensionMutation();

  const marketers = data?.data?.data || [];
  const pendingCount = data?.data?.pending_count || 0;
  const tabCounts = { active: data?.data?.active_count, inactive: data?.data?.inactive_count, pending: pendingCount };
  const [switching, setSwitching] = useState(null);
  const lastPage = data?.data?.last_page || 1;

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || !form.email.trim()) {
      setFormError("নাম এবং ইমেইল আবশ্যক");
      return;
    }
    try {
      const payload = { name: form.name.trim(), email: form.email.trim() };
      if (form.business_name.trim()) payload.business_name = form.business_name.trim();
      await createMarketer(payload).unwrap();
      toast.success("মার্কেটার তৈরি হয়েছে");
      setShowCreateModal(false);
      setForm({ name: "", email: "", business_name: "" });
      refetch();
    } catch (err) {
      setFormError(err?.data?.message || "মার্কেটার তৈরি করতে সমস্যা হয়েছে");
    }
  };

  const handleToggleBan = async (marketer) => {
    const newBanned = marketer.banned ? 0 : 1;
    if (newBanned && !window.confirm(`${marketer.name}-এর অ্যাকাউন্ট নিষ্ক্রিয় করবেন? তিনি আর লগইন করতে পারবেন না।`)) return;
    setSwitching(marketer.id);
    try {
      await updateSuspension({ id: marketer.id, banned: newBanned }).unwrap();
      toast.success(newBanned ? "মার্কেটার নিষ্ক্রিয় করা হয়েছে" : "মার্কেটার সক্রিয় করা হয়েছে");
    } catch (err) {
      toast.error(err?.data?.message || "স্ট্যাটাস পরিবর্তন করতে সমস্যা হয়েছে");
    } finally {
      setSwitching(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">মার্কেটার তালিকা</h1>
          <p className="text-sm text-gray-500 mt-1">সমস্ত মার্কেটার পরিচালনা করুন</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <PlusCircle className="w-4 h-4" />
          নতুন মার্কেটার
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {[["all", "সব"], ["active", "সক্রিয়"], ["inactive", "নিষ্ক্রিয়"], ["pending", "নতুন আবেদন"], ["documents", "কাগজ যাচাই বাকি"], ["approved", "অনুমোদিত"], ["rejected", "বাতিল"]].map(([v, l]) => (
          <button key={v} type="button" aria-pressed={status === v} onClick={() => { setStatus(v); setPage(1); setExpandedId(null); }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${status === v ? "border-blue-700 bg-blue-700 text-white" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>
            {l}
            {v === "pending" && pendingCount > 0 && <span className="ml-1 rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-amber-950">{pendingCount}</span>}
            {(v === "active" || v === "inactive") && tabCounts[v] != null && (
              <span className={`ml-1 rounded-full px-1.5 text-[10px] font-bold ${status === v ? "bg-white/25 text-white" : v === "active" ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"}`}>{tabCounts[v]}</span>
            )}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">লোড হচ্ছে...</div>
        ) : isError ? (
          <div className="p-8 text-center">
            <p className="text-red-600 text-sm mb-2">তথ্য লোড করতে সমস্যা হয়েছে।</p>
            <button onClick={refetch} className="text-emerald-600 text-sm underline">
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : marketers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">এখনো কোনো মার্কেটার নেই।</p>
          </div>
        ) : (
          <div>
            {marketers.map((marketer) => (
              <div key={marketer.id} className="border-b border-gray-100 last:border-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 hover:bg-gray-50">
                  <div className="min-w-0 flex-1 basis-48">
                    <Link to={`/admin-panel/marketers/${marketer.id}`} className="block truncate font-medium text-gray-900 hover:underline">{marketer.name}</Link>
                    <p className="text-xs text-gray-500 truncate">{marketer.email}</p>
                    {marketer.business_name && (
                      <p className="text-xs text-gray-400 truncate">{marketer.business_name}</p>
                    )}
                    <div className="mt-1 flex flex-wrap gap-1">
                      {LEVEL_BADGE[marketer.marketer_profile?.level] && (
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${LEVEL_BADGE[marketer.marketer_profile.level][1]}`}>{LEVEL_BADGE[marketer.marketer_profile.level][0]}</span>
                      )}
                      {marketer.commission_rate != null && <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">{marketer.commission_rate}% কমিশন</span>}
                    </div>
                  </div>
                  {APP_BADGE[marketer.marketer_profile?.application_status] ? (
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${APP_BADGE[marketer.marketer_profile?.application_status][1]}`}>{APP_BADGE[marketer.marketer_profile?.application_status][0]}</span>
                  ) : (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      marketer.banned
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {marketer.banned ? "নিষ্ক্রিয়" : "সক্রিয়"}
                  </span>
                  )}
                  {marketer.marketer_profile?.application_status === "pending" ? <ApplicationActions marketer={marketer} /> : marketer.marketer_profile?.application_status === "rejected" ? null : (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!marketer.banned}
                    aria-label={`${marketer.name} — অ্যাকাউন্ট ${marketer.banned ? "নিষ্ক্রিয়" : "সক্রিয়"}`}
                    title={marketer.banned ? "চালু করুন" : "নিষ্ক্রিয় করুন"}
                    disabled={switching === marketer.id}
                    onClick={() => handleToggleBan(marketer)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      marketer.banned ? "bg-gray-300" : "bg-green-500"
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${marketer.banned ? "translate-x-1" : "translate-x-6"}`} />
                  </button>
                  )}
                  <Link to={`/admin-panel/marketers/${marketer.id}${marketer.marketer_profile?.application_status === "pending" || status === "documents" ? "?tab=documents" : ""}`} className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100">{marketer.marketer_profile?.application_status === "pending" ? "NID যাচাই" : "বিস্তারিত"}</Link>
                  <button
                    onClick={() =>
                      setExpandedId(expandedId === marketer.id ? null : marketer.id)
                    }
                    className="text-gray-400 hover:text-gray-700 p-1"
                    title="ক্লায়েন্ট দেখুন"
                  >
                    {expandedId === marketer.id ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {expandedId === marketer.id && (
                  <>
                    <MarketerApplicationPanel marketer={marketer} />
                    {marketer.marketer_profile?.application_status !== "pending" && marketer.marketer_profile?.application_status !== "rejected" && <AdminMarketerClientsPanel marketerId={marketer.id} />}
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {lastPage > 1 && (
          <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              পৃষ্ঠা {page} / {lastPage}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                disabled={page === lastPage}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">নতুন মার্কেটার তৈরি করুন</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setFormError("");
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">নাম *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  placeholder="পূর্ণ নাম"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ইমেইল *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                  placeholder="example@email.com"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ব্যবসার নাম (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={form.business_name}
                  onChange={(e) => setForm((f) => ({ ...f, business_name: e.target.value }))}
                  placeholder="ব্যবসার নাম"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              {formError && <p className="text-red-500 text-sm">{formError}</p>}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setFormError("");
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 bg-emerald-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isCreating ? "তৈরি হচ্ছে..." : "তৈরি করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMarketers;
