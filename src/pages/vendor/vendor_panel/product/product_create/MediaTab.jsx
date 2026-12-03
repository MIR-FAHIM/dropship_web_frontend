import { ImagePlus, X } from "lucide-react";
import { imgBaseUrl } from "../../../../../../config";

const MediaTab = ({ formData, setFormData, openMedia, handleChange, galleryImages = [], setGalleryImages, inputClass, labelClass }) => (
  <div className="space-y-6">
    <div>
      <label className={labelClass}>থাম্বনেইল ছবি (380 × 380)</label>
      {formData.thumbnail_img ? (
        <div className="flex flex-col items-start gap-3">
          <img
            src={`${imgBaseUrl}/${formData.thumbnailPreview}`}
            alt="thumbnail"
            className="aspect-square w-full max-w-[380px] rounded-lg border border-gray-200 object-cover"
          />
          <div className="flex gap-3">
            <button type="button" onClick={() => openMedia("thumbnail")} className="text-xs text-blue-600 hover:underline">
              পরিবর্তন
            </button>
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, thumbnail_img: null, thumbnailPreview: null }))}
              className="text-xs text-red-500 hover:underline"
            >
              মুছুন
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => openMedia("thumbnail")}
          className="flex aspect-square w-full max-w-[380px] flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-gray-300 px-4 text-sm text-gray-500 transition hover:border-blue-400 hover:text-blue-500"
        >
          <ImagePlus className="w-5 h-5" />
          Thumbnail Image আপলোড করুন
        </button>
      )}
    </div>

    <div>
      <label className={labelClass}>প্রোডাক্ট ফটো (প্রধান ছবি)</label>
      {formData.photos ? (
        <div className="flex items-center gap-4">
          <img src={`${imgBaseUrl}/${formData.photosPreview}`} alt="প্রধান প্রোডাক্ট ফটো" className="h-24 w-24 rounded-lg border border-gray-200 object-cover" />
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => openMedia("photos")} className="text-left text-xs text-blue-600 hover:underline">পরিবর্তন</button>
            <button type="button" onClick={() => setFormData((prev) => ({ ...prev, photos: null, photosPreview: null }))} className="text-left text-xs text-red-600 hover:underline">মুছুন</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => openMedia("photos")} className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-4 text-sm text-gray-500 transition hover:border-blue-400 hover:text-blue-600">
          <ImagePlus className="h-5 w-5" /> প্রধান প্রোডাক্ট ফটো নির্বাচন করুন
        </button>
      )}
    </div>

    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className={labelClass}>Product gallery</label>
          <p className="text-xs text-gray-500">JPG, JPEG, PNG · সর্বোচ্চ 10 MB</p>
          <p className="mt-1 text-xs text-amber-700">সেরা ফলাফলের জন্য আসল প্রোডাক্টের ছবি ব্যবহার করুন।</p>
        </div>
        <button type="button" onClick={() => openMedia("gallery")} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
          <ImagePlus className="h-4 w-4" /> ছবি যোগ করুন
        </button>
      </div>
      {galleryImages.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {galleryImages.map((image) => (
            <div key={image.id} className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
              <img src={`${imgBaseUrl}/${image.file_name}`} alt={image.file_original_name || "Product gallery"} className="h-full w-full object-cover" />
              <button type="button" onClick={() => setGalleryImages((previous) => previous.filter((item) => item.id !== image.id))} aria-label="ছবি সরান" className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-red-600 shadow hover:bg-white">
                <X className="h-4 w-4" />
              </button>
              <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 to-transparent px-2 pb-2 pt-5 text-xs text-white">{image.file_original_name || image.file_name}</span>
            </div>
          ))}
        </div>
      ) : (
        <button type="button" onClick={() => openMedia("gallery")} className="flex min-h-36 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-8 text-sm text-gray-500 transition hover:border-blue-400 hover:text-blue-600">
          <ImagePlus className="h-5 w-5" /> গ্যালারির ছবি নির্বাচন করুন
        </button>
      )}
    </div>

    <div>
      <label className={labelClass}>ভিডিও লিংক</label>
      <input
        type="url"
        name="video_link"
        value={formData.video_link}
        onChange={handleChange}
        placeholder="https://youtube.com/..."
        className={inputClass}
      />
    </div>
  </div>
);

export default MediaTab;
