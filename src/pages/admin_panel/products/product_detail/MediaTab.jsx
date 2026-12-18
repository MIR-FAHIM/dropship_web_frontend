import React, { useState } from "react";
import { Image as ImageIcon, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  useAddProductImageMutation,
  useDeleteProductImageMutation,
  useUpdateProductMutation,
} from "../../../../redux/features/product";
import MediaPickerModal from "../../../../components/shared/MediaPickerModal";
import ConfirmModal from "../../../../components/shared/ConfirmModal";
import { imgBaseUrl } from "../../../../../config";
import ProductVideosSection from "./ProductVideosSection";

const MediaTab = ({ product, productId }) => {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [thumbOpen, setThumbOpen] = useState(false);
  const [updatingThumb, setUpdatingThumb] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingImageId, setDeletingImageId] = useState(null);

  const [addProductImage] = useAddProductImageMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProductImage] = useDeleteProductImageMutation();

  const handleThumbnailSelect = async (file) => {
    if (!file?.id) return;
    setUpdatingThumb(true);
    try {
      await updateProduct({ id: productId, thumbnail_img: file.id }).unwrap();
      toast.success("থাম্বনেইল আপডেট হয়েছে!");
    } catch (err) {
      toast.error(err?.data?.message || "থাম্বনেইল আপডেট ব্যর্থ হয়েছে!");
    } finally {
      setUpdatingThumb(false);
      setThumbOpen(false);
    }
  };

  const handleGalleryImageSelect = async (file) => {
    if (!file?.id) return;
    setAssigning(true);
    try {
      await addProductImage({ id: productId, image: file.id }).unwrap();
      toast.success("Image assigned to gallery!");
    } catch (err) {
      toast.error("Image assignment failed");
    } finally {
      setAssigning(false);
      setMediaOpen(false);
    }
  };

  const getGalleryImageId = (imageItem) =>
    imageItem?.id || imageItem?.image_id || imageItem?.image?.id;

  const handleDeleteGalleryImage = async () => {
    const imageId = getGalleryImageId(deleteTarget);
    if (!imageId) return;
    setDeletingImageId(imageId);
    try {
      await deleteProductImage({ imageId, productId }).unwrap();
      toast.success("Image deleted successfully!");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.data?.message || "Image delete failed!");
    } finally {
      setDeletingImageId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Primary Image */}
      <div>
        <div className="flex items-center gap-3 mb-3">
          <h3 className="text-sm font-semibold text-gray-700">থাম্বনেইল</h3>
          <button
            type="button"
            className="text-xs text-blue-600 hover:underline border px-2 py-1 rounded disabled:opacity-50"
            onClick={() => setThumbOpen(true)}
            disabled={updatingThumb}
          >
            {updatingThumb ? "আপডেট হচ্ছে..." : "পরিবর্তন করুন"}
          </button>
        </div>
        {product.primary_image?.file_name ? (
          <img
            src={`${imgBaseUrl}/${product.primary_image.file_name}`}
            alt="thumbnail"
            className="w-40 h-40 rounded-xl object-cover border border-gray-200"
          />
        ) : (
          <div className="w-40 h-40 rounded-xl bg-gray-100 flex items-center justify-center">
            <ImageIcon className="w-8 h-8 text-gray-300" />
          </div>
        )}
        <MediaPickerModal
          open={thumbOpen}
          onClose={() => setThumbOpen(false)}
          onSelect={handleThumbnailSelect}
        />
      </div>

      {/* Gallery */}
      <div>
        <div className="flex items-center gap-3 mb-3">
          <h3 className="text-sm font-semibold text-gray-700">গ্যালারি ছবি</h3>
          <button
            type="button"
            className="text-xs text-blue-600 hover:underline border px-2 py-1 rounded disabled:opacity-50"
            onClick={() => setMediaOpen(true)}
            disabled={assigning}
          >
            {assigning ? "Assigning..." : "ছবি যোগ করুন"}
          </button>
        </div>
        <MediaPickerModal
          open={mediaOpen}
          onClose={() => setMediaOpen(false)}
          onSelect={handleGalleryImageSelect}
        />
        {product.images && product.images.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {product.images.map((img, i) => {
              const imageId = getGalleryImageId(img);
              return (
                <div key={imageId || i} className="relative group">
                  <img
                    src={`${imgBaseUrl}/${img.image.file_name}`}
                    alt={`photo-${i}`}
                    className="w-full aspect-square rounded-lg object-cover border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(img)}
                    disabled={deletingImageId === imageId}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-white/90 text-red-600 shadow border border-red-100 hover:bg-red-50 disabled:opacity-60"
                    title="Delete image"
                  >
                    {deletingImageId === imageId ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-400">কোনো গ্যালারি ছবি নেই।</p>
        )}
      </div>
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete image"
        message="Do you want to delete this product image?"
        confirmText="Delete"
        loading={deletingImageId === getGalleryImageId(deleteTarget)}
        onConfirm={handleDeleteGalleryImage}
        onClose={() => setDeleteTarget(null)}
      />

      {/* Videos: many per product (links or uploaded files, optional variant) */}
      <ProductVideosSection product={product} productId={productId} />
    </div>
  );
};

export default MediaTab;
