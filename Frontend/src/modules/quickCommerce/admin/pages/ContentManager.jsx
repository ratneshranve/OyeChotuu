import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Plus,
    Image as ImageIcon,
    Trash2,
    Edit3,
    ArrowUpCircle,
    ArrowDownCircle,
    Smartphone,
    Eye,
    Link as LinkIcon,
    Sparkles,
    Megaphone,
    X,
    LayoutDashboard,
    MonitorSmartphone,
    Layers,
    ChevronUp,
    ChevronDown,
    Zap,
    History,
    CheckCircle2,
    Loader2,
    Box,
    ShoppingBag,
    MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';

const DISPLAY_TYPES = [
    { id: 'banners', label: 'Banners', icon: ImageIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'categories', label: 'Categories', icon: Layers, color: 'text-orange-600', bg: 'bg-orange-50' },
    { id: 'subcategories', label: 'Sub Categories', icon: Box, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'products', label: 'Products', icon: ShoppingBag, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

const ContentManager = () => {
    const [searchParams] = useSearchParams();
    const [pageType, setPageType] = useState('header');
    const [headerCategories, setHeaderCategories] = useState([]);
    const [selectedHeaderId, setSelectedHeaderId] = useState('');
    const [sections, setSections] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const [activeTab, setActiveTab] = useState('banners');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        displayType: 'banners',
        title: '',
        status: 'active',
        bannerItems: [{ imageUrl: '', title: '', subtitle: '', linkType: 'none', linkValue: '', isUploading: false }],
        maxCategories: 4,
        categoryIds: [],
        categoryRows: 1,
        subCategoryCategoryIds: [],
        subCategoryIds: [],
        subCategoryRows: 1,
        productCategoryIds: [],
        productSubCategoryIds: [],
        productIds: [],
        productRows: 1,
        productColumns: 2,
        singleRowScrollable: false,
    });

    const bannerFileInputsRef = useRef([]);

    const loadHeaderCategories = async () => {
        try {
            const res = await adminApi.getCategoryTree();
            if (res.data.success) {
                const tree = res.data.results || res.data.result || [];
                const headers = Array.isArray(tree) ? tree : [];
                setHeaderCategories(headers);
                if (!selectedHeaderId && headers.length) {
                    setSelectedHeaderId(headers[0]._id);
                }
            }
        } catch (e) {
            toast.error('Failed to hydrate category architecture');
        }
    };

    const loadSections = async () => {
        if (pageType === 'header' && !selectedHeaderId) return;
        setIsLoading(true);
        try {
            const params = { pageType };
            if (pageType === 'header') params.headerId = selectedHeaderId;
            const res = await adminApi.getExperienceSections(params);
            if (res.data.success) {
                const list = res.data.results || res.data.result || res.data;
                setSections(Array.isArray(list) ? list : []);
            } else {
                setSections([]);
            }
        } catch (e) {
            toast.error('Logistics sync failed');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadHeaderCategories();
    }, []);

    useEffect(() => {
        const fromUrl = searchParams.get('pageType');
        const headerIdFromUrl = searchParams.get('headerId');
        if (fromUrl === 'home') {
            setPageType('home');
        } else if (fromUrl === 'header' && headerIdFromUrl) {
            setPageType('header');
            setSelectedHeaderId(headerIdFromUrl);
        }
    }, [searchParams]);

    useEffect(() => {
        loadSections();
    }, [pageType, selectedHeaderId]);

    const resetForm = () => {
        setFormData({
            displayType: 'banners',
            title: '',
            status: 'active',
            bannerItems: [{ imageUrl: '', title: '', subtitle: '', linkType: 'none', linkValue: '', isUploading: false }],
            maxCategories: 4,
            categoryIds: [],
            categoryRows: 1,
            subCategoryCategoryIds: [],
            subCategoryIds: [],
            subCategoryRows: 1,
            productCategoryIds: [],
            productSubCategoryIds: [],
            productIds: [],
            productRows: 1,
            productColumns: 2,
            singleRowScrollable: false,
        });
        setActiveTab('banners');
    };

    const openCreateModal = () => {
        setEditingItem(null);
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (section) => {
        setEditingItem(section);
        const { displayType, title, status, config = {} } = section;
        const next = {
            displayType,
            title: title || '',
            status: status || 'active',
            bannerItems: config.banners?.items?.length
                ? config.banners.items.map(b => ({ ...b, isUploading: false }))
                : [{ imageUrl: '', title: '', subtitle: '', linkType: 'none', linkValue: '', isUploading: false }],
            maxCategories: config.categories?.maxItems || 4,
            categoryIds: config.categories?.categoryIds || [],
            categoryRows: config.categories?.rows || 1,
            subCategoryCategoryIds: config.subcategories?.categoryIds || [],
            subCategoryIds: config.subcategories?.subcategoryIds || [],
            subCategoryRows: config.subcategories?.rows || 1,
            productCategoryIds: config.products?.categoryIds || [],
            productSubCategoryIds: config.products?.subcategoryIds || [],
            productIds: config.products?.productIds || [],
            productRows: config.products?.rows || 1,
            productColumns: config.products?.columns || 2,
            singleRowScrollable: !!config.products?.singleRowScrollable,
        };
        setFormData(next);
        setActiveTab(displayType);
        setIsModalOpen(true);
    };

    const handleDeleteSection = async (id) => {
        if (!window.confirm('Erase this UX component?')) return;
        try {
            await adminApi.deleteExperienceSection(id);
            toast.success('Component removed from protocol');
            setSections(prev => prev.filter(s => s._id !== id));
        } catch (e) {
            toast.error('Deconstruction failed');
        }
    };

    const handleSaveSection = async () => {
        const { displayType, title, status } = formData;

        if (['categories', 'subcategories', 'products'].includes(displayType)) {
            if (!title || !title.trim()) {
                toast.warning('Semantic identifier required');
                return;
            }
        }

        const basePayload = {
            pageType,
            headerId: pageType === 'header' ? selectedHeaderId : undefined,
            displayType,
            title: title?.trim() || '',
            status,
        };

        let config = {};

        if (displayType === 'banners') {
            if ((formData.bannerItems || []).some(b => b.isUploading)) {
                toast.warning('Wait for asset synchronization');
                return;
            }
            const items = (formData.bannerItems || []).filter(b => b.imageUrl);
            if (!items.length) {
                toast.warning('Minimum one visual asset required');
                return;
            }
            config = {
                items: items.map(b => ({
                    imageUrl: b.imageUrl,
                    title: b.title,
                    subtitle: b.subtitle,
                    linkType: b.linkType || 'none',
                    linkValue: b.linkValue || '',
                    status: b.status || 'active',
                })),
            };
        } else if (displayType === 'categories') {
            if (!formData.categoryIds?.length) {
                toast.warning('Select category nodes');
                return;
            }
            config = {
                maxItems: formData.maxCategories,
                categoryIds: formData.categoryIds,
                rows: formData.categoryRows || 1,
            };
        } else if (displayType === 'subcategories') {
            if (!formData.subCategoryCategoryIds?.length || !formData.subCategoryIds?.length) {
                toast.warning('Select sub-category nodes');
                return;
            }
            config = {
                categoryIds: formData.subCategoryCategoryIds,
                subcategoryIds: formData.subCategoryIds,
                rows: formData.subCategoryRows || 1,
            };
        } else if (displayType === 'products') {
            config = {
                categoryIds: formData.productCategoryIds,
                subcategoryIds: formData.productSubCategoryIds,
                productIds: formData.productIds,
                rows: formData.singleRowScrollable ? 1 : (formData.productRows || 1),
                columns: formData.productColumns || 2,
                singleRowScrollable: !!formData.singleRowScrollable,
            };
        }

        const payload = { ...basePayload, config };

        try {
            if (editingItem) {
                const res = await adminApi.updateExperienceSection(editingItem._id, payload);
                const updated = res.data.result || res.data.results || res.data;
                setSections(prev => prev.map(s => (s._id === editingItem._id ? updated : s)));
                toast.success('Experience protocol updated');
            } else {
                const res = await adminApi.createExperienceSection(payload);
                const created = res.data.result || res.data.results || res.data;
                setSections(prev => [...prev, created]);
                toast.success('New UX node established');
            }
            setIsModalOpen(false);
        } catch (e) {
            toast.error(e.response?.data?.message || 'Protocol save failure');
        }
    };

    const handleReorder = async (direction, section) => {
        const index = sections.findIndex(s => s._id === section._id);
        if (index < 0) return;
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= sections.length) return;

        const copy = [...sections];
        const [removed] = copy.splice(index, 1);
        copy.splice(newIndex, 0, removed);

        const items = copy.map((s, idx) => ({ id: s._id, order: idx }));
        try {
            await adminApi.reorderExperienceSections(items);
            setSections(copy.map((s, idx) => ({ ...s, order: idx })));
        } catch (e) {
            toast.error('Reordering failed');
        }
    };

    const updateBannerItem = (idx, changes) => {
        setFormData(prev => {
            const items = [...prev.bannerItems];
            items[idx] = { ...items[idx], ...changes };
            return { ...prev, bannerItems: items };
        });
    };

    const handleBannerFileChange = async (idx, file) => {
        if (!file) return;
        updateBannerItem(idx, { isUploading: true });
        try {
            const fd = new FormData();
            fd.append('image', file);
            const res = await adminApi.uploadExperienceBanner(fd);
            const url = res.data?.result?.url || res.data?.url;
            if (!url) throw new Error('Upload failed');
            updateBannerItem(idx, { imageUrl: url, isUploading: false });
            toast.success('Visual asset synchronized');
        } catch (e) {
            updateBannerItem(idx, { isUploading: false });
            toast.error('Asset upload failure');
        }
    };

    const addBannerItem = () => {
        setFormData(prev => ({
            ...prev,
            bannerItems: [
                ...prev.bannerItems,
                { imageUrl: '', title: '', subtitle: '', linkType: 'none', linkValue: '', isUploading: false },
            ],
        }));
    };

    const removeBannerItem = (idx) => {
        setFormData(prev => ({
            ...prev,
            bannerItems: prev.bannerItems.filter((_, i) => i !== idx),
        }));
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <Sparkles className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Experience Studio</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Visual UX & Component Orchestrator</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
                                <Eye className="w-4 h-4" /> Preview App
                            </button>
                            <button
                                onClick={openCreateModal}
                                className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all active:scale-95"
                            >
                                <Plus className="w-5 h-5" /> Add Component
                            </button>
                        </div>
                    </div>
                </div>

                {/* Scope & Mode Switchers */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex p-1 bg-slate-100 rounded-xl w-fit">
                        {[
                            { id: 'home', label: 'Home Feed' },
                            { id: 'header', label: 'Category Landing' },
                        ].map((opt) => (
                            <button
                                key={opt.id}
                                onClick={() => setPageType(opt.id)}
                                className={cn(
                                    "px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                    pageType === opt.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                                )}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                    {pageType === 'header' && (
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Node</span>
                            <select
                                value={selectedHeaderId}
                                onChange={(e) => setSelectedHeaderId(e.target.value)}
                                className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black uppercase tracking-tight outline-none focus:ring-2 focus:ring-blue-100"
                            >
                                {headerCategories.map((h) => (
                                    <option key={h._id} value={h._id}>{h.name}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Visual Editor Canvas */}
                    <div className="lg:col-span-8 space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <div className="flex items-center gap-2">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Active Stack</h3>
                                <div className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-black text-slate-500 uppercase tracking-widest">{sections.length} Elements</div>
                            </div>
                            {isLoading && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
                        </div>

                        <AnimatePresence mode="popLayout">
                            {sections.length === 0 && !isLoading ? (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-100"
                                >
                                    <MonitorSmartphone className="w-12 h-12 text-slate-200 mb-4" />
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Canvas Empty</p>
                                    <p className="text-xs text-slate-300 mt-2 font-medium">Initialize experience by adding your first component.</p>
                                </motion.div>
                            ) : (
                                <div className="space-y-4">
                                    {sections.map((section, idx) => {
                                        const meta = DISPLAY_TYPES.find(d => d.id === section.displayType);
                                        const Icon = meta?.icon || Box;
                                        return (
                                            <motion.div
                                                layout
                                                key={section._id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-blue-200 hover:shadow-md transition-all group overflow-hidden"
                                            >
                                                <div className="flex items-center p-4">
                                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-transparent group-hover:border-white transition-all", meta?.bg || 'bg-slate-50')}>
                                                        <Icon className={cn("w-6 h-6", meta?.color || 'text-slate-400')} />
                                                    </div>
                                                    <div className="ml-5 flex-1 min-w-0">
                                                        <div className="flex items-center gap-3 mb-1">
                                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">#{idx + 1}</span>
                                                            <span className={cn("text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-md", meta?.bg, meta?.color)}>
                                                                {meta?.label}
                                                            </span>
                                                            <span className={cn(
                                                                "w-1.5 h-1.5 rounded-full",
                                                                section.status === 'active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" : "bg-slate-300"
                                                            )} />
                                                        </div>
                                                        <h4 className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">{section.title || '(Untitled Stack)'}</h4>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-tighter opacity-70">
                                                            {section.displayType === 'banners' && `${section.config?.banners?.items?.length || 0} Assets Organized`}
                                                            {section.displayType === 'categories' && `${section.config?.categories?.categoryIds?.length || 0} Nodes • ${section.config?.categories?.rows || 1} Levels`}
                                                            {section.displayType === 'products' && `${section.config?.products?.productIds?.length || 0} SKUs • ${section.config?.products?.rows || 1}x${section.config?.products?.columns || 2} Matrix`}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity pr-2 border-r border-slate-100 mr-2">
                                                        <button 
                                                            disabled={idx === 0}
                                                            onClick={() => handleReorder('up', section)}
                                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all disabled:opacity-20"
                                                        >
                                                            <ChevronUp className="w-5 h-5" />
                                                        </button>
                                                        <button 
                                                            disabled={idx === sections.length - 1}
                                                            onClick={() => handleReorder('down', section)}
                                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all disabled:opacity-20"
                                                        >
                                                            <ChevronDown className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <button 
                                                            onClick={() => openEditModal(section)}
                                                            className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                                        >
                                                            <Edit3 className="w-5 h-5" />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteSection(section._id)}
                                                            className="p-3 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Mobile Mockup Sidebar */}
                    <div className="lg:col-span-4 sticky top-6 self-start">
                        <div className="relative mx-auto border-[12px] border-slate-900 rounded-[3.5rem] h-[680px] w-[320px] shadow-2xl overflow-hidden bg-slate-50 ring-8 ring-white">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-slate-900 rounded-b-3xl z-20" />
                            
                            <div className="h-full overflow-y-auto pt-10 pb-20 no-scrollbar space-y-6">
                                {/* Header Mock */}
                                <div className="px-6 flex items-center justify-between">
                                    <div className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-slate-100" />
                                    <div className="h-3 w-20 bg-slate-200 rounded-full" />
                                    <div className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
                                        <ShoppingBag className="w-4 h-4 text-slate-300" />
                                    </div>
                                </div>

                                {/* Dynamic Preview Content */}
                                <div className="px-4 space-y-6">
                                    {sections.map((s, i) => {
                                        if (s.displayType === 'banners') {
                                            const item = s.config?.banners?.items?.[0];
                                            return (
                                                <div key={i} className="h-44 rounded-2xl overflow-hidden shadow-lg shadow-slate-200 relative bg-slate-200">
                                                    {item?.imageUrl && <img src={item.imageUrl} className="w-full h-full object-cover" />}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4">
                                                        <p className="text-[10px] font-black text-white/70 uppercase tracking-widest">{item?.subtitle}</p>
                                                        <h5 className="text-white font-black text-sm uppercase leading-tight">{item?.title || s.title}</h5>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        if (s.displayType === 'categories') {
                                            return (
                                                <div key={i} className="grid grid-cols-4 gap-3">
                                                    {[1,2,3,4].map(k => (
                                                        <div key={k} className="space-y-2 flex flex-col items-center">
                                                            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100" />
                                                            <div className="h-1.5 w-8 bg-slate-200 rounded-full" />
                                                        </div>
                                                    ))}
                                                </div>
                                            );
                                        }
                                        return (
                                            <div key={i} className="h-32 rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
                                                <div className="h-2 w-2/3 bg-slate-100 rounded-full" />
                                                <div className="flex gap-2">
                                                    <div className="h-16 w-16 bg-slate-50 rounded-xl" />
                                                    <div className="flex-1 space-y-2 pt-2">
                                                        <div className="h-2 w-full bg-slate-50 rounded-full" />
                                                        <div className="h-2 w-1/2 bg-slate-50 rounded-full" />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {sections.length === 0 && (
                                        <div className="py-20 flex flex-col items-center justify-center text-center opacity-20">
                                            <Zap className="w-12 h-12 mb-4" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">Awaiting Content</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Bottom Nav Mock */}
                            <div className="absolute bottom-0 inset-x-0 h-16 bg-white/80 backdrop-blur-lg border-t border-slate-100 flex items-center justify-around px-6">
                                {[1,2,3,4].map(k => <div key={k} className="w-6 h-6 rounded-lg bg-slate-100" />)}
                            </div>
                        </div>
                        <div className="mt-8 flex flex-col items-center gap-2">
                            <div className="flex items-center gap-2 px-4 py-1.5 bg-blue-50 rounded-full border border-blue-100">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Mirroring Production</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Orchestration Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                                        <Layers className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">{editingItem ? "Edit Component" : "Add Component"}</h2>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">UX Orchestration Protocol 3.0</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-2xl transition-all"><X className="w-6 h-6 text-slate-400" /></button>
                            </div>

                            <div className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Component Class</label>
                                        <select
                                            value={formData.displayType}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, displayType: val }));
                                                setActiveTab(val);
                                            }}
                                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-black uppercase tracking-tight outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                                        >
                                            {DISPLAY_TYPES.map(dt => (
                                                <option key={dt.id} value={dt.id}>{dt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Live Status</label>
                                        <select
                                            value={formData.status}
                                            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-black uppercase tracking-tight outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                                        >
                                            <option value="active">Operational</option>
                                            <option value="inactive">Draft Mode</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stack Heading</label>
                                    <input
                                        value={formData.title}
                                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-black text-slate-900 placeholder:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                                        placeholder="E.g. BESTSELLERS IN ZONE 4"
                                    />
                                </div>

                                {/* Type Specific Configs */}
                                <div className="pt-6 border-t border-slate-100">
                                    {formData.displayType === 'banners' && (
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visual Asset Stack</h4>
                                                <button onClick={addBannerItem} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">
                                                    <Plus className="w-3 h-3" /> Add Item
                                                </button>
                                            </div>
                                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                                {formData.bannerItems.map((item, idx) => (
                                                    <div key={idx} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4 relative group/item">
                                                        <div className="flex items-center gap-6">
                                                            <div className="w-24 h-24 rounded-2xl bg-white border border-slate-200 overflow-hidden shrink-0 shadow-inner flex items-center justify-center">
                                                                {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-8 h-8 text-slate-200" />}
                                                                {item.isUploading && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 className="w-6 h-6 text-blue-500 animate-spin" /></div>}
                                                            </div>
                                                            <div className="flex-1 space-y-3">
                                                                <input 
                                                                    type="file" accept="image/*" className="hidden" 
                                                                    ref={el => bannerFileInputsRef.current[idx] = el}
                                                                    onChange={e => handleBannerFileChange(idx, e.target.files?.[0])}
                                                                />
                                                                <button onClick={() => bannerFileInputsRef.current[idx]?.click()} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">
                                                                    {item.imageUrl ? 'Replace Asset' : 'Upload Asset'}
                                                                </button>
                                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">1200x600 recommended</p>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <input value={item.title || ''} onChange={e => updateBannerItem(idx, { title: e.target.value })} className="p-3 bg-white border border-slate-100 rounded-xl text-xs font-bold outline-none" placeholder="Primary Title" />
                                                            <input value={item.subtitle || ''} onChange={e => updateBannerItem(idx, { subtitle: e.target.value })} className="p-3 bg-white border border-slate-100 rounded-xl text-xs font-bold outline-none" placeholder="Secondary Label" />
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <select value={item.linkType || 'none'} onChange={e => updateBannerItem(idx, { linkType: e.target.value })} className="p-3 bg-white border border-slate-100 rounded-xl text-xs font-black uppercase outline-none">
                                                                <option value="none">Static</option>
                                                                <option value="url">External Link</option>
                                                                <option value="category">Category Node</option>
                                                                <option value="product">SKU Mapping</option>
                                                            </select>
                                                            <input value={item.linkValue || ''} onChange={e => updateBannerItem(idx, { linkValue: e.target.value })} className="p-3 bg-white border border-slate-100 rounded-xl text-xs font-bold outline-none" placeholder="Target Identifier / URL" />
                                                        </div>
                                                        {formData.bannerItems.length > 1 && (
                                                            <button onClick={() => removeBannerItem(idx)} className="absolute -top-2 -right-2 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-100 shadow-sm transition-all">
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {/* Additional display types (categories/products) would have similar refactored inputs here */}
                                    {formData.displayType !== 'banners' && (
                                        <div className="py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
                                            <Zap className="w-8 h-8 text-blue-500 mb-4" />
                                            <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest italic">Node Selection Logic</p>
                                            <p className="text-xs text-slate-400 mt-2 max-w-xs">Use the full ContentManager view to select categories and products for these advanced layouts.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-100 transition-all">Cancel</button>
                                <button onClick={handleSaveSection} className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">Deploy Changes</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ContentManager;
