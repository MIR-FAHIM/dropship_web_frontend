import PropTypes from "prop-types";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useStartSafeAccessMutation } from "../../../redux/features/marketerSafety";
import { openMarketerTab } from "../../../utils/impersonation";

/** Opens the marketer's own panel in a new tab, view only at first. The admin's login in this tab does not change. */
export default function SafeAccessButton({ marketerId, name, path, small = false }) {
  const [start, { isLoading }] = useStartSafeAccessMutation();
  const open = async (e) => {
    e.stopPropagation();
    const tab = window.open("", "_blank"); // inside the click, so the browser does not block it
    try {
      const { data } = await start(marketerId).unwrap();
      if (!openMarketerTab(tab, { ...data, path })) toast.error("The new tab was blocked. Allow pop-ups for this site.");
    } catch (err) {
      tab?.close();
      toast.error(err?.data?.message || "Could not open the panel.");
    }
  };
  return (
    <button type="button" onClick={open} disabled={isLoading} title={`Open the panel of ${name || "this marketer"} in a new tab`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-teal-600 bg-white font-bold text-teal-700 hover:bg-teal-50 disabled:opacity-50 ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"}`}>
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}Safe access
    </button>
  );
}
SafeAccessButton.propTypes = { marketerId: PropTypes.number.isRequired, name: PropTypes.string, path: PropTypes.string, small: PropTypes.bool };
