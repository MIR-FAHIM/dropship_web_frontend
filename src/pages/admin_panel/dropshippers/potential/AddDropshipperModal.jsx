/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Loader2, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useSearchDropshippersToAddQuery, useUpdatePotentialDropshipperMutation } from "../../../../redux/features/potentialDropshippers";

/** Put any dropshipper on the list, whatever their points are. */
const AddDropshipperModal = ({ onListIds, onClose }) => {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [save, { isLoading: saving }] = useUpdatePotentialDropshipperMutation();

  useEffect(() => {
    const t = setTimeout(() => setSearch(typed.trim()), 400);
    return () => clearTimeout(t);
  }, [typed]);

  const ready = search.length >= 2;
  const { data, isFetching, isError } = useSearchDropshippersToAddQuery(search, { skip: !ready });
  const people = ready ? data?.data || [] : [];

  const add = (p) =>
    save({ id: p.id, added: true })
      .unwrap()
      .then(() => toast.success(`${p.name} is on the list`))
      .catch((e) => toast.error(e?.data?.message || "Could not add."));

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label="Add a dropshipper">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white text-sm shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h2 className="text-base font-bold">Add a dropshipper</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-5 pt-4">
          <label className="flex items-center gap-2 rounded-lg border border-gray-300 px-3">
            <Search className="h-4 w-4 text-gray-400" />
            <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Name, phone, email or ID" aria-label="Search dropshippers" className="w-full border-0 bg-transparent py-2 text-sm outline-none focus:ring-0" />
            {isFetching && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
          </label>
        </div>
        <ul className="min-h-[140px] flex-1 divide-y divide-gray-100 overflow-y-auto px-5 py-2">
          {ready && !isFetching && people.length === 0 && (
            <li className="py-6 text-center text-gray-500">{isError ? "Could not search. Try again." : "Nobody found."}</li>
          )}
          {people.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{p.name}</span>
                <span className="block text-xs text-gray-500">{p.phone || "No phone"} · ID {p.id}</span>
              </span>
              {onListIds.has(p.id) ? (
                <span className="text-xs text-gray-500">On the list</span>
              ) : (
                <button type="button" disabled={saving} onClick={() => add(p)} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50">
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AddDropshipperModal;
