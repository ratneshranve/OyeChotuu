import React, { useState, useMemo, useEffect } from 'react';
import {
    Banknote, Clock, CheckCircle2, XCircle, Search, Filter,
    ChevronRight, Building2, Truck, ArrowUpRight, CreditCard,
    MoreVertical, Download, Eye, CheckCircle, FileText,
    AlertCircle, RotateCw, Wallet, ChevronLeft, LayoutGrid,
    Landmark, ArrowDownLeft, ExternalLink, X, Loader2, Info,
    History, Zap, ShieldCheck, UserCircle2, ArrowRightCircle,
    Banknote as CashIcon, Smartphone, Share2, Sparkles, Activity,
    Landmark as BankIcon, ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminApi } from "../services/adminApi";
import { toast } from "sonner";
import Pagination from '@shared/components/ui/Pagination';

const WithdrawalRequests = () => {
    const [activeTab, setActiveTab] = useState('sellers');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [loading, setLoading] = useState(true);
    const [actionModal, setActionModal] = useState({ isOpen: false, type: null, request: null });

    const [sellerRequests, setSellerRequests] = useState([]);
    const [deliveryRequests, setDeliveryRequests] = useState([]);
    const [sellerPage, setSellerPage] = useState(1);
    const [deliveryPage, setDeliveryPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [sellerTotal, setSellerTotal] = useState(0);
    const [deliveryTotal, setDeliveryTotal] = useState(0);

    const fetchData = async (sellerPageNum = 1, deliveryPageNum = 1) => {
        try {
            setLoading(true);
            const [sellerRes, deliveryRes] = await Promise.all([
                adminApi.getSellerWithdrawals({ page: sellerPageNum, limit: pageSize }).catch(() => ({ data: { success: false, result: {} } })),
                adminApi.getDeliveryWithdrawals({ page: deliveryPageNum, limit: pageSize }).catch(() => ({ data: { success: false, result: {} } }))
            ]);

            if (sellerRes.data.success) {
                const payload = sellerRes.data.result || {};
                const items = Array.isArray(payload.items) ? payload.items : (sellerRes.data.results || []);
                setSellerRequests(items);
                setSellerTotal(typeof payload.total === 'number' ? payload.total : items.length);
                setSellerPage(typeof payload.page === 'number' ? payload.page : sellerPageNum);
            }
            if (deliveryRes.data.success) {
                const payload = deliveryRes.data.result || {};
                const items = Array.isArray(payload.items) ? payload.items : (deliveryRes.data.results || []);
                setDeliveryRequests(items);
                setDeliveryTotal(typeof payload.total === 'number' ? payload.total : items.length);
                setDeliveryPage(typeof payload.page === 'number' ? payload.page : deliveryPageNum);
            }
        } catch (error) { toast.error("Failed to hydrate settlement ledger"); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(sellerPage, deliveryPage); }, [pageSize]);

    const stats = useMemo(() => {
        const sData = Array.isArray(sellerRequests) ? sellerRequests : [];
        const dData = Array.isArray(deliveryRequests) ? deliveryRequests : [];
        return [
            { label: 'Pending Queue', value: sData.filter(r => r.status === 'Pending' || r.status === 'Processing').length + dData.filter(r => r.status === 'Pending' || r.status === 'Processing').length, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
            { label: 'Treasury Load', value: `₹${(Math.abs(sData.filter(r => r.status === 'Pending' || r.status === 'Processing').reduce((acc, r) => acc + (Number(r.amount) || 0), 0)) + Math.abs(dData.filter(r => r.status === 'Pending' || r.status === 'Processing').reduce((acc, r) => acc + (Number(r.amount) || 0), 0))).toLocaleString()}`, icon: Banknote, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Settled Today', value: sData.filter(r => r.status === 'Settled').length + dData.filter(r => r.status === 'Settled').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ];
    }, [sellerRequests, deliveryRequests]);

    const currentData = useMemo(() => {
        const data = activeTab === 'sellers' ? (sellerRequests || []) : (deliveryRequests || []);
        return data.filter(r => {
            const name = r.user?.shopName || r.user?.name || "";
            const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || r._id?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === 'all' || r.status?.toLowerCase() === filterStatus.toLowerCase();
            return matchesSearch && matchesStatus;
        });
    }, [activeTab, sellerRequests, deliveryRequests, searchTerm, filterStatus]);

    const confirmAction = async () => {
        try {
            setLoading(true);
            const status = actionModal.type === 'approve' ? 'Settled' : 'Failed';
            const res = await adminApi.updateWithdrawalStatus(actionModal.request._id, { status });
            if (res.data.success) {
                toast.success(`Treasury Protocol: ${status} successfully`);
                fetchData(sellerPage, deliveryPage);
                setActionModal({ isOpen: false, type: null, request: null });
            }
        } catch (error) { toast.error("Treasury synchronization failed"); }
        finally { setLoading(false); }
    };

    const totalCurrentPages = Math.ceil((activeTab === 'sellers' ? sellerTotal : deliveryTotal) / pageSize) || 1;
    const currentPageNum = activeTab === 'sellers' ? sellerPage : deliveryPage;

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <Landmark className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Treasury Settlements</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Merchant & Fleet Network Payout Orchestrator</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => fetchData(sellerPage, deliveryPage)} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RotateCw className={cn("w-5 h-5", loading && "animate-spin")} />
                            </button>
                            <button className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                                <Download className="w-4 h-4 text-orange-400" /> Export Ledger
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 pt-10 border-t border-slate-50">
                        {stats.map((stat, i) => (
                            <div key={i} className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 group hover:border-blue-200 transition-all relative overflow-hidden">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shadow-sm", stat.bg)}>
                                        <stat.icon className={cn("w-5 h-5", stat.color)} />
                                    </div>
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white rounded-lg border border-slate-100">
                                        <div className="w-1 h-1 rounded-full bg-blue-500 animate-pulse" />
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Live Ledger</span>
                                    </div>
                                </div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                <p className="text-2xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sub-Header & Tabs */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex p-1 bg-slate-100 rounded-xl w-fit">
                            <button onClick={() => setActiveTab('sellers')} className={cn("px-8 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'sellers' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}>Merchant Hub ({sellerTotal})</button>
                            <button onClick={() => setActiveTab('delivery')} className={cn("px-8 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'delivery' ? "bg-white text-purple-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}>Fleet Network ({deliveryTotal})</button>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 flex-1 max-w-2xl">
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none text-slate-600 cursor-pointer min-w-[160px]">
                                <option value="all">Global Status</option><option value="pending">Pending</option><option value="settled">Settled</option><option value="failed">Rejected</option>
                            </select>
                            <div className="relative group w-full flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Filter by entity name or settlement ID..." className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Settlement Matrix */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity Node</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Amount</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Treasury Target</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan={5} className="py-24 text-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Syncing Treasury Ledger</p></td></tr>
                                ) : currentData.length === 0 ? (
                                    <tr><td colSpan={5} className="py-24 text-center opacity-20"><Banknote className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No settlement requests found</p></td></tr>
                                ) : currentData.map((request) => (
                                    <tr key={request._id} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm group-hover:border-blue-200 transition-all">
                                                    <UserCircle2 className="w-7 h-7 text-slate-200" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-slate-900 tracking-tighter uppercase">{request.user?.shopName || request.user?.name || "Unknown Entity"}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">ID: #{request._id?.slice(-8)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-base font-black text-slate-900 tracking-tighter">₹{Math.abs(Number(request.amount)).toLocaleString()}</span>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Settlement Payload</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-2">
                                                    <BankIcon className="w-3.5 h-3.5 text-slate-400" />
                                                    <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{request.user?.bankDetails?.bankName || "No Bank Bound"}</span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <CreditCard className="w-3.5 h-3.5 text-slate-300" />
                                                    <span className="text-[10px] font-bold text-slate-400 tracking-tighter">**** {request.user?.bankDetails?.accountNumber?.slice(-4) || 'XXXX'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-center">
                                                <span className={cn(
                                                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
                                                    request.status === 'Settled' ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : 
                                                    request.status === 'Pending' ? "bg-orange-50 text-orange-600 border border-orange-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                                                )}>
                                                    <div className={cn("w-1 h-1 rounded-full", request.status === 'Settled' ? "bg-emerald-500" : request.status === 'Pending' ? "bg-orange-500 animate-pulse" : "bg-rose-500")} />
                                                    {request.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {request.status === 'Pending' && (
                                                    <button onClick={() => setActionModal({ isOpen: true, type: 'approve', request })} className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg active:scale-95 flex items-center gap-2">
                                                        <ShieldCheck className="w-3.5 h-3.5" /> Settle Payout
                                                    </button>
                                                )}
                                                <button className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                                    <ArrowRightCircle className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                <div className="flex justify-center mt-6">
                    <Pagination 
                        page={currentPageNum} totalPages={totalCurrentPages} total={activeTab === 'sellers' ? sellerTotal : deliveryTotal} pageSize={pageSize}
                        onPageChange={(p) => activeTab === 'sellers' ? fetchData(p, deliveryPage) : fetchData(sellerPage, p)}
                        onPageSizeChange={setPageSize} loading={loading}
                    />
                </div>

                {/* Treasury Insight */}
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
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">Treasury Integrity Protocol</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                All payouts are subject to identity verification and ledger synchronization. Ensure merchant bank bound identifiers are verified before protocol commitment.
                            </p>
                        </div>
                        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                            Audit Global Ledger <ArrowRightCircle className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Action Modal */}
            {actionModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 flex flex-col items-center text-center bg-slate-50/50 border-b border-slate-100">
                            <div className={cn("w-20 h-20 rounded-[2rem] flex items-center justify-center mb-6 shadow-xl", actionModal.type === 'approve' ? "bg-emerald-500 shadow-emerald-100 text-white" : "bg-rose-500 shadow-rose-100 text-white")}>
                                {actionModal.type === 'approve' ? <ShieldCheck className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
                            </div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Treasury Commitment</h3>
                            <p className="text-sm font-medium text-slate-600 mt-6 leading-relaxed px-4">
                                You are about to <span className={cn("font-black uppercase", actionModal.type === 'approve' ? "text-emerald-600" : "text-rose-600")}>{actionModal.type === 'approve' ? 'Verify & Settle' : 'Reject & Void'}</span> a payout request of <span className="font-black text-slate-900">₹{Math.abs(Number(actionModal.request.amount)).toLocaleString()}</span> for <span className="font-black text-slate-900 uppercase">{actionModal.request.user?.shopName || actionModal.request.user?.name}</span>.
                            </p>
                        </div>
                        <div className="p-8 flex gap-4 bg-white">
                            <button onClick={() => setActionModal({ isOpen: false, type: null, request: null })} className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
                            <button onClick={confirmAction} className={cn("flex-[2] py-4 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95", actionModal.type === 'approve' ? "bg-slate-900 shadow-slate-200" : "bg-rose-600 shadow-rose-100")}>
                                {actionModal.type === 'approve' ? 'Commit Settlement' : 'Reject Node'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WithdrawalRequests;
