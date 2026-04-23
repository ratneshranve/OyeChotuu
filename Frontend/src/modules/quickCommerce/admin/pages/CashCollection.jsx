import React, { useState, useMemo, useEffect } from 'react';
import Pagination from '@shared/components/ui/Pagination';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';
import {
    CircleDollarSign, Search, Truck, Clock, CheckCircle2,
    AlertTriangle, History, Download, Eye, Wallet, Bell,
    ArrowDownLeft, FileText, Percent, RotateCw, X, Landmark,
    ArrowUpRight, ExternalLink, ShieldCheck, ChevronRight,
    ChevronLeft, Loader2, Info, MessageCircle, MoreVertical,
    Activity, TrendingUp, HandCoins, Zap, Sparkles, UserCircle2,
    Landmark as BankIcon, IndianRupee, ArrowRightCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const CashCollection = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('live_balances'); 
    const [selectedRider, setSelectedRider] = useState(null);
    const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
    const [settlementData, setSettlementData] = useState({ rider: null, amount: 0 });
    const [isProcessing, setIsProcessing] = useState(false);

    const [ridersCashData, setRidersCashData] = useState([]);
    const [historyData, setHistoryData] = useState([]);
    const [riderDetails, setRiderDetails] = useState([]);
    const [ridersPage, setRidersPage] = useState(1);
    const [historyPage, setHistoryPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [ridersTotal, setRidersTotal] = useState(0);
    const [historyTotal, setHistoryTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const fetchData = async (cashPage = 1, histPage = 1) => {
        try {
            setLoading(true);
            const [cashRes, historyRes] = await Promise.all([
                adminApi.getDeliveryCashBalances({ page: cashPage, limit: pageSize }),
                adminApi.getCashSettlementHistory({ page: histPage, limit: pageSize })
            ]);

            if (cashRes.data.success) {
                const payload = cashRes.data.result || {};
                const riders = Array.isArray(payload.items) ? payload.items : (payload.riders || []);
                setRidersCashData(riders);
                setRidersTotal(typeof payload.total === 'number' ? payload.total : riders.length);
                setRidersPage(typeof payload.page === 'number' ? payload.page : cashPage);
            }
            if (historyRes.data.success) {
                const payload = historyRes.data.result || {};
                const history = Array.isArray(payload.items) ? payload.items : (historyRes.data.results || historyRes.data.result || []);
                setHistoryData(Array.isArray(history) ? history : []);
                setHistoryTotal(typeof payload.total === 'number' ? payload.total : history.length);
                setHistoryPage(typeof payload.page === 'number' ? payload.page : histPage);
            }
        } catch (error) {
            toast.error("Failed to synchronize settlement ledger");
        } finally {
            setLoading(false);
        }
    };

    const fetchRidersPage = (page) => fetchData(page, historyPage);
    const fetchHistoryPage = (page) => fetchData(ridersPage, page);

    useEffect(() => { fetchData(ridersPage, historyPage); }, [pageSize]);

    const stats = {
        totalInHand: (ridersCashData || []).reduce((acc, r) => acc + (r.currentCash || 0), 0),
        overLimitCount: (ridersCashData || []).filter(r => (r.currentCash || 0) >= (r.limit || 5000)).length,
        todaySettled: (historyData || []).filter(h => {
            const today = new Date().toLocaleDateString();
            return new Date(h.date).toLocaleDateString() === today;
        }).reduce((acc, h) => acc + (h.amount || 0), 0),
        avgBalance: (ridersCashData || []).length ? (ridersCashData || []).reduce((acc, r) => acc + (r.currentCash || 0), 0) / ridersCashData.length : 0
    };

    const filteredRiders = (ridersCashData || []).filter(r =>
        (r.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.id || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredHistory = (historyData || []).filter(h =>
        (h.rider || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (h.id || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSettlement = (rider) => {
        setSettlementData({ rider, amount: rider.currentCash });
        setIsSettleModalOpen(true);
    };

    const confirmSettlement = async () => {
        try {
            setIsProcessing(true);
            const response = await adminApi.settleRiderCash({
                riderId: settlementData.rider.id,
                amount: Number(settlementData.amount),
                method: 'Cash submission'
            });

            if (response.data.success) {
                toast.success(`Settlement of ₹${settlementData.amount} for ${settlementData.rider.name} processed successfully.`);
                fetchData(ridersPage, historyPage);
                setIsSettleModalOpen(false);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Settlement protocol failed");
        } finally {
            setIsProcessing(false);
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
                                <HandCoins className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Settlement Pipeline</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Physical Cash Collection & Treasury Recovery</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => fetchData()} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RotateCw className={cn("w-5 h-5", loading && "animate-spin")} />
                            </button>
                            <button className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                                <Download className="w-4 h-4 text-orange-400" /> Export Ledger
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 pt-10 border-t border-slate-50">
                        {[
                            { label: 'Unsettled Cash', value: `₹${stats.totalInHand.toLocaleString()}`, icon: Wallet, color: 'text-orange-600', bg: 'bg-orange-50' },
                            { label: 'Over Limit', value: stats.overLimitCount, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' },
                            { label: 'Today Recovered', value: `₹${stats.todaySettled.toLocaleString()}`, icon: BankIcon, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                            { label: 'Avg Rider Balance', value: `₹${Math.round(stats.avgBalance).toLocaleString()}`, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
                        ].map((stat, i) => (
                            <div key={i} className="flex items-center gap-4">
                                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm", stat.bg)}>
                                    <stat.icon className={cn("w-6 h-6", stat.color)} />
                                </div>
                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                                    <p className="text-lg font-black text-slate-900 tracking-tighter">{stat.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sub-Header & Filters */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex p-1 bg-slate-100 rounded-xl w-fit">
                            <button onClick={() => setActiveTab('live_balances')} className={cn("px-8 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'live_balances' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}>Live Balances</button>
                            <button onClick={() => setActiveTab('history')} className={cn("px-8 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'history' ? "bg-white text-purple-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}>Settlement History</button>
                        </div>
                        <div className="flex items-center gap-4 flex-1 max-w-xl">
                            <div className="relative group w-full">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                                <input 
                                    type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Filter by rider name or collection ID..."
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Table */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    {activeTab === 'live_balances' ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rider Identity</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">In-Hand Cash</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Risk Threshold</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {loading ? (
                                        <tr><td colSpan={5} className="py-24 text-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /></td></tr>
                                    ) : filteredRiders.length === 0 ? (
                                        <tr><td colSpan={5} className="py-24 text-center opacity-20"><HandCoins className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No pending collections</p></td></tr>
                                    ) : filteredRiders.map((rider) => {
                                        const percentage = Math.min((rider.currentCash / (rider.limit || 5000)) * 100, 100);
                                        const isOver = rider.currentCash >= (rider.limit || 5000);
                                        return (
                                            <tr key={rider.id} className="group hover:bg-slate-50/50 transition-colors">
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm group-hover:border-blue-200 transition-all">
                                                            <UserCircle2 className="w-7 h-7 text-slate-200" />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-black text-slate-900 tracking-tighter uppercase">{rider.name}</span>
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ID: #{rider.id.slice(-6)}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex flex-col">
                                                        <span className={cn("text-base font-black tracking-tighter", isOver ? "text-rose-600" : "text-slate-900")}>₹{rider.currentCash.toLocaleString()}</span>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Pending Submission</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="w-48">
                                                        <div className="flex items-center justify-between mb-1.5">
                                                            <span className="text-[9px] font-black text-slate-400 uppercase">Limit: ₹{rider.limit || 5000}</span>
                                                            <span className={cn("text-[9px] font-black", isOver ? "text-rose-600" : "text-blue-600")}>{Math.round(percentage)}%</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                            <div className={cn("h-full transition-all", isOver ? "bg-rose-500" : "bg-blue-500")} style={{ width: `${percentage}%` }} />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex justify-center">
                                                        <span className={cn(
                                                            "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
                                                            isOver ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                        )}>
                                                            <div className={cn("w-1 h-1 rounded-full", isOver ? "bg-rose-500 animate-pulse" : "bg-emerald-500")} />
                                                            {isOver ? 'Over Limit' : 'Safe'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => handleSettlement(rider)} className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg active:scale-95 flex items-center gap-2">
                                                            <Landmark className="w-3.5 h-3.5" /> Settle Cash
                                                        </button>
                                                        <button className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                                            <ArrowRightCircle className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol ID</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rider Identity</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Recovery Amount</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Settlement Method</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {filteredHistory.map((item) => (
                                        <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">#{item.id.slice(-8)}</span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-slate-900 tracking-tighter uppercase">{item.rider}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Verified Recovery</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className="text-sm font-black text-emerald-600 tracking-tighter">₹{item.amount.toLocaleString()}</span>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[9px] font-black uppercase tracking-widest">Physical Submission</span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{new Date(item.date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                <div className="flex justify-center mt-6">
                    <Pagination 
                        page={activeTab === 'live_balances' ? ridersPage : historyPage}
                        totalPages={Math.ceil((activeTab === 'live_balances' ? ridersTotal : historyTotal) / pageSize) || 1}
                        total={activeTab === 'live_balances' ? ridersTotal : historyTotal}
                        pageSize={pageSize}
                        onPageChange={activeTab === 'live_balances' ? fetchRidersPage : fetchHistoryPage}
                        onPageSizeChange={setPageSize}
                        loading={loading}
                    />
                </div>
            </div>

            {/* Settlement Modal */}
            {isSettleModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                                    <Landmark className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Recovery Protocol</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Treasury Cash Settlement Interface</p>
                                </div>
                            </div>
                            <button onClick={() => setIsSettleModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>
                        
                        <div className="p-10 space-y-8">
                            <div className="flex flex-col items-center text-center p-8 bg-blue-50/50 rounded-[2rem] border border-blue-100">
                                <div className="w-16 h-16 rounded-2xl bg-white border border-blue-100 flex items-center justify-center mb-4 shadow-sm">
                                    <HandCoins className="w-8 h-8 text-blue-600" />
                                </div>
                                <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">{settlementData.rider?.name}</h4>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Pending Recovery Amount</p>
                                <p className="text-3xl font-black text-blue-600 tracking-tighter mt-4">₹{settlementData.rider?.currentCash.toLocaleString()}</p>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Verified Submission Amount (₹)</label>
                                <div className="relative">
                                    <input 
                                        type="number" value={settlementData.amount}
                                        onChange={(e) => setSettlementData({ ...settlementData, amount: e.target.value })}
                                        className="w-full p-6 bg-slate-50 border border-slate-100 rounded-[2rem] text-2xl font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all text-center"
                                        placeholder="0.00"
                                    />
                                    <IndianRupee className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button onClick={() => setIsSettleModalOpen(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
                                <button 
                                    onClick={confirmSettlement} disabled={isProcessing}
                                    className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                                    {isProcessing ? 'Syncing...' : 'Verify & Settle'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CashCollection;
