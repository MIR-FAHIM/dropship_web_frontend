import { useState } from "react";
import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";
import { Check, Copy, Truck } from "lucide-react";

/**
 * Consignment ID + copy + "Live Track" button, the same look as the
 * "Live Delivery Tracking" card on the order details page.
 * Used by the reseller order list and the vendor order list / product history.
 */

// Same sources the details page uses for the consignment ID.
export const consignmentOf = (order) =>
  order?.delivery_information?.consignment_id ||
  order?.consignment_id ||
  order?.carry_bee_draft?.consignment_id ||
  order?.tracking_number ||
  order?.tracking_code ||
  null;

export const trackPathFor = (base, id) => `${base}?consignment_id=${encodeURIComponent(id)}`;

// Only for orders that have a consignment ID; shows "—" otherwise.
const LiveTrack = ({ consignmentId, compact = false, trackBase = "/app/track-order" }) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  if (!consignmentId) return <span className="text-xs text-gray-400">—</span>;

  const to = trackPathFor(trackBase, consignmentId);
  const stop = (e) => e.stopPropagation();
  const copy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(consignmentId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked: nothing to do
    }
  };

  return (
    <div className={compact ? "flex flex-wrap items-center justify-between gap-2" : "flex flex-col items-start gap-1.5"} onClick={stop}>
      {!compact && <span className="text-[11px] font-medium text-gray-500 whitespace-nowrap">Consignment ID:</span>}
      <div className="flex min-w-0 items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); navigate(to); }}
          title="ট্র্যাক পেজে যান"
          className="font-mono font-bold text-xs text-indigo-700 bg-white hover:bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-200 transition hover:underline whitespace-nowrap"
        >
          {consignmentId}
        </button>
        <button
          type="button"
          onClick={copy}
          title={copied ? "কপি হয়েছে!" : "Consignment ID কপি করুন"}
          aria-label={copied ? "কপি হয়েছে" : "Consignment ID কপি করুন"}
          className="inline-flex items-center justify-center p-1 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-200 transition"
        >
          {/* Icon only: the tooltip says what it does; a check shows it was copied. */}
          {copied
            ? <Check className="w-3.5 h-3.5 text-green-600" aria-hidden="true" />
            : <Copy className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />}
        </button>
      </div>
      <Link
        to={to}
        onClick={stop}
        title="রিয়েল টাইম ডেলিভারি স্ট্যাটাস ট্র্যাক করুন"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold shadow-sm transition whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" aria-hidden="true" />
        <Truck className="w-3.5 h-3.5" aria-hidden="true" />
        Live Track
      </Link>
    </div>
  );
};

LiveTrack.propTypes = {
  consignmentId: PropTypes.string,
  compact: PropTypes.bool,
  trackBase: PropTypes.string,
};

export default LiveTrack;
