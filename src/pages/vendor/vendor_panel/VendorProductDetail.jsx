import React, { useState } from "react";
import {
  ArrowLeft, Package, Loader2, Truck, Image as ImageIcon, DollarSign, Tag, Share2, HelpCircle, Trophy,
} from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useGetProductDetailsQuery } from "../../../redux/features/product";
import { imgBaseUrl } from "../../../../config";
import { Badge } from "./product/product_detail/shared";
import BasicInfoTab from "./product/product_detail/BasicInfoTab";
import MediaTab from "./product/product_detail/MediaTab";
import PricingTab from "./product/product_detail/PricingTab";
import ShippingTab from "./product/product_detail/ShippingTab";
import AttributesTab from "./product/product_detail/AttributesTab";
// Same tabs as the admin product page; the API only lets a vendor change their own products.
import SocialContentTab from "../../admin_panel/products/product_detail/SocialContentTab";
import ProductQaTab from "../../admin_panel/products/product_detail/ProductQaTab";
import WinningTab from "../../admin_panel/products/product_detail/WinningTab";

const tabs = [
  { id: "basic", label: "মৌলিক তথ্য", icon: Package },
  { id: "media", label: "ছবি ও মিডিয়া", icon: ImageIcon },
  { id: "pricing", label: "মূল্য ও স্টক", icon: DollarSign },
  { id: "shipping", label: "শিপিং ও সেটিংস", icon: Truck },
  { id: "attributes", label: "Attributes", icon: Tag },
  { id: "social_content", label: "Social Content", icon: Share2 },
  { id: "qa_assistant", label: "Product Q&A", icon: HelpCircle },
  { id: "winning", label: "Winning Product", icon: Trophy },
];

const VendorProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  // ?tab=… opens a tab directly (links from the "content pending" list).
  const [searchParams] = useSearchParams();
  const wantedTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabs.some((t) => t.id === wantedTab) ? wantedTab : "basic");

  const { data, isLoading, isError } = useGetProductDetailsQuery(id);
  const product = data?.data;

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
          onClick={() => navigate("/vendor-panel/products")}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          পণ্য তালিকায় ফিরুন
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/vendor-panel/products")}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-800 truncate">{product.name}</h1>
          <p className="text-xs text-gray-400 mt-0.5">ID: {product.id} • তৈরি: {new Date(product.created_at).toLocaleDateString("bn-BD")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge active={product.published} trueLabel="পাবলিশড" falseLabel="ড্রাফট" />
          <Badge active={product.approved} trueLabel="অনুমোদিত" falseLabel="অপেক্ষমান" />
        </div>
      </div>

      {/* Quick Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row gap-5">
        {product.primary_image?.file_name ? (
          <img
            src={`${imgBaseUrl}/${product.primary_image.file_name}`}
            alt={product.name}
            className="w-32 h-32 rounded-xl object-cover border border-gray-200 shrink-0"
          />
        ) : (
          <div className="w-32 h-32 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
            <Package className="w-10 h-10 text-gray-300" />
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Vendor Price</p>
            <p className="text-lg font-bold text-gray-800">৳{product.unit_price}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">ক্রয় মূল্য</p>
            <p className="text-lg font-bold text-gray-800">৳{product.purchase_price || 0}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">স্টক</p>
            <p className={`text-lg font-bold ${product.current_stock > 0 ? "text-green-600" : "text-red-600"}`}>
              {product.current_stock ?? 0}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">বিক্রি</p>
            <p className="text-lg font-bold text-gray-800">{product.num_of_sale ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === "basic" && <BasicInfoTab product={product} productId={id} />}
          {activeTab === "media" && <MediaTab product={product} productId={id} />}
          {activeTab === "pricing" && <PricingTab product={product} />}
          {activeTab === "shipping" && <ShippingTab product={product} />}
          {activeTab === "attributes" && <AttributesTab productId={id} />}
          {activeTab === "social_content" && <SocialContentTab product={product} productId={id} />}
          {activeTab === "qa_assistant" && <ProductQaTab product={product} productId={id} />}
          {activeTab === "winning" && <WinningTab productId={id} vendor />}
        </div>
      </div>
    </div>
  );
};

export default VendorProductDetail;
