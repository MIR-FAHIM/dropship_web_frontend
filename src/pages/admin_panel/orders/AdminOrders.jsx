import React, { useState, useMemo, useRef, useEffect } from "react";
import { ClipboardList, Search, Eye, Loader2, CheckCircle, CheckCircle2, Clock, Lock, Store, ChevronDown, X, Check, FileText, Truck, Package } from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  useListAllOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetOrderStatusSummaryQuery,
} from "../../../redux/features/order";
import { useGetVendorListQuery } from "../../../redux/features/vendor_api";
import { formatWhatsAppUrl } from "../../../utils/whatsapp.utils";
import VendorSettlementInvoiceModal from "./VendorSettlementInvoiceModal";
import ManualCarrybeePaymentModal from "./ManualCarrybeePaymentModal";
import { imgBaseUrl } from "../../../../config";
import { changeOrderStatus } from "../../../utils/orderStatusChange.utils";
import CourierIssueBadge from "../../../components/shared/CourierIssueBadge";
import OrderCompletionModal from "./OrderCompletionModal";
import DropshipperPayoutModal from "./DropshipperPayoutModal";
import { ClearFilterChip, DropshipperFilter, OrderDateFilter, describeDateRange } from "./OrderListFilters";
import DropshipperLink from "../../../components/shared/DropshipperLink";
import VerifiedBadge from "../../../components/shared/VerifiedBadge";
import PaymentProgressCell, { PAYMENT_STAGE_FILTERS } from "./PaymentProgressCell";
import InvoiceFlags from "../../../components/shared/InvoiceFlags";
import DownloadOrdersSheetButton from "./DownloadOrdersSheetButton";

// Invoice badges in the Payment column open the matching invoice list.
const INVOICE_LINKS = {
  dropshipper: (inv) => `/admin-panel/dropshipper-payouts?search=${encodeURIComponent(inv.invoice_number)}&open=1`,
  supplier: (inv) => `/admin-panel/vendor-invoices?search=${encodeURIComponent(inv.invoice_number)}`,
};
import OrderJourneyTabs, { journeyStageLabel } from "../../../components/shared/OrderJourneyTabs";

// Small product thumbnail for the Items column. Same URL pattern as the
// reseller order details page (imgBaseUrl + primary_image.file_name).
const getItemImageUrl = (item) => {
  const image = item?.product?.primary_image;
  if (!image) return null;
  if (image.external_link) return image.external_link;
  const fileName = image.file_name;
  if (!fileName) return null;
  if (/^https?:\/\//i.test(fileName)) return fileName;
  return `${imgBaseUrl}/${fileName}`;
};

const ItemThumbnail = ({ item }) => {
  const [failed, setFailed] = useState(false);
  const src = getItemImageUrl(item);

  if (!src || failed) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-gray-200 bg-gray-50 text-gray-300">
        <Package className="h-4 w-4" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={item?.product_name || "Product"}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-8 w-8 shrink-0 rounded border border-gray-200 bg-white object-cover"
    />
  );
};

const statusColorMap = {
  Pending: "bg-yellow-100 text-yellow-700",
  Confirmed: "bg-indigo-100 text-indigo-700",
  Processing: "bg-blue-100 text-blue-700",
  Shipped: "bg-purple-100 text-purple-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-teal-100 text-teal-700",
  "Carrybee Paid": "bg-emerald-100 text-emerald-800 font-bold border border-emerald-300",
  "Courier Paid": "bg-emerald-100 text-emerald-800 font-bold border border-emerald-300",
  Cancelled: "bg-red-100 text-red-700",
  Returned: "bg-pink-100 text-pink-700",
  Completed: "bg-green-100 text-green-700",
  "Partially Delivered": "bg-amber-100 text-amber-800",
  "Return in Transit": "bg-pink-100 text-pink-700",
  "Lost / Damaged": "bg-gray-200 text-gray-800",
};

const paymentColors = {
  paid: "bg-green-100 text-green-700",
  unpaid: "bg-red-100 text-red-700",
  partial: "bg-yellow-100 text-yellow-700",
};

// Advance payment badges. Derived from orders.advance_status plus the
// advance_transaction / advance_refund_transaction objects returned by
// GET /orders/all/orders. advance_status stays "approved" after the advance is
// released (delivered) or refunded (cancelled), so the refund row is checked first.
const ADVANCE_BADGES = {
  none: {
    label: "অগ্রিম নেই",
    legend: "No advance",
    className: "bg-gray-100 text-gray-500 border-gray-200",
  },
  pending: {
    label: "যাচাই বাকি",
    legend: "Pending verification (bKash/Nagad)",
    className: "bg-amber-100 text-amber-800 border-amber-300",
  },
  approved: {
    label: "অগ্রিম অনুমোদিত",
    legend: "Approved (wallet or bKash/Nagad)",
    className: "bg-green-100 text-green-800 border-green-300",
  },
  rejected: {
    label: "অগ্রিম বাতিল",
    legend: "Rejected / approval reversed",
    className: "bg-red-100 text-red-700 border-red-300",
  },
  released: {
    label: "ফেরত দেওয়া হয়েছে",
    legend: "Released or refunded to wallet",
    className: "bg-blue-100 text-blue-700 border-blue-300",
  },
};

const getAdvanceState = (order) => {
  const status = order?.advance_status || "none";
  const hasAdvance = Number(order?.advance_amount || 0) > 0 || Boolean(order?.advance_transaction);

  if (order?.advance_refund_transaction) return "released";
  if (!hasAdvance || status === "none") return "none";
  if (status === "pending" || status === "submitted") return "pending";
  if (status === "approved") return "approved";
  if (status === "rejected") return "rejected";
  return "none";
};

const getAdvanceMethodLabel = (order) => {
  const trx = order?.advance_transaction;
  const method = order?.advance_payment_method || trx?.source;
  if (trx?.trx_type === "debit" || method === "wallet") return "Wallet";
  return method ? String(method).toUpperCase() : null;
};

const AdvanceBadge = ({ order }) => {
  const state = getAdvanceState(order);
  const badge = ADVANCE_BADGES[state];
  const amount = Number(order?.advance_amount || order?.advance_transaction?.amount || 0);
  const method = state === "none" ? null : getAdvanceMethodLabel(order);
  const title = [
    `Advance: ${badge.legend}`,
    amount > 0 ? `৳${amount.toLocaleString("en-BD")}` : null,
    method,
    order?.advance_admin_note ? `Note: ${order.advance_admin_note}` : null,
  ].filter(Boolean).join(" • ");

  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
    >
      {badge.label}
      {amount > 0 && state !== "none" && <span className="tabular-nums">৳{amount.toLocaleString("en-BD")}</span>}
      {method && <span className="opacity-75">· {method}</span>}
    </span>
  );
};

const AdvanceBadgeLegend = () => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs text-gray-600">
    <span className="font-semibold text-gray-700">অগ্রিম পেমেন্ট (Advance):</span>
    {Object.entries(ADVANCE_BADGES).map(([key, badge]) => (
      <span key={key} className="inline-flex items-center gap-1.5">
        <span className={`inline-block h-3 w-3 rounded-full border ${badge.className}`} aria-hidden="true" />
        <span>
          <span className="font-medium text-gray-700">{badge.label}</span>
          <span className="text-gray-400"> — {badge.legend}</span>
        </span>
      </span>
    ))}
  </div>
);

const DropshipperCompletedOrderCount = ({ completedCount }) => {
  const badgeColor = completedCount == null
    ? "bg-gray-100 text-gray-500"
    : completedCount > 5
      ? "bg-emerald-100 text-emerald-700"
      : "bg-red-100 text-red-700";
  const label = completedCount == null
    ? "সম্পন্ন অর্ডারের সংখ্যা পাওয়া যায়নি"
    : `সম্পন্ন অর্ডার: ${completedCount}`;

  return (
    <span
      title={label}
      className={`inline-flex h-7 min-w-[1.75rem] shrink-0 items-center justify-center rounded-full px-2 text-xs font-semibold tabular-nums ${badgeColor}`}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">{completedCount ?? "—"}</span>
    </span>
  );
};

const renderDropshipperPhone = (phone) => {
  const url = formatWhatsAppUrl(phone);
  if (!url) return phone;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${phone} নম্বরে WhatsApp চ্যাট খুলুন`}
      className="font-medium text-emerald-700 underline hover:text-emerald-900"
    >
      {phone}
    </a>
  );
};

export const renderOrderPaymentBadge = (order, onManagePayment) => {
  const statusId = Number(order.status?.id || order.status || 0);
  const isCancelledOrReturned = [7, 8, 11].includes(statusId);
  const hasConsignment = Boolean(
    order.has_consignment ||
    order.consignment_id ||
    order.delivery_information?.consignment_id
  );
  const carrybeeInvoiceId = order.carrybee_invoice_id || order.delivery_information?.carrybee_invoice_id;

  // Genuine CarryBee Paid: Order is NOT cancelled, was actually assigned to CarryBee, and received an invoice ID or paid timestamp
  const isCarrybeePaid = !isCancelledOrReturned && hasConsignment && Boolean(
    statusId === 10 ||
    order.status?.name === "Carrybee Paid" ||
    order.is_carrybee_paid ||
    carrybeeInvoiceId ||
    order.carrybee_paid_at
  );

  const wrapBadge = (content) => {
    if (!onManagePayment) return content;
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onManagePayment(order);
        }}
        className="inline-flex flex-col items-center cursor-pointer hover:opacity-80 transition focus:outline-none"
        title="CarryBee পেমেন্ট পরিবর্তন বা রিসেট করুন"
      >
        {content}
      </button>
    );
  };

  // If order is cancelled or returned:
  if (isCancelledOrReturned) {
    return wrapBadge(
      <div className="inline-flex flex-col items-center gap-0.5">
        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
          বাতিল / Unpaid
        </span>
        <span className="text-[10px] text-gray-400">অর্ডার বাতিল</span>
      </div>
    );
  }

  if (isCarrybeePaid) {
    const invoiceId = carrybeeInvoiceId;
    const disbursedTo = order.carrybee_disbursed_to;

    return wrapBadge(
      <div className="inline-flex flex-col items-center gap-0.5">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
          <Truck className="w-3 h-3 text-emerald-600" />
          CarryBee Paid
        </span>
        {invoiceId && (
          <span
            className="text-[10px] font-mono font-semibold text-emerald-900 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200"
            title={`CarryBee Invoice ID: ${invoiceId}`}
          >
            {invoiceId}
          </span>
        )}
        {disbursedTo && (
          <span
            className={`text-[9px] font-bold tracking-tight ${
              disbursedTo === "vendor" ? "text-amber-700" : "text-blue-700"
            }`}
          >
            ({disbursedTo === "vendor" ? "ভেন্ডর একাউন্টে" : "প্ল্যাটফর্মে"})
          </span>
        )}
      </div>
    );
  }

  if (order.payment_status === "paid") {
    return wrapBadge(
      <div className="inline-flex flex-col items-center gap-0.5">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
          <CheckCircle className="w-3 h-3 text-green-600" />
          Paid (সাধারণ)
        </span>
        {hasConsignment ? (
          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
            <Clock className="w-2.5 h-2.5 text-amber-600" /> কুরিয়ার বাকি
          </span>
        ) : (
          <span className="text-[10px] text-gray-400">কুরিয়ার ছাড়া</span>
        )}
      </div>
    );
  }

  if (order.payment_status === "unpaid") {
    return wrapBadge(
      <div className="inline-flex flex-col items-center gap-0.5">
        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
          Unpaid
        </span>
        <span className="text-[10px] text-gray-400">COD বাকি</span>
      </div>
    );
  }

  return wrapBadge(
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        paymentColors[order.payment_status] || "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      {order.payment_status || "Pending"}
    </span>
  );
};

// Cancelled orders (status 7) are excluded from GET /orders/all/orders by default and
// shown on their own page (/admin-panel/orders/cancelled) via cancelled=only.
const CANCELLED_STATUS_ID = 7;
const CANCELLED_ORDERS_PATH = "/admin-panel/orders/cancelled";

// cancelledOnly: the Cancelled Orders page. Same list, but server-side search,
// no status tabs, no payment filter and no bulk invoice / payout actions.
const PER_PAGE_OPTIONS = [20, 50, 100];

const AdminOrders = ({ cancelledOnly = false, vendorId: fixedVendorId = null, embedded = false }) => {
  const showSelection = !cancelledOnly;

  // Page, page size and filters live in the URL (?page=3&per_page=50&status=6...),
  // so going back from an order's details returns to the same page, and the
  // view can be shared as a link. replace: true keeps the Back button simple.
  const [searchParams, setSearchParams] = useSearchParams();
  const urlParam = (key, fallback = "") => searchParams.get(key) ?? fallback;
  const updateUrl = (patch, { resetPage = true } = {}) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "" || value === "all") next.delete(key);
        else next.set(key, String(value));
      });
      if (resetPage && !("page" in patch)) next.delete("page");
      return next;
    }, { replace: true });
  };

  const page = Math.max(1, Number(urlParam("page", "1")) || 1);
  const perPage = PER_PAGE_OPTIONS.includes(Number(urlParam("per_page"))) ? Number(urlParam("per_page")) : 20;
  const activeTab = urlParam("status") ? Number(urlParam("status")) : "all";
  const paymentFilter = urlParam("payment_stage", "all");
  const selectedVendorId = fixedVendorId || urlParam("vendor_id");
  const dateFrom = urlParam("date_from");
  const dateTo = urlParam("date_to");
  const urlSearch = urlParam("q");
  const selectedDropshipper = urlParam("dropshipper_id")
    ? { id: Number(urlParam("dropshipper_id")), name: urlParam("dropshipper_name") || undefined, phone: urlParam("dropshipper_phone") || undefined }
    : null;

  // CarryBee-style section + stage (see OrderJourneyTabs / OrderJourneyService).
  const journeySection = urlParam("section");
  const journeyStage = urlParam("stage");
  const setJourney = ({ section, stage }) => updateUrl({ section: section || null, stage: stage || null, status: null });
  const filterKeys = ["section", "stage", "status", "payment_stage", "vendor_id", "dropshipper_id", "dropshipper_name", "dropshipper_phone", "date_from", "date_to", "q"];
  const hasAnyFilter = filterKeys.some((k) => searchParams.get(k));
  const clearAllFilters = () => {
    setSearchQuery("");
    setSearchParams((prev) => {
      const next = new URLSearchParams();
      if (prev.get("per_page")) next.set("per_page", prev.get("per_page"));
      return next;
    }, { replace: true });
  };

  const setPage = (value) => updateUrl({ page: Number(value) > 1 ? value : null }, { resetPage: false });
  const setActiveTab = (value) => updateUrl({ status: value === "all" ? null : value });
  const setPaymentFilter = (value) => updateUrl({ payment_stage: value });
  const setPerPage = (value) => updateUrl({ per_page: Number(value) === 20 ? null : value });

  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [vendorSearchTerm, setVendorSearchTerm] = useState("");
  const [isVendorDropdownOpen, setIsVendorDropdownOpen] = useState(false);
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [manualPaymentOrder, setManualPaymentOrder] = useState(null);
  const [completionOrder, setCompletionOrder] = useState(null);
  const vendorDropdownRef = useRef(null);
  const navigate = useNavigate();

  // Fetch vendors for filter
  const { data: vendorData, isLoading: isVendorsLoading } = useGetVendorListQuery();
  const vendors = useMemo(() => {
    const list = vendorData?.data?.data || vendorData?.data || [];
    return Array.isArray(list) ? list : [];
  }, [vendorData]);

  // Selected vendor object
  const selectedVendor = useMemo(() => {
    if (!selectedVendorId) return null;
    return vendors.find((v) => String(v.id) === String(selectedVendorId)) || {
      id: Number(selectedVendorId) || selectedVendorId,
      shop_name: `Vendor #${selectedVendorId}`,
    };
  }, [vendors, selectedVendorId]);

  // Filter vendors based on search input inside the dropdown
  const filteredVendors = useMemo(() => {
    if (!vendorSearchTerm.trim()) return vendors;
    const term = vendorSearchTerm.toLowerCase();
    return vendors.filter((v) => {
      const shopName = (v.shop_name || "").toLowerCase();
      const ownerName = (v.owner_name || "").toLowerCase();
      const userName = (v.user?.name || "").toLowerCase();
      const userPhone = (v.user?.phone || "").toLowerCase();
      const idStr = String(v.id);
      return (
        shopName.includes(term) ||
        ownerName.includes(term) ||
        userName.includes(term) ||
        userPhone.includes(term) ||
        idStr.includes(term)
      );
    });
  }, [vendors, vendorSearchTerm]);

  // Close vendor dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (vendorDropdownRef.current && !vendorDropdownRef.current.contains(event.target)) {
        setIsVendorDropdownOpen(false);
      }
    };
    if (isVendorDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isVendorDropdownOpen]);

  const handleSelectVendor = (vendorId) => {
    updateUrl({ vendor_id: vendorId ? String(vendorId) : null });
    setIsVendorDropdownOpen(false);
    setVendorSearchTerm("");
  };

  // Search runs on the server (debounced) so results span all pages.
  useEffect(() => {
    const term = searchQuery.trim();
    if (term === urlSearch) return undefined;
    const timer = setTimeout(() => updateUrl({ q: term }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, urlSearch]);

  // Query arguments for /orders/all/orders. Every filter is applied on the server,
  // so the pagination and "x of y" counts match what's on screen.
  const queryParams = useMemo(() => {
    const params = { page, per_page: perPage };
    if (cancelledOnly) params.cancelled = "only";
    if (urlSearch) params.search = urlSearch;
    if (!cancelledOnly && activeTab !== "all") params.status = activeTab;
    if (selectedVendorId) params.vendor_id = selectedVendorId;
    if (selectedDropshipper?.id) params.dropshipper_id = selectedDropshipper.id;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    if (!cancelledOnly && paymentFilter !== "all") params.payment_stage = paymentFilter;
    if (!cancelledOnly && journeySection) {
      params.section = journeySection;
      if (journeyStage) params.stage = journeyStage;
    }
    return params;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, perPage, cancelledOnly, urlSearch, activeTab, selectedVendorId, selectedDropshipper?.id, dateFrom, dateTo, paymentFilter, journeySection, journeyStage]);

  // Dropshipper payout invoice: { dropshipper, orderIds } while the modal is open.
  const [payoutModal, setPayoutModal] = useState(null);

  // From ticked orders: they must all belong to one dropshipper.
  const openPayoutForSelection = () => {
    const picked = selectedOrdersList;
    const ids = [...new Set(picked.map((o) => o.user_id).filter(Boolean))];
    if (ids.length !== 1) {
      toast.error(ids.length === 0 ? "These orders have no dropshipper." : "Select orders of one dropshipper only. Use the dropshipper filter first.");
      return;
    }
    const user = picked.find((o) => o.user_id === ids[0])?.user;
    setPayoutModal({
      dropshipper: { id: ids[0], name: user?.name, phone: user?.phone },
      orderIds: picked.map((o) => o.id),
    });
  };

  const handleSelectDropshipper = (user) => {
    updateUrl({
      dropshipper_id: user?.id ?? null,
      dropshipper_name: user?.name ?? null,
      dropshipper_phone: user?.phone ?? null,
    });
  };

  const handleDateChange = (from, to) => {
    updateUrl({ date_from: from || null, date_to: to || null });
  };

  const { data, isLoading, isError, refetch } = useListAllOrdersQuery(queryParams);
  const { data: summaryData } = useGetOrderStatusSummaryQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

  const orders = data?.data?.data || [];
  const pagination = data?.data || {};
  const statusList = summaryData?.data || [];

  // Build tab data from API summary. Cancelled orders are not in this list, so they
  // are left out of the "all" count and get a link to their own page instead of a tab.
  const tabs = useMemo(() => {
    const isCancelled = (s) => Number(s.id) === CANCELLED_STATUS_ID;
    const listed = statusList.filter((s) => !isCancelled(s));
    const totalCount = listed.reduce((sum, s) => sum + (s.orders_count || 0), 0);
    const allTab = { label: "সকল", value: "all", count: totalCount };
    const statusTabs = listed.map((s) => ({
      label: s.name,
      value: s.id,
      count: s.orders_count || 0,
    }));
    const cancelled = statusList.find(isCancelled);
    const cancelledLink = {
      label: cancelled?.name || "Cancelled",
      value: "cancelled-link",
      count: cancelled?.orders_count || 0,
      href: CANCELLED_ORDERS_PATH,
    };
    return [allTab, ...statusTabs, cancelledLink];
  }, [statusList]);

  // Helper to get status name from order
  const getStatusName = (order) => order.status?.name || "Unknown";
  const getStatusId = (order) => order.status?.id;

  // Status tab and search are filtered on the server (see queryParams), so the
  // page already holds exactly the matching orders.
  const filteredOrders = orders;

  const handleToggleSelectOrder = (id) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // "Select all" covers this page only and keeps ticks made on other pages.
  const allOnPageSelected = filteredOrders.length > 0 && filteredOrders.every((o) => selectedOrderIds.includes(o.id));
  const handleToggleSelectAll = () => {
    const pageIds = filteredOrders.map((o) => o.id);
    setSelectedOrderIds((prev) =>
      allOnPageSelected ? prev.filter((id) => !pageIds.includes(id)) : [...new Set([...prev, ...pageIds])]
    );
  };

  // Every order seen on any page, so ticks survive paging: the invoice modals get
  // the full selection, not just the current page's part of it.
  const [seenOrders, setSeenOrders] = useState({});
  useEffect(() => {
    if (!orders.length) return;
    setSeenOrders((prev) => {
      const next = { ...prev };
      orders.forEach((o) => { next[o.id] = o; });
      return next;
    });
  }, [orders]);

  const selectedOrdersList = useMemo(
    () => selectedOrderIds.map((id) => seenOrders[id]).filter(Boolean),
    [seenOrders, selectedOrderIds]
  );

  const handleStatusChange = async (orderId, newStatusId) => {
    // Completed goes through the checklist modal: everything must be done first.
    const target = orders.find((o) => o.id === orderId);
    if (Number(newStatusId) === 9 && Number(target?.status) !== 9) {
      setCompletionOrder({ id: orderId, order_number: target?.order_number });
      return;
    }
    const result = await changeOrderStatus({
      updateStatus,
      id: orderId,
      statusId: newStatusId,
      isAdmin: true,
      changedBy: localStorage.getItem("userId"),
    });
    if (result.ok) {
      toast.success(result.message || "Order status updated");
      refetch();
    } else if (!result.cancelled) {
      toast.error(result.message);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-GB", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatCurrency = (amount) => {
    return `৳${Number(amount || 0).toLocaleString("bn-BD")}`;
  };

  return (
    <div className={embedded ? "space-y-6" : "space-y-6 p-4 sm:p-6"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            {cancelledOnly ? "বাতিল অর্ডার (Cancelled Orders)" : fixedVendorId ? "ভেন্ডরের অর্ডার" : "অর্ডার"}
          </h1>
          {cancelledOnly && pagination?.total != null && (
            <p className="mt-0.5 text-xs text-gray-500">মোট {pagination.total}টি বাতিল অর্ডার</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* The vendor is pinned when this list is embedded in vendor details. */}
          {!fixedVendorId && (
          /* Searchable Vendor Filter */
          <div className="relative flex-1 sm:flex-none" ref={vendorDropdownRef}>
            <button
              type="button"
              onClick={() => setIsVendorDropdownOpen((prev) => !prev)}
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-sm font-medium transition w-full sm:w-60 bg-white ${
                selectedVendorId
                  ? "border-red-500 text-red-700 bg-red-50/50 hover:bg-red-50"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Store className={`w-4 h-4 shrink-0 ${selectedVendorId ? "text-red-500" : "text-gray-400"}`} />
                <span className="truncate">
                  {selectedVendor
                    ? (selectedVendor.shop_name || `Vendor #${selectedVendor.id}`)
                    : "সকল ভেন্ডর (All Vendors)"}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {selectedVendorId && (
                  <span
                    role="button"
                    title="ভেন্ডর ফিল্টার মুছুন"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectVendor("");
                    }}
                    className="p-0.5 rounded-full hover:bg-red-200/60 text-red-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </span>
                )}
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isVendorDropdownOpen ? "rotate-180" : ""}`} />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isVendorDropdownOpen && (
              <div className="absolute left-0 sm:right-0 sm:left-auto mt-1.5 w-72 sm:w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
                {/* Search input inside dropdown */}
                <div className="p-2.5 border-b border-gray-100 bg-gray-50/60">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      autoFocus
                      placeholder="ভেন্ডর খুঁজুন (নাম, আইডি)..."
                      value={vendorSearchTerm}
                      onChange={(e) => setVendorSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-7 py-1.5 text-xs bg-white rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                    {vendorSearchTerm && (
                      <button
                        type="button"
                        onClick={() => setVendorSearchTerm("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Vendor Options List */}
                <div className="max-h-60 overflow-y-auto divide-y divide-gray-50 py-1">
                  {/* Option: All Vendors */}
                  <button
                    type="button"
                    onClick={() => handleSelectVendor("")}
                    className={`w-full px-3.5 py-2 text-left flex items-center justify-between text-xs transition ${
                      !selectedVendorId
                        ? "bg-red-50 text-red-600 font-bold"
                        : "text-gray-700 hover:bg-gray-50 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Store className="w-3.5 h-3.5 text-gray-400" />
                      সকল ভেন্ডর (All Vendors)
                    </span>
                    {!selectedVendorId && <Check className="w-3.5 h-3.5 text-red-600" />}
                  </button>

                  {isVendorsLoading ? (
                    <div className="py-4 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ভেন্ডর লোড হচ্ছে...
                    </div>
                  ) : filteredVendors.length === 0 ? (
                    <div className="py-4 text-center text-xs text-gray-400">
                      কোনো ভেন্ডর পাওয়া যায়নি
                    </div>
                  ) : (
                    filteredVendors.map((v) => {
                      const isSelected = String(v.id) === String(selectedVendorId);
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleSelectVendor(v.id)}
                          className={`w-full px-3.5 py-2 text-left flex items-start justify-between text-xs transition ${
                            isSelected
                              ? "bg-red-50 text-red-700"
                              : "text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`font-semibold truncate ${isSelected ? "text-red-700" : "text-gray-800"}`}>
                                {v.shop_name || "Unnamed Shop"}
                              </span>
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-gray-100 text-gray-500 border border-gray-200">
                                ID: {v.id}
                              </span>
                            </div>
                            {(v.owner_name || v.user?.name || v.user?.phone) && (
                              <p className="text-[11px] text-gray-400 truncate mt-0.5">
                                {v.owner_name || v.user?.name} {v.user?.phone ? `• ${v.user.phone}` : ""}
                              </p>
                            )}
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
          )}

          <DropshipperFilter selected={selectedDropshipper} onSelect={handleSelectDropshipper} />

          {showSelection && selectedDropshipper && (
            <button
              type="button"
              onClick={() => setPayoutModal({ dropshipper: selectedDropshipper, orderIds: selectedOrderIds })}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700"
              title="Pay this dropshipper's profit for many orders with one invoice"
            >
              <FileText className="h-4 w-4" /> Payout invoice
            </button>
          )}

          <OrderDateFilter dateFrom={dateFrom} dateTo={dateTo} onChange={handleDateChange} />

          {/* Payment Status Filter Dropdown */}
          {!cancelledOnly && (
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            aria-label="Payment stage"
            className="px-3 py-2.5 rounded-lg border border-gray-300 text-xs font-semibold bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer shadow-2xs"
          >
            {PAYMENT_STAGE_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
          )}

          {/* Search Input for Orders */}
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="অর্ডার নম্বর / নাম / ফোন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent w-full sm:w-64"
            />
          </div>
        </div>
      </div>

      {(selectedDropshipper || dateFrom || dateTo) && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span>Filtered by:</span>
          {selectedDropshipper && (
            <ClearFilterChip
              label={`Dropshipper: ${selectedDropshipper.name || `#${selectedDropshipper.id}`}${selectedDropshipper.phone ? ` (${selectedDropshipper.phone})` : ""}`}
              onClear={() => handleSelectDropshipper(null)}
            />
          )}
          {(dateFrom || dateTo) && (
            <ClearFilterChip label={`Date: ${describeDateRange(dateFrom, dateTo)}`} onClear={() => handleDateChange("", "")} />
          )}
          {pagination?.total != null && <span className="ml-auto font-medium text-gray-600">{pagination.total} orders</span>}
        </div>
      )}

      {/* Active Vendor Filter Banner */}
      {selectedVendor && (
        <div className="flex items-center justify-between gap-3 bg-red-50/70 border border-red-200 rounded-lg px-4 py-2.5 text-xs text-red-800">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-red-500" />
            <span>
              ভেন্ডর ফিল্টার: <strong>{selectedVendor.shop_name || `Vendor #${selectedVendor.id}`}</strong> (ID: {selectedVendor.id})
              {selectedVendor.owner_name ? ` • মালিক: ${selectedVendor.owner_name}` : ""}
            </span>
          </div>
          {!fixedVendorId && <button
            type="button"
            onClick={() => handleSelectVendor("")}
            className="flex items-center gap-1 font-semibold text-red-600 hover:text-red-800 underline ml-auto shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            ফিল্টার রিসেট
          </button>}
        </div>
      )}

      {/* CarryBee-style sections and stages (cancelled orders live on their own page) */}
      {!cancelledOnly && (
        <OrderJourneyTabs
          counts={data?.data?.journey_counts}
          section={journeySection}
          stage={journeyStage}
          onChange={setJourney}
          stageLinks={{ "closed.cancelled": CANCELLED_ORDERS_PATH }}
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        {hasAnyFilter && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <X className="h-3.5 w-3.5" /> Clear all filters
          </button>
        )}
        {/* Every order of the current filters as a sheet (all pages) */}
        <div className="ml-auto">
          <DownloadOrdersSheetButton params={queryParams} total={pagination?.total} />
        </div>
      </div>

      {/* Advance payment badge legend */}
      <AdvanceBadgeLegend />

      {/* Count + page size (server totals for the current filters) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
        <p aria-live="polite">
          {isLoading ? (
            "Loading orders…"
          ) : pagination.total ? (
            <>
              Showing <b className="text-gray-800">{pagination.from}–{pagination.to}</b> of{" "}
              <b className="text-gray-800">{pagination.total}</b> {pagination.total === 1 ? "order" : "orders"}
              {pagination.last_page > 1 && <> · Page {pagination.current_page} of {pagination.last_page}</>}
            </>
          ) : (
            "0 orders"
          )}
        </p>
        <label className="flex items-center gap-2 text-xs font-medium text-gray-600">
          Show
          <select
            value={perPage}
            onChange={(e) => setPerPage(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            {PER_PAGE_OPTIONS.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          per page
        </label>
      </div>

      {/* Orders Table / List */}
      <div className="bg-white rounded-xl border border-gray-200">
        {isLoading ? (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 text-gray-400 mx-auto mb-3 animate-spin" />
            <p className="text-gray-500 text-sm">অর্ডার লোড হচ্ছে...</p>
          </div>
        ) : isError ? (
          <div className="text-center py-16">
            <ClipboardList className="w-14 h-14 text-red-300 mx-auto mb-3" />
            <p className="text-red-500 text-sm font-medium">
              অর্ডার লোড করতে সমস্যা হয়েছে।
            </p>
            <button
              onClick={refetch}
              className="mt-3 text-sm text-red-600 underline hover:text-red-700"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <ClipboardList className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm font-medium">
              {selectedVendor
                ? `"${selectedVendor.shop_name || 'এই ভেন্ডর'}"-এর কোনো অর্ডার পাওয়া যায়নি।`
                : "কোনো অর্ডার পাওয়া যায়নি।"}
            </p>
            {selectedVendor && !fixedVendorId && (
              <button
                type="button"
                onClick={() => handleSelectVendor("")}
                className="mt-3 text-sm text-red-600 underline hover:text-red-700 font-medium"
              >
                ফিল্টার রিসেট করুন
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                    {showSelection && (
                    <th className="py-3 px-3 text-center w-10">
                      <input
                        type="checkbox"
                        checked={allOnPageSelected}
                        onChange={handleToggleSelectAll}
                        className="w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer"
                        title="সবগুলো নির্বাচন করুন"
                      />
                    </th>
                    )}
                    <th className="text-left py-3 px-3 font-semibold whitespace-nowrap">ID</th>
                    <th className="text-left py-3 px-4 font-semibold">
                      অর্ডার নম্বর
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">
                      কাস্টমার
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">
                      ড্রপশিপার
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">Items</th>
                    <th className="text-left py-3 px-4 font-semibold">Date &amp; Time</th>
                    <th className="text-right py-3 px-4 font-semibold">মোট</th>
                    <th className="text-center py-3 px-4 font-semibold">
                      Payment
                    </th>
                    <th className="text-center py-3 px-4 font-semibold">
                      স্ট্যাটাস
                    </th>
                    <th className="text-center py-3 px-4 font-semibold">
                      অ্যাকশন
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className={`hover:bg-gray-50 transition ${
                        selectedOrderIds.includes(order.id) ? "bg-red-50/40" : ""
                      }`}
                    >
                      {showSelection && (
                      <td className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={selectedOrderIds.includes(order.id)}
                          onChange={() => handleToggleSelectOrder(order.id)}
                          className="w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer"
                        />
                      </td>
                      )}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin-panel/orders/${order.id}`)}
                          className="font-mono font-bold text-teal-700 hover:underline"
                          title="Open order"
                        >
                          #{order.id}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-gray-800">
                            {order.order_number}
                          </span>
                          {(order.has_consignment || order.consignment_id || order.delivery_information?.consignment_id) && (
                            <span title="Locked - Consignment Created" className="text-amber-500">
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-gray-800">
                            {order.customer_name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.customer_phone}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {order.user ? (
                          <div className="flex items-center gap-2">
                            <DropshipperCompletedOrderCount completedCount={order.user.completed_order_count} />
                            <div>
                              <p className="font-medium text-gray-700 text-xs">
                                <DropshipperLink id={order.user.id || order.user_id}>{order.user.name}</DropshipperLink>{" "}<VerifiedBadge verified={order.user.is_verified} compact className="ml-0.5 align-[-2px]" />
                              </p>
                              <p className="text-[11px] text-gray-400">
                                {renderDropshipperPhone(order.user.phone)}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 max-w-[220px]">
                        {order.items?.length > 0 ? (
                          <div className="space-y-1">
                            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-600 mb-1">
                              {order.items.length} item{order.items.length > 1 ? 's' : ''}
                            </span>
                            {order.items.map((item) => (
                              <div key={item.id} className="flex items-start gap-2">
                                <ItemThumbnail item={item} />
                                <div className="min-w-0">
                                {item.product_id ? (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); navigate(`/admin-panel/products/${item.product_id}`); }}
                                    className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline leading-snug line-clamp-1 text-left"
                                  >
                                    {item.product_name}
                                  </button>
                                ) : (
                                  <p className="text-xs font-medium text-gray-800 leading-snug line-clamp-1">{item.product_name}</p>
                                )}
                                {item.shop && (
                                  item.shop.id ? (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); navigate(`/admin-panel/vendors/${item.shop.id}`); }}
                                      className="text-[11px] text-orange-400 hover:text-orange-600 hover:underline leading-tight text-left"
                                    >
                                      {item.shop.shop_name}
                                    </button>
                                  ) : (
                                    <p className="text-[11px] text-gray-400 leading-tight">{item.shop.shop_name}</p>
                                  )
                                )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-gray-800">
                        <div className="flex flex-col items-end gap-1">
                          <span>{formatCurrency(order.total)}</span>
                          <AdvanceBadge order={order} />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {order.payment_progress ? (
                          <PaymentProgressCell
                            progress={order.payment_progress}
                            onCarrybeeClick={() => setManualPaymentOrder(order)}
                            onSettlementClick={() => navigate(`/admin-panel/orders/${order.id}`)}
                          />
                        ) : (
                          // Older API without payment_progress.
                          renderOrderPaymentBadge(order, (o) => setManualPaymentOrder(o))
                        )}
                        <InvoiceFlags invoices={order.invoices} links={INVOICE_LINKS} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <select
                          value={getStatusId(order) || ""}
                          disabled={isUpdating}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          className={`text-xs font-medium rounded-full px-3 py-1 border-0 cursor-pointer focus:ring-2 focus:ring-red-500 ${
                            statusColorMap[getStatusName(order)] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {statusList.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        {journeyStageLabel(order.journey) && (
                          <p className="mt-0.5 text-[10px] font-semibold text-gray-500">{journeyStageLabel(order.journey)}</p>
                        )}
                        <div className="flex justify-center">
                          <CourierIssueBadge deliveryInfo={order.delivery_information} />
                        </div>
                        {Number(getStatusId(order)) === 10 && (
                          <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                            কুরিয়ার পেইড (সেটেলমেন্ট বাকি)
                          </p>
                        )}
                        {Number(getStatusId(order)) === 6 && (
                          <p className="text-[10px] text-teal-600 font-medium mt-0.5">
                            কুরিয়ার টাকার অপেক্ষায়
                          </p>
                        )}
                        {Number(getStatusId(order)) === 9 && (
                          <p className="text-[10px] text-green-700 font-semibold mt-0.5">
                            ✓ সম্পূর্ণ নিষ্পন্ন
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => navigate(`/admin-panel/orders/${order.id}`)}
                          className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium"
                          title="বিস্তারিত দেখুন"
                        >
                          <Eye className="w-4 h-4" />
                          দেখুন
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden p-3 sm:p-4 space-y-3 bg-gray-50/50">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-gray-200 rounded-xl p-4 space-y-3 shadow-xs hover:border-gray-300 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {showSelection && (
                      <input
                        type="checkbox"
                        checked={selectedOrderIds.includes(order.id)}
                        onChange={() => handleToggleSelectOrder(order.id)}
                        className="w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer shrink-0"
                      />
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-bold text-teal-700">#{order.id}</span>
                          <p className="font-semibold text-gray-800 text-sm">
                            {order.order_number}
                          </p>
                          {(order.has_consignment || order.consignment_id || order.delivery_information?.consignment_id) && (
                            <span title="Locked - Consignment Created" className="text-amber-500">
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        statusColorMap[getStatusName(order)] ||
                        "bg-gray-100 text-gray-600 border-gray-200"
                      }`}
                    >
                      {getStatusName(order)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.customer_phone}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <p className="text-sm font-bold text-gray-800">
                        {formatCurrency(order.total)}
                      </p>
                      <AdvanceBadge order={order} />
                    </div>
                  </div>

                  {/* Dropshipper info */}
                  {order.user && (
                    <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
                      <DropshipperCompletedOrderCount completedCount={order.user.completed_order_count} />
                      <span className="text-xs text-gray-600">
                        <DropshipperLink id={order.user.id || order.user_id} className="font-medium">{order.user.name}</DropshipperLink>{" "}<VerifiedBadge verified={order.user.is_verified} compact className="align-[-2px]" /> &middot; {renderDropshipperPhone(order.user.phone)}
                      </span>
                    </div>
                  )}

                  {/* Items */}
                  {order.items?.length > 0 && (
                    <div className="bg-gray-50 rounded-lg px-3 py-2 space-y-1 border border-gray-100">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                        {order.items.length} item{order.items.length > 1 ? 's' : ''}
                      </p>
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-start justify-between gap-2">
                          <ItemThumbnail item={item} />
                          {item.product_id ? (
                            <button
                              onClick={(e) => { e.stopPropagation(); navigate(`/admin-panel/products/${item.product_id}`); }}
                              className="text-xs text-blue-600 hover:text-blue-800 hover:underline leading-snug flex-1 text-left"
                            >
                              {item.product_name}
                            </button>
                          ) : (
                            <p className="text-xs text-gray-800 leading-snug flex-1">{item.product_name}</p>
                          )}
                          {item.shop && (
                            item.shop.id ? (
                              <button
                                onClick={(e) => { e.stopPropagation(); navigate(`/admin-panel/vendors/${item.shop.id}`); }}
                                className="text-[11px] text-blue-400 hover:text-blue-600 hover:underline whitespace-nowrap"
                              >
                                {item.shop.shop_name}
                              </button>
                            ) : (
                              <p className="text-[11px] text-gray-400 whitespace-nowrap">{item.shop.shop_name}</p>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
                    <div className="flex flex-wrap items-center gap-2">
                      {order.payment_progress ? (
                          <PaymentProgressCell
                            progress={order.payment_progress}
                            onCarrybeeClick={() => setManualPaymentOrder(order)}
                            onSettlementClick={() => navigate(`/admin-panel/orders/${order.id}`)}
                          />
                        ) : (
                          // Older API without payment_progress.
                          renderOrderPaymentBadge(order, (o) => setManualPaymentOrder(o))
                        )}
                      <InvoiceFlags invoices={order.invoices} links={INVOICE_LINKS} />
                      <select
                        value={getStatusId(order) || ""}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className="text-xs rounded-lg border border-gray-300 px-2 py-1 focus:ring-2 focus:ring-red-500 bg-white"
                      >
                        {statusList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <CourierIssueBadge deliveryInfo={order.delivery_information} />
                    </div>
                    <button
                      onClick={() => navigate(`/admin-panel/orders/${order.id}`)}
                      className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 transition"
                    >
                      <Eye className="w-4 h-4" />
                      দেখুন
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {pagination.last_page > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600">
          <p>
            Showing {pagination.from}–{pagination.to} of {pagination.total} {pagination.total === 1 ? "order" : "orders"} · Page {pagination.current_page} of {pagination.last_page}
          </p>
          <nav className="flex flex-wrap gap-1" aria-label="Order pages">
            {pagination.links?.map((link, i) => (
              <button
                key={i}
                type="button"
                disabled={!link.url}
                aria-current={link.active ? "page" : undefined}
                onClick={() => {
                  if (link.url) {
                    const pageNum = new URL(link.url).searchParams.get("page");
                    setPage(Number(pageNum));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className={`px-3 py-1 rounded text-sm border transition ${
                  link.active
                    ? "bg-red-50 text-red-700 border-red-500 font-bold"
                    : link.url
                    ? "border-gray-300 hover:bg-gray-50"
                    : "border-gray-200 text-gray-400 cursor-not-allowed"
                }`}
                dangerouslySetInnerHTML={{ __html: link.label }}
              />
            ))}
          </nav>
        </div>
      )}

      {/* Floating Batch Action Bar for Multi-Order Selection */}
      {showSelection && selectedOrderIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-4 border border-gray-700 animate-in fade-in slide-in-from-bottom-4">
          <span className="text-xs font-semibold">
            <strong className="text-amber-400 font-mono text-sm">{selectedOrderIds.length}</strong>টি অর্ডার নির্বাচিত
          </span>
          <div className="h-4 w-px bg-gray-700" />
          <button
            type="button"
            onClick={() => setIsInvoiceModalOpen(true)}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow transition flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: "#dc2626", color: "#ffffff" }}
          >
            <FileText className="w-3.5 h-3.5" />
            ভেন্ডর সেটেলমেন্ট ইনভয়েস তৈরি করুন
          </button>
          <button
            type="button"
            onClick={openPayoutForSelection}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold shadow transition flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: "#059669", color: "#ffffff" }}
          >
            <FileText className="w-3.5 h-3.5" />
            ড্রপশিপার পেআউট ইনভয়েস
          </button>
          <button
            type="button"
            onClick={() => setSelectedOrderIds([])}
            className="text-xs text-gray-400 hover:text-white transition cursor-pointer"
          >
            মুছুন (Clear)
          </button>
        </div>
      )}

      {payoutModal && (
        <DropshipperPayoutModal
          initialDropshipper={payoutModal.dropshipper}
          preselectedOrderIds={payoutModal.orderIds}
          onClose={() => setPayoutModal(null)}
          onCreated={() => {
            setSelectedOrderIds([]);
            refetch();
          }}
        />
      )}

      {/* Vendor Settlement Invoice Modal */}
      {isInvoiceModalOpen && (
        <VendorSettlementInvoiceModal
          selectedOrders={selectedOrdersList}
          vendor={selectedVendor}
          onClose={() => setIsInvoiceModalOpen(false)}
          onSuccess={() => {
            setSelectedOrderIds([]);
            refetch();
          }}
        />
      )}

      {/* Manual CarryBee Payment Modal */}
      {completionOrder && (
        <OrderCompletionModal
          orderId={completionOrder.id}
          orderNumber={completionOrder.order_number}
          onClose={() => setCompletionOrder(null)}
          onCompleted={refetch}
        />
      )}

      {manualPaymentOrder && (
        <ManualCarrybeePaymentModal
          order={manualPaymentOrder}
          isOpen={Boolean(manualPaymentOrder)}
          onClose={() => setManualPaymentOrder(null)}
          onSuccess={() => refetch()}
        />
      )}
    </div>
  );
};

export default AdminOrders;
