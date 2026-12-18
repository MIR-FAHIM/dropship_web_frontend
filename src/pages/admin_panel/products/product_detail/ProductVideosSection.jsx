/* eslint-disable react/prop-types */
import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ExternalLink,
  Film,
  Link as LinkIcon,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  useAddProductVideoMutation,
  useDeleteProductVideoMutation,
  useReorderProductVideosMutation,
  useUpdateProductVideoMutation,
} from "../../../../redux/features/product";
import MediaPickerModal from "../../../../components/shared/MediaPickerModal";
import ConfirmModal from "../../../../components/shared/ConfirmModal";
import { imgBaseUrl } from "../../../../../config";

const PROVIDER_LABEL = {
  youtube: "YouTube",
  facebook: "Facebook",
  tiktok: "TikTok",
  instagram: "Instagram",
  vimeo: "Vimeo",
  drive: "Google Drive",
  self: "আপলোড ফাইল",
  other: "অন্যান্য",
};

const fileUrl = (upload) => (upload?.file_name ? `${imgBaseUrl}/${upload.file_name}` : upload?.url || "");
const errorText = (err, fallback) => {
  const errors = err?.data?.errors;
  const first = errors && typeof errors === "object" ? Object.values(errors).flat()[0] : null;
  return first || err?.data?.message || fallback;
};

/** Variant values this product has (from product_attributes), for "video for one variant". */
const useVariantOptions = (product) =>
  useMemo(() => {
    const rows = product?.product_attributes || product?.productAttributes || [];
    const seen = new Set();
    return rows
      .map((r) => ({
        id: r.attribute_value_id ?? r.value?.id,
        label: [r.attribute?.name, r.value?.value].filter(Boolean).join(": "),
      }))
      .filter((o) => o.id && !seen.has(o.id) && seen.add(o.id));
  }, [product]);

/* ------------------------------------------------------------------ */

const emptyForm = {
  type: "link",
  url: "",
  upload: null,
  thumbnail: null,
  title: "",
  attribute_value_id: "",
  is_primary: false,
};

const VideoForm = ({ initial, variantOptions, saving, onSave, onCancel }) => {
  const [form, setForm] = useState({ ...emptyForm, ...initial });
  const [pickVideo, setPickVideo] = useState(false);
  const [pickThumb, setPickThumb] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const submit = (e) => {
    e.preventDefault();
    if (form.type === "link" && !form.url.trim()) return toast.error("ভিডিও লিংক দিন");
    if (form.type === "upload" && !form.upload?.id) return toast.error("মিডিয়া থেকে একটি ভিডিও ফাইল বাছুন");
    onSave({
      type: form.type,
      ...(form.type === "link" ? { url: form.url.trim() } : { upload_id: form.upload.id }),
      thumbnail_upload_id: form.thumbnail?.id ?? null,
      title: form.title.trim() || null,
      attribute_value_id: form.attribute_value_id ? Number(form.attribute_value_id) : null,
      ...(form.is_primary ? { is_primary: true } : {}),
    });
  };

  const tabBtn = (type, label, Icon) => (
    <button
      type="button"
      onClick={() => set({ type })}
      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border ${
        form.type === type ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
      }`}
    >
      <Icon className="w-3.5 h-3.5" /> {label}
    </button>
  );

  return (
    <form onSubmit={submit} className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {tabBtn("link", "লিংক (YouTube, Facebook...)", LinkIcon)}
        {tabBtn("upload", "ভিডিও ফাইল (MP4)", Film)}
      </div>

      {form.type === "link" ? (
        <input
          type="url"
          value={form.url}
          onChange={(e) => set({ url: e.target.value })}
          placeholder="https://www.youtube.com/watch?v=... অথবা https://fb.watch/..."
          className="w-full text-sm border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
        />
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPickVideo(true)}
            className="text-xs border border-gray-300 bg-white px-3 py-1.5 rounded hover:bg-gray-50"
          >
            {form.upload ? "অন্য ফাইল বাছুন" : "মিডিয়া থেকে ভিডিও বাছুন / আপলোড"}
          </button>
          {form.upload && (
            <span className="text-xs text-gray-700 break-all">
              🎬 {form.upload.file_original_name || form.upload.file_name}
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          value={form.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder="শিরোনাম (ঐচ্ছিক), যেমন: আনবক্সিং, রিভিউ"
          className="text-sm border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
        />
        <select
          value={form.attribute_value_id}
          onChange={(e) => set({ attribute_value_id: e.target.value })}
          disabled={variantOptions.length === 0}
          className="text-sm border border-gray-300 rounded px-3 py-1.5 bg-white disabled:bg-gray-100 disabled:text-gray-400"
        >
          <option value="">{variantOptions.length ? "সব ভ্যারিয়েন্ট" : "এই পণ্যে কোনো ভ্যারিয়েন্ট নেই"}</option>
          {variantOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <button
          type="button"
          onClick={() => setPickThumb(true)}
          className="border border-gray-300 bg-white px-3 py-1.5 rounded hover:bg-gray-50"
        >
          {form.thumbnail ? "থাম্বনেইল পরিবর্তন" : "থাম্বনেইল ছবি (ঐচ্ছিক)"}
        </button>
        {form.thumbnail && (
          <>
            <img src={fileUrl(form.thumbnail)} alt="" className="w-10 h-10 rounded object-cover border" />
            <button type="button" onClick={() => set({ thumbnail: null })} className="text-red-600 hover:underline">
              সরান
            </button>
          </>
        )}
        <label className="flex items-center gap-1.5 text-gray-700">
          <input type="checkbox" checked={form.is_primary} onChange={(e) => set({ is_primary: e.target.checked })} />
          প্রধান ভিডিও
        </label>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="text-xs bg-blue-600 text-white px-4 py-1.5 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="text-xs border px-4 py-1.5 rounded bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          বাতিল
        </button>
      </div>

      <MediaPickerModal
        open={pickVideo}
        onClose={() => setPickVideo(false)}
        onSelect={(file) => set({ upload: file })}
        accept="video/*"
        title="ভিডিও ফাইল নির্বাচন করুন"
      />
      <MediaPickerModal open={pickThumb} onClose={() => setPickThumb(false)} onSelect={(file) => set({ thumbnail: file })} />
    </form>
  );
};

/* ------------------------------------------------------------------ */

const VideoPreview = ({ video }) => {
  const thumb = video.thumbnail ? fileUrl(video.thumbnail) : video.thumbnail_url;
  if (thumb) return <img src={thumb} alt="" className="w-28 h-16 rounded-lg object-cover border border-gray-200 bg-black" />;
  if (video.type === "upload" && video.upload) {
    return <video src={fileUrl(video.upload)} className="w-28 h-16 rounded-lg object-cover bg-black" muted preload="metadata" />;
  }
  return (
    <div className="w-28 h-16 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
      <Film className="w-6 h-6 text-gray-300" />
    </div>
  );
};

const ProductVideosSection = ({ product, productId }) => {
  const videos = product?.videos || [];
  const variantOptions = useVariantOptions(product);

  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [addVideo, { isLoading: addingVideo }] = useAddProductVideoMutation();
  const [updateVideo, { isLoading: updatingVideo }] = useUpdateProductVideoMutation();
  const [deleteVideo, { isLoading: deletingVideo }] = useDeleteProductVideoMutation();
  const [reorderVideos] = useReorderProductVideosMutation();

  const run = async (videoId, fn, ok, fail) => {
    setBusyId(videoId);
    try {
      await fn();
      if (ok) toast.success(ok);
      return true;
    } catch (err) {
      toast.error(errorText(err, fail));
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleAdd = async (payload) => {
    const done = await run("new", () => addVideo({ productId, ...payload }).unwrap(), "ভিডিও যোগ হয়েছে!", "ভিডিও যোগ করা যায়নি!");
    if (done) setAdding(false);
  };

  const handleEdit = async (video, payload) => {
    const done = await run(
      video.id,
      () => updateVideo({ productId, videoId: video.id, ...payload }).unwrap(),
      "ভিডিও আপডেট হয়েছে!",
      "ভিডিও আপডেট করা যায়নি!"
    );
    if (done) setEditingId(null);
  };

  const patch = (video, body, ok) =>
    run(video.id, () => updateVideo({ productId, videoId: video.id, ...body }).unwrap(), ok, "আপডেট ব্যর্থ হয়েছে!");

  const move = (index, dir) => {
    const ids = videos.map((v) => v.id);
    const to = index + dir;
    if (to < 0 || to >= ids.length) return;
    [ids[index], ids[to]] = [ids[to], ids[index]];
    run(videos[index].id, () => reorderVideos({ productId, ids }).unwrap(), null, "ক্রম পরিবর্তন ব্যর্থ হয়েছে!");
  };

  const handleDelete = async () => {
    const done = await run(
      deleteTarget.id,
      () => deleteVideo({ productId, videoId: deleteTarget.id }).unwrap(),
      "ভিডিও মুছে ফেলা হয়েছে!",
      "ভিডিও মুছে ফেলা যায়নি!"
    );
    if (done) setDeleteTarget(null);
  };

  const initialFor = (v) => ({
    type: v.type,
    url: v.url || "",
    upload: v.upload || null,
    thumbnail: v.thumbnail || null,
    title: v.title || "",
    attribute_value_id: v.attribute_value_id ? String(v.attribute_value_id) : "",
    is_primary: Boolean(v.is_primary),
  });

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <h3 className="text-sm font-semibold text-gray-700">ভিডিও ({videos.length})</h3>
        {!adding && (
          <button
            type="button"
            className="flex items-center gap-1 text-xs text-blue-600 hover:underline border px-2 py-1 rounded"
            onClick={() => {
              setEditingId(null);
              setAdding(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" /> ভিডিও যোগ করুন
          </button>
        )}
      </div>

      {adding && (
        <div className="mb-3">
          <VideoForm
            initial={{ is_primary: videos.length === 0 }}
            variantOptions={variantOptions}
            saving={addingVideo}
            onSave={handleAdd}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      {videos.length === 0 && !adding ? (
        <p className="text-sm text-gray-400">কোনো ভিডিও নেই।</p>
      ) : (
        <ul className="space-y-2">
          {videos.map((v, i) =>
            editingId === v.id ? (
              <li key={v.id}>
                <VideoForm
                  initial={initialFor(v)}
                  variantOptions={variantOptions}
                  saving={updatingVideo}
                  onSave={(payload) => handleEdit(v, payload)}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            ) : (
              <li
                key={v.id}
                className={`flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border p-3 ${
                  v.status === "hidden" ? "border-gray-200 bg-gray-50 opacity-70" : "border-gray-200 bg-white"
                }`}
              >
                <VideoPreview video={v} />

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {v.title || (v.type === "upload" ? v.upload?.file_original_name : v.url) || "ভিডিও"}
                  </p>
                  {v.video_url && (
                    <a
                      href={v.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline break-all"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[22rem]">{v.video_url}</span>
                    </a>
                  )}
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                    {v.is_primary && (
                      <span className="rounded bg-amber-100 text-amber-800 px-1.5 py-0.5 font-semibold">★ প্রধান</span>
                    )}
                    <span className="rounded bg-gray-100 text-gray-700 px-1.5 py-0.5">
                      {v.type === "upload" ? "ফাইল" : "লিংক"} · {PROVIDER_LABEL[v.provider] || v.provider || "—"}
                    </span>
                    {v.attribute_value && (
                      <span className="rounded bg-violet-100 text-violet-800 px-1.5 py-0.5">ভ্যারিয়েন্ট: {v.attribute_value.value}</span>
                    )}
                    {v.status === "hidden" && <span className="rounded bg-gray-200 text-gray-600 px-1.5 py-0.5">লুকানো</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {busyId === v.id && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
                  <IconBtn title="উপরে" onClick={() => move(i, -1)} disabled={i === 0 || busyId !== null}>
                    <ArrowUp className="w-4 h-4" />
                  </IconBtn>
                  <IconBtn title="নিচে" onClick={() => move(i, 1)} disabled={i === videos.length - 1 || busyId !== null}>
                    <ArrowDown className="w-4 h-4" />
                  </IconBtn>
                  <IconBtn
                    title="প্রধান ভিডিও করুন"
                    onClick={() => patch(v, { is_primary: true }, "প্রধান ভিডিও সেট হয়েছে!")}
                    disabled={v.is_primary || v.status === "hidden" || busyId !== null}
                  >
                    <Star className={`w-4 h-4 ${v.is_primary ? "fill-amber-400 text-amber-500" : ""}`} />
                  </IconBtn>
                  <IconBtn
                    title={v.status === "hidden" ? "দেখান" : "লুকান"}
                    onClick={() => patch(v, { status: v.status === "hidden" ? "active" : "hidden" })}
                    disabled={busyId !== null}
                  >
                    {v.status === "hidden" ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </IconBtn>
                  <IconBtn
                    title="এডিট"
                    onClick={() => {
                      setAdding(false);
                      setEditingId(v.id);
                    }}
                    disabled={busyId !== null}
                  >
                    <Pencil className="w-4 h-4" />
                  </IconBtn>
                  <IconBtn title="মুছুন" onClick={() => setDeleteTarget(v)} disabled={busyId !== null} danger>
                    <Trash2 className="w-4 h-4" />
                  </IconBtn>
                </div>
              </li>
            )
          )}
        </ul>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="ভিডিও মুছুন"
        message="এই ভিডিওটি পণ্য থেকে মুছে ফেলতে চান? (মিডিয়া লাইব্রেরির ফাইল থেকে যাবে)"
        confirmText="মুছুন"
        loading={deletingVideo}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const IconBtn = ({ children, danger, ...props }) => (
  <button
    type="button"
    {...props}
    className={`p-1.5 rounded border disabled:opacity-40 disabled:cursor-not-allowed ${
      danger ? "border-red-100 text-red-600 hover:bg-red-50" : "border-gray-200 text-gray-600 hover:bg-gray-50"
    }`}
  >
    {children}
  </button>
);

export default ProductVideosSection;
