/* eslint-disable react/prop-types */
import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Copy, FileText, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import {
  useCreateWaTemplateMutation,
  useDeleteWaTemplateMutation,
  useGetWaTemplateVariablesQuery,
  useGetWaTemplatesQuery,
  useUpdateWaTemplateMutation,
} from "../../../redux/features/waTemplates";
import { AUDIENCE_LABELS } from "../../../components/shared/WaTemplateSendModal";

/** Same rules as the server: {key} or {key|fallback when empty}. */
const fill = (body, values) =>
  String(body || "")
    .replace(/\{([a-z_]+)(?:\|([^{}]*))?\}/g, (m, key, fallback) => {
      if (!(key in values)) return m;
      const v = String(values[key] ?? "").trim();
      return v || fallback || "";
    })
    .replace(/[ \t]{2,}/g, " ");

const audienceLabel = (value) => AUDIENCE_LABELS[value] || value;

const emptyForm = { name: "", audience: "general", language: "bn", body: "", is_active: true };

const TemplateForm = ({ initial, variables, audiences, sample, saving, onSave, onCancel }) => {
  const [form, setForm] = useState({ ...emptyForm, ...initial });
  const bodyRef = useRef(null);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  // Put {key} where the cursor is in the message box.
  const insert = (key) => {
    const el = bodyRef.current;
    const token = `{${key}}`;
    if (!el) return set({ body: `${form.body}${token}` });
    const start = el.selectionStart ?? form.body.length;
    const end = el.selectionEnd ?? form.body.length;
    const body = form.body.slice(0, start) + token + form.body.slice(end);
    set({ body });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("টেমপ্লেটের নাম দিন");
    if (!form.body.trim()) return toast.error("মেসেজ লিখুন");
    onSave({ ...form, name: form.name.trim(), body: form.body.trim() });
  };

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/30 p-4 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold text-gray-600 sm:col-span-3">
            নাম
            <input
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              maxLength={120}
              placeholder="যেমন: প্রথম কলের পর ফলো আপ"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="text-xs font-semibold text-gray-600 sm:col-span-2">
            কাদের জন্য
            <select
              value={form.audience}
              onChange={(e) => set({ audience: e.target.value })}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-normal"
            >
              {audiences.map((a) => (
                <option key={a} value={a}>
                  {audienceLabel(a)}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-gray-600">
            ভাষা
            <select
              value={form.language}
              onChange={(e) => set({ language: e.target.value })}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-normal"
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>

        <label className="block text-xs font-semibold text-gray-600">
          মেসেজ
          <textarea
            ref={bodyRef}
            value={form.body}
            onChange={(e) => set({ body: e.target.value })}
            rows={10}
            maxLength={4096}
            placeholder={"আসসালামু আলাইকুম {name|ভাই}! কেমন আছেন?"}
            className="mt-1 w-full resize-y rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm font-normal"
          />
        </label>

        <div>
          <p className="mb-1 text-xs font-semibold text-gray-600">তথ্য বসান (ক্লিক করুন):</p>
          <div className="flex flex-wrap gap-1.5">
            {variables.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => insert(v.key)}
                title={`উদাহরণ: ${v.example}`}
                className="rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                {v.label} <span className="font-mono text-emerald-500">{`{${v.key}}`}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-gray-500">
            টিপ: <code className="rounded bg-gray-100 px-1">{"{name|ভাই}"}</code> লিখলে নাম না থাকলে "ভাই" বসবে। WhatsApp-এ বোল্ড:{" "}
            <code className="rounded bg-gray-100 px-1">*লেখা*</code>, ইটালিক: <code className="rounded bg-gray-100 px-1">_লেখা_</code>
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={form.is_active} onChange={(e) => set({ is_active: e.target.checked })} />
          চালু (মেসেজ পাঠানোর সময় দেখাবে)
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}
          </button>
          <button type="button" onClick={onCancel} disabled={saving} className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
            বাতিল
          </button>
        </div>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-gray-600">প্রিভিউ (উদাহরণের তথ্য দিয়ে)</p>
        <div className="rounded-2xl bg-[#e5ddd5] p-4">
          <div className="ml-auto max-w-[90%] whitespace-pre-wrap rounded-xl rounded-tr-none bg-[#dcf8c6] px-3 py-2 text-sm text-gray-800 shadow-sm">
            {fill(form.body, sample) || <span className="text-gray-400">মেসেজ এখানে দেখাবে</span>}
          </div>
        </div>
      </div>
    </form>
  );
};

const AdminWaTemplates = () => {
  const [audienceFilter, setAudienceFilter] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | template

  const { data, isLoading } = useGetWaTemplatesQuery({ audience: audienceFilter || undefined });
  const { data: varsData } = useGetWaTemplateVariablesQuery();
  const [createTemplate, { isLoading: creating }] = useCreateWaTemplateMutation();
  const [updateTemplate, { isLoading: updating }] = useUpdateWaTemplateMutation();
  const [deleteTemplate] = useDeleteWaTemplateMutation();

  const variables = varsData?.data?.variables || [];
  const sample = varsData?.data?.sample || {};
  const audiences = useMemo(() => {
    const base = varsData?.data?.audiences || Object.keys(AUDIENCE_LABELS);
    const roles = varsData?.data?.lead_roles || [];
    return Array.from(new Set([...base, ...roles]));
  }, [varsData]);

  const templates = (data?.data || []).filter(
    (t) => !search.trim() || `${t.name} ${t.body}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const errorText = (err, fallback) => {
    const errors = err?.data?.errors;
    return (errors && Object.values(errors).flat()[0]) || err?.data?.message || fallback;
  };

  const save = async (payload) => {
    try {
      if (editing === "new" || editing._copy) {
        await createTemplate(payload).unwrap();
        toast.success("টেমপ্লেট যোগ হয়েছে");
      } else {
        await updateTemplate({ id: editing.id, ...payload }).unwrap();
        toast.success("টেমপ্লেট আপডেট হয়েছে");
      }
      setEditing(null);
    } catch (err) {
      toast.error(errorText(err, "সংরক্ষণ করা যায়নি"));
    }
  };

  const toggle = async (t) => {
    try {
      await updateTemplate({ id: t.id, is_active: !t.is_active }).unwrap();
    } catch (err) {
      toast.error(errorText(err, "আপডেট করা যায়নি"));
    }
  };

  const duplicate = (t) => setEditing({ ...t, id: undefined, name: `${t.name} (কপি)`, _copy: true });

  const remove = async (t) => {
    if (!window.confirm(`"${t.name}" টেমপ্লেটটি মুছে ফেলবেন?`)) return;
    try {
      await deleteTemplate(t.id).unwrap();
      toast.success("টেমপ্লেট মুছে ফেলা হয়েছে");
    } catch (err) {
      toast.error(errorText(err, "মুছে ফেলা যায়নি"));
    }
  };

  const formInitial = editing && editing !== "new"
    ? { name: editing.name, audience: editing.audience, language: editing.language || "bn", body: editing.body, is_active: Boolean(editing.is_active) }
    : undefined;

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin-panel/whatsapp" className="mb-1 inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
            <ArrowLeft className="h-3.5 w-3.5" /> WhatsApp CRM
          </Link>
          <h1 className="text-xl font-bold text-gray-800">WhatsApp মেসেজ টেমপ্লেট</h1>
          <p className="text-sm text-gray-500">
            লিড, ড্রপশিপার, সাপ্লায়ার — সবার জন্য তৈরি মেসেজ। পাঠানোর সময় {"{name}"}, {"{business_name}"} ইত্যাদি নিজে থেকে পূরণ হবে।
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> নতুন টেমপ্লেট
          </button>
        )}
      </div>

      {editing && (
        <TemplateForm
          key={editing === "new" ? "new" : editing.id ?? "copy"}
          initial={formInitial}
          variables={variables}
          audiences={audiences}
          sample={sample}
          saving={creating || updating}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 rounded-lg border bg-white px-2">
          <Search className="h-4 w-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="খুঁজুন" className="border-0 py-1.5 text-sm focus:ring-0" />
          {search && (
            <button type="button" onClick={() => setSearch("")} aria-label="Clear">
              <X className="h-4 w-4 text-gray-400" />
            </button>
          )}
        </div>
        {["", ...audiences].map((a) => (
          <button
            key={a || "all"}
            type="button"
            onClick={() => setAudienceFilter(a)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${audienceFilter === a ? "bg-gray-900 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"}`}
          >
            {a ? audienceLabel(a) : "সব"}
          </button>
        ))}
      </div>
      {audienceFilter && audienceFilter !== "general" && (
        <p className="text-[11px] text-gray-500">"সবার জন্য" টেমপ্লেটগুলোও এখানে দেখানো হচ্ছে, কারণ সেগুলো সব জায়গায় পাওয়া যায়।</p>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-2xl border border-dashed py-16 text-center text-sm text-gray-500">কোনো টেমপ্লেট নেই।</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {templates.map((t) => (
            <div key={t.id} className={`flex flex-col rounded-2xl border bg-white p-4 ${t.is_active ? "" : "opacity-60"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-semibold text-gray-800">
                    <FileText className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="truncate">{t.name}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1 text-[10.5px]">
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">{audienceLabel(t.audience)}</span>
                    <span className="rounded bg-gray-100 px-1.5 py-0.5 text-gray-600">{t.language === "en" ? "English" : "বাংলা"}</span>
                    <span className="rounded bg-gray-100 px-1.5 py-0.5 text-gray-600">ব্যবহার: {t.usage_count || 0}</span>
                    {!t.is_active && <span className="rounded bg-gray-200 px-1.5 py-0.5 text-gray-600">বন্ধ</span>}
                  </div>
                </div>
                <label className="flex shrink-0 items-center gap-1 text-[11px] text-gray-500" title="চালু / বন্ধ">
                  <input type="checkbox" checked={Boolean(t.is_active)} onChange={() => toggle(t)} />
                  চালু
                </label>
              </div>
              <p className="mt-3 line-clamp-6 flex-1 whitespace-pre-wrap text-xs text-gray-600">{fill(t.body, sample)}</p>
              <div className="mt-3 flex items-center justify-end gap-1 border-t pt-2">
                <button type="button" onClick={() => setEditing(t)} className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100" title="এডিট">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => duplicate(t)} className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100" title="কপি করে নতুন">
                  <Copy className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => remove(t)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" title="মুছুন">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminWaTemplates;
