/* eslint-disable react/prop-types */
import { useState } from "react";
import { Copy, Download, ExternalLink, Film, Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { imgBaseUrl } from "../../../../config";
import { track } from "../../../utils/activityTracker";

const PROVIDER_LABEL = {
  youtube: "YouTube",
  facebook: "Facebook",
  tiktok: "TikTok",
  instagram: "Instagram",
  vimeo: "Vimeo",
  drive: "Google Drive",
  self: "ভিডিও ফাইল",
  other: "লিংক",
};

const fileUrl = (upload) => (upload?.file_name ? `${imgBaseUrl}/${upload.file_name}` : upload?.url || "");

/**
 * Videos shown to dropshippers: active product_videos (links + uploaded files), main video first.
 * Older products that only have products.video_link still show that one link.
 */
export const getProductVideos = (product) => {
  const list = Array.isArray(product?.videos) ? product.videos.filter((v) => (v.status || "active") === "active") : [];
  if (list.length) {
    return [...list].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id);
  }
  return product?.video_link ? [{ id: "legacy", type: "link", url: product.video_link, video_url: product.video_link, is_primary: true }] : [];
};

const copyText = async (text) => {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    toast.success("লিংক কপি হয়েছে");
  } catch {
    toast.error("কপি করা যায়নি");
  }
};

/** One video: plays here when possible (uploaded file, YouTube, Vimeo, Facebook), otherwise opens the link. */
const VideoCard = ({ video, productName, productId }) => {
  const [playing, setPlaying] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const isUpload = video.type === "upload";
  const src = isUpload ? fileUrl(video.upload) || video.video_url : video.video_url || video.url;
  const poster = video.thumbnail ? fileUrl(video.thumbnail) : video.thumbnail_url;
  const embed = !isUpload ? video.embed_url : null;
  const provider = PROVIDER_LABEL[video.provider] || (isUpload ? "ভিডিও ফাইল" : "লিংক");

  const download = async () => {
    if (!src) return;
    track("product.video_download", { subjectId: productId, value: video.provider || video.type });
    setDownloading(true);
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error("download failed");
      const blob = await res.blob();
      const ext = (video.upload?.extension || src.split(".").pop() || "mp4").split("?")[0];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${(video.title || productName || "product-video").replace(/[\\/:*?"<>|]+/g, " ").trim()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      window.open(src, "_blank", "noopener"); // the browser can still save it from there
    } finally {
      setDownloading(false);
    }
  };

  let player;
  if (isUpload && src) {
    player = (
      <video
        src={src}
        poster={poster || undefined}
        controls
        preload="metadata"
        className="h-full w-full bg-black object-contain"
        onPlay={(e) => {
          if (e.currentTarget.dataset.tracked) return; // count the first play only
          e.currentTarget.dataset.tracked = "1";
          track("product.video_play", { subjectId: productId, value: "self" });
        }}
      />
    );
  } else if (embed && playing) {
    player = (
      <iframe
        src={`${embed}${embed.includes("?") ? "&" : "?"}autoplay=1`}
        title={video.title || "Product video"}
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    );
  } else {
    // Poster first; the player loads only when asked (faster page).
    player = (
      <button
        type="button"
        onClick={() => {
          track("product.video_play", { subjectId: productId, value: video.provider || video.type });
          if (embed) setPlaying(true);
          else window.open(src, "_blank", "noopener");
        }}
        className="group relative flex h-full w-full items-center justify-center bg-slate-900"
        aria-label={embed ? "Play video" : "Open video"}
      >
        {poster ? (
          <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" loading="lazy" />
        ) : (
          <Film className="absolute h-12 w-12 text-slate-600" />
        )}
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow-lg transition group-hover:scale-110">
          {embed ? <Play className="ml-1 h-6 w-6 fill-red-600 text-red-600" /> : <ExternalLink className="h-6 w-6 text-slate-800" />}
        </span>
        {!embed && <span className="absolute bottom-2 rounded bg-black/60 px-2 py-0.5 text-[11px] text-white">{provider}-এ খুলবে</span>}
      </button>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="aspect-video w-full bg-black">{player}</div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {video.is_primary && <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">★ প্রধান ভিডিও</span>}
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">{provider}</span>
          {video.attribute_value?.value && (
            <span className="rounded bg-violet-100 px-1.5 py-0.5 text-violet-800">ভ্যারিয়েন্ট: {video.attribute_value.value}</span>
          )}
        </div>
        {video.title && <p className="text-sm font-semibold text-slate-800">{video.title}</p>}
        <div className="mt-auto flex flex-wrap gap-2">
          {src && (
            <button
              type="button"
              onClick={() => {
                track("product.video_copy_link", { subjectId: productId, value: video.provider || video.type });
                copyText(src);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy className="h-3.5 w-3.5" /> লিংক কপি
            </button>
          )}
          {isUpload && src ? (
            <button
              type="button"
              onClick={download}
              disabled={downloading}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} ডাউনলোড
            </button>
          ) : (
            src && (
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" /> খুলুন
              </a>
            )
          )}
        </div>
      </div>
    </div>
  );
};

/** "প্রোডাক্ট ভিডিও" section on the dropshipper product page. Renders nothing when there are no videos. */
const ProductVideos = ({ product, id = "product-videos-section" }) => {
  const videos = getProductVideos(product);
  if (!videos.length) return null;

  return (
    <div id={id} className="product-description" style={{ scrollMarginTop: "80px" }}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 style={{ margin: 0 }}>🎬 প্রোডাক্ট ভিডিও ({videos.length})</h2>
          <p className="mt-1 text-xs text-slate-500">
            বিজ্ঞাপন ও কাস্টমারকে দেখানোর জন্য ভিডিওগুলো ব্যবহার করুন। ফাইল ভিডিও ডাউনলোড করে নিজের পেজে পোস্ট করতে পারবেন।
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {videos.map((v) => (
          <VideoCard key={v.id} video={v} productName={product?.name} productId={product?.id} />
        ))}
      </div>
    </div>
  );
};

export default ProductVideos;
