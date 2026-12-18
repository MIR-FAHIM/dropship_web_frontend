import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, Loader2, Receipt, Search, X } from "lucide-react";
import useUrlFilters from "../../../hooks/useUrlFilters";
import { useGetPayoutInvoiceQuery, useListPayoutInvoicesQuery } from "../../../redux/features/dropshipperPayout";
import PayoutInvoiceDocument, { METHOD_LABELS, PayoutStatusPill, bdt, fmtDateTime } from "../../../components/shared/PayoutInvoiceDocument";
import { track } from "../../../utils/activityTracker";

/* eslint-disable react/prop-types */
const InvoiceDialog = ({ invoiceId, onClose }) => {
  const { data, isFetching } = useGetPayoutInvoiceQuery(invoiceId);
  const invoice = data?.data;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3" role="dialog" aria-modal="true">
      <div className="relative max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-gray-50 p-5 shadow-2xl">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600" aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        {isFetching && !invoice ? (
          <div className="flex items-center gap-2 p-6 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> ইনভয়েস লোড হচ্ছে…</div>
        ) : !invoice ? (
          <p className="p-6 text-sm text-red-600">ইনভয়েস পাওয়া যায়নি।</p>
        ) : (
          <div className="pt-4"><PayoutInvoiceDocument invoice={invoice} /></div>
        )}
      </div>
    </div>
  );
};
/* eslint-enable react/prop-types */

/**
 * Dropshipper's payout invoices: every profit payment ResellerBrain made to them,
 * with the orders it covered. Server returns only their own invoices.
 */
const PayoutInvoices = () => {
  const navigate = useNavigate();
  // Page and filters live in the URL (?status=paid&search=PAY-…&open=1).
  const { get, update, clear, hasAny } = useUrlFilters();
  const page = Number(get("page", "1")) || 1;
  const setPage = (p) => update({ page: p > 1 ? p : "" }, { resetPage: false });
  const status = get("status", "all");
  const urlSearch = get("search");
  const [search, setSearch] = useState(urlSearch);
  const [viewId, setViewId] = useState(null);
  const [autoOpen, setAutoOpen] = useState(get("open") === "1");

  useEffect(() => { setSearch(urlSearch); }, [urlSearch]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (search.trim() !== urlSearch) update({ search: search.trim() });
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const params = { page };
  if (status !== "all") params.status = status;
  if (urlSearch) params.search = urlSearch;
  const { data, isLoading, isFetching } = useListPayoutInvoicesQuery(params);
  const pageData = data?.data?.invoices || {};
  const invoices = pageData.data || [];
  const summary = data?.data?.summary || {};

  // ?open=1 opens the invoice straight away when the search finds exactly one.
  useEffect(() => {
    if (!autoOpen || isFetching || !data) return;
    if (invoices.length === 1) setViewId(invoices[0].id);
    setAutoOpen(false);
    update({ open: "" }, { resetPage: false });
  }, [autoOpen, isFetching, data, invoices, update]);

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate(-1)} className="rounded-lg p-2 hover:bg-gray-100" aria-label="Back">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-gray-800"><Receipt className="h-5 w-5 text-emerald-600" /> প্রফিট পেআউট ইনভয়েস</h1>
          <p className="text-xs text-gray-500">আপনার অর্ডারের প্রফিট কবে, কীভাবে এবং কোন অর্ডারের জন্য পরিশোধ করা হয়েছে।</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs text-gray-500">মোট পরিশোধিত</p>
          <p className="mt-1 font-mono text-lg font-bold text-emerald-700">{bdt(summary.paid_total)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs text-gray-500">ইনভয়েস হয়েছে, পেমেন্ট বাকি</p>
          <p className="mt-1 font-mono text-lg font-bold text-amber-700">{bdt(summary.pending_total)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={status}
          onChange={(e) => update({ status: e.target.value })}
          aria-label="পেমেন্ট স্ট্যাটাস"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700"
        >
          <option value="all">সব স্ট্যাটাস</option>
          <option value="paid">পরিশোধিত</option>
          <option value="pending">পেমেন্ট বাকি</option>
          <option value="cancelled">বাতিল</option>
        </select>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ইনভয়েস নং বা ট্রানজেকশন আইডি"
            aria-label="ইনভয়েস নং বা ট্রানজেকশন আইডি দিয়ে খুঁজুন"
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 placeholder:text-gray-500"
          />
        </div>
        {hasAny(["page"]) && (
          <button
            type="button"
            onClick={() => { clear(); setSearch(""); }}
            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[620px] text-left text-sm tabular-nums">
          <thead className="bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="px-4 py-3 font-semibold">ইনভয়েস</th>
              <th className="px-4 py-3 font-semibold">অর্ডার</th>
              <th className="px-4 py-3 text-right font-semibold">পরিমাণ</th>
              <th className="px-4 py-3 font-semibold">পেমেন্ট</th>
              <th className="px-4 py-3 font-semibold">স্ট্যাটাস</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className={isFetching ? "opacity-60" : ""}>
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">{hasAny(["page"]) ? "এই ফিল্টারে কোনো ইনভয়েস পাওয়া যায়নি।" : "এখনো কোনো পেআউট ইনভয়েস নেই। অর্ডার ডেলিভারি ও কুরিয়ার পেমেন্টের পর প্রফিট পরিশোধ হলে এখানে দেখা যাবে।"}</td></tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => { track("payout.invoice_view", { subjectId: inv.id }); setViewId(inv.id); }} className="font-mono text-xs font-semibold text-blue-600 hover:underline">{inv.invoice_number}</button>
                    <p className="text-[11px] text-gray-400">{fmtDateTime(inv.paid_at || inv.created_at)}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{inv.orders_count}টি</td>
                  <td className="px-4 py-3 text-right font-semibold">{bdt(inv.total_dropshipper_payout)}</td>
                  <td className="px-4 py-3 text-xs">
                    {inv.status === "paid" ? (
                      <>
                        <p>{METHOD_LABELS[inv.payment_method] || inv.payment_method}</p>
                        {inv.payment_method !== "wallet" && inv.trx_id && <p className="font-mono text-[11px] text-gray-400">{inv.trx_id}</p>}
                      </>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3"><PayoutStatusPill status={inv.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => { track("payout.invoice_view", { subjectId: inv.id }); setViewId(inv.id); }} className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-100">
                      <Eye className="h-3.5 w-3.5" /> দেখুন
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pageData.last_page > 1 && (
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>Page {pageData.current_page} / {pageData.last_page}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">আগের</button>
            <button type="button" disabled={page >= pageData.last_page} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">পরের</button>
          </div>
        </div>
      )}

      {viewId && <InvoiceDialog invoiceId={viewId} onClose={() => setViewId(null)} />}
    </div>
  );
};

export default PayoutInvoices;
