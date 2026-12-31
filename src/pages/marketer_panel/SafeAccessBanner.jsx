import { Eye, Loader2, PencilLine } from "lucide-react";
import { toast } from "sonner";
import { useEndSafeAccessMutation, useGetSafeAccessQuery, useSetSafeAccessModeMutation } from "../../redux/features/marketerSafety";
import { getImpersonation, leaveImpersonation } from "../../utils/impersonation";

/** On top of the marketer's panel while an admin is inside it. */
export default function SafeAccessBanner() {
  const who = getImpersonation();
  const { data } = useGetSafeAccessQuery();
  const [setMode, { isLoading: changing }] = useSetSafeAccessModeMutation();
  const [end, { isLoading: ending }] = useEndSafeAccessMutation();
  const s = data?.data;
  const full = s?.mode === "full";
  const change = async (mode) => {
    if (mode === s?.mode) return;
    try { await setMode(mode).unwrap(); } catch (err) { toast.error(err?.data?.message || "Could not change."); }
  };
  const back = async () => {
    try { await end().unwrap(); } catch { /* it ends by itself after two hours */ }
    leaveImpersonation(`/admin-panel/marketers/${who.userId}`);
  };
  const option = (mode, Icon, text) => (
    <button type="button" disabled={!s || changing} aria-pressed={s?.mode === mode} onClick={() => change(mode)}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-bold ${s?.mode === mode ? "bg-gray-900 text-white" : "bg-white text-gray-800 hover:bg-gray-100"}`}><Icon className="h-3.5 w-3.5" />{text}</button>
  );
  return (
    <div role="status" className={`flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 text-xs text-gray-900 ${full ? "bg-red-200" : "bg-amber-200"}`}>
      <p className="min-w-0 flex-1 basis-60"><b>Viewing as Admin{s?.admin && ` (${s.admin})`}: {who?.name || "marketer"}</b><span className="block">{full ? "Full action: what you do here counts as this marketer, and is written in the history." : "View only: nothing can be changed."}</span></p>
      <div role="group" aria-label="What you can do" className="inline-flex overflow-hidden rounded-lg border border-gray-900">{option("read", Eye, "View only")}{option("full", PencilLine, "Full action")}</div>
      <button type="button" disabled={ending} onClick={back} className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 font-bold text-white hover:bg-black disabled:opacity-60">{ending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Return to admin</button>
    </div>
  );
}
