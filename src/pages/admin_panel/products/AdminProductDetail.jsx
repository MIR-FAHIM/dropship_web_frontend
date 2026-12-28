import React, { useState } from "react";
import {
  Package, Loader2, Tag, Truck, Image as ImageIcon, DollarSign, Share2, HelpCircle, Trophy, LayoutDashboard, Megaphone, SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApproveProductMutation, useGetProductCampaignQuery, useGetProductDetailsQuery } from "../../../redux/features/product";
import ProductHero from "./product_detail/ProductHero";
import { bn } from "./product_detail/CampaignResellerCard";
import BasicInfoTab from "./product_detail/BasicInfoTab";
import MediaTab from "./product_detail/MediaTab";
import PricingTab from "./product_detail/PricingTab";
import ShippingTab from "./product_detail/ShippingTab";
import AttributesTab from "./product_detail/AttributesTab";
import SocialContentTab from "./product_detail/SocialContentTab";
import ProductQaTab from "./product_detail/ProductQaTab";
import WinningTab from "./product_detail/WinningTab";
import StarRatingControl from "./product_detail/StarRatingControl";
import ProductFocusCard from "./product_detail/ProductFocusCard";
import ProductSourcingCard from "./product_detail/ProductSourcingCard";
import ProductCampaignCard from "./product_detail/ProductCampaignCard";

const tabs = [
  { id: "basic", label: "মৌলিক তথ্য", icon: Package },
  { id: "media", label: "ছবি ও মিডিয়া", icon: ImageIcon },
  { id: "pricing", label: "মূল্য ও স্টক", icon: DollarSign },
  { id: "shipping", label: "শিপিং ও সেটিংস", icon: Truck },
  { id: "attributes", label: "Attributes", icon: Tag },
  { id: "social_content", label: "Social Content", icon: Share2 },
  { id: "qa_assistant", label: "Product Q&A", icon: HelpCircle },
  // Partner Portal F6: marketing content for marketers
  { id: "winning", label: "Winning Product", icon: Trophy },
];

// The page is split in three, so nobody scrolls past 25 dropshippers to edit a price.
const views = [
  { id: "overview", label: "ওভারভিউ", icon: LayoutDashboard },
  { id: "resellers", label: "ড্রপশিপার", icon: Megaphone },
  { id: "info", label: "প্রোডাক্ট তথ্য", icon: SlidersHorizontal },
];

const AdminProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("basic");
  const [approveProduct, { isLoading: approving }] = useApproveProductMutation();
  const [approvalChecked, setApprovalChecked] = useState(false);

  const { data, isLoading, isError } = useGetProductDetailsQuery(id);
  const product = data?.data;
  const { data: campaign } = useGetProductCampaignQuery(String(id));
  const totals = campaign?.data?.totals;
  // The open view is in the address (?view=), so it survives a reload and can be shared.
  const [params, setParams] = useSearchParams();
  const view = views.some((v) => v.id === params.get("view")) ? params.get("view") : "overview";
  const openView = (next) => setParams((p) => { const n = new URLSearchParams(p); n.set("view", next); return n; }, { replace: true });
  // Content checklist item clicked → open the tab where it is added.
  const openTab = (tabId) => {
    setActiveTab(tabId);
    openView("info");
  };

  React.useEffect(() => {
    if (product) {
      setApprovalChecked(!!product.approved);
    }
  }, [product]);

  const handleApprovalChange = async (e) => {
    const checked = e.target.checked;
    setApprovalChecked(checked);
    try {
      await approveProduct({ id, approved: checked ? 1 : 0 }).unwrap();
      toast.success(checked ? "Product approved" : "Approval removed");
    } catch {
      toast.error("Approval update failed");
      setApprovalChecked(!checked); // revert
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-32">
        <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="text-center py-32">
        <Package className="w-14 h-14 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 text-sm font-medium">পণ্যটি পাওয়া যায়নি।</p>
        <button
          onClick={() => navigate("/admin-panel/products")}
          className="mt-4 text-sm text-red-600 hover:underline"
        >
          পণ্য তালিকায় ফিরুন
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ProductHero product={product} approved={approvalChecked} approving={approving} onApprove={handleApprovalChange}
        onBack={() => navigate("/admin-panel/products")} />

      <nav aria-label="প্রোডাক্ট পেজের অংশ" className="flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1">
        {views.map((v) => {
          const Icon = v.icon;
          const on = v.id === view;
          return (
            <button key={v.id} type="button" aria-current={on ? "page" : undefined} onClick={() => openView(v.id)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2.5 text-xs font-bold sm:gap-2 sm:px-3 sm:text-sm transition ${on ? "bg-red-600 text-white" : "text-gray-700 hover:bg-gray-100"}`}>
              <Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />{v.label}
              {v.id === "resellers" && totals && <span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/25" : "bg-gray-100"}`}>{bn(totals.dropshippers)}</span>}
              {v.id === "resellers" && totals?.need_help > 0 && <span className={`h-2 w-2 rounded-full ${on ? "bg-white" : "bg-red-600"}`} role="img" aria-label="সাহায্য চেয়েছেন" title="সাহায্য চেয়েছেন" />}
            </button>
          );
        })}
      </nav>

      {/* Hidden, not removed: a half-edited form or message stays when switching. */}
      <div className={view === "overview" ? "space-y-4" : "hidden"}>
        <ProductFocusCard productId={id} refreshKey={`${view}-${activeTab}`} onOpenTab={openTab} />
        <ProductSourcingCard product={product} />
        <StarRatingControl product={product} />
      </div>

      <div className={view === "resellers" ? "" : "hidden"}>
        <ProductCampaignCard productId={id} />
      </div>

      {/* Tabs */}
      <div className={view === "info" ? "bg-white rounded-2xl border border-gray-200" : "hidden"}>
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition ${activeTab === tab.id
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === "basic" && <BasicInfoTab product={product} productId={id} />}
          {activeTab === "media" && <MediaTab product={product} productId={id} />}
          {activeTab === "pricing" && <PricingTab product={product} productId={id} />}
          {activeTab === "shipping" && <ShippingTab product={product} productId={id} />}
          {activeTab === "attributes" && <AttributesTab productId={id} />}
          {activeTab === "social_content" && <SocialContentTab product={product} productId={id} />}
          {activeTab === "qa_assistant" && <ProductQaTab product={product} productId={id} />}
          {activeTab === "winning" && <WinningTab productId={id} />}
        </div>
      </div>
    </div>
  );
};

export default AdminProductDetail;
