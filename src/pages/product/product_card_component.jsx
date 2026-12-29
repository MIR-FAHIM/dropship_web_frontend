import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ShoppingCart, Eye, Download, Tag, Zap } from "lucide-react";
import ProductStarBadge from "../../components/shared/ProductStarBadge";
import { useNavigate } from "react-router-dom";
import { imgBaseUrl } from "../../../config";
import { useAddWishListMutation, useDeleteWishProductMutation, useGetFavProductsQuery } from "../../redux/features/product";
import { toast } from "sonner";
import { useCreateCartMutation } from "../../redux/features/cart";
import ResellerPriceModal from "./components/quick_order_reseller_price";
import { getAdminBasePrice } from "../../utils/pricing.utils";
import { track } from "../../utils/activityTracker";

const defaultImageUrl =
	"https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80";

const safeArray = (value) => (Array.isArray(value) ? value : []);

const readJson = (key, fallback) => {
	try {
		const raw = localStorage.getItem(key);
		const parsed = raw ? JSON.parse(raw) : fallback;
		return parsed ?? fallback;
	} catch {
		return fallback;
	}
};

const writeJson = (key, value) => {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// ignore
	}
};

const ProductCard = ({
	product,
	onClick,
	onDownload,
	onView,
	hideDownload,
	hideFav,
	onToggleWish,
	onAddToCart,
	onQuickOrder,
}) => {
	const navigate = useNavigate();
	const [userId, setUserId] = useState(() => {
		const id = localStorage.getItem("userId");
		return id ? String(id) : null;
	});
	const [inWish, setInWish] = useState(false);
	const [inCart, setInCart] = useState(false);
	const [showTouchActions, setShowTouchActions] = useState(false);
	const touchTimerRef = useRef(null);   // long-press trigger (500ms)
	const dismissTimerRef = useRef(null); // auto-dismiss (3.5s)

	// Reseller price modal
	const [modalOpen, setModalOpen] = useState(false);
	const [modalAction, setModalAction] = useState("cart"); // "cart" | "quickOrder"
	const [isSubmitting, setIsSubmitting] = useState(false);

	const [addWishList] = useAddWishListMutation();
	const [deleteWishProduct] = useDeleteWishProductMutation();
	const { data: favData } = useGetFavProductsQuery(userId, { skip: !userId });
	const favItems = useMemo(() => favData?.items ?? favData?.data ?? [], [favData]);
	const [createCart] = useCreateCartMutation();

	const imageUrl = product?.primary_image?.file_name
		? `${imgBaseUrl}/${product.primary_image.file_name}`
		: defaultImageUrl;

	const price = useMemo(
		() => getAdminBasePrice(product),
		[product]
	);

	const salePrice = useMemo(
		() => Number(product?.sale_price ?? 0),
		[product?.sale_price]
	);

	const hasSale = useMemo(
		() => salePrice > 0 && salePrice < price,
		[salePrice, price]
	);

	const discountLabel = useMemo(() => {
		if (product?.discount_percent) return `${product.discount_percent}% OFF`;
		const d = Number(product?.discount ?? 0);
		const t = String(product?.discount_type ?? "").toLowerCase();
		if (d > 0 && t === "percent") return `${d}% OFF`;
		if (hasSale && price > 0) {
			const pct = Math.round(((price - salePrice) / price) * 100);
			return pct > 0 ? `${pct}% OFF` : null;
		}
		return null;
	}, [product?.discount_percent, product?.discount, product?.discount_type, hasSale, price, salePrice]);

	const outOfStock = useMemo(() => {
		if (typeof product?.current_stock === "number")
			return product.current_stock <= 0;
		if (typeof product?.stock_qty === "number") return product.stock_qty <= 0;
		if (typeof product?.stock === "number") return product.stock <= 0;
		return false;
	}, [product?.current_stock, product?.stock_qty, product?.stock]);

	// The vendor is switched off or the product is not approved: the server refuses the order.
	const unavailable = product?.is_orderable === false;

	const categoryLabel =
		product?.category?.name ?? product?.category?.title ?? "Uncategorized";

	const refreshLocalStates = useCallback(() => {
		const ids = safeArray(readJson("wishlist", [])).map(String);
		setInWish(Boolean(product?.id) && ids.includes(String(product?.id)));

		const cartIds = safeArray(readJson("cartItems", [])).map(String);
		setInCart(Boolean(product?.id) && cartIds.includes(String(product?.id)));
	}, [product?.id]);

	useEffect(() => {
		if (favData) {
			const inFav = favItems.some(
				(it) => String(it?.product_id ?? it?.product?.id) === String(product?.id)
			);
			setInWish(inFav);
			return;
		}
		refreshLocalStates();
	}, [favData, favItems, product?.id, refreshLocalStates]);

	useEffect(() => {
		const onAuth = () => {
			const id = localStorage.getItem("userId");
			setUserId(id ? String(id) : null);
		};
		const onWish = () => refreshLocalStates();
		const onCart = () => refreshLocalStates();

		window.addEventListener("auth-changed", onAuth);
		window.addEventListener("wishlist-updated", onWish);
		window.addEventListener("cart-updated", onCart);

		return () => {
			window.removeEventListener("auth-changed", onAuth);
			window.removeEventListener("wishlist-updated", onWish);
			window.removeEventListener("cart-updated", onCart);
		};
	}, [refreshLocalStates]);

	const handleToggleWish = useCallback(
		async (event) => {
			event.stopPropagation();
			if (!product?.id) return;
			if (onToggleWish) {
				onToggleWish(product);
				return;
			}
			if (!userId) {
				toast.error("Please login to manage wishlist.");
				return;
			}

			try {
				if (!inWish) {
					const res = await addWishList({
						id: product.id,
						user_id: userId,
						product_id: product.id,
					}).unwrap();
					track("product.favourite_add", { subjectId: product.id });

					const wishId =
						res?.data?.id ?? res?.id ?? res?.data?.data?.id ?? null;
					if (wishId) {
						const map = readJson("wishlistMap", {});
						writeJson("wishlistMap", { ...map, [String(product.id)]: wishId });
					}

					const current = safeArray(readJson("wishlist", []));
					const next = Array.from(new Set([...current, product.id]));
					writeJson("wishlist", next);
					setInWish(true);
					window.dispatchEvent(new Event("wishlist-updated"));
					toast.success(res?.message || "Product added to wishlist!");
					return;
				}

				const map = readJson("wishlistMap", {});
				let wishItemId = null;
				if (Array.isArray(favItems)) {
					const match = favItems.find(
						(it) => String(it?.product_id ?? it?.product?.id) === String(product.id)
					);
					if (match?.id) wishItemId = match.id;
				}
				if (!wishItemId) {
					wishItemId = map?.[String(product.id)] ?? product.id;
				}
				const res = await deleteWishProduct(wishItemId).unwrap();
				track("product.favourite_remove", { subjectId: product.id });

				const current = safeArray(readJson("wishlist", []));
				const next = current.filter((x) => String(x) !== String(product.id));
				writeJson("wishlist", next);

				if (map?.[String(product.id)]) {
					const nextMap = { ...map };
					delete nextMap[String(product.id)];
					writeJson("wishlistMap", nextMap);
				}

				setInWish(false);
				window.dispatchEvent(new Event("wishlist-updated"));
				toast.success(res?.message || "Product removed from wishlist!");
			} catch (err) {
				console.error("wishlist toggle error:", err);
				toast.error(err?.data?.message || err?.message || "Failed to update wishlist");
			}
		},
		[addWishList, deleteWishProduct, favItems, inWish, onToggleWish, product, userId]
	);

	const openModal = useCallback(
		(action, e) => {
			e?.stopPropagation?.();
			setShowTouchActions(false);
			if (!userId) { alert("Please login first."); return; }
			setModalAction(action);
			setModalOpen(true);
		},
		[userId]
	);

	const handleModalSubmit = useCallback(
		async (rPrice, qty, selectedAttributeId) => {
			if (!product?.id) return;
			const base = getAdminBasePrice(product);
			const resolvedPrice = rPrice ?? base;
			if (resolvedPrice < base) {
				alert(`Selling price must be at least ৳${base.toLocaleString()}`);
				return;
			}
			setIsSubmitting(true);
			try {
				if (onAddToCart && modalAction === "cart") { onAddToCart(product); setModalOpen(false); return; }
				if (onQuickOrder && modalAction === "quickOrder") { onQuickOrder(product); setModalOpen(false); return; }
				const res = await createCart({
					user_id: userId,
					product_id: product.id,
					qty: qty ?? 1,
					reseller_price: resolvedPrice,
					...(selectedAttributeId != null && { attribute_id: selectedAttributeId }),
				});
				if (res?.data?.status === 200 || res?.data?.status === "success") {
					const current = safeArray(readJson("cartItems", []));
					const next = Array.from(new Set([...current, product.id]));
					writeJson("cartItems", next);
					writeJson("cart", next.length);
					setInCart(true);
					window.dispatchEvent(new Event("cart-updated"));
					setModalOpen(false);
					if (modalAction === "quickOrder") {
						navigate("/app/checkout");
						return;
					}
				} else {
					alert(res?.data?.message || "Failed to add to cart");
				}
			} catch (err) {
				console.error("cart error:", err);
				alert("Error adding to cart");
			} finally {
				setIsSubmitting(false);
			}
		},
		[createCart, modalAction, onAddToCart, onQuickOrder, product, userId]
	);

	const handleAddToCart = useCallback(
		(event) => {
			openModal("cart", event);
		},
		[openModal]
	);

	const handleView = (e) => {
		e?.stopPropagation?.();
		onView?.(product);
		if (onClick) { onClick(product); } else if (product?.id) { navigate(`/app/productdetails/${product.id}`); }
	};

	const handleQuickOrder = useCallback(
		(e) => {
			track("product.quick_order_open", { subjectId: product?.id });
			openModal("quickOrder", e);
		},
		[openModal, product?.id]
	);

	// Long-press (500ms) → show overlay; quick tap → let onClick navigate
	const handleTouchStart = useCallback(() => {
		if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
		touchTimerRef.current = setTimeout(() => {
			touchTimerRef.current = null;
			setShowTouchActions(true);
			if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
			dismissTimerRef.current = setTimeout(() => setShowTouchActions(false), 3500);
		}, 500);
	}, []);

	const handleTouchEnd = useCallback(() => {
		// Cancel long-press if finger lifted before 500ms threshold
		if (touchTimerRef.current) {
			clearTimeout(touchTimerRef.current);
			touchTimerRef.current = null;
		}
	}, []);

	useEffect(() => {
		return () => {
			if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
			if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
		};
	}, []);

	const ActionBtn = ({ onClick: btnClick, title, children, disabled, active }) => (
		<button
			title={title}
			disabled={disabled}
			onClick={btnClick}
			className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-colors
				${disabled ? "opacity-40 cursor-not-allowed border-gray-200 bg-white" :
				active ? "border-red-200 bg-red-50 text-red-500" :
				"border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-700"}`}
		>
			{children}
		</button>
	);

	return (
		<>
		<ResellerPriceModal
			open={modalOpen}
			onClose={() => setModalOpen(false)}
			product={product}
			modalAction={modalAction}
			isSubmitting={isSubmitting}
			outOfStock={outOfStock}
			onSubmit={handleModalSubmit}
			userId={userId}
		/>

		<div
			onClick={() => !showTouchActions && (onClick ? onClick(product) : (product?.id && navigate(`/app/productdetails/${product.id}`)))}
			onTouchStart={handleTouchStart}
			onTouchEnd={handleTouchEnd}
			className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden cursor-pointer
				transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-gray-200 flex flex-col"
		>
			{/* Image — square ratio */}
			<div className="relative overflow-hidden bg-gray-50 w-full" style={{ paddingBottom: "100%" }}>
				<img
					src={imageUrl}
					alt={product?.name || "product"}
					loading="lazy"
					onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = defaultImageUrl; }}
					className={`absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${unavailable ? "grayscale opacity-60" : ""}`}
				/>

				{/* Badges: stock on the left, product star on the right (drops below if there is no room) */}
				<div className="absolute inset-x-2 top-2 flex flex-wrap items-start justify-between gap-1">
					<div className="flex flex-col items-start gap-1">
						{discountLabel && (
							<span className="flex items-center gap-0.5 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full leading-tight">
								<Tag className="w-2.5 h-2.5 flex-shrink-0" /> {discountLabel}
							</span>
						)}
						<span className={`text-[10px] font-bold px-2 py-0.5 rounded-full leading-tight
							${outOfStock || unavailable ? "bg-gray-700 text-white" : "bg-green-500 text-white"}`}>
							{unavailable ? "Not available" : outOfStock ? "Out of stock" : "In stock"}
						</span>
					</div>
					<span className="ml-auto flex rounded-full shadow-sm"><ProductStarBadge product={product} /></span>
				</div>

				{/* Quick-action overlay — desktop hover only */}
				<div className="absolute top-10 right-2 hidden sm:flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">





					<ActionBtn title="Quick view" btnClick={handleView}>
						<Eye className="w-3.5 h-3.5" />
					</ActionBtn>
					{!hideDownload && (
						<ActionBtn title="Download image" btnClick={(e) => { e.stopPropagation(); onDownload?.(imageUrl); }}>
							<Download className="w-3.5 h-3.5" />
						</ActionBtn>
					)}
				</div>
			</div>

			{/* Content */}
			<div className="p-3 flex flex-col gap-1.5 flex-1">
				<span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide truncate">
					{categoryLabel}
				</span>
				<div className="flex flex-col gap-0.5">
					
					{product?.vendor?.district?.name && (
						<span className="text-[10px] text-green-800 font-medium truncate">
					{product.vendor.district.name}
						</span>
					)}
				</div>

				{/* The wrapper takes the spare height, so prices line up across a row. Sizing the
				    clamped text itself would let a slice of the next line show. */}
				<div className="flex-1">
					<p className="text-xs font-bold text-gray-800 leading-snug line-clamp-4 break-words" title={product?.name}>
						{product?.name || "Unnamed product"}
					</p>
				</div>

				<div className="flex items-baseline justify-between gap-1.5">
					<div className="flex items-baseline gap-1.5">
						<span className="text-base font-black text-red-600">
							৳{(hasSale ? salePrice : price).toLocaleString()}
						</span>
						{hasSale && (
							<span className="text-xs text-gray-400 line-through font-medium">
								৳{price.toLocaleString()}
							</span>
						)}
					</div>
					{product?.sku && (
						<span className="text-[10px] text-black-700 font-medium truncate max-w-[80px]" title={product.sku}>
							{product.sku}
						</span>
					)}
				</div>

				{/* Bottom action bar */}
				<div className="flex flex-col gap-2 mt-auto pt-2 border-t border-gray-50">
					{unavailable ? (
						<button
							type="button"
							disabled
							className="w-full py-2 rounded-xl text-xs font-bold bg-gray-100 text-gray-500 cursor-not-allowed"
						>
							এখন পাওয়া যাচ্ছে না
						</button>
					) : (
						<button
							onClick={handleQuickOrder}
							className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold bg-black text-white hover:bg-gray-800 active:scale-95 transition-all shadow-sm"
						>
							<Zap className="w-3.5 h-3.5 text-yellow-400 fill-current" />
							Quick Order
						</button>
					)}

					{/* <button
						disabled={outOfStock}
						onClick={handleAddToCart}
						title={outOfStock ? "Out of stock" : inCart ? "In cart" : "Add to cart"}
						className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold active:scale-95 transition-all shadow-sm
							${outOfStock
								? "opacity-40 cursor-not-allowed bg-gray-100 text-gray-400"
								: inCart
								? "bg-green-500 text-white hover:bg-green-600"
								: "bg-red-600 text-white hover:bg-red-700"}`}
					>
						<ShoppingCart className="w-3.5 h-3.5" />
						{inCart ? "In Cart" : "Add to Cart"}
					</button> */}
				</div>
			</div>
		</div>
		</>
	);
};

export default ProductCard;
