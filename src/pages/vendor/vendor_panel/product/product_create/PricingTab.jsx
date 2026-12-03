const PricingTab = ({ formData, handleChange, inputClass, labelClass }) => (
  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
    <div className="md:col-span-2">
      <label className={labelClass}>Selling type</label>
      <div className="flex flex-wrap gap-5">
        {[{ name: "retail", label: "Retail" }, { name: "wholesale", label: "Wholesale" }].map((type) => (
          <label key={type.name} className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" name={type.name} checked={Number(formData[type.name]) === 1} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
            {type.label}
          </label>
        ))}
      </div>
    </div>
    <div>
      <label className={labelClass}>Purchase Price (৳) *</label>
      <input type="number" min="0" step="0.01" name="purchase_price" value={formData.purchase_price} onChange={handleChange} placeholder="Purchase Price" className={inputClass} required />
    </div>
    <div>
      <label className={labelClass}>Regular Price (৳) *</label>
      <input type="number" min="0" step="0.01" name="unit_price" value={formData.unit_price} onChange={handleChange} placeholder="Regular Price" className={inputClass} required />
    </div>
    <div>
      <label className={labelClass}>Discounted Price (৳)</label>
      <input type="number" min="0" step="0.01" name="discounted_price" value={formData.discounted_price} onChange={handleChange} placeholder="Discounted Price" className={inputClass} />
      <p className="mt-1 text-xs text-gray-500">ডিসকাউন্ট না থাকলে ফাঁকা রাখুন।</p>
    </div>
    <div>
      <label className={labelClass}>Discount Amount</label>
      <input type="number" min="0" step="0.01" name="discount" value={formData.discount} onChange={handleChange} placeholder="0" className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Stock Quantity</label>
      <input type="number" min="0" name="current_stock" value={formData.current_stock} onChange={handleChange} placeholder="Stock Quantity" className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Weight (kg) *</label>
      <input type="number" min="0" step="0.001" name="weight" value={formData.weight} onChange={handleChange} placeholder="Weight (kg)" className={inputClass} required />
    </div>
    <div>
      <label className={labelClass}>Discount Type</label>
      <select name="discount_type" value={formData.discount_type} onChange={handleChange} className={inputClass}>
        <option value="">নির্বাচন করুন</option>
        <option value="flat">Flat (৳)</option>
        <option value="percent">Percent (%)</option>
      </select>
    </div>
    <div>
      <label className={labelClass}>Discount Start Date</label>
      <input type="date" name="discount_start_date" value={formData.discount_start_date} onChange={handleChange} className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Discount End Date</label>
      <input type="date" name="discount_end_date" value={formData.discount_end_date} onChange={handleChange} className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Tax</label>
      <input type="number" min="0" step="0.01" name="tax" value={formData.tax} onChange={handleChange} placeholder="0" className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Tax Type</label>
      <select name="tax_type" value={formData.tax_type} onChange={handleChange} className={inputClass}>
        <option value="">নির্বাচন করুন</option>
        <option value="flat">Flat (৳)</option>
        <option value="percent">Percent (%)</option>
      </select>
    </div>
  </div>
);

export default PricingTab;
