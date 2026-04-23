import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Plus, Search, Edit, Trash2, X, Upload, ImageIcon, Filter,
  Layers, ChevronLeft, ChevronRight, RefreshCw, LayoutGrid
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminApi } from "../../services/adminApi";
import { toast } from "sonner";

const SubCategories = () => {
  const [categories, setCategories] = useState([]);
  const [level2Categories, setLevel2Categories] = useState([]);
  const [headerCategories, setHeaderCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLevel2, setFilterLevel2] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    status: "active",
    type: "subcategory",
    parentId: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getCategories();
      if (res.data.success) {
        const allCats = res.data.results || res.data.result || [];
        setCategories(allCats.filter((c) => c.type === "subcategory"));
        setLevel2Categories(allCats.filter((c) => c.type === "category"));
        setHeaderCategories(allCats.filter((c) => c.type === "header"));
      }
    } catch (error) { toast.error("Failed to fetch categories"); }
    finally { setIsLoading(false); }
  };

  const getParentInfo = (parentId) => {
    const id = parentId?._id || parentId;
    const parent = level2Categories.find((c) => (c._id || c.id) === id);
    if (!parent) return { name: "Unknown", headerName: "Unknown" };
    const headerId = parent.parentId?._id || parent.parentId;
    const header = headerCategories.find((h) => (h._id || h.id) === headerId);
    return { name: parent.name, headerName: header ? header.name : "Unknown" };
  };

  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesParent = filterLevel2 === "all" || (cat.parentId && (cat.parentId._id === filterLevel2 || cat.parentId === filterLevel2));
      return matchesSearch && matchesParent;
    });
  }, [categories, searchTerm, filterLevel2]);

  const handleSave = async () => {
    if (!formData.name || !formData.slug || !formData.parentId) {
      toast.error("Name, slug and parent category are required");
      return;
    }
    setIsSaving(true);
    try {
      const data = new FormData();
      data.append("type", "subcategory");
      Object.keys(formData).forEach((key) => { if (key !== "type") data.append(key, formData[key]); });
      if (imageFile) data.append("image", imageFile);
      if (editingItem) await adminApi.updateCategory(editingItem._id || editingItem.id, data);
      else await adminApi.createCategory(data);
      toast.success(editingItem ? "Subcategory updated" : "Subcategory created");
      setIsAddModalOpen(false);
      setEditingItem(null);
      fetchCategories();
    } catch (error) { toast.error("Failed to save subcategory"); }
    finally { setIsSaving(false); }
  };

  const confirmDelete = async () => {
    try {
      await adminApi.deleteCategory(deleteTarget._id || deleteTarget.id);
      toast.success("Subcategory deleted");
      setIsDeleteModalOpen(false);
      fetchCategories();
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.error || "Failed to delete";
      toast.error(errorMsg);
    }
  };

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Subcategories</h1>
              <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">Deep Taxonomy Management</p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Subcategory List</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">{filteredCategories.length}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[240px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search subcategories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2.5 w-full text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
              </div>
              <select
                value={filterLevel2}
                onChange={(e) => setFilterLevel2(e.target.value)}
                className="px-4 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-slate-400 min-w-[180px]"
              >
                <option value="all">All Categories</option>
                {level2Categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
              <button onClick={() => { setEditingItem(null); setFormData({name: '', slug: '', description: '', status: 'active', type: 'subcategory', parentId: ''}); setPreviewUrl(null); setIsAddModalOpen(true); }} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Subcategory
              </button>
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-700 uppercase tracking-wider">Subcategory</th>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-700 uppercase tracking-wider">Parent category</th>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-700 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={4} className="px-6 py-20 text-center text-sm text-slate-500">Loading subcategories...</td></tr>
                ) : filteredCategories.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-20 text-center text-sm text-slate-500">No subcategories found</td></tr>
                ) : filteredCategories.map((cat) => {
                  const info = getParentInfo(cat.parentId);
                  return (
                    <tr key={cat._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                            {cat.image ? <img src={cat.image} className="w-full h-full object-cover" /> : <Layers className="w-5 h-5 text-slate-300" />}
                          </div>
                          <span className="text-sm font-bold text-slate-900">{cat.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-700">{info.name}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Header: {info.headerName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase",
                          cat.status === 'active' ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"
                        )}>{cat.status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => { setEditingItem(cat); setFormData({name: cat.name, slug: cat.slug, description: cat.description || '', status: cat.status, type: 'subcategory', parentId: cat.parentId?._id || cat.parentId}); setPreviewUrl(cat.image); setIsAddModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => { setDeleteTarget(cat); setIsDeleteModalOpen(true); }} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-900">{editingItem ? 'Edit Subcategory' : 'Add Subcategory'}</h3>
              <button onClick={() => setIsAddModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Name*</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Slug*</label>
                  <input type="text" value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Parent Category*</label>
                  <select value={formData.parentId} onChange={(e) => setFormData({...formData, parentId: e.target.value})} className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm">
                    <option value="">Select Category</option>
                    {level2Categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setIsAddModalOpen(false)} className="px-6 py-2 text-sm font-medium text-slate-500">Cancel</button>
              <button onClick={handleSave} disabled={isSaving} className="px-10 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-lg shadow-blue-100">
                {isSaving ? 'Saving...' : 'Save Subcategory'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
              <Trash2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Subcategory?</h3>
            <p className="text-sm text-slate-500 mb-6">Are you sure you want to delete <span className="font-bold text-slate-900">"{deleteTarget?.name}"</span>?</p>
            <div className="flex gap-3">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-2.5 text-sm font-medium border border-slate-300 rounded-lg hover:bg-slate-50">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 py-2.5 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubCategories;
