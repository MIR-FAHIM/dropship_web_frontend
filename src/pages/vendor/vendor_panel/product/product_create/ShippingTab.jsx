const settingItems = [
  { name: "cash_on_delivery", label: "ক্যাশ অন ডেলিভারি" },
  { name: "refundable", label: "রিফান্ডযোগ্য" },
  { name: "published", label: "পাবলিশড" },
  { name: "featured", label: "ফিচার্ড" },
  { name: "seller_featured", label: "Hot Product" },
  { name: "todays_deal", label: "আজকের ডিল" },
  { name: "variant_product", label: "ভ্যারিয়েন্ট পণ্য" },
  { name: "stock_visibility_state", label: "স্টক দৃশ্যমান" },
];

const ShippingTab = ({ formData, handleChange }) => (
  <div className="space-y-6">
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-blue-600">Warranty</p>
      <div className="flex flex-wrap gap-5">
        {[{ value: "no_warranty", label: "No Warranty" }, { value: "seller_warranty", label: "Seller Warranty" }].map((option) => (
          <label key={option.value} className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
            <input type="radio" name="warranty" value={option.value} checked={formData.warranty === option.value} onChange={handleChange} className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500" />
            {option.label}
          </label>
        ))}
      </div>
    </div>

    <div>
      <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-4">শিপিং</p>
      <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">শিপিং ধরন</label>
          <select name="shipping_type" value={formData.shipping_type} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">নির্বাচন করুন</option>
            <option value="free">ফ্রি</option>
            <option value="flat_rate">ফ্ল্যাট রেট</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">শিপিং চার্জ (৳)</label>
          <input type="number" min="0" step="0.01" name="shipping_cost" value={formData.shipping_cost} onChange={handleChange} placeholder="0" className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>
      <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-4">সেটিংস</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {settingItems.map((item) => (
          <label key={item.name} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              name={item.name}
              checked={formData[item.name] === 1}
              onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">{item.label}</span>
          </label>
        ))}
      </div>
    </div>
  </div>
);

export default ShippingTab;
