import { BadgeCheck } from "lucide-react";

/**
 * Admin's "verified dropshipper" tick. Renders nothing when the user isn't verified.
 * `compact` shows only the icon (for tight table cells); hover shows the label.
 */
const VerifiedBadge = ({ verified, compact = false, className = "" }) => {
  if (!verified) return null;

  if (compact) {
    return (
      <BadgeCheck
        className={`inline-block h-4 w-4 shrink-0 fill-sky-500 text-white ${className}`}
        aria-label="Verified dropshipper"
        title="Verified dropshipper"
      />
    );
  }

  return (
    <span
      title="Verified by ResellerBrain admin"
      className={`inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700 ${className}`}
    >
      <BadgeCheck className="h-3.5 w-3.5 fill-sky-500 text-white" />
      Verified
    </span>
  );
};

export default VerifiedBadge;
