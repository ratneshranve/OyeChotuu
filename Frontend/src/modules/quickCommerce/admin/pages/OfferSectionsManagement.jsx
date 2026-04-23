import React, { useEffect, useMemo, useState } from "react";
import { 
    Plus, Image as ImageIcon, Trash2, Pencil, ArrowUp, ArrowDown, 
    Layers, Megaphone, Sparkles, Target, Palette, CheckCircle2, 
    X, ShoppingCart, Store, ChevronRight, Activity, ShieldCheck, 
    Zap, Loader2, ListTree, Box, Tag, Filter, Search, ArrowRightCircle, RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminApi } from "../services/adminApi";
import { toast } from "sonner";
import {
    BACKGROUND_COLOR_OPTIONS,
    SIDE_IMAGE_OPTIONS,
} from "@/shared/constants/offerSectionOptions";

const OfferSectionsManagement = () => {
    const [sections, setSections] = useState([]);
    const [categories, setCategories] = useState([]);
    const [sellers, setSellers] = useState([]);
    const [productsFiltered, setProductsFiltered] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSection, setEditingSection] = useState(null);
    const [modalTab, setModalTab] = useState('identity'); // identity, sources, inventory, theme
    
    const [formData, setFormData] = useState({
        title: "",
        backgroundColor: "#FCD34D",
        sideImageKey: "hair-care",
        categoryIds: [],
        sellerIds: [],
        productIds: [],
        order: 0,
        status: "active",
    });

    const loadCategories = async () => {
        try {
            const res = await adminApi.getCategories();
            const list = res.data.results || res.data.result || [];
            const cats = (Array.isArray(list) ? list : []).filter((c) => c.type === "category");
            setCategories(cats);
        } catch (e) { toast.error("Failed to hydrate taxonomy matrix"); }
    };

    const loadSellers = async () => {
        try {
            const res = await adminApi.getSellers();
            const list = res.data.results || res.data.result || res.data;
            setSellers(Array.isArray(list) ? list : []);
        } catch (e) { toast.error("Failed to sync merchant nodes"); }
    };

    const loadProductsByCategoryAndSellers = async (categoryIds, sellerIds) => {
        const hasCategories = Array.isArray(categoryIds) && categoryIds.length > 0;
        const hasSellers = Array.isArray(sellerIds) && sellerIds.length > 0;
        if (!hasCategories && !hasSellers) {
            setProductsFiltered([]);
            return;
        }
        try {
            const params = { limit: 200 };
            if (hasCategories) params.categoryIds = categoryIds.join(",");
            if (hasSellers) params.sellerIds = sellerIds.join(",");
            const res = await adminApi.getProducts(params);
            const raw = res.data.result;
            const list = Array.isArray(res.data.results) ? res.data.results : Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
            setProductsFiltered(list);
        } catch (e) { setProductsFiltered([]); }
    };

    const loadSections = async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.getOfferSections();
            const list = res.data.results || res.data.result || res.data;
            setSections(Array.isArray(list) ? list : []);
        } catch (e) { toast.error("Failed to load promotion hub"); }
        finally { setIsLoading(false); }
    };

    useEffect(() => {
        loadCategories();
        loadSellers();
        loadSections();
    }, []);

    useEffect(() => {
        loadProductsByCategoryAndSellers(formData.categoryIds, formData.sellerIds);
    }, [formData.categoryIds, formData.sellerIds]);

    const categoryMap = useMemo(() => {
        const m = {};
        categories.forEach((c) => (m[c._id] = c));
        return m;
    }, [categories]);

    const sellerMap = useMemo(() => {
        const m = {};
        sellers.forEach((s) => (m[s._id] = s));
        return m;
    }, [sellers]);

    const resetForm = () => {
        setFormData({
            title: "",
            backgroundColor: "#FCD34D",
            sideImageKey: "hair-care",
            categoryIds: [],
            sellerIds: [],
            productIds: [],
            order: sections.length,
            status: "active",
        });
        setEditingSection(null);
        setModalTab('identity');
    };

    const openCreateModal = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (section) => {
        setEditingSection(section);
        const catIds = (section.categoryIds || []).map((c) => (typeof c === "object" && c?._id ? c._id : c)).filter(Boolean);
        if (!catIds.length && (section.categoryId?._id || section.categoryId)) {
            catIds.push(section.categoryId?._id || section.categoryId);
        }
        const selIds = (section.sellerIds || []).map((s) => (typeof s === "object" && s?._id ? s._id : s)).filter(Boolean);
        setFormData({
            title: section.title || "",
            backgroundColor: section.backgroundColor || "#FCD34D",
            sideImageKey: section.sideImageKey || "hair-care",
            categoryIds: catIds,
            sellerIds: selIds,
            productIds: section.productIds || [],
            order: section.order ?? 0,
            status: section.status || "active",
        });
        setModalTab('identity');
        setIsModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return toast.warning("Identity title required");
        if (!formData.categoryIds?.length) return toast.warning("Source taxonomy required");

        const payload = {
            title: formData.title.trim(),
            backgroundColor: formData.backgroundColor,
            sideImageKey: formData.sideImageKey,
            categoryIds: formData.categoryIds,
            sellerIds: formData.sellerIds || [],
            productIds: formData.productIds,
            order: Number(formData.order) || 0,
            status: formData.status,
        };

        try {
            if (editingSection) {
                const res = await adminApi.updateOfferSection(editingSection._id, payload);
                const updated = res.data.result || res.data.results || res.data;
                setSections(prev => prev.map(s => s._id === editingSection._id ? updated : s));
                toast.success("Section reconfigured successfully");
            } else {
                const res = await adminApi.createOfferSection(payload);
                const created = res.data.result || res.data.results || res.data;
                setSections(prev => [...prev, created]);
                toast.success("New promotion node established");
            }
            setIsModalOpen(false);
        } catch (err) { toast.error("Protocol commitment failed"); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Prune this promotion node?")) return;
        try {
            await adminApi.deleteOfferSection(id);
            setSections(prev => prev.filter(s => s._id !== id));
            toast.success("Node pruned successfully");
        } catch (e) { toast.error("Pruning protocol failed"); }
    };

    const handleReorder = async (direction, section) => {
        const idx = sections.findIndex((s) => s._id === section._id);
        if (idx < 0) return;
        const newIdx = direction === "up" ? idx - 1 : idx + 1;
        if (newIdx < 0 || newIdx >= sections.length) return;
        const copy = [...sections];
        const [removed] = copy.splice(idx, 1);
        copy.splice(newIdx, 0, removed);
        const items = copy.map((s, i) => ({ id: s._id, order: i }));
        try {
            await adminApi.reorderOfferSections(items);
            setSections(copy.map((s, i) => ({ ...s, order: i })));
        } catch (e) { toast.error("Sequencing protocol failed"); }
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <Layers className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Promotion Hub</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Banner Segments & Dynamic Catalog Sections</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={loadSections} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <button onClick={openCreateModal} className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                                <Plus className="w-4 h-4 text-orange-400" /> New Section
                            </button>
                        </div>
                    </div>
                </div>

                {/* Grid Header Info */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4">
                    <div className="flex items-center justify-between px-4">
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-blue-50 rounded-lg">
                                <Target className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Active Nodes: {sections.length}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Sequence Sync</span>
                        </div>
                    </div>
                </div>

                {/* Promotion Nodes Grid */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Visual Asset</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity & Taxonomy</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {isLoading ? (
                                    <tr><td colSpan={4} className="py-24 text-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /></td></tr>
                                ) : sections.length === 0 ? (
                                    <tr><td colSpan={4} className="py-24 text-center opacity-20"><ImageIcon className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No promotion nodes found</p></td></tr>
                                ) : sections.map((section, idx) => {
                                    const sideOpt = SIDE_IMAGE_OPTIONS.find(o => o.key === section.sideImageKey);
                                    const productCount = (section.productIds || []).length;
                                    return (
                                        <tr key={section._id} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-2 h-12 rounded-full" style={{ backgroundColor: section.backgroundColor || "#FCD34D" }} />
                                                    <div 
                                                        className="w-24 h-14 rounded-2xl bg-cover bg-center border border-slate-100 shadow-sm group-hover:scale-105 transition-transform"
                                                        style={{ 
                                                            backgroundColor: section.backgroundColor || "#FCD34D",
                                                            backgroundImage: sideOpt?.imageUrl ? `url(${sideOpt.imageUrl})` : undefined
                                                        }}
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-slate-900 tracking-tighter uppercase">{section.title}</span>
                                                    <div className="flex items-center gap-3 mt-1.5">
                                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Order: #{idx + 1}</span>
                                                        <div className="h-3 w-px bg-slate-200" />
                                                        <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1">
                                                            <Box className="w-3 h-3" /> {productCount} Entities
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex justify-center">
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
                                                        section.status === 'active' ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                                                    )}>
                                                        <div className={cn("w-1 h-1 rounded-full", section.status === 'active' ? "bg-emerald-500 animate-pulse" : "bg-rose-500")} />
                                                        {section.status}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="flex items-center gap-1 mr-2 px-2 py-1 bg-slate-50 rounded-xl">
                                                        <button disabled={idx === 0} onClick={() => handleReorder("up", section)} className="p-2 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-colors"><ArrowUp className="w-4 h-4" /></button>
                                                        <button disabled={idx === sections.length - 1} onClick={() => handleReorder("down", section)} className="p-2 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-colors"><ArrowDown className="w-4 h-4" /></button>
                                                    </div>
                                                    <button onClick={() => openEditModal(section)} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(section._id)} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:border-rose-100 rounded-xl transition-all shadow-sm">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Promotional Insight */}
                <div className="bg-slate-900 rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                        <Sparkles className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-orange-500/20 rounded-xl">
                                    <Zap className="w-5 h-5 text-orange-400" />
                                </div>
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">Promotion Architecture</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Banner sections are prioritized based on global sequencing. Dynamic taxonomy binding ensures inventory integrity across all merchant nodes.
                            </p>
                        </div>
                        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                            Sequence Master <ArrowRightCircle className="w-4 h-4" />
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
                                    <Megaphone className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Node Orchestration</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Promotion Segment Modulation Protocol</p>
                                </div>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>

                        <div className="flex h-[600px]">
                            {/* Sidebar Tabs */}
                            <div className="w-64 border-r border-slate-100 bg-slate-50/30 p-6 space-y-2">
                                {[
                                    { id: 'identity', label: 'Identity Node', icon: Tag },
                                    { id: 'sources', label: 'Source Matrix', icon: ListTree },
                                    { id: 'inventory', label: 'Inventory Hub', icon: Box },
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
                                
                                {/* Preview Card */}
                                <div className="mt-auto p-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Live Preview</p>
                                    <div 
                                        className="w-full aspect-[2/1] rounded-xl relative overflow-hidden"
                                        style={{ backgroundColor: formData.backgroundColor }}
                                    >
                                        <div className="absolute inset-0 p-3 flex flex-col justify-center">
                                            <p className="text-[9px] font-black text-slate-900 truncate uppercase leading-tight">{formData.title || 'Section Title'}</p>
                                        </div>
                                        {SIDE_IMAGE_OPTIONS.find(o => o.key === formData.sideImageKey)?.imageUrl && (
                                            <img src={SIDE_IMAGE_OPTIONS.find(o => o.key === formData.sideImageKey).imageUrl} className="absolute right-0 top-0 h-full w-1/2 object-cover" />
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 p-10 overflow-y-auto space-y-8">
                                {modalTab === 'identity' && (
                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Section Identity Title</label>
                                            <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="E.g. TRENDING TUESDAY!" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all uppercase tracking-tight" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Global Sequence Order</label>
                                                <input type="number" value={formData.order} onChange={(e) => setFormData({ ...formData, order: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5" />
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Status</label>
                                                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                    <option value="active">ACTIVE</option><option value="inactive">INACTIVE</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'sources' && (
                                    <div className="space-y-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ListTree className="w-4 h-4 text-blue-500" /> Taxonomy Segments</label>
                                            <div className="flex flex-wrap gap-2 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 max-h-[160px] overflow-y-auto">
                                                {categories.map(c => {
                                                    const sel = formData.categoryIds.includes(c._id);
                                                    return (
                                                        <button key={c._id} type="button" onClick={() => setFormData(prev => ({ ...prev, categoryIds: sel ? prev.categoryIds.filter(id => id !== c._id) : [...prev.categoryIds, c._id], productIds: [] }))} className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", sel ? "bg-slate-900 text-white shadow-lg shadow-slate-200" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50")}>{c.name}</button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Store className="w-4 h-4 text-emerald-500" /> Merchant Matrix</label>
                                            <div className="flex flex-wrap gap-2 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 max-h-[160px] overflow-y-auto">
                                                {sellers.map(s => {
                                                    const sel = formData.sellerIds.includes(s._id);
                                                    return (
                                                        <button key={s._id} type="button" onClick={() => setFormData(prev => ({ ...prev, sellerIds: sel ? prev.sellerIds.filter(id => id !== s._id) : [...prev.sellerIds, s._id], productIds: [] }))} className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", sel ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50")}>{s.shopName || s.name}</button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'inventory' && (
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between px-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Box className="w-4 h-4 text-purple-500" /> Entity Binding</label>
                                            <span className="text-[9px] font-black text-slate-400 uppercase">{formData.productIds.length} Selected</span>
                                        </div>
                                        <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 min-h-[300px]">
                                            {productsFiltered.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-12 opacity-30 text-center">
                                                    <Filter className="w-10 h-10 mb-4" />
                                                    <p className="text-[10px] font-black uppercase tracking-widest">Select Sources to Populate Entities</p>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                                                    {productsFiltered.map(p => {
                                                        const sel = formData.productIds.includes(p._id);
                                                        return (
                                                            <button key={p._id} type="button" onClick={() => setFormData(prev => ({ ...prev, productIds: sel ? prev.productIds.filter(id => id !== p._id) : [...prev.productIds, p._id] }))} className={cn("flex items-center gap-3 p-3 rounded-2xl border transition-all text-left", sel ? "bg-white border-blue-200 shadow-md ring-2 ring-blue-500/10" : "bg-white/50 border-transparent hover:bg-white")}>
                                                                <div className="w-10 h-10 rounded-lg bg-slate-100 shrink-0 overflow-hidden">
                                                                    {p.mainImage && <img src={p.mainImage} className="w-full h-full object-cover" />}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="text-[10px] font-black text-slate-900 truncate uppercase tracking-tight">{p.name}</p>
                                                                    <p className="text-[8px] font-bold text-slate-400 uppercase">₹{p.price}</p>
                                                                </div>
                                                                {sel && <CheckCircle2 className="w-4 h-4 text-blue-500 ml-auto shrink-0" />}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'theme' && (
                                    <div className="space-y-10">
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Palette className="w-4 h-4 text-orange-500" /> Banner Atmosphere</label>
                                            <div className="grid grid-cols-4 gap-4">
                                                {BACKGROUND_COLOR_OPTIONS.map(opt => (
                                                    <button key={opt.id} type="button" onClick={() => setFormData({ ...formData, backgroundColor: opt.value })} className={cn("p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2", formData.backgroundColor === opt.value ? "border-slate-900 bg-slate-50" : "border-transparent bg-white hover:border-slate-100")}>
                                                        <div className="w-10 h-10 rounded-full border border-slate-100 shadow-sm" style={{ backgroundColor: opt.value }} />
                                                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">{opt.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ImageIcon className="w-4 h-4 text-rose-500" /> Master Visual Node</label>
                                            <div className="grid grid-cols-3 gap-4">
                                                {SIDE_IMAGE_OPTIONS.map(opt => (
                                                    <button key={opt.key} type="button" onClick={() => setFormData({ ...formData, sideImageKey: opt.key })} className={cn("group rounded-2xl overflow-hidden border-2 transition-all relative aspect-square", formData.sideImageKey === opt.key ? "border-slate-900" : "border-transparent grayscale hover:grayscale-0")}>
                                                        <img src={opt.imageUrl} className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex items-end p-3">
                                                            <span className="text-[8px] font-black text-white uppercase tracking-widest">{opt.label}</span>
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
                                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Commit Node
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OfferSectionsManagement;
