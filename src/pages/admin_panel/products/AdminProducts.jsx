import React, { useEffect, useState } from "react";
import { Clock, Copy, Package, Plus, Search, Trash2, Eye, Loader2, MousePointerClick, Star } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useListProductsQuery, useDeleteProductMutation, useUpdateProductMutation, useApproveProductMutation, useDuplicateProductMutation, useSetProductAdminFavMutation } from "../../../redux/features/product";
import { CONTENT_ITEMS } from "./product_detail/ProductFocusCard";
import { useGetVendorListQuery } from "../../../redux/features/vendor_api";
import productApi from "../../../redux/features/product";
import { imgBaseUrl } from "../../../../config";
import { toast } from "sonner";
import ConfirmModal from "../../../components/shared/ConfirmModal";
import { getAdminBasePrice } from "../../../utils/pricing.utils";

// Phones get the card list; tablets and up keep the table. Only one is rendered, so the
// tap-to-edit price input exists once.
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
};

const AdminProducts = () => {
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [vendorSearch, setVendorSearch] = useState("");
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [focusOnly, setFocusOnly] = useState(false);
  // ?approved=0 (from the dashboard): only products that still wait for approval.
  const [searchParams, setSearchParams] = useSearchParams();
  const waitingOnly = searchParams.get("approved") === "0";
  const toggleWaiting = () => { setSearchParams(waitingOnly ? {} : { approved: "0" }, { replace: true }); setCurrentPage(1); };
  // Search runs on the server over all products (name, product code / SKU like p495v63, slug,
  // category, brand), sent a moment after typing stops.
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // admin_view: focus products (admin_fav) first + content checklist pending count per product.
  const productListParams = {
    page: currentPage,
    admin_view: 1,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(focusOnly ? { admin_fav: 1 } : {}),
    ...(waitingOnly ? { approved: 0 } : {}),
    ...(selectedVendorId ? { vendor_id: selectedVendorId } : {}),
  };
  const [setAdminFav, { isLoading: favSaving, originalArgs: favArgs }] = useSetProductAdminFavMutation();
  const toggleFav = async (product) => {
    try {
      await setAdminFav({ id: product.id, admin_fav: !product.admin_fav }).unwrap();
      toast.success(product.admin_fav ? "ফোকাস থেকে সরানো হয়েছে" : "ফোকাস প্রোডাক্ট — লিস্টের উপরে থাকবে");
    } catch (err) {
      toast.error(err?.data?.message || "আপডেট ব্যর্থ!");
    }
  };
  const { data, isLoading, isFetching } = useListProductsQuery(productListParams);
  const { data: vendorData, isLoading: isVendorLoading } = useGetVendorListQuery();
  const [deleteProduct] = useDeleteProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [approveProduct] = useApproveProductMutation();
  const [duplicateProduct] = useDuplicateProductMutation();

  const [editingCell, setEditingCell] = useState(null); // { productId, field }
  const [editValue, setEditValue] = useState("");
  const [duplicatingProductId, setDuplicatingProductId] = useState(null);
  const [duplicateTarget, setDuplicateTarget] = useState(null);

  const startEdit = (productId, field, currentValue) => {
    setEditingCell({ productId, field });
    setEditValue(String(currentValue ?? ""));
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const commitEdit = async (product) => {
    const field = editingCell?.field;
    const parsed = parseFloat(editValue);
    if (isNaN(parsed) || parsed < 0) {
      toast.error("সঠিক মূল্য দিন");
      cancelEdit();
      return;
    }
    if (parsed === parseFloat(product[field])) {
      cancelEdit();
      return;
    }
    // Optimistically patch the cache so the UI updates instantly
    const patchResult = dispatch(
      productApi.util.updateQueryData("listProducts", productListParams, (draft) => {
        const item = draft?.data?.data?.find((p) => p.id === product.id);
        if (item) item[field] = parsed;
      })
    );
    try {
      await updateProduct({ id: product.id, [field]: parsed }).unwrap();
      toast.success("মূল্য আপডেট হয়েছে!");
    } catch (err) {
      patchResult.undo();
      toast.error(err?.data?.message || "আপডেট ব্যর্থ!");
    }
    cancelEdit();
  };

  const products = data?.data?.data || [];
  const shops = vendorData?.data?.data || vendorData?.data || [];
  const totalPages = data?.data?.last_page || 1;

  const filtered = products.filter((p) =>
    (p.vendor?.shop_name ?? "").toLowerCase().includes(vendorSearch.toLowerCase())
  );

  const handleApprove = async (product) => {
    try {
      await approveProduct({ id: product.id, approved: product.approved ? 0 : 1 }).unwrap();
      toast.success("স্ট্যাটাস আপডেট হয়েছে!");
    } catch (err) {
      toast.error(err?.data?.message || "স্ট্যাটাস আপডেট ব্যর্থ!");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("এই পণ্যটি মুছে ফেলতে চান?")) return;
    try {
      await deleteProduct(id).unwrap();
      toast.success("পণ্য মুছে ফেলা হয়েছে!");
    } catch (err) {
      toast.error(err?.data?.message || "মুছে ফেলা ব্যর্থ!");
    }
  };

  const handleDuplicate = async () => {
    if (!duplicateTarget?.id) return;
    setDuplicatingProductId(duplicateTarget.id);
    try {
      await duplicateProduct(duplicateTarget.id).unwrap();
      toast.success("Product duplicated successfully");
      setDuplicateTarget(null);
    } catch (err) {
      toast.error(err?.data?.message || "Product duplicate failed");
    } finally {
      setDuplicatingProductId(null);
    }
  };

  const totalCount = data?.data?.total;
  const isEditing = (product, field) => editingCell?.productId === product.id && editingCell?.field === field;
  const editStart = {
    unit_price: (p) => p.unit_price,
    admin_price: (p) => p.admin_price ?? getAdminBasePrice(p),
    max_resell_price: (p) => p.max_resell_price,
  };
  const shownPrice = {
    unit_price: (p) => p.unit_price,
    admin_price: (p) => getAdminBasePrice(p),
    max_resell_price: (p) => p.max_resell_price,
  };

  // Tap/click-to-edit price: same editor in the table and in the mobile cards.
  const priceEditor = (product, field, inputClass = "w-24") =>
    isEditing(product, field) ? (
      <input
        autoFocus
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={() => commitEdit(product)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commitEdit(product);
          if (e.key === "Escape") cancelEdit();
        }}
        className={`${inputClass} border border-blue-400 rounded px-1 py-0.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400`}
        onClick={(e) => e.stopPropagation()}
      />
    ) : (
      <span className="hover:underline hover:text-blue-600" title="ক্লিক করে সম্পাদনা করুন">৳{shownPrice[field](product)}</span>
    );

  const copySku = async (sku) => {
    try {
      await navigator.clipboard.writeText(sku);
      toast.success(`কোড কপি হয়েছে: ${sku}`);
    } catch {
      toast.error("কপি করা যায়নি");
    }
  };

  const contentBadge = (product) =>
    product.content_pending === undefined ? null : product.content_pending > 0 ? (
      <span
        className="inline-flex rounded-full bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-600"
        title={`বাকি: ${(product.content_missing || []).map((k) => CONTENT_ITEMS[k]?.label || k).join(", ")}`}
      >
        {Number(product.content_pending).toLocaleString("bn-BD")}টি কনটেন্ট বাকি
      </span>
    ) : (
      <span className="inline-flex rounded-full bg-green-50 px-1.5 py-0.5 text-[11px] font-semibold text-green-700">✓ কনটেন্ট রেডি</span>
    );

  const favButton = (product, size = "w-4 h-4") => (
    <button
      type="button"
      onClick={() => toggleFav(product)}
      disabled={favSaving && favArgs?.id === product.id}
      className="p-0.5 rounded hover:bg-amber-100 disabled:opacity-50"
      title={product.admin_fav ? "ফোকাস প্রোডাক্ট — ক্লিক করে সরান" : "ফোকাস প্রোডাক্ট করুন (লিস্টের উপরে যাবে)"}
      aria-label={product.admin_fav ? "Remove focus" : "Make focus product"}
      aria-pressed={!!product.admin_fav}
    >
      <Star className={`${size} ${product.admin_fav ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
    </button>
  );

  const publishToggle = (product) => (
    <button
      type="button"
      onClick={() => handleApprove(product)}
      role="switch"
      aria-checked={!!product.approved}
      aria-label={product.approved ? "পাবলিশড" : "ড্রাফট"}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none ${product.approved ? "bg-green-500" : "bg-gray-300"}`}
      title={product.approved ? "পাবলিশড — ক্লিক করে ড্রাফটে নিন" : "ড্রাফট — ক্লিক করে পাবলিশ করুন"}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${product.approved ? "translate-x-4" : "translate-x-1"}`} />
    </button>
  );

  const thumb = (product, size = "w-10 h-10") =>
    product.primary_image?.file_name ? (
      <img
        src={`${imgBaseUrl}/${product.primary_image.file_name}`}
        alt={product.name}
        loading="lazy"
        className={`${size} rounded-lg object-cover border border-gray-200`}
      />
    ) : (
      <div className={`${size} rounded-lg bg-gray-100 flex items-center justify-center`}>
        <Package className="w-4 h-4 text-gray-400" />
      </div>
    );

  const duplicateButton = (product) => (
    <button
      type="button"
      onClick={() => setDuplicateTarget(product)}
      disabled={duplicatingProductId === product.id}
      className="p-1.5 rounded-lg text-indigo-500 hover:bg-indigo-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
      title="Duplicate product"
      aria-label="Duplicate product"
    >
      {duplicatingProductId === product.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Copy className="w-4 h-4" />}
    </button>
  );

  /* ---------- Mobile: one card per product ---------- */
  const productCard = (product) => {
    const vendorPrice = Number(product.unit_price || 0);
    const basePrice = Number(getAdminBasePrice(product) || 0);
    const maxResell = Number(product.max_resell_price || 0);
    const platformMargin = basePrice - vendorPrice;
    const resellRoom = maxResell - basePrice;
    const stock = Number(product.current_stock ?? 0);
    const priceTiles = [
      ["ভেন্ডর", "unit_price"],
      ["বেস", "admin_price"],
      ["সর্বোচ্চ রিসেল", "max_resell_price"],
    ];

    return (
      <div
        key={product.id}
        className={`rounded-xl border bg-white p-3 shadow-sm ${product.admin_fav ? "border-amber-300 bg-amber-50/40" : "border-gray-200"} ${product.approved ? "" : "opacity-90"}`}
      >
        <div className="flex gap-3">
          <Link to={`/admin-panel/products/${product.id}`} className="shrink-0" aria-label={`Open ${product.name}`}>
            {thumb(product, "w-16 h-16")}
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-1">
              <Link to={`/admin-panel/products/${product.id}`} className="line-clamp-2 text-sm font-semibold leading-snug text-blue-700">
                {product.name}
              </Link>
              <span className="ml-auto shrink-0">{favButton(product, "w-5 h-5")}</span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-gray-500">
              <span>#{product.id}</span>
              {product.sku && (
                <button type="button" onClick={() => copySku(product.sku)} className="inline-flex items-center gap-0.5 font-mono text-gray-600" title="কোড কপি করুন">
                  {product.sku} <Copy className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="truncate text-[11px] text-gray-500">
              {product.vendor?.shop_name || "—"} · {product.category?.name || "—"}
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
            {stock > 0 ? `স্টক ${stock.toLocaleString()}` : "স্টক শেষ"}
          </span>
          {contentBadge(product)}
          {product.clicks_count !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] text-blue-700" title="Product clicks (all time)">
              <MousePointerClick className="h-3 w-3" aria-hidden="true" /> {Number(product.clicks_count).toLocaleString()}
            </span>
          )}
        </div>

        {/* Prices: tap to edit */}
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {priceTiles.map(([label, field]) =>
            isEditing(product, field) ? (
              <div key={field} className="rounded-lg border border-blue-300 bg-blue-50 px-2 py-1.5">
                <div className="text-[10px] text-gray-500">{label}</div>
                {priceEditor(product, field, "w-full")}
              </div>
            ) : (
              <button
                key={field}
                type="button"
                onClick={() => startEdit(product.id, field, editStart[field](product))}
                className="rounded-lg border border-gray-100 bg-gray-50 px-2 py-1.5 text-left active:bg-blue-50"
                title="ট্যাপ করে দাম বদলান"
              >
                <div className="text-[10px] text-gray-500">{label}</div>
                <div className="text-sm font-bold text-gray-900">৳{shownPrice[field](product)}</div>
              </button>
            )
          )}
        </div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-[11px]">
          <span className={platformMargin >= 0 ? "text-gray-500" : "font-semibold text-red-600"}>
            প্ল্যাটফর্ম মার্জিন ৳{platformMargin.toLocaleString()}
          </span>
          <span className={resellRoom > 0 ? "text-emerald-700" : "font-semibold text-red-600"}>
            {resellRoom > 0 ? `রিসেলার লাভ সর্বোচ্চ ৳${resellRoom.toLocaleString()}` : "রিসেল দাম বেসের সমান/কম"}
          </span>
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2">
          <div className="flex items-center gap-2">
            {publishToggle(product)}
            <span className={`text-xs font-medium ${product.approved ? "text-green-700" : "text-gray-500"}`}>{product.approved ? "পাবলিশড" : "ড্রাফট"}</span>
            <span className="text-[11px] text-gray-400">· {new Date(product.created_at).toLocaleDateString("bn-BD")}</span>
          </div>
          <div className="flex items-center gap-1">
            <Link to={`/admin-panel/products/${product.id}`} className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50" title="বিস্তারিত" aria-label="বিস্তারিত">
              <Eye className="w-4 h-4" />
            </Link>
            {duplicateButton(product)}
            <button type="button" onClick={() => handleDelete(product.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50" title="মুছুন" aria-label="মুছুন">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const pagination =
    totalPages > 1 ? (
      <div className="mt-4 flex items-center justify-between gap-2 border-t pt-4 md:mt-6 md:justify-center">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 md:px-3 md:py-1.5"
        >
          পূর্ববর্তী
        </button>
        <span className="text-sm text-gray-600">
          পৃষ্ঠা {currentPage} / {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 md:px-3 md:py-1.5"
        >
          পরবর্তী
        </button>
      </div>
    ) : null;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-800">পণ্য সমূহ</h1>
            {totalCount != null && <p className="text-xs text-gray-500">মোট {Number(totalCount).toLocaleString()}টি পণ্য</p>}
          </div>
          <button
            onClick={() => navigate("/admin-panel/products/create")}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            পণ্য যোগ
          </button>
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:gap-3">
          <div className="relative lg:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="নাম বা কোড (যেমন p495v63)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent w-full"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 lg:flex lg:gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Vendor খুঁজুন..."
                value={vendorSearch}
                onChange={(e) => setVendorSearch(e.target.value)}
                className="pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent w-full lg:w-56"
              />
            </div>
            <select
              value={selectedVendorId}
              onChange={(e) => {
                setSelectedVendorId(e.target.value);
                setCurrentPage(1);
              }}
              disabled={isVendorLoading}
              aria-label="Shop"
              className="px-3 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent w-full lg:w-56 bg-white disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">{isVendorLoading ? "Loading shops..." : "All shops"}</option>
              {shops.map((shop) => (
                <option key={shop.id} value={shop.id}>
                  {shop.shop_name || shop.user?.email || `Shop #${shop.id}`}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 lg:gap-3">
            <button
              type="button"
              onClick={() => { setFocusOnly((v) => !v); setCurrentPage(1); }}
              aria-pressed={focusOnly}
              className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border text-sm font-semibold transition lg:flex-none ${
                focusOnly ? "border-amber-500 bg-amber-500 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"
              }`}
              title="শুধু ফোকাস প্রোডাক্ট দেখুন"
            >
              <Star className={`w-4 h-4 ${focusOnly ? "fill-white" : "text-amber-500"}`} />
              ফোকাস
            </button>
            <button
              type="button"
              onClick={toggleWaiting}
              aria-pressed={waitingOnly}
              className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border text-sm font-semibold transition lg:flex-none ${
                waitingOnly ? "border-red-600 bg-red-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-red-400"
              }`}
              title="শুধু অনুমোদন বাকি প্রোডাক্ট দেখুন"
            >
              <Clock className="w-4 h-4" />
              অনুমোদন বাকি
            </button>
            <Link
              to="/admin-panel/products/focus-board"
              className="flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 transition hover:border-amber-400 lg:flex-none"
              title="সপ্তাহের ফোকাস বোর্ড: স্কোর, স্টক, ক্যাম্পেইন, অর্ডার"
            >
              📋 ফোকাস বোর্ড
            </Link>
          </div>
        </div>
      </div>

      {/* List: cards on phones, table from tablet up */}
      <div className="md:bg-white md:rounded-xl md:border md:border-gray-200 md:p-6">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 rounded-xl border border-gray-200 bg-white md:border-0">
            <Package className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm font-medium">
              {searchTerm || vendorSearch || selectedVendorId ? "কোনো পণ্য পাওয়া যায়নি।" : "এখনো কোনো পণ্য যোগ করা হয়নি।"}
            </p>
            <p className="text-gray-400 text-xs mt-1">উপরের বাটনে ক্লিক করে নতুন পণ্য যোগ করুন।</p>
          </div>
        ) : isMobile ? (
          <div className={isFetching ? "opacity-50" : ""}>
            <div className="space-y-3">{filtered.map(productCard)}</div>
            {pagination}
          </div>
        ) : (
          <div className={isFetching ? "opacity-50" : ""}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-3 font-medium">#</th>
                    <th className="pb-3 font-medium">ছবি</th>
                    <th className="pb-3 font-medium">নাম</th>
                    <th className="pb-3 font-medium">SKU</th>
                    <th className="pb-3 font-medium">ক্যাটাগরি</th>
                    <th className="pb-3 font-medium">Vendor</th>
                    <th className="pb-3 font-medium">Vendor Price</th>
                    <th className="pb-3 font-medium">Admin/Base Price</th>
                    <th className="pb-3 font-medium">Max Resell Price</th>
                    <th className="pb-3 font-medium">স্টক</th>
                    <th className="pb-3 font-medium">স্ট্যাটাস</th>
                    <th className="pb-3 font-medium">তারিখ</th>
                    <th className="pb-3 font-medium text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((product) => (
                    <tr key={product.id} className={`border-b last:border-0 hover:bg-gray-50 ${product.admin_fav ? "bg-amber-50/50" : ""}`}>
                      <td className="py-3 text-gray-600">
                        <div className="flex items-center gap-1">
                          {favButton(product)}
                          {product.id}
                        </div>
                      </td>
                      <td className="py-3">{thumb(product)}</td>
                      <td className="py-3 font-medium text-gray-800 max-w-[200px]">
                        <Link to={`/admin-panel/products/${product.id}`} title={`Open ${product.name}`} className="block truncate text-blue-700 hover:text-blue-900 hover:underline">{product.name}</Link>
                        {/* How many times dropshippers/visitors opened this product */}
                        {product.clicks_count !== undefined && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-normal text-gray-500" title="Product clicks (all time)">
                            <MousePointerClick className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
                            {Number(product.clicks_count).toLocaleString()} {Number(product.clicks_count) === 1 ? "click" : "clicks"}
                          </p>
                        )}
                        {/* Content checklist: what is still missing (product page → ফোকাস প্রোডাক্ট card) */}
                        {product.content_pending !== undefined && <p className="mt-0.5 ml-2 inline-flex">{contentBadge(product)}</p>}
                      </td>
                      <td className="py-3 font-medium text-gray-800 max-w-[200px] truncate">{product.sku}</td>
                      <td className="py-3 text-gray-600">{product.category?.name || "—"}</td>
                      <td className="py-3 text-gray-600">{product.vendor?.shop_name || "—"}</td>
                      {["unit_price", "admin_price", "max_resell_price"].map((field) => (
                        <td key={field} className="py-3 text-gray-800 font-medium cursor-pointer" onClick={() => startEdit(product.id, field, editStart[field](product))}>
                          {priceEditor(product, field)}
                        </td>
                      ))}
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            product.current_stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"
                          }`}
                        >
                          {product.current_stock ?? 0}
                        </span>
                      </td>
                      <td className="py-3">{publishToggle(product)}</td>
                      <td className="py-3 text-gray-500 text-xs">{new Date(product.created_at).toLocaleDateString("bn-BD")}</td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/admin-panel/products/${product.id}`)}
                            className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 transition"
                            title="বিস্তারিত"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {duplicateButton(product)}
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                            title="মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination}
          </div>
        )}
      </div>
      <ConfirmModal
        open={Boolean(duplicateTarget)}
        title="Duplicate product"
        message="Do you want to duplicate this product?"
        confirmText="Duplicate"
        loading={duplicatingProductId === duplicateTarget?.id}
        onConfirm={handleDuplicate}
        onClose={() => setDuplicateTarget(null)}
      />
    </div>
  );
};

export default AdminProducts;
