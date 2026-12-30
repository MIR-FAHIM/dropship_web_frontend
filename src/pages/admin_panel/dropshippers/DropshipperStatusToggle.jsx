/* eslint-disable react/prop-types */
import { Loader2 } from "lucide-react";

/** Active / banned switch of one dropshipper. `stacked` puts the word under the switch (phone card). */
export default function DropshipperStatusToggle({ user, loading, onToggle, stacked = false }) {
  return (
    <label className={`relative inline-flex cursor-pointer select-none items-center ${stacked ? "flex-col gap-1" : ""}`}>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={!!user.banned}
        disabled={loading}
        onChange={() => onToggle(user)}
        aria-label={`${user.name || user.id}: ${user.banned ? "নিষিদ্ধ" : "সক্রিয়"}`}
      />
      <div className="relative h-6 w-11 shrink-0 rounded-full bg-gray-200 transition-colors duration-200 peer-checked:bg-red-500 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-red-500">
        <div className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-200 ${user.banned ? "translate-x-5" : ""}`} />
      </div>
      <span className={`${stacked ? "" : "ml-2"} text-xs font-medium ${user.banned ? "text-red-700" : "text-green-700"}`}>{user.banned ? "নিষিদ্ধ" : "সক্রিয়"}</span>
      {loading && <Loader2 className={`${stacked ? "" : "ml-2"} h-4 w-4 animate-spin text-gray-400`} />}
    </label>
  );
}
