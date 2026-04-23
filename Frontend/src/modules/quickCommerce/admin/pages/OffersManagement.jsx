import React, { useEffect, useMemo, useState } from 'react';
import { 
    Plus, Sparkles, Tag, Timer, Trash2, Pencil, 
    ArrowUp, ArrowDown, ChevronRight, Share2, 
    Zap, Target, Palette, CheckCircle2, X, 
    Smartphone, Box, ListTree, Activity, ShieldCheck,
    Megaphone, RefreshCw, Loader2, ArrowRightCircle,
    Percent, Gift, ShoppingBag, Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';

const STYLE_OPTIONS = [
    { id: 'blue', label: 'Midnight Blue', className: 'bg-blue-600 shadow-blue-100', text: 'text-blue-600' },
    { id: 'green', label: 'Eco Green', className: 'bg-[#0c831f] shadow-emerald-100', text: 'text-emerald-600' },
    { id: 'orange', label: 'Flash Orange', className: 'bg-orange-500 shadow-orange-100', text: 'text-orange-600' },
];

const ICON_OPTIONS = [
    { id: 'sparkles', label: 'Sparkles', icon: Sparkles },
    { id: 'clock', label: 'Timer', icon: Timer },
    { id: 'tag', label: 'Tag', icon: Tag },
];

const OffersManagement = () => {
    const [offers, setOffers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingOffer, setEditingOffer] = useState(null);
    const [modalTab, setModalTab] = useState('identity'); // identity, style, associations

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        code: '',
        style: 'blue',
        icon: 'sparkles',
        appliesOnOrderNumber: 1,
        order: 0,
        status: 'active',
        categoryIds: [],
        productIds: [],
    });

    const loadMasterData = async () => {
        try {
            const [catRes, prodRes] = await Promise.all([
                adminApi.getCategories(),
                adminApi.getProducts({ limit: 100 }),
            ]);
            const catList = catRes.data.results || catRes.data.result || [];
            setCategories(Array.isArray(catList) ? catList.filter(c => c.type === 'category') : []);
            const rawResult = prodRes.data.result;
            const prodList = Array.isArray(prodRes.data.results) ? prodRes.data.results : Array.isArray(rawResult?.items) ? rawResult.items : Array.isArray(rawResult) ? rawResult : [];
            setProducts(prodList);
        } catch (e) { toast.error("Failed to hydrate catalog sources"); }
    };

    const loadOffers = async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.getOffers();
            const list = res.data.results || res.data.result || res.data;
            setOffers(Array.isArray(list) ? list : []);
        } catch (e) { toast.error("Failed to load offer matrix"); }
        finally { setIsLoading(false); }
    };

    useEffect(() => {
        loadMasterData();
        loadOffers();
    }, []);

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            code: '',
            style: 'blue',
            icon: 'sparkles',
            appliesOnOrderNumber: 1,
            order: offers.length,
            status: 'active',
            categoryIds: [],
            productIds: [],
        });
        setModalTab('identity');
    };

    const openCreateModal = () => {
        setEditingOffer(null);
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (offer) => {
        setEditingOffer(offer);
        setFormData({
            title: offer.title || '',
            description: offer.description || '',
            code: offer.code || '',
            style: offer.style || 'blue',
            icon: offer.icon || 'sparkles',
            appliesOnOrderNumber: offer.appliesOnOrderNumber || 1,
            order: typeof offer.order === 'number' ? offer.order : 0,
            status: offer.status || 'active',
            categoryIds: offer.categoryIds || [],
            productIds: offer.productIds || [],
        });
        setModalTab('identity');
        setIsModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return toast.warning("Offer title required");

        const payload = {
            ...formData,
            appliesOnOrderNumber: Number(formData.appliesOnOrderNumber) || 1,
            order: Number(formData.order) || 0,
        };

        try {
            if (editingOffer) {
                const res = await adminApi.updateOffer(editingOffer._id, payload);
                const updated = res.data.result || res.data.results || res.data;
                setOffers(prev => prev.map(o => (o._id === editingOffer._id ? updated : o)));
                toast.success('Offer protocol reconfigured');
            } else {
                const res = await adminApi.createOffer(payload);
                const created = res.data.result || res.data.results || res.data;
                setOffers(prev => [...prev, created]);
                toast.success('New offer node established');
            }
            setIsModalOpen(false);
        } catch (e) { toast.error("Protocol commitment failed"); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Prune this offer node?')) return;
        try {
            await adminApi.deleteOffer(id);
            setOffers(prev => prev.filter(o => o._id !== id));
            toast.success('Offer node pruned');
        } catch (e) { toast.error("Pruning protocol failed"); }
    };

    const handleReorder = async (direction, offer) => {
        const index = offers.findIndex(o => o._id === offer._id);
        if (index < 0) return;
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= offers.length) return;
        const copy = [...offers];
        const [removed] = copy.splice(index, 1);
        copy.splice(newIndex, 0, removed);
        const items = copy.map((o, idx) => ({ id: o._id, order: idx }));
        try {
            await adminApi.reorderOffers(items);
            setOffers(copy.map((o, idx) => ({ ...o, order: idx })));
        } catch (e) { toast.error("Sequencing protocol failed"); }
    };

    const categoryMap = useMemo(() => {
        const map = {};
        categories.forEach(c => map[c._id] = c);
        return map;
    }, [categories]);

    const productMap = useMemo(() => {
        const map = {};
        products.forEach(p => map[p._id] = p);
        return map;
    }, [products]);

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <Gift className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Offer Matrix</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Dynamic Incentives & Engagement Node Orchestrator</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={loadOffers} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <button onClick={openCreateModal} className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                                <Plus className="w-4 h-4 text-orange-400" /> New Offer Node
                            </button>
                        </div>
                    </div>
                </div>

                {/* Offer Nodes Grid */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Visual Asset</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Incentive Identity</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Matrix</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {isLoading ? (
                                    <tr><td colSpan={5} className="py-24 text-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Syncing Incentive Ledger</p></td></tr>
                                ) : offers.length === 0 ? (
                                    <tr><td colSpan={5} className="py-24 text-center opacity-20"><Gift className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No active incentive nodes</p></td></tr>
                                ) : offers.map((offer, idx) => {
                                    const styleMeta = STYLE_OPTIONS.find(s => s.id === offer.style) || STYLE_OPTIONS[0];
                                    const iconMeta = ICON_OPTIONS.find(i => i.id === offer.icon) || ICON_OPTIONS[0];
                                    const IconComp = iconMeta.icon;
                                    return (
                                        <tr key={offer._id} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className={cn(
                                                    "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform",
                                                    styleMeta.className
                                                )}>
                                                    <IconComp className="w-7 h-7" />
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-slate-900 tracking-tighter uppercase">{offer.title}</span>
                                                    <div className="flex items-center gap-3 mt-1.5">
                                                        <span className="text-[10px] font-mono font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">{offer.code || 'NO-CODE'}</span>
                                                        <div className="h-3 w-px bg-slate-200" />
                                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Order: #{idx + 1}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="flex flex-wrap gap-1">
                                                        {(offer.categoryIds || []).slice(0, 2).map(id => (
                                                            <span key={id} className="px-2 py-0.5 bg-slate-100 rounded-md text-[8px] font-black text-slate-500 uppercase">{categoryMap[id]?.name}</span>
                                                        ))}
                                                        {(offer.categoryIds || []).length > 2 && <span className="text-[8px] font-black text-slate-400">+{offer.categoryIds.length - 2}</span>}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Box className="w-3 h-3 text-slate-300" />
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{(offer.productIds || []).length} Associated Products</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex justify-center">
                                                    <span className={cn(
                                                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
                                                        offer.status === 'active' ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                                                    )}>
                                                        <div className={cn("w-1 h-1 rounded-full", offer.status === 'active' ? "bg-emerald-500 animate-pulse" : "bg-rose-500")} />
                                                        {offer.status}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="flex items-center gap-1 mr-2 px-2 py-1 bg-slate-50 rounded-xl">
                                                        <button disabled={idx === 0} onClick={() => handleReorder("up", offer)} className="p-2 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-colors"><ArrowUp className="w-4 h-4" /></button>
                                                        <button disabled={idx === offers.length - 1} onClick={() => handleReorder("down", offer)} className="p-2 text-slate-400 hover:text-blue-600 disabled:opacity-30 transition-colors"><ArrowDown className="w-4 h-4" /></button>
                                                    </div>
                                                    <button onClick={() => openEditModal(offer)} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(offer._id)} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:border-rose-100 rounded-xl transition-all shadow-sm">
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

                {/* Incentive Insight */}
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
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">Conversion Protocol</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Offer nodes are strategically sequenced to maximize user engagement. Direct taxonomy binding ensures high-relevance incentive distribution across all user segments.
                            </p>
                        </div>
                        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                            Audit Performance <ArrowRightCircle className="w-4 h-4" />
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
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Incentive Orchestration</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Engagement Node Modulation Protocol</p>
                                </div>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>

                        <div className="flex h-[600px]">
                            {/* Sidebar Tabs */}
                            <div className="w-64 border-r border-slate-100 bg-slate-50/30 p-6 space-y-2">
                                {[
                                    { id: 'identity', label: 'Identity Node', icon: Tag },
                                    { id: 'style', label: 'Visual Style', icon: Palette },
                                    { id: 'associations', label: 'Target Matrix', icon: Target },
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
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 text-center">Live Mockup</p>
                                    <div className={cn(
                                        "w-full p-4 rounded-2xl flex flex-col items-center text-center text-white",
                                        STYLE_OPTIONS.find(s => s.id === formData.style)?.className || STYLE_OPTIONS[0].className
                                    )}>
                                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2">
                                            {React.createElement(ICON_OPTIONS.find(i => i.id === formData.icon)?.icon || Sparkles, { className: "w-5 h-5" })}
                                        </div>
                                        <p className="text-[10px] font-black uppercase tracking-tight truncate w-full">{formData.title || 'Incentive Title'}</p>
                                        <p className="text-[8px] font-mono font-black mt-1 bg-white/20 px-2 py-0.5 rounded uppercase">{formData.code || 'WELCOME60'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 p-10 overflow-y-auto space-y-8">
                                {modalTab === 'identity' && (
                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Incentive Identity Title</label>
                                            <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="E.g. 60% OFF ON FIRST ORDER" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all uppercase tracking-tight" />
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Strategic Description</label>
                                            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Short copy for engagement manifest..." className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-600 outline-none min-h-[100px] resize-none" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Incentive Code</label>
                                                <input type="text" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })} placeholder="WELCOME60" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-mono font-black text-blue-600 outline-none tracking-widest uppercase" />
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Applies on Order #</label>
                                                <input type="number" min={1} value={formData.appliesOnOrderNumber} onChange={(e) => setFormData({ ...formData, appliesOnOrderNumber: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-8 pt-4">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sequence Order</label>
                                                <input type="number" value={formData.order} onChange={(e) => setFormData({ ...formData, order: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Node Status</label>
                                                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                    <option value="active">ACTIVE</option><option value="inactive">INACTIVE</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'style' && (
                                    <div className="space-y-10">
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Palette className="w-4 h-4 text-orange-500" /> Atmospheric Palette</label>
                                            <div className="grid grid-cols-3 gap-4">
                                                {STYLE_OPTIONS.map(opt => (
                                                    <button key={opt.id} type="button" onClick={() => setFormData({ ...formData, style: opt.id })} className={cn("p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3", formData.style === opt.id ? "border-slate-900 bg-slate-50 shadow-xl" : "border-transparent bg-white hover:border-slate-100")}>
                                                        <div className={cn("w-12 h-12 rounded-2xl shadow-lg", opt.className)} />
                                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">{opt.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Sparkles className="w-4 h-4 text-purple-500" /> Identity Iconography</label>
                                            <div className="grid grid-cols-3 gap-4">
                                                {ICON_OPTIONS.map(opt => {
                                                    const Icon = opt.icon;
                                                    return (
                                                        <button key={opt.id} type="button" onClick={() => setFormData({ ...formData, icon: opt.id })} className={cn("p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3", formData.icon === opt.id ? "border-slate-900 bg-slate-50 shadow-xl" : "border-transparent bg-white hover:border-slate-100")}>
                                                            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg">
                                                                <Icon className="w-6 h-6" />
                                                            </div>
                                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">{opt.label}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'associations' && (
                                    <div className="space-y-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ListTree className="w-4 h-4 text-blue-500" /> Taxonomy Matrix</label>
                                            <div className="flex flex-wrap gap-2 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 max-h-[160px] overflow-y-auto">
                                                {categories.map(c => {
                                                    const sel = formData.categoryIds.includes(c._id);
                                                    return (
                                                        <button key={c._id} type="button" onClick={() => setFormData(prev => ({ ...prev, categoryIds: sel ? prev.categoryIds.filter(id => id !== c._id) : [...prev.categoryIds, c._id] }))} className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", sel ? "bg-slate-900 text-white shadow-lg shadow-slate-200" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50")}>{c.name}</button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Box className="w-4 h-4 text-emerald-500" /> Entity Binding</label>
                                            <div className="flex flex-wrap gap-2 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 max-h-[240px] overflow-y-auto">
                                                {products.map(p => {
                                                    const sel = formData.productIds.includes(p._id);
                                                    return (
                                                        <button key={p._id} type="button" onClick={() => setFormData(prev => ({ ...prev, productIds: sel ? prev.productIds.filter(id => id !== p._id) : [...prev.productIds, p._id] }))} className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", sel ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50")}>{p.name}</button>
                                                    );
                                                })}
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

export default OffersManagement;
