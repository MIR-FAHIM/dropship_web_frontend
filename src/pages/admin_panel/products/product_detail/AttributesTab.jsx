import PropTypes from "prop-types";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, Layers, Loader2, Lock, Minus, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useGetAttributesQuery } from "../../../../redux/features/attribute";
import {
  useCreateProductAttributeMutation,
  useDeleteProductAttributeMutation,
  useListByProductAttributesQuery,
  useUpdateProductAttributeMutation,
} from "../../../../redux/features/productAttribute";

/**
 * Product variants (Color / Size ...): add several values at once, then change each variant's
 * value, stock and on/off right in the list. A variant already used by orders keeps its value
 * (orders point at it), and can be switched off instead of deleted.
 */
const LOW_STOCK = 5;

const Swatch = ({ color, size = "h-4 w-4" }) =>
  color ? <span className={`${size} shrink-0 rounded-full border border-black/10`} style={{ backgroundColor: color }} /> : null;
Swatch.propTypes = { color: PropTypes.string, size: PropTypes.string };

const StockBadge = ({ stock, active }) => {
  if (!active) return <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">বন্ধ</span>;
  if (stock <= 0) return <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">স্টক শেষ</span>;
  if (stock <= LOW_STOCK) return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">কম স্টক</span>;
  return <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">চালু</span>;
};
StockBadge.propTypes = { stock: PropTypes.number, active: PropTypes.bool };

const Toggle = ({ checked, onChange, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={checked ? "চালু" : "বন্ধ"}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${checked ? "bg-emerald-500" : "bg-gray-300"} disabled:opacity-50`}
  >
    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${checked ? "translate-x-4" : "translate-x-0.5"}`} />
  </button>
);
Toggle.propTypes = { checked: PropTypes.bool, onChange: PropTypes.func, disabled: PropTypes.bool };

/** One variant row: value, stock (− / + or type), on/off, save / undo, delete. */
const VariantRow = ({ item, values, usedValueIds, onSaved }) => {
  const [valueId, setValueId] = useState(String(item.attribute_value_id));
  const [stock, setStock] = useState(String(item.stock ?? 0));
  const [active, setActive] = useState(Boolean(item.is_active));
  const [update, { isLoading: saving }] = useUpdateProductAttributeMutation();
  const [remove, { isLoading: removing }] = useDeleteProductAttributeMutation();

  // Take the server's values again after a save or refetch.
  useEffect(() => {
    setValueId(String(item.attribute_value_id));
    setStock(String(item.stock ?? 0));
    setActive(Boolean(item.is_active));
  }, [item.attribute_value_id, item.stock, item.is_active]);

  const orderCount = Number(item.order_count || 0);
  const locked = orderCount > 0;
  const stockNum = Math.max(0, parseInt(stock, 10) || 0);
  const changes = {};
  if (valueId !== String(item.attribute_value_id)) changes.attribute_value_id = Number(valueId);
  if (stockNum !== Number(item.stock ?? 0) || stock === "") changes.stock = stockNum;
  if (active !== Boolean(item.is_active)) changes.is_active = active;
  const dirty = Object.keys(changes).length > 0;
  const current = values.find((v) => String(v.id) === valueId);
  // Functional update so quick repeated clicks all count.
  const bump = (by) => setStock((s) => String(Math.max(0, (parseInt(s, 10) || 0) + by)));

  const save = async () => {
    if (!dirty || saving) return;
    try {
      await update({ id: item.id, ...changes }).unwrap();
      toast.success("ভ্যারিয়েন্ট আপডেট হয়েছে");
      onSaved();
    } catch (err) {
      toast.error(err?.data?.message || "আপডেট ব্যর্থ");
    }
  };

  const undo = () => {
    setValueId(String(item.attribute_value_id));
    setStock(String(item.stock ?? 0));
    setActive(Boolean(item.is_active));
  };

  const del = async () => {
    if (!window.confirm(`"${item.value?.value}" ভ্যারিয়েন্টটি মুছে ফেলবেন?`)) return;
    try {
      await remove(item.id).unwrap();
      toast.success("ভ্যারিয়েন্ট মুছে ফেলা হয়েছে");
      onSaved();
    } catch (err) {
      toast.error(err?.data?.message || "মোছা যায়নি");
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 ${dirty ? "bg-blue-50/60" : ""} ${!active ? "opacity-70" : ""}`}>
      {/* Value */}
      <div className="flex min-w-[170px] flex-1 items-center gap-2">
        <Swatch color={current?.color_code} size="h-6 w-6" />
        {locked ? (
          <div
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-800"
            title={`${orderCount}টি অর্ডারে আছে — ভ্যালু বদলানো যাবে না। দরকার হলে এটি বন্ধ করে নতুন ভ্যালু যোগ করুন।`}
          >
            {current?.value || item.value?.value}
            <Lock className="h-3.5 w-3.5 text-gray-400" />
          </div>
        ) : (
          <select
            value={valueId}
            onChange={(e) => setValueId(e.target.value)}
            aria-label="ভ্যালু"
            className="w-full max-w-[200px] rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm font-medium focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          >
            {values.map((v) => {
              const taken = String(v.id) !== String(item.attribute_value_id) && usedValueIds.has(v.id);
              return (
                <option key={v.id} value={v.id} disabled={taken}>
                  {v.value}
                  {taken ? " (যোগ আছে)" : ""}
                </option>
              );
            })}
          </select>
        )}
      </div>

      {/* Stock */}
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => bump(-1)} aria-label="স্টক কমান" className="rounded-md border border-gray-300 p-1.5 text-gray-600 hover:bg-gray-100">
          <Minus className="h-3.5 w-3.5" />
        </button>
        <input
          type="number"
          min={0}
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
          aria-label="স্টক"
          className="w-20 rounded-md border border-gray-300 px-2 py-1 text-center font-mono text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
        />
        <button type="button" onClick={() => bump(1)} aria-label="স্টক বাড়ান" className="rounded-md border border-gray-300 p-1.5 text-gray-600 hover:bg-gray-100">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* On/off + status */}
      <div className="flex w-[130px] items-center gap-2">
        <Toggle checked={active} onChange={setActive} />
        <StockBadge stock={stockNum} active={active} />
      </div>

      <div className="w-[70px] text-xs text-gray-500">{orderCount > 0 ? `${orderCount}টি অর্ডার` : "—"}</div>

      {/* Actions */}
      <div className="ml-auto flex items-center gap-1.5">
        {dirty && (
          <>
            <button type="button" onClick={undo} disabled={saving} title="আগের মতো করুন" aria-label="আগের মতো করুন" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} সেভ
            </button>
          </>
        )}
        <button
          type="button"
          onClick={del}
          disabled={locked || removing}
          title={locked ? "অর্ডারে আছে — মোছা যাবে না, বন্ধ করে দিন" : "মুছে ফেলুন"}
          aria-label="মুছে ফেলুন"
          className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
        >
          {removing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};
VariantRow.propTypes = {
  item: PropTypes.object.isRequired,
  values: PropTypes.array.isRequired,
  usedValueIds: PropTypes.instanceOf(Set).isRequired,
  onSaved: PropTypes.func.isRequired,
};

const AttributesTab = ({ productId }) => {
  const { data: attrData, isLoading: loadingAttrs } = useGetAttributesQuery();
  const { data: prodAttrList, refetch, isFetching } = useListByProductAttributesQuery(productId);
  const [createProductAttribute] = useCreateProductAttributeMutation();

  const attributes = useMemo(() => attrData?.data || [], [attrData]);
  const items = useMemo(() => prodAttrList?.data || [], [prodAttrList]);

  // Quick add: one attribute, several values, one stock.
  const [addAttrId, setAddAttrId] = useState("");
  const [picked, setPicked] = useState([]);
  const [addStock, setAddStock] = useState("10");
  const [adding, setAdding] = useState(false);

  const valuesOf = (attrId) => attributes.find((a) => String(a.id) === String(attrId))?.values || [];
  const usedIdsOf = (attrId) => new Set(items.filter((i) => String(i.attribute_id) === String(attrId)).map((i) => i.attribute_value_id));

  // Variants grouped by attribute (Color, Size ...), in the order they were added.
  const groups = useMemo(() => {
    const map = new Map();
    items.forEach((i) => {
      const key = String(i.attribute_id);
      if (!map.has(key)) map.set(key, { id: key, name: i.attribute?.name || "Attribute", items: [] });
      map.get(key).items.push(i);
    });
    return [...map.values()];
  }, [items]);

  const totals = useMemo(() => {
    const active = items.filter((i) => i.is_active);
    return {
      count: items.length,
      stock: active.reduce((s, i) => s + Number(i.stock || 0), 0),
      out: active.filter((i) => Number(i.stock || 0) <= 0).length,
      off: items.length - active.length,
    };
  }, [items]);

  const addValues = valuesOf(addAttrId);
  const addUsed = usedIdsOf(addAttrId);

  const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const add = async () => {
    if (!addAttrId || picked.length === 0) return;
    setAdding(true);
    let ok = 0;
    const errors = [];
    for (const valueId of picked) {
      try {
        await createProductAttribute({
          product_id: Number(productId),
          attribute_id: Number(addAttrId),
          attribute_value_id: valueId,
          stock: Math.max(0, parseInt(addStock, 10) || 0),
        }).unwrap();
        ok += 1;
      } catch (err) {
        errors.push(err?.data?.message || "যোগ করা যায়নি");
      }
    }
    setAdding(false);
    if (ok) toast.success(`${ok}টি ভ্যারিয়েন্ট যোগ হয়েছে`);
    if (errors.length) toast.error(errors[0]);
    setPicked([]);
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
            <Layers className="h-5 w-5 text-indigo-600" /> ভ্যারিয়েন্ট ও স্টক
          </h2>
          <p className="text-xs text-gray-500">রঙ, সাইজ ইত্যাদি — তালিকাতেই ভ্যালু, স্টক ও চালু/বন্ধ বদলান।</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-lg border bg-white px-3 py-1.5"><b className="text-gray-900">{totals.count}</b> ভ্যারিয়েন্ট</span>
          <span className="rounded-lg border bg-white px-3 py-1.5">মোট স্টক <b className="font-mono text-gray-900">{totals.stock}</b></span>
          {totals.out > 0 && <span className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-red-700"><b>{totals.out}</b>টির স্টক শেষ</span>}
          {totals.off > 0 && <span className="rounded-lg border bg-gray-50 px-3 py-1.5 text-gray-600"><b>{totals.off}</b>টি বন্ধ</span>}
        </div>
      </div>

      {/* Quick add */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
        <div className="mb-3 text-sm font-semibold text-gray-800">নতুন ভ্যারিয়েন্ট যোগ করুন</div>
        {loadingAttrs ? (
          <div className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> লোড হচ্ছে...</div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {attributes.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => { setAddAttrId(String(a.id)); setPicked([]); }}
                  className={`rounded-full border px-3 py-1 text-sm font-medium transition ${String(a.id) === addAttrId ? "border-indigo-600 bg-indigo-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-indigo-300"}`}
                >
                  {a.name}
                </button>
              ))}
              {attributes.length === 0 && <span className="text-sm text-gray-500">কোনো অ্যাট্রিবিউট নেই — আগে Attributes পেজে যোগ করুন।</span>}
            </div>

            {addAttrId && (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {addValues.map((v) => {
                    const used = addUsed.has(v.id);
                    const on = picked.includes(v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={used}
                        onClick={() => togglePick(v.id)}
                        title={used ? "এই পণ্যে আগেই যোগ করা আছে" : ""}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm transition ${
                          used
                            ? "cursor-not-allowed border-dashed border-gray-200 bg-gray-50 text-gray-400"
                            : on
                              ? "border-indigo-500 bg-white text-indigo-800 ring-2 ring-indigo-200"
                              : "border-gray-300 bg-white text-gray-700 hover:border-indigo-300"
                        }`}
                      >
                        <Swatch color={v.color_code} />
                        {v.value}
                        {on && <Check className="h-3.5 w-3.5 text-indigo-600" />}
                        {used && <span className="text-[10px]">✓ আছে</span>}
                      </button>
                    );
                  })}
                  {addValues.length === 0 && <span className="text-sm text-red-500">এই অ্যাট্রিবিউটে কোনো ভ্যালু নেই।</span>}
                </div>
                {addValues.length > 0 && addValues.every((v) => addUsed.has(v.id)) && (
                  <p className="text-xs text-gray-500">সব ভ্যালু আগেই যোগ করা আছে।</p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    প্রতিটির স্টক
                    <input
                      type="number"
                      min={0}
                      value={addStock}
                      onChange={(e) => setAddStock(e.target.value)}
                      className="w-24 rounded-lg border border-gray-300 px-2 py-1.5 text-center font-mono text-sm focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={add}
                    disabled={picked.length === 0 || adding}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    {picked.length > 0 ? `${picked.length}টি যোগ করুন` : "ভ্যালু বাছুন"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Variant list */}
      {groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 py-10 text-center text-sm text-gray-400">
          {isFetching ? "লোড হচ্ছে..." : "এখনো কোনো ভ্যারিয়েন্ট যোগ করা হয়নি।"}
        </div>
      ) : (
        groups.map((g) => {
          const values = valuesOf(g.id);
          const used = usedIdsOf(g.id);
          return (
            <div key={g.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="flex items-center justify-between border-b bg-gray-50 px-4 py-2.5">
                <span className="text-sm font-bold text-gray-800">{g.name}</span>
                <span className="text-xs text-gray-500">
                  {g.items.length}টি · স্টক {g.items.filter((i) => i.is_active).reduce((s, i) => s + Number(i.stock || 0), 0)}
                </span>
              </div>
              <div className="divide-y divide-gray-100">
                {g.items.map((item) => (
                  <VariantRow
                    key={item.id}
                    item={item}
                    values={values.length ? values : [{ id: item.attribute_value_id, value: item.value?.value, color_code: item.value?.color_code }]}
                    usedValueIds={used}
                    onSaved={refetch}
                  />
                ))}
              </div>
            </div>
          );
        })
      )}
      <p className="flex items-center gap-1.5 text-[11px] text-gray-500">
        <Lock className="h-3 w-3" /> যে ভ্যারিয়েন্ট অর্ডারে আছে তার ভ্যালু বদলানো বা মোছা যায় না — স্টক বদলান বা বন্ধ করে দিন।
      </p>
    </div>
  );
};

AttributesTab.propTypes = { productId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired };

export default AttributesTab;
