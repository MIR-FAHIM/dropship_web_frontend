import { useState } from "react";
import { Plus, X } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const BasicInfoTab = ({
  formData,
  setFormData,
  handleChange,
  categories,
  brands,
  unitOptions,
  onAddUnit,
  inputClass,
  labelClass,
}) => {
  const [newUnit, setNewUnit] = useState("");
  const [addingUnit, setAddingUnit] = useState(false);

  const addUnit = () => {
    if (!newUnit.trim()) return;
    onAddUnit(newUnit.trim());
    setNewUnit("");
    setAddingUnit(false);
  };

  return (
  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
    <div className="lg:col-span-2">
      <label className={labelClass}>Product Type</label>
      <div className="flex flex-wrap gap-5">
        {[{ value: 0, label: "Single" }, { value: 1, label: "Variant" }].map((type) => (
          <label key={type.value} className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
            <input
              type="radio"
              name="variant_product"
              value={type.value}
              checked={Number(formData.variant_product) === type.value}
              onChange={() => setFormData((prev) => ({ ...prev, variant_product: type.value }))}
              className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            {type.label}
          </label>
        ))}
      </div>
    </div>
    <div className="lg:col-span-2">
      <label className={labelClass}>পণ্যের নাম *</label>
      <input
        type="text"
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="পণ্যের নাম লিখুন"
        className={inputClass}
        required
      />
    </div>
    <div>
      <label className={labelClass}>ক্যাটাগরি *</label>
      <select
        name="category_id"
        value={formData.category_id}
        onChange={handleChange}
        className={inputClass}
        required
      >
        <option value="">ক্যাটাগরি নির্বাচন করুন</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
    <div>
      <label className={labelClass}>ব্র্যান্ড</label>
      <select
        name="brand_id"
        value={formData.brand_id}
        onChange={handleChange}
        className={inputClass}
      >
        <option value="">ব্র্যান্ড নির্বাচন করুন</option>
        {brands.map((brand) => (
          <option key={brand.id} value={brand.id}>
            {brand.name}
          </option>
        ))}
      </select>
    </div>
    <div>
      <label className={labelClass}>SKU</label>
      <input type="text" name="sku" value={formData.sku} onChange={handleChange} placeholder="Product SKU" className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Barcode</label>
      <input type="text" name="barcode" value={formData.barcode} onChange={handleChange} placeholder="Product barcode" className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Unit</label>
      <div className="flex gap-2">
        <select name="unit" value={formData.unit} onChange={handleChange} className={inputClass}>
          <option value="">ইউনিট নির্বাচন করুন</option>
          {unitOptions.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
        </select>
        <button type="button" onClick={() => setAddingUnit((value) => !value)} aria-label="Add unit" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
          {addingUnit ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
      {addingUnit && (
        <div className="mt-2 flex gap-2">
          <input autoFocus value={newUnit} onChange={(event) => setNewUnit(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addUnit(); } }} placeholder="নতুন ইউনিটের নাম" className={inputClass} />
          <button type="button" onClick={addUnit} className="shrink-0 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-700">যোগ</button>
        </div>
      )}
    </div>
    <div>
      <label className={labelClass}>ট্যাগ</label>
      <input
        type="text"
        name="tags"
        value={formData.tags}
        onChange={handleChange}
        placeholder="কমা দিয়ে আলাদা করুন"
        className={inputClass}
      />
    </div>
    <div className="lg:col-span-2">
      <label className={labelClass}>বিবরণ *</label>
      <ReactQuill
        theme="snow"
        value={formData.description}
        onChange={(value) => setFormData((prev) => ({ ...prev, description: value }))}
        placeholder="পণ্যের বিবরণ লিখুন..."
        className="bg-white rounded-lg border border-gray-300"
        style={{ minHeight: 120 }}
      />
    </div>
    <div className="lg:col-span-2">
      <label className={labelClass}>Specification</label>
      <ReactQuill
        theme="snow"
        value={formData.specification}
        onChange={(value) => setFormData((prev) => ({ ...prev, specification: value }))}
        placeholder="পণ্যের স্পেসিফিকেশন লিখুন..."
        className="bg-white rounded-lg border border-gray-300"
        style={{ minHeight: 120 }}
      />
    </div>
  </div>
  );
};

export default BasicInfoTab;
