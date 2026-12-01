import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ChevronDown, ChevronRight, Loader2, Search } from "lucide-react";
import { useGetPaymentErrorLogsQuery } from "../../../redux/features/errorLog";
import { dropshipperDetailsPath } from "../../../components/shared/DropshipperLink";

const CONTEXTS = [
  { key: "", label: "All payment errors" },
  { key: "recharge_request", label: "Wallet recharge request" },
  { key: "advance_pay", label: "Reliability balance payment" },
  { key: "checkout_advance", label: "Checkout with advance" },
  { key: "recharge_approve", label: "Recharge approve (admin)" },
  { key: "recharge_reject", label: "Recharge reject (admin)" },
  { key: "advance_approve", label: "Advance approve (admin)" },
  { key: "advance_reject", label: "Advance reject (admin)" },
];

const CONTEXT_STYLE = {
  recharge_request: "bg-sky-50 text-sky-700 border-sky-200",
  advance_pay: "bg-amber-50 text-amber-800 border-amber-200",
  checkout_advance: "bg-orange-50 text-orange-700 border-orange-200",
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "-"
    : d.toLocaleString("en-BD", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
};

const pretty = (raw) => {
  if (!raw) return "-";
  try {
    return JSON.stringify(typeof raw === "string" ? JSON.parse(raw) : raw, null, 2);
  } catch {
    return String(raw);
  }
};

const Row = ({ log }) => {
  const [open, setOpen] = useState(false);
  const user = log.user;
  const isDropshipper = !user?.user_type || user.user_type === "dropshipper";

  return (
    <>
      <tr className="border-t border-gray-100 align-top hover:bg-gray-50/60">
        <td className="px-3 py-2.5 whitespace-nowrap text-xs text-gray-500">{formatDateTime(log.created_at)}</td>
        <td className="px-3 py-2.5">
          <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CONTEXT_STYLE[log.context] || "bg-gray-50 text-gray-700 border-gray-200"}`}>
            {log.context_label || log.context}
          </span>
          {log.status_code && (
            <span className={`ml-1.5 text-[11px] font-mono font-bold ${log.status_code >= 500 ? "text-red-700" : "text-gray-500"}`}>{log.status_code}</span>
          )}
        </td>
        <td className="px-3 py-2.5 text-xs">
          {user ? (
            <>
              {isDropshipper ? (
                <Link to={dropshipperDetailsPath(user.id)} className="font-semibold text-gray-800 hover:text-blue-700 hover:underline">
                  {user.name}
                </Link>
              ) : (
                <span className="font-semibold text-gray-800">{user.name} <span className="font-normal text-gray-400">({user.user_type})</span></span>
              )}
              {user.phone && <p className="text-[11px] text-gray-400">{user.phone}</p>}
            </>
          ) : (
            <span className="text-gray-400">—</span>
          )}
        </td>
        <td className="px-3 py-2.5 text-xs">
          {log.order_id ? (
            <Link to={`/admin-panel/orders/${log.order_id}`} className="font-mono font-semibold text-blue-700 hover:underline">
              {log.order?.order_number || `#${log.order_id}`}
            </Link>
          ) : log.topup_id ? (
            <span className="text-gray-600">Recharge #{log.topup_id}</span>
          ) : (
            <span className="text-gray-400">—</span>
          )}
        </td>
        <td className="px-3 py-2.5 text-xs">
          {log.trx_id ? <span className="font-mono font-semibold text-gray-800">{log.trx_id}</span> : <span className="text-gray-400">—</span>}
          {(log.amount != null || log.payment_method) && (
            <p className="text-[11px] text-gray-500">
              {log.amount != null && `৳${Number(log.amount).toLocaleString("en-US")}`}
              {log.amount != null && log.payment_method && " · "}
              {log.payment_method && <span className="uppercase">{log.payment_method}</span>}
            </p>
          )}
        </td>
        <td className="px-3 py-2.5 text-xs text-red-700 font-medium min-w-[220px]">{log.message}</td>
        <td className="px-3 py-2.5">
          <button type="button" onClick={() => setOpen((v) => !v)} className="text-gray-400 hover:text-gray-700" aria-label="Show request">
            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-gray-50">
          <td colSpan={7} className="px-4 py-3">
            <div className="grid gap-3 md:grid-cols-2 text-[11px]">
              <div>
                <p className="font-bold text-gray-600 mb-1">Request</p>
                <pre className="max-h-60 overflow-auto rounded-lg bg-white border border-gray-200 p-2 text-gray-700">{pretty(log.request_data)}</pre>
              </div>
              <div className="space-y-2">
                {log.errors && (
                  <div>
                    <p className="font-bold text-gray-600 mb-1">Errors</p>
                    <pre className="max-h-32 overflow-auto rounded-lg bg-white border border-gray-200 p-2 text-red-700">{pretty(log.errors)}</pre>
                  </div>
                )}
                <p className="text-gray-500 break-all"><span className="font-bold text-gray-600">URL:</span> {log.method} {log.url}</p>
                <p className="text-gray-500"><span className="font-bold text-gray-600">IP:</span> {log.ip_address || "—"}</p>
                <p className="text-gray-500 break-all"><span className="font-bold text-gray-600">Device:</span> {log.user_agent || "—"}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

/** Admin → Error logs → Payment: failed wallet recharges and order advance payments. */
const PaymentErrorLogTab = () => {
  const [page, setPage] = useState(1);
  const [context, setContext] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const params = useMemo(() => {
    const p = { page };
    if (context) p.context = context;
    if (search) p.search = search;
    return p;
  }, [page, context, search]);

  const { data, isLoading, isFetching, isError, error } = useGetPaymentErrorLogsQuery(params, { refetchOnMountOrArgChange: true });
  const paged = data?.data;
  const rows = paged?.data || [];
  const lastPage = paged?.last_page || 1;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 p-3 flex flex-wrap items-center gap-2">
        <select
          value={context}
          onChange={(e) => {
            setContext(e.target.value);
            setPage(1);
          }}
          className="text-sm border border-gray-200 rounded-lg px-2.5 py-2 bg-white"
        >
          {CONTEXTS.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
            setPage(1);
          }}
          className="relative flex-1 min-w-[220px]"
        >
          <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Trx ID, order number, dropshipper name/phone, message…"
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg"
          />
        </form>
        <span className="text-xs text-gray-500">Total: {paged?.total ?? 0}</span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-red-500" />
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
          {error?.status === 403 ? "Only admins with accounts access can see payment errors." : "Failed to load payment error logs."}
        </div>
      ) : rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <AlertTriangle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">No payment errors found.</p>
        </div>
      ) : (
        <div className={`bg-white rounded-xl border border-gray-200 overflow-x-auto ${isFetching ? "opacity-60" : ""}`}>
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Time</th>
                <th className="px-3 py-2.5 font-semibold">Type</th>
                <th className="px-3 py-2.5 font-semibold">Who</th>
                <th className="px-3 py-2.5 font-semibold">Order / Recharge</th>
                <th className="px-3 py-2.5 font-semibold">Trx · Amount</th>
                <th className="px-3 py-2.5 font-semibold">Error shown</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {rows.map((log) => (
                <Row key={log.id} log={log} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {lastPage > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {lastPage}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
            disabled={page === lastPage}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentErrorLogTab;
