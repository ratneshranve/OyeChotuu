import React, { useState, useMemo, useEffect } from 'react';
import { 
    Plus, Ticket, Search, Filter, Trash2, Pencil, CalendarDays, 
    Users, Banknote, Clock, CheckCircle2, X, Eye, RefreshCw,
    Loader2, MoreVertical, TrendingUp, Percent, Tag, AlertTriangle,
    Zap, Sparkles, ShieldCheck, ArrowRightCircle, History, Landmark,
    Smartphone, FileText, IndianRupee, Megaphone, Share2, Activity,
    Calendar, UserCheck, BarChart3, Copy, Scissors
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';

const CouponManagement = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [editingCoupon, setEditingCoupon] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isLoading, setIsLoading] = useState(false);
    const [coupons, setCoupons] = useState([]);

    const [formData, setFormData] = useState({
        code: '',
        title: '',
        couponType: 'generic',
        discountType: 'percentage',
        discountValue: '',
        minOrderValue: '',
        maxDiscount: '',
        usageLimit: '',
        perUserLimit: '1',
        validFrom: '',
        validTill: '',
        description: '',
    });

    const fetchCoupons = async () => {
        try {
            setIsLoading(true);
            const res = await adminApi.getCoupons({
                status: statusFilter === 'all' ? undefined : statusFilter,
                search: searchTerm || undefined,
            });
            if (res.data.success) {
                const list = res.data.result || res.data.results || [];
                setCoupons(list);
            }
        } catch (error) {
            toast.error('Failed to hydrate campaign ledger');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchCoupons(); }, [statusFilter, searchTerm]);

    const stats = useMemo(() => {
        const now = new Date();
        const active = coupons.filter(c => {
            const from = c.validFrom ? new Date(c.validFrom) : null;
            const till = c.validTill ? new Date(c.validTill) : null;
            return c.isActive && (!from || from <= now) && (!till || till >= now);
        });
        const expiringSoon = coupons.filter(c => {
            if (!c.validTill) return false;
            const till = new Date(c.validTill);
            const diffDays = (till - now) / (1000 * 60 * 60 * 24);
            return diffDays >= 0 && diffDays <= 7;
        });
        return [
            { label: 'Campaign Base', value: coupons.length, icon: Ticket, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Active Codes', value: active.length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Conversions', value: coupons.reduce((acc, c) => acc + (c.usedCount || 0), 0), icon: Zap, color: 'text-purple-600', bg: 'bg-purple-50' },
            { label: 'Critical Expiry', value: expiringSoon.length, icon: Clock, color: 'text-rose-600', bg: 'bg-rose-50' },
        ];
    }, [coupons]);

    const handleOpenModal = (coupon = null) => {
        if (coupon) {
            setEditingCoupon(coupon);
            setFormData({
                code: coupon.code || '',
                title: coupon.title || '',
                couponType: coupon.couponType || 'generic',
                discountType: coupon.discountType || 'percentage',
                discountValue: coupon.discountValue ?? '',
                minOrderValue: coupon.minOrderValue ?? '',
                maxDiscount: coupon.maxDiscount ?? '',
                usageLimit: coupon.usageLimit ?? '',
                perUserLimit: coupon.perUserLimit ?? '1',
                validFrom: coupon.validFrom ? coupon.validFrom.substring(0, 10) : '',
                validTill: coupon.validTill ? coupon.validTill.substring(0, 10) : '',
                description: coupon.description || '',
            });
        } else {
            setEditingCoupon(null);
            setFormData({
                code: '',
                title: '',
                couponType: 'generic',
                discountType: 'percentage',
                discountValue: '',
                minOrderValue: '',
                maxDiscount: '',
                usageLimit: '',
                perUserLimit: '1',
                validFrom: '',
                validTill: '',
                description: '',
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                discountValue: Number(formData.discountValue),
                minOrderValue: formData.minOrderValue ? Number(formData.minOrderValue) : 0,
                maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : undefined,
                usageLimit: formData.usageLimit ? Number(formData.usageLimit) : undefined,
                perUserLimit: formData.perUserLimit ? Number(formData.perUserLimit) : 1,
                validFrom: formData.validFrom,
                validTill: formData.validTill,
            };

            if (editingCoupon?._id) {
                await adminApi.updateCoupon(editingCoupon._id, payload);
                toast.success('Campaign protocol updated successfully');
            } else {
                await adminApi.createCoupon(payload);
                toast.success('New campaign initialized!');
            }
            setIsModalOpen(false);
            fetchCoupons();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Campaign synchronization failed');
        }
    };

    const handleDelete = async (id) => {
        try {
            await adminApi.deleteCoupon(id);
            toast.warning('Campaign node pruned');
            setDeleteTarget(null);
            fetchCoupons();
        } catch (error) {
            toast.error('Failed to prune campaign node');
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
                                <Ticket className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Campaign Hub</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Promo Codes & Incentive Governance</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={fetchCoupons} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                                <Plus className="w-4 h-4 text-orange-400" /> New Campaign
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-10 pt-10 border-t border-slate-50">
                        {stats.map((stat, i) => (
                            <div key={i} className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 group hover:border-blue-200 transition-all">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shadow-sm", stat.bg)}>
                                        <stat.icon className={cn("w-5 h-5", stat.color)} />
                                    </div>
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg border border-slate-100">
                                        <div className="w-1 h-1 rounded-full bg-blue-500 animate-pulse" />
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Live</span>
                                    </div>
                                </div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                <p className="text-2xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex flex-wrap items-center gap-4 flex-1">
                            <div className="relative group flex-1 max-w-md">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search codes or campaign titles..." className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all" />
                            </div>
                            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-6 py-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none text-slate-600 cursor-pointer">
                                <option value="all">Global Status</option><option value="active">Active</option><option value="inactive">Inactive</option>
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Displaying {coupons.length} Campaign Nodes</span>
                        </div>
                    </div>
                </div>

                {/* Campaign Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {isLoading ? (
                        <div className="col-span-full py-24 text-center bg-white rounded-[2.5rem] border border-slate-200">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Syncing Campaign Matrix</p>
                        </div>
                    ) : coupons.length === 0 ? (
                        <div className="col-span-full py-24 text-center bg-white rounded-[2.5rem] border border-slate-200 opacity-20">
                            <Scissors className="w-12 h-12 mx-auto mb-4" />
                            <p className="text-[10px] font-black uppercase tracking-widest">No active campaign nodes found</p>
                        </div>
                    ) : coupons.map((coupon) => (
                        <div key={coupon._id} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 group relative overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 transition-all">
                            {/* Decorative Cutout Edge */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-4 bg-slate-50 rounded-b-full border-x border-b border-slate-200" />
                            
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 bg-blue-50 rounded-xl">
                                            <Tag className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{coupon.title || 'UNNAMED CAMPAIGN'}</h4>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Type: {coupon.couponType}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5",
                                            coupon.isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                                        )}>
                                            <div className={cn("w-1 h-1 rounded-full", coupon.isActive ? "bg-emerald-500 animate-pulse" : "bg-rose-500")} />
                                            {coupon.isActive ? 'ACTIVE' : 'INACTIVE'}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 py-6 px-8 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 relative">
                                    <div className="flex-1">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">PROMO CODE</p>
                                        <p className="text-xl font-mono font-black text-slate-900 tracking-[0.2em]">{coupon.code}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-1">INCENTIVE</p>
                                        <p className="text-xl font-black text-slate-900">
                                            {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                                            <span className="text-[10px] ml-1 font-bold text-slate-400 uppercase">OFF</span>
                                        </p>
                                    </div>
                                    <button onClick={() => { navigator.clipboard.writeText(coupon.code); toast.info('Code copied to clipboard'); }} className="absolute -right-3 top-1/2 -translate-y-1/2 p-2 bg-white rounded-xl border border-slate-100 shadow-sm text-slate-400 hover:text-blue-600 transition-colors">
                                        <Copy className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-50/30 rounded-2xl border border-slate-100">
                                        <div className="flex items-center gap-2 mb-2">
                                            <BarChart3 className="w-3.5 h-3.5 text-purple-500" />
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">CONVERSION</span>
                                        </div>
                                        <p className="text-sm font-black text-slate-900">{coupon.usedCount || 0} <span className="text-[9px] font-bold text-slate-400">Uses</span></p>
                                        {coupon.usageLimit && (
                                            <div className="mt-2 w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-purple-500" style={{ width: `${Math.min((coupon.usedCount || 0) / coupon.usageLimit * 100, 100)}%` }} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4 bg-slate-50/30 rounded-2xl border border-slate-100">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Calendar className="w-3.5 h-3.5 text-blue-500" />
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">VALIDITY</span>
                                        </div>
                                        <p className="text-sm font-black text-slate-900 truncate">{coupon.validTill ? new Date(coupon.validTill).toLocaleDateString() : 'FOREVER'}</p>
                                        <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Exp Date</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                                    <button onClick={() => handleOpenModal(coupon)} className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">
                                        <Pencil className="w-3.5 h-3.5 text-orange-400" /> Reconfigure
                                    </button>
                                    <button onClick={() => setDeleteTarget(coupon)} className="p-3 bg-rose-50 text-rose-500 rounded-2xl hover:bg-rose-100 transition-all border border-rose-100">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Campaign Architecture Insight */}
                <div className="bg-slate-900 rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                        <Sparkles className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-orange-500/20 rounded-xl">
                                    <TrendingUp className="w-5 h-5 text-orange-400" />
                                </div>
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">Campaign Architecture</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Campaign codes are subject to global usage governance. Temporal bounds and conversion progress are tracked in real-time to maintain incentive integrity.
                            </p>
                        </div>
                        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                            Audit Performance Matrix <ArrowRightCircle className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Orchestration Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                                    <Megaphone className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Campaign Initialization</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Incentive Node Modulation Protocol</p>
                                </div>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Promo Code</label>
                                    <input type="text" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })} placeholder="E.g. WELCOME100" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-mono font-black text-blue-600 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all tracking-widest" required />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Campaign Title</label>
                                    <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="E.g. Festive Special" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Discount Type</label>
                                    <select value={formData.discountType} onChange={(e) => setFormData({ ...formData, discountType: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer">
                                        <option value="percentage">Percentage (%)</option><option value="flat">Flat Amount (₹)</option>
                                    </select>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Discount Value</label>
                                    <input type="number" value={formData.discountValue} onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })} placeholder={formData.discountType === 'percentage' ? 'E.g. 20' : 'E.g. 100'} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Min Order Value (₹)</label>
                                    <input type="number" value={formData.minOrderValue} onChange={(e) => setFormData({ ...formData, minOrderValue: e.target.value })} placeholder="0" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Max Discount (₹)</label>
                                    <input type="number" value={formData.maxDiscount} onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })} placeholder="No Limit" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Global Usage Limit</label>
                                    <input type="number" value={formData.usageLimit} onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })} placeholder="Unlimited" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Per User Limit</label>
                                    <input type="number" value={formData.perUserLimit} onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Valid From</label>
                                    <input type="date" value={formData.validFrom} onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase outline-none" />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Valid Till</label>
                                    <input type="date" value={formData.validTill} onChange={(e) => setFormData({ ...formData, validTill: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase outline-none" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Campaign Narrative</label>
                                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Strategic description for internal manifest..." className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-600 outline-none min-h-[100px] resize-none" />
                            </div>
                        </form>

                        <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                            <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
                            <button 
                                onClick={handleSubmit}
                                className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Commit Campaign
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 flex flex-col items-center text-center bg-slate-50/50 border-b border-slate-100">
                            <div className="w-20 h-20 rounded-[2rem] bg-rose-500 shadow-xl shadow-rose-100 text-white flex items-center justify-center mb-6">
                                <AlertTriangle className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Prune Campaign Node</h3>
                            <p className="text-sm font-medium text-slate-600 mt-6 leading-relaxed px-4">
                                You are about to permanently remove the campaign code <span className="font-black text-slate-900 font-mono">{deleteTarget.code}</span>. This action will manifest immediately in the engagement matrix.
                            </p>
                        </div>
                        <div className="p-8 flex gap-4 bg-white">
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
                            <button onClick={() => handleDelete(deleteTarget._id)} className="flex-[2] py-4 bg-rose-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-rose-100 hover:bg-rose-700 transition-all active:scale-95">
                                Delete Node
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CouponManagement;
