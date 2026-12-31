/* eslint-disable react/prop-types */
import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { useGetMyListingQuery } from "../../../redux/features/freelance";
import AdExpertProfile from "../../marketer_panel/freelance/AdExpertProfile";
import MarketerServices from "../../marketer_panel/freelance/MarketerServices";
import { ListingForm } from "../../marketer_panel/freelance/MarketerFreelance";
import { ForExpert } from "../../marketer_panel/partnerPrefs";

/** Admin → Freelance marketplace → Experts: the expert's own forms (price, profile, services), filled in by the admin for them. */
const TABS = [["price", "Price and screenshots"], ["profile", "Profile"], ["services", "Services"]];

function Listing({ expertId }) {
  const { data, isLoading } = useGetMyListingQuery(expertId);
  if (isLoading) return <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;
  return data?.data ? <ListingForm listing={data.data} /> : <p className="py-16 text-center text-sm text-red-600">Could not load the profile.</p>;
}

export default function ExpertEditor({ expert, onClose }) {
  const [tab, setTab] = useState("price");
  const name = expert.business_name || expert.name;
  return (
    <div className="fixed inset-0 z-[800] !mt-0 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={`Edit ${name}`}>
      <div className="h-full w-full max-w-5xl overflow-y-auto bg-gray-50 p-4 shadow-xl sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-gray-900">Edit {name}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-200"><X className="h-5 w-5" /></button>
        </div>
        <p className="mb-3 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-gray-900">These are the expert&apos;s own forms: &quot;you&quot; and &quot;your&quot; mean {name}. They get a notification when you save. A new price counts for new jobs; jobs that already have a price keep it.</p>
        <div role="tablist" className="mb-4 flex flex-wrap gap-1.5">
          {TABS.map(([v, l]) => (
            <button key={v} type="button" role="tab" aria-selected={tab === v} onClick={() => setTab(v)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold ${tab === v ? "border-teal-600 bg-teal-600 text-white" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>{l}</button>
          ))}
        </div>
        <ForExpert expertId={expert.id}>
          {tab === "price" ? <AdExpertProfile /> : tab === "profile" ? <Listing expertId={expert.id} /> : <MarketerServices />}
        </ForExpert>
      </div>
    </div>
  );
}
