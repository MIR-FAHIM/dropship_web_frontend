import React, { useState } from "react";
import { FolderTree, Plus, Search, Trash2, Pencil, Loader2, XCircle, X, ImagePlus, GitBranch, ListTree, Table2 } from "lucide-react";
import CategoryTreeView from "./CategoryTreeView";
import {
  useListCategoriesQuery,
  useGetCategoryChildrenQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "../../../redux/features/category";
import { imgBaseUrl } from "../../../../config";
import { toast } from "sonner";
import MediaPickerModal from "../../../components/shared/MediaPickerModal";

const VIEW_KEY = "rb_admin_category_view";
const readView = () => {
  try {
    return localStorage.getItem(VIEW_KEY) === "table" ? "table" : "tree";
  } catch {
    return "tree";
  }
};

const AdminCategories = () => {
  const [view, setViewState] = useState(readView);
  const setView = (v) => {
    setViewState(v);
    try { localStorage.setItem(VIEW_KEY, v); } catch { /* private mode */ }
  };
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", icon: null, iconPreview: null, parent_id: null, parentName: "" });

  const [showEditModal, setShowEditModal] = useState(false);
  const [editMediaOpen, setEditMediaOpen] = useState(false);
  const [editData, setEditData] = useState({ id: null, name: "", slug: "", icon: null, iconPreview: null, sort_order: "", status: "active" });

  const [showChildrenModal, setShowChildrenModal] = useState(false);
  const [childrenCat, setChildrenCat] = useState(null);

  const { data, isLoading, isFetching } = useListCategoriesQuery(currentPage);
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const [updateCategory, { isLoading: updating }] = useUpdateCategoryMutation();
  const { data: childrenData, isLoading: childrenLoading } = useGetCategoryChildrenQuery(
    childrenCat?.id,
    { skip: !childrenCat?.id }
  );
  const children = childrenData?.data || [];

  const categories = data?.data?.data || [];
  const totalPages = data?.data?.last_page || 1;

  const filtered = categories.filter((c) =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error("ক্যাটাগরির নাম দিন");
    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      if (formData.parent_id) payload.append("parent_id", formData.parent_id);
      if (formData.icon) payload.append("icon", formData.icon);
      await createCategory(payload).unwrap();
      toast.success("ক্যাটাগরি তৈরি হয়েছে!");
      setFormData({ name: "", icon: null, iconPreview: null, parent_id: null, parentName: "" });
      setShowCreateModal(false);
    } catch (err) {
      toast.error(err?.data?.message || "ক্যাটাগরি তৈরি ব্যর্থ!");
    }
  };

  const handleAddSubcategory = (cat) => {
    setFormData({ name: "", icon: null, iconPreview: null, parent_id: cat.id, parentName: cat.name });
    setShowCreateModal(true);
  };

  const handleViewChildren = (cat) => {
    setChildrenCat(cat);
    setShowChildrenModal(true);
  };

  const handleDelete = async (id, alreadyConfirmed = false) => {
    if (!alreadyConfirmed && !window.confirm("এই ক্যাটাগরি মুছে ফেলতে চান?")) return;
    try {
      await deleteCategory(id).unwrap();
      toast.success("ক্যাটাগরি মুছে ফেলা হয়েছে!");
    } catch (err) {
      toast.error(err?.data?.message || "মুছে ফেলা ব্যর্থ!");
    }
  };

  // From the tree: say why up front instead of letting the server refuse.
  const handleTreeDelete = (node) => {
    if (node.children?.length) {
      toast.error(`"${node.name}" এর ${node.children.length}টি সাবক্যাটাগরি আছে। আগে সেগুলো মুছুন বা সরান।`);
      return;
    }
    if (node.products_count > 0 && !window.confirm(`"${node.name}" এ ${node.products_count}টি প্রোডাক্ট আছে। তবুও মুছবেন?`)) return;
    handleDelete(node.id, node.products_count > 0);
  };

  const handleEdit = (cat) => {
    setEditData({
      id: cat.id,
      name: cat.name || "",
      slug: cat.slug || "",
      icon: cat.icon?.id || null,
      iconPreview: cat.icon?.file_name || null,
      sort_order: cat.sort_order ?? "",
      status: cat.status || "active",
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editData.name.trim()) return toast.error("ক্যাটাগরির নাম দিন");
    try {
      const payload = { id: editData.id, name: editData.name };
      if (editData.slug) payload.slug = editData.slug;
      if (editData.icon) payload.icon = editData.icon;
      if (editData.sort_order !== "") payload.sort_order = Number(editData.sort_order);
      if (editData.status) payload.status = editData.status;
      await updateCategory(payload).unwrap();
      toast.success("ক্যাটাগরি আপডেট হয়েছে!");
      setShowEditModal(false);
    } catch (err) {
      toast.error(err?.data?.message || "আপডেট ব্যর্থ!");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-800">ক্যাটাগরি</h1>
          <div role="tablist" aria-label="ভিউ" className="flex rounded-lg border border-gray-200 bg-gray-100 p-0.5">
            {[["tree", "ট্রি ভিউ", ListTree], ["table", "টেবিল", Table2]].map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key}
                onClick={() => setView(key)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  view === key ? "bg-white text-red-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="ক্যাটাগরি খুঁজুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent w-full sm:w-64"
            />
          </div>
          <button
            onClick={() => { setFormData({ name: "", icon: null, iconPreview: null, parent_id: null, parentName: "" }); setShowCreateModal(true); }}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            ক্যাটাগরি যোগ
          </button>
        </div>
      </div>

      {view === "tree" ? (
        <CategoryTreeView
          searchTerm={searchTerm}
          onAdd={handleAddSubcategory}
          onEdit={handleEdit}
          onDelete={handleTreeDelete}
        />
      ) : (
      /* Table */
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <FolderTree className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm font-medium">
              {searchTerm ? "কোনো ক্যাটাগরি পাওয়া যায়নি।" : "এখনো কোনো ক্যাটাগরি যোগ করা হয়নি।"}
            </p>
            <p className="text-gray-400 text-xs mt-1">উপরের বাটনে ক্লিক করে নতুন ক্যাটাগরি যোগ করুন।</p>
          </div>
        ) : (
          <div className={isFetching ? "opacity-50" : ""}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-3 font-medium">#</th>
                    <th className="pb-3 font-medium">আইকন</th>
                    <th className="pb-3 font-medium">নাম</th>
                    <th className="pb-3 font-medium">লেভেল</th>
                    <th className="pb-3 font-medium">ফিচার্ড</th>
                    <th className="pb-3 font-medium">তারিখ</th>
                    <th className="pb-3 font-medium text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((cat, i) => (
                    <tr key={cat.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 text-gray-600">{(currentPage - 1) * 20 + i + 1}</td>
                      <td className="py-3">
                        {cat.icon?.file_name ? (
                          <img
                            src={`${imgBaseUrl}/${cat.icon.file_name}`}
                            alt={cat.name}
                            className="w-9 h-9 rounded-lg object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                            <FolderTree className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 font-medium text-gray-800">{cat.name}</td>
                      <td className="py-3 text-gray-600">{cat.level}</td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            cat.featured
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {cat.featured ? "হ্যাঁ" : "না"}
                        </span>
                      </td>
                      <td className="py-3 text-gray-500 text-xs">
                        {new Date(cat.created_at).toLocaleDateString("bn-BD")}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewChildren(cat)}
                            className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition"
                            title="সাবক্যাটাগরি যোগ করুন"
                          >
                            <GitBranch className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(cat)}
                            className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 transition"
                            title="সম্পাদনা"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(cat.id)}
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  পূর্ববর্তী
                </button>
                <span className="text-sm text-gray-600">
                  পৃষ্ঠা {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  পরবর্তী
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      )}

      {/* Children Modal */}
      {showChildrenModal && childrenCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowChildrenModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">সাবক্যাটাগরি</h2>
                <p className="text-xs text-gray-500 mt-0.5">মূল: <span className="font-medium text-gray-700">{childrenCat.name}</span></p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setShowChildrenModal(false); handleAddSubcategory(childrenCat); }}
                  className="flex items-center gap-1.5 bg-red-600 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-red-700 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  সাবক্যাটাগরি যোগ
                </button>
                <button onClick={() => setShowChildrenModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {childrenLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
              </div>
            ) : children.length === 0 ? (
              <div className="text-center py-10">
                <FolderTree className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">এই ক্যাটাগরির কোনো সাবক্যাটাগরি নেই।</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                {children.map((child) => (
                  <div key={child.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      {child.icon?.file_name ? (
                        <img
                          src={`${imgBaseUrl}/${child.icon.file_name}`}
                          alt={child.name}
                          className="w-8 h-8 rounded-lg object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                          <FolderTree className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                      )}
                      <span className="text-sm font-medium text-gray-800">{child.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => { setShowChildrenModal(false); handleEdit(child); }}
                        className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 transition"
                        title="সম্পাদনা"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(child.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                        title="মুছুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCreateModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {formData.parent_id ? "সাবক্যাটাগরি যোগ" : "নতুন ক্যাটাগরি"}
                </h2>
                {formData.parent_id && (
                  <p className="text-xs text-gray-500 mt-0.5">মূল: <span className="font-medium text-gray-700">{formData.parentName}</span></p>
                )}
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ক্যাটাগরি নাম</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="যেমন: Electronics"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
                  required
                />
              </div>

              {/* Icon via Media Picker */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">আইকন</label>
                {formData.icon ? (
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setMediaOpen(true)} className="relative group shrink-0">
                      <img
                        src={`${imgBaseUrl}/${formData.iconPreview}`}
                        alt="icon"
                        className="w-16 h-16 rounded-lg object-cover border border-gray-200 group-hover:opacity-70 transition"
                      />
                      <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <ImagePlus className="w-5 h-5 text-gray-700" />
                      </span>
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setMediaOpen(true)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        পরিবর্তন
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, icon: null, iconPreview: null })}
                        className="text-xs text-red-500 hover:underline"
                      >
                        মুছুন
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMediaOpen(true)}
                    className="flex items-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:border-red-400 hover:text-red-500 transition w-full justify-center text-sm"
                  >
                    <ImagePlus className="w-4 h-4" />
                    মিডিয়া থেকে নির্বাচন করুন
                  </button>
                )}
              </div>

              {/* Submit */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 border border-gray-300 hover:bg-gray-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  তৈরি করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Picker (Create) */}
      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(file) => setFormData({ ...formData, icon: file.id, iconPreview: file.file_name })}
      />

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowEditModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">ক্যাটাগরি সম্পাদনা</h2>
              <button onClick={() => setShowEditModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ক্যাটাগরি নাম</label>
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  placeholder="যেমন: Electronics"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
                  required
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">স্লাগ</label>
                <input
                  type="text"
                  value={editData.slug}
                  onChange={(e) => setEditData({ ...editData, slug: e.target.value })}
                  placeholder="যেমন: electronics"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
                />
              </div>

              {/* Sort Order & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">ক্রম</label>
                  <input
                    type="number"
                    value={editData.sort_order}
                    onChange={(e) => setEditData({ ...editData, sort_order: e.target.value })}
                    placeholder="0"
                    min="0"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">স্ট্যাটাস</label>
                  <select
                    value={editData.status}
                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
                  >
                    <option value="active">সক্রিয়</option>
                    <option value="inactive">নিষ্ক্রিয়</option>
                  </select>
                </div>
              </div>

              {/* Icon via Media Picker */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">আইকন</label>
                {editData.icon ? (
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setEditMediaOpen(true)} className="relative group shrink-0">
                      <img
                        src={`${imgBaseUrl}/${editData.iconPreview}`}
                        alt="icon"
                        className="w-16 h-16 rounded-lg object-cover border border-gray-200 group-hover:opacity-70 transition"
                      />
                      <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <ImagePlus className="w-5 h-5 text-gray-700" />
                      </span>
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditMediaOpen(true)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        পরিবর্তন
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditData({ ...editData, icon: null, iconPreview: null })}
                        className="text-xs text-red-500 hover:underline"
                      >
                        মুছুন
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditMediaOpen(true)}
                    className="flex items-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:border-red-400 hover:text-red-500 transition w-full justify-center text-sm"
                  >
                    <ImagePlus className="w-4 h-4" />
                    মিডিয়া থেকে নির্বাচন করুন
                  </button>
                )}
              </div>

              {/* Submit */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 border border-gray-300 hover:bg-gray-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {updating && <Loader2 className="w-4 h-4 animate-spin" />}
                  আপডেট করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Picker (Edit) */}
      <MediaPickerModal
        open={editMediaOpen}
        onClose={() => setEditMediaOpen(false)}
        onSelect={(file) => setEditData({ ...editData, icon: file.id, iconPreview: file.file_name })}
      />
    </div>
  );
};

export default AdminCategories;
