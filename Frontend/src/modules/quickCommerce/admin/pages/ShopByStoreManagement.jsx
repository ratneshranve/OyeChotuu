import React, { useEffect, useMemo, useState } from "react";
import { 
    Plus, Sparkles, ShoppingBag, Store, Tag, Timer, Trash2, Pencil, 
    ArrowUp, ArrowDown, ChevronRight, Share2, 
    Zap, Target, Palette, CheckCircle2, X, 
    Smartphone, Box, ListTree, Activity, ShieldCheck,
    Megaphone, RefreshCw, Loader2, ArrowRightCircle,
    LayoutGrid, Image as ImageIcon, Layers, Boxes
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';
import {
  BACKGROUND_COLOR_OPTIONS,
  SIDE_IMAGE_OPTIONS,
} from "@/shared/constants/offerSectionOptions";

const ShopByStoreManagement = () => {
  const [stores, setStores] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productsFiltered, setProductsFiltered] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [modalTab, setModalTab] = useState('identity'); // identity, inventory, theme

  const [formData, setFormData] = useState({
    title: "",
    backgroundColor: "#FCD34D",
    sideImageKey: "grocery",
    categoryIds: [],
    productIds: [],
    order: 0,
    status: "active",
  });

  const loadCategories = async () => {
    try {
      const res = await adminApi.getCategories();
      const list = res.data.results || res.data.result || [];
      const cats = (Array.isArray(list) ? list : []).filter(
        (c) => c.type === "category"
      );
      setCategories(cats);
    } catch (e) {
      toast.error("Failed to hydrate category matrix");
    }
  };

  const loadProductsByCategory = async (categoryIds) => {
    const hasCategories = Array.isArray(categoryIds) && categoryIds.length > 0;
    if (!hasCategories) {
      setProductsFiltered([]);
      return;
    }
    try {
      const params = { limit: 200, categoryIds: categoryIds.join(",") };
      const res = await adminApi.getProducts(params);
      const raw = res.data.result;
      const list = Array.isArray(res.data.results)
        ? res.data.results
        : Array.isArray(raw?.items)
        ? raw.items
        : Array.isArray(raw)
        ? raw
        : [];
      setProductsFiltered(list);
    } catch (e) {
      setProductsFiltered([]);
      toast.error("Failed to load entity nodes");
    }
  };

  const loadStores = async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getOfferSections();
      const list = res.data.results || res.data.result || res.data;
      setStores(Array.isArray(list) ? list : []);
    } catch (e) {
      toast.error("Failed to load storefront matrix");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
    loadStores();
  }, []);

  useEffect(() => {
    loadProductsByCategory(formData.categoryIds);
  }, [formData.categoryIds]);

  const categoryMap = useMemo(() => {
    const m = {};
    categories.forEach((c) => (m[c._id] = c));
    return m;
  }, [categories]);

  const resetForm = () => {
    setFormData({
      title: "",
      backgroundColor: "#FCD34D",
      sideImageKey: "grocery",
      categoryIds: [],
      productIds: [],
      order: stores.length,
      status: "active",
    });
    setEditingStore(null);
    setModalTab('identity');
  };

  const openCreateModal = () => {
    resetForm();
    setProductsFiltered([]);
    setIsModalOpen(true);
  };

  const openEditModal = (store) => {
    setEditingStore(store);
    const catIds = (store.categoryIds || [])
      .map((c) => (typeof c === "object" && c?._id ? c._id : c))
      .filter(Boolean);
    setFormData({
      title: store.title || "",
      backgroundColor: store.backgroundColor || "#FCD34D",
      sideImageKey: store.sideImageKey || "grocery",
      categoryIds: catIds,
      productIds: store.productIds || [],
      order: store.order ?? 0,
      status: store.status || "active",
    });
    setModalTab('identity');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.warning("Store identity required");
    if (!formData.categoryIds?.length) return toast.warning("Taxonomy binding required");

    const payload = {
      ...formData,
      order: Number(formData.order) || 0,
    };

    try {
      if (editingStore) {
        const res = await adminApi.updateOfferSection(editingStore._id, payload);
        const updated = res.data.result || res.data.results || res.data;
        setStores((prev) => prev.map((s) => (s._id === editingStore._id ? updated : s)));
        toast.success("Storefront protocol reconfigured");
      } else {
        const res = await adminApi.createOfferSection(payload);
        const created = res.data.result || res.data.results || res.data;
        setStores((prev) => [...prev, created]);
        toast.success("New storefront node established");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error("Protocol commitment failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Prune this storefront node?")) return;
    try {
      await adminApi.deleteOfferSection(id);
      setStores((prev) => prev.filter((s) => s._id !== id));
      toast.success("Storefront node pruned");
    } catch (e) {
      toast.error("Pruning protocol failed");
    }
  };

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                        <ShoppingBag className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Shop by Store</h1>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Curated Storefront & Discovery Node Manager</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={loadStores} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                        <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                    </button>
                    <button onClick={openCreateModal} className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                        <Plus className="w-4 h-4 text-orange-400" /> New Storefront
                    </button>
                </div>
            </div>
        </div>

        {/* Store Grid */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Storefront Matrix</h2>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stores.length} Nodes Online</span>
                </div>
            </div>
            <div className="divide-y divide-slate-50">
                {isLoading ? (
                    <div className="py-24 text-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Syncing Discovery Ledger</p></div>
                ) : stores.length === 0 ? (
                    <div className="py-24 text-center opacity-20"><Store className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No discovery nodes found</p></div>
                ) : stores.map((store, idx) => {
                    const sideOpt = SIDE_IMAGE_OPTIONS.find((o) => o.key === store.sideImageKey);
                    const catNames = (store.categoryIds || []).length
                        ? (store.categoryIds || [])
                            .map((c) => typeof c === "object" && c?.name ? c.name : categoryMap[c]?.name || c)
                            .slice(0, 3).join(", ") + ((store.categoryIds || []).length > 3 ? "..." : "")
                        : "—";
                    return (
                        <div key={store._id} className="group px-8 py-6 flex flex-col md:flex-row md:items-center gap-8 hover:bg-slate-50/50 transition-colors">
                            <div className="flex items-center gap-6 flex-1">
                                <div className="relative group/thumb shrink-0">
                                    <div 
                                        className="h-20 w-20 rounded-[2rem] bg-cover bg-center ring-4 ring-white shadow-xl transition-transform group-hover/thumb:scale-110"
                                        style={{
                                            backgroundColor: store.backgroundColor || "#FCD34D",
                                            backgroundImage: sideOpt?.imageUrl ? `url(${sideOpt.imageUrl})` : undefined,
                                        }}
                                    />
                                    <div className="absolute -bottom-1 -right-1 p-1.5 bg-white rounded-xl shadow-sm border border-slate-100">
                                        <Layers className="w-3.5 h-3.5 text-slate-400" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-black text-slate-900 tracking-tight uppercase">{store.title}</h4>
                                    <div className="flex flex-wrap items-center gap-3 mt-1.5">
                                        <div className="flex items-center gap-1.5">
                                            <ListTree className="w-3 h-3 text-blue-500" />
                                            <span className="text-[10px] font-bold text-slate-500 truncate max-w-[200px]">{catNames}</span>
                                        </div>
                                        <div className="h-3 w-px bg-slate-200" />
                                        <div className="flex items-center gap-1.5">
                                            <Boxes className="w-3 h-3 text-purple-500" />
                                            <span className="text-[10px] font-bold text-slate-500">{(store.productIds || []).length} Entity Nodes</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-8 shrink-0">
                                <div className="flex flex-col items-end">
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
                                        store.status === 'active' ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                                    )}>
                                        <div className={cn("w-1 h-1 rounded-full", store.status === 'active' ? "bg-emerald-500 animate-pulse" : "bg-rose-500")} />
                                        {store.status}
                                    </span>
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1.5">Seq: #{store.order}</span>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => openEditModal(store)} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(store._id)} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:border-rose-100 rounded-xl transition-all shadow-sm">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Discovery Insight */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                <Sparkles className="w-64 h-64 text-white" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-orange-500/20 rounded-xl">
                            <Activity className="w-5 h-5 text-orange-400" />
                        </div>
                        <h4 className="text-lg font-black text-white uppercase tracking-tight">Discovery Protocol</h4>
                    </div>
                    <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                        Discovery nodes categorize entity bundles into curated storefronts. This high-impact taxonomy mapping drives segment-specific engagement and conversion precision.
                    </p>
                </div>
                <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                    Audit Discovery Performance <ArrowRightCircle className="w-4 h-4" />
                </button>
            </div>
        </div>
      </div>

      {/* Orchestration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Storefront Orchestration</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Discovery Node Modulation Protocol</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
            </div>

            <div className="flex h-[600px]">
              {/* Sidebar Tabs */}
              <div className="w-64 border-r border-slate-100 bg-slate-50/30 p-6 space-y-2">
                {[
                  { id: 'identity', label: 'Identity Node', icon: Tag },
                  { id: 'inventory', label: 'Entity Matrix', icon: Boxes },
                  { id: 'theme', label: 'Visual Theme', icon: Palette },
                ].map((tab) => (
                  <button 
                    key={tab.id} onClick={() => setModalTab(tab.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all",
                      modalTab === tab.id ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50"
                    )}
                  >
                    <tab.icon className="w-4 h-4" /> {tab.label}
                  </button>
                ))}
                
                {/* Preview Mockup */}
                <div className="mt-auto p-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 text-center">Live Preview</p>
                  <div 
                    className="w-full aspect-[4/3] rounded-2xl shadow-inner relative overflow-hidden"
                    style={{ backgroundColor: formData.backgroundColor }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    {formData.sideImageKey && (
                        <img 
                            src={SIDE_IMAGE_OPTIONS.find(o => o.key === formData.sideImageKey)?.imageUrl} 
                            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40" 
                            alt=""
                        />
                    )}
                    <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-[10px] font-black text-white uppercase tracking-tight truncate leading-tight">{formData.title || 'Store Identity'}</p>
                        <p className="text-[7px] font-bold text-white/80 uppercase tracking-widest">{formData.categoryIds.length} Categories Bound</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-10 overflow-y-auto space-y-8">
                {modalTab === 'identity' && (
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Storefront Identity Title</label>
                      <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="E.g. SUMMER COOLERS" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all uppercase tracking-tight" />
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Display Sequence</label>
                            <input type="number" min={0} value={formData.order} onChange={(e) => setFormData({ ...formData, order: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                        </div>
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Status</label>
                            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                <option value="active">ACTIVE</option><option value="inactive">INACTIVE</option>
                            </select>
                        </div>
                    </div>
                    <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                        <div className="flex items-center gap-3 mb-2">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                            <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Discovery Tip</h4>
                        </div>
                        <p className="text-[11px] font-medium text-slate-600 leading-relaxed">
                            The title should be punchy and evocative of the curated bundle. High-contrast themes improve scroll-stop rates.
                        </p>
                    </div>
                  </div>
                )}

                {modalTab === 'inventory' && (
                  <div className="space-y-10">
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ListTree className="w-4 h-4 text-blue-500" /> Taxonomy Matrix</label>
                      <div className="flex flex-wrap gap-2 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 max-h-[180px] overflow-y-auto">
                        {categories.map((c) => {
                          const sel = formData.categoryIds.includes(c._id);
                          return (
                            <button key={c._id} type="button" onClick={() => setFormData(prev => ({ ...prev, categoryIds: sel ? prev.categoryIds.filter(id => id !== c._id) : [...prev.categoryIds, c._id], productIds: [] }))} className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", sel ? "bg-slate-900 text-white shadow-lg" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50")}>{c.name}</button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Boxes className="w-4 h-4 text-emerald-500" /> Entity Binding (Featured)</label>
                      <div className="flex flex-wrap gap-2 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 max-h-[220px] overflow-y-auto">
                        {productsFiltered.length === 0 ? (
                            <div className="w-full py-8 text-center"><p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Bind categories first to see entity nodes</p></div>
                        ) : productsFiltered.map((p) => {
                          const sel = formData.productIds.includes(p._id);
                          return (
                            <button key={p._id} type="button" onClick={() => setFormData(prev => ({ ...prev, productIds: sel ? prev.productIds.filter(id => id !== p._id) : [...prev.productIds, p._id] }))} className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", sel ? "bg-emerald-600 text-white shadow-lg" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50")}>{p.name}</button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {modalTab === 'theme' && (
                  <div className="space-y-10">
                    <div className="space-y-6">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Palette className="w-4 h-4 text-orange-500" /> Atmosphere Palette</label>
                      <div className="flex flex-wrap gap-3">
                        {BACKGROUND_COLOR_OPTIONS.map((opt) => (
                          <button key={opt.id} type="button" onClick={() => setFormData({ ...formData, backgroundColor: opt.value })} className={cn("flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2", formData.backgroundColor === opt.value ? "border-slate-900 bg-slate-50 shadow-xl" : "border-slate-100 bg-white hover:border-slate-200")}>
                            <div className="w-5 h-5 rounded-full border border-slate-200" style={{ backgroundColor: opt.value }} /> {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-6">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ImageIcon className="w-4 h-4 text-purple-500" /> Hero Asset</label>
                      <div className="grid grid-cols-3 gap-4">
                        {SIDE_IMAGE_OPTIONS.map((opt) => (
                          <button key={opt.key} type="button" onClick={() => setFormData({ ...formData, sideImageKey: opt.key })} className={cn("group/asset rounded-[2rem] overflow-hidden border-2 transition-all aspect-square bg-slate-50 flex flex-col", formData.sideImageKey === opt.key ? "border-slate-900 shadow-xl" : "border-slate-100 hover:border-slate-200")}>
                            <div className="flex-1 overflow-hidden">
                                <img src={opt.imageUrl} alt={opt.label} className="w-full h-full object-cover transition-transform group-hover/asset:scale-110" />
                            </div>
                            <div className="p-3 bg-white border-t border-slate-100">
                                <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest truncate">{opt.label}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
              <button 
                onClick={handleSave}
                className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Commit Protocol
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopByStoreManagement;
