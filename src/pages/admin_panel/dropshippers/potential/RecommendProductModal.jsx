/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Loader2, Search, Send, X } from "lucide-react";
import { toast } from "sonner";
import { useUpdatePotentialDropshipperMutation } from "../../../../redux/features/potentialDropshippers";
import { useListProductsQuery, useProductCampaignActionMutation } from "../../../../redux/features/product";

/** Invite to a campaign: pick one product for one dropshipper. They see it on their dashboard and get a notification. */
const RecommendProductModal = ({ person, onClose, onDone }) => {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [campaign] = useProductCampaignActionMutation();
  const [save] = useUpdatePotentialDropshipperMutation();

  useEffect(() => {
    const t = setTimeout(() => setSearch(typed.trim()), 400);
    return () => clearTimeout(t);
  }, [typed]);

  const { data, isFetching } = useListProductsQuery({ search, admin_view: 1, approved: 1 }, { skip: search.length < 2 });
  const found = search.length >= 2 ? (data?.data?.data || []).slice(0, 12) : null;
  const already = new Set(person.recommended.map((r) => r.product_id));
  const rows = found || person.products;

  const send = async () => {
    setBusy(true);
    try {
      const added = await campaign({ id: picked.id, action: "add", user_ids: [person.id] }).unwrap();
      const row = added?.data?.dropshippers?.find((d) => d.user_id === person.id);
      try {
        // Without a row id the server would message everyone in this campaign, so never send without it.
        if (!row) throw new Error("no row");
        await campaign({ id: picked.id, action: "send", ids: [row.id] }).unwrap();
        toast.success(`${person.name} was invited`);
      } catch {
        toast.warning("Added to their dashboard, but the notification was not sent.");
      }
      if (person.status === "new") await save({ id: person.id, status: "contacted" }).unwrap().catch(() => {});
      onDone();
    } catch (e) {
      toast.error(e?.data?.message || "Could not send the invitation.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label="Invite to a campaign">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white text-sm shadow-2xl">
        <div className="flex items-start justify-between border-b px-5 py-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold">Invite to a campaign</h2>
            <p className="truncate text-xs text-gray-500">Choose the product {person.name} will advertise. They get a notification and answer on their dashboard.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-5 pt-4">
          <label className="flex items-center gap-2 rounded-lg border border-gray-300 px-3">
            <Search className="h-4 w-4 text-gray-400" />
            <input
              autoFocus
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="Product name or code"
              aria-label="Search products"
              className="w-full border-0 bg-transparent py-2 text-sm outline-none focus:ring-0"
            />
            {isFetching && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
          </label>
          <p className="mt-3 text-xs font-semibold text-gray-500">{found ? "Search result" : "Products they open most"}</p>
        </div>
        <ul className="min-h-[120px] flex-1 space-y-1 overflow-y-auto px-5 py-2">
          {rows.length === 0 && !isFetching && <li className="py-6 text-center text-gray-500">{found ? "No product found." : "Search for a product above."}</li>}
          {rows.map((p) => {
            const why = already.has(p.id) ? "Already in this campaign" : p.is_orderable === false ? "Cannot be ordered now" : null;
            return (
              <li key={p.id}>
                <label className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${why ? "opacity-50" : "cursor-pointer hover:bg-gray-50"} ${picked?.id === p.id ? "border-red-600 bg-red-50" : "border-gray-200"}`}>
                  <input type="radio" name="product" disabled={Boolean(why)} checked={picked?.id === p.id} onChange={() => setPicked(p)} className="text-red-600 focus:ring-red-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.name}</span>
                    <span className="block text-xs text-gray-500">{[p.sku, p.opens && `opened ${p.opens}×`, why].filter(Boolean).join(" · ")}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <div className="flex justify-end gap-2 border-t px-5 py-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 font-medium hover:bg-gray-50">Cancel</button>
          <button
            type="button"
            onClick={send}
            disabled={!picked || busy}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send invitation
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecommendProductModal;
