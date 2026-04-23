import React, { useState, useEffect } from 'react';
import {
    TrendingUp, DollarSign, Building2, Clock, CreditCard,
    ArrowUpRight, ArrowDownLeft, Wallet, Download, Filter,
    Search, ChevronRight, ArrowRight, History, PieChart,
    BarChart3, ArrowDownCircle, ArrowUpCircle, RotateCw, X,
    ChevronLeft, LayoutGrid, Info, Banknote, ShieldCheck,
    HandCoins, Activity, Landmark, ExternalLink, MoreVertical,
    FileText, CheckCircle2, AlertCircle, Loader2, Receipt
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { adminApi } from "../services/adminApi";
import { toast } from "sonner";

const AdminWallet = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [walletData, setWalletData] = useState({ stats: {}, transactions: {} });
    const [txnPage, setTxnPage] = useState(1);
    const [txnPageSize, setTxnPageSize] = useState(25);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('all'); 
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const fetchData = async (page = 1) => {
        try {
            setLoading(true);
            const [summaryRes, ledgerRes] = await Promise.all([
                adminApi.getFinanceSummary(),
                adminApi.getFinanceLedger({ page, limit: txnPageSize })
            ]);

            if (summaryRes.data.success || ledgerRes.data.success) {
                const summary = summaryRes.data.result || {};
                const ledger = ledgerRes.data.result || {};
                const mappedTransactions = (ledger.items || []).map((entry) => ({
                    id: entry.transactionId || entry.reference || entry._id,
                    type: entry.type || "UNKNOWN",
                    amount: entry.direction === "DEBIT" ? -Math.abs(entry.amount || 0) : Math.abs(entry.amount || 0),
                    status: entry.status || "COMPLETED",
                    sender: entry.direction === "DEBIT" ? (entry.actorType || "SYSTEM") : "SYSTEM",
                    recipient: entry.direction === "CREDIT" ? (entry.actorType || "SYSTEM") : "PLATFORM_WALLET",
                    date: entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : "-",
                    time: entry.createdAt ? new Date(entry.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-",
                    notes: entry.description || entry.type,
                    method: entry.paymentMode || "N/A",
                }));

                setWalletData({
                    stats: {
                        totalPlatformEarning: summary.totalPlatformEarning || 0,
                        totalAdminEarning: summary.totalAdminEarning || 0,
                        availableBalance: summary.availableBalance || 0,
                        systemFloat: summary.systemFloatCOD || 0,
                        sellerPendingPayouts: summary.sellerPendingPayouts || 0,
                        deliveryPendingPayouts: summary.deliveryPendingPayouts || 0,
                    },
                    transactions: {
                        items: mappedTransactions,
                        page: ledger.page || page,
                        limit: ledger.limit || txnPageSize,
                        total: ledger.total || mappedTransactions.length,
                        totalPages: ledger.totalPages || 1,
                    },
                });
                if (ledger && typeof ledger.page === "number") setTxnPage(ledger.page);
            }
        } catch (error) { toast.error("Failed to load finance data"); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(txnPage); }, [txnPage, txnPageSize]);

    const statsGrid = [
        { label: 'Platform Revenue', value: (walletData.stats?.totalPlatformEarning || 0), sub: 'Gross Merchandise Value', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Net Profit', value: (walletData.stats?.totalAdminEarning || 0), sub: 'Platform Commission', icon: DollarSign, color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Settlement Wallet', value: (walletData.stats?.availableBalance || 0), sub: 'Ready for payout', icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'System Float', value: (walletData.stats?.systemFloat || 0), sub: 'COD Cash in Transit', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
    ];

    const transactionsList = Array.isArray(walletData.transactions?.items) ? walletData.transactions.items : [];
    const txnTotal = walletData.transactions?.total || 0;
    const totalPages = walletData.transactions?.totalPages || 1;

    const filteredTransactions = transactionsList.filter(txn => {
        const matchesSearch = txn.id.toLowerCase().includes(searchTerm.toLowerCase()) || txn.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTab = activeTab === 'all' || (activeTab === 'earnings' && txn.amount > 0) || (activeTab === 'payouts' && txn.amount < 0);
        return matchesSearch && matchesTab;
    });

    const handleExport = async () => {
        try {
            setIsExporting(true);
            const res = await adminApi.exportFinanceStatement();
            const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
            const link = document.createElement("a");
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", `finance_statement_${new Date().toISOString().slice(0, 10)}.csv`);
            link.click();
            toast.success("Financial statement exported");
        } catch (error) { toast.error("Export failed"); }
        finally { setIsExporting(false); }
    };

    const handleProcessPayouts = async () => {
        try {
            setIsProcessing(true);
            const res = await adminApi.processFinancePayouts({ limit: 100, remarks: "Bulk automated payout" });
            if (res.data.success) {
                toast.success(`Processed ${res.data.result?.completed || 0} pending payouts`);
                fetchData(txnPage);
            }
        } catch (error) { toast.error("Payout processing failed"); }
        finally { setIsProcessing(false); }
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                                <Landmark className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Financial Treasury</h1>
                                <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">Platform Economics & Cash Logistics</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={handleExport} disabled={isExporting} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all shadow-sm">
                                {isExporting ? <RotateCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export Statement
                            </button>
                            <button onClick={handleProcessPayouts} disabled={isProcessing} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 shadow-lg shadow-slate-100 transition-all">
                                {isProcessing ? <RotateCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Bulk Payouts
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                        {statsGrid.map((stat, i) => (
                            <div key={i} className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all group">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={cn("p-2 rounded-lg", stat.bg)}>
                                        <stat.icon className={cn("w-4 h-4", stat.color)} />
                                    </div>
                                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-all" />
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                                <p className="text-xl font-bold text-slate-900 tracking-tight">₹{stat.value.toLocaleString()}</p>
                                <p className="text-[9px] font-medium text-slate-400 uppercase mt-1.5">{stat.sub}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Ledger & Filters */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="flex bg-slate-100 p-1 rounded-xl">
                                    {['all', 'earnings', 'payouts'].map((tab) => (
                                        <button 
                                            key={tab} onClick={() => setActiveTab(tab)}
                                            className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === tab ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>
                                <button onClick={() => fetchData(txnPage)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                    <RotateCw className={cn("w-4 h-4", loading && "animate-spin")} />
                                </button>
                            </div>
                            <div className="relative group flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder="Search Transaction ID or Type..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium w-full focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all" 
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Transaction Ledger</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Categorization</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Amount Context</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Audit</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
                                            <p className="text-sm font-medium text-slate-400">Fetching financial records...</p>
                                        </td>
                                    </tr>
                                ) : filteredTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">No ledger entries detected</td>
                                    </tr>
                                ) : filteredTransactions.map((txn) => (
                                    <tr key={txn.id} className="hover:bg-slate-50/50 transition-all group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "h-10 w-10 rounded-xl flex items-center justify-center border",
                                                    txn.amount > 0 ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"
                                                )}>
                                                    {txn.amount > 0 ? <ArrowDownCircle className="w-5 h-5 text-emerald-600" /> : <ArrowUpCircle className="w-5 h-5 text-rose-600" />}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">#{txn.id.slice(-10).toUpperCase()}</p>
                                                    <p className="text-xs font-bold text-slate-900 line-clamp-1">{txn.notes || 'System Entry'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-[10px] font-black text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full uppercase tracking-widest">{txn.type}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={cn("text-sm font-black tracking-tight", txn.amount > 0 ? "text-emerald-600" : "text-rose-600")}>
                                                {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount).toLocaleString()}
                                            </span>
                                            <p className="text-[9px] font-bold text-slate-300 uppercase mt-0.5">{txn.method}</p>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest border",
                                                txn.status === 'COMPLETED' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"
                                            )}>
                                                {txn.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                                <button onClick={() => setSelectedTransaction(txn)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                                    <Receipt className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">{txn.date} • {txn.time}</p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secure Ledger Protocol 2.0</span>
                            <div className="h-4 w-px bg-slate-200" />
                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Total: {txnTotal} TXNs</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button disabled={txnPage <= 1} onClick={() => setTxnPage(txnPage - 1)} className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm"><ChevronLeft className="w-4 h-4 text-slate-600" /></button>
                            <span className="text-xs font-bold text-slate-700 px-3">Page {txnPage} of {totalPages}</span>
                            <button disabled={txnPage >= totalPages} onClick={() => setTxnPage(txnPage + 1)} className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm"><ChevronRight className="w-4 h-4 text-slate-600" /></button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transaction Detail Modal */}
            {selectedTransaction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest">Transaction Intelligence</h2>
                            <button onClick={() => setSelectedTransaction(null)} className="p-2 hover:bg-slate-100 rounded-xl transition-all"><X className="w-5 h-5 text-slate-400" /></button>
                        </div>
                        <div className="p-8 space-y-8">
                            <div className="text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Settlement Value</p>
                                <h3 className={cn("text-4xl font-black tracking-tighter", selectedTransaction.amount > 0 ? "text-emerald-600" : "text-rose-600")}>
                                    {selectedTransaction.amount > 0 ? '+' : ''}₹{Math.abs(selectedTransaction.amount).toLocaleString()}
                                </h3>
                                <div className="mt-4 flex justify-center">
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                        selectedTransaction.status === 'COMPLETED' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"
                                    )}>
                                        {selectedTransaction.status}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 shadow-inner">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity</span>
                                        <span className="text-sm font-black text-slate-900">#{selectedTransaction.id.toUpperCase()}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Class</span>
                                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-tighter">{selectedTransaction.type}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gateway</span>
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck className="w-3 h-3 text-emerald-500" />
                                            <span className="text-sm font-bold text-slate-900">{selectedTransaction.method}</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Timestamp</span>
                                        <span className="text-xs font-bold text-slate-900">{selectedTransaction.date} • {selectedTransaction.time}</span>
                                    </div>
                                </div>

                                <div className="p-5 bg-slate-900 rounded-2xl text-white space-y-3 shadow-xl shadow-slate-200 relative overflow-hidden">
                                    <div className="flex items-center gap-3 pb-3 border-b border-white/10 relative z-10">
                                        <Landmark className="w-5 h-5 text-blue-400" />
                                        <p className="text-xs font-black uppercase tracking-widest">Platform Ledger Source</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 pt-1 relative z-10">
                                        <div>
                                            <p className="text-[8px] font-black text-white/40 uppercase tracking-widest mb-0.5">Origin Entity</p>
                                            <p className="text-xs font-bold font-mono tracking-wider">{selectedTransaction.sender}</p>
                                        </div>
                                        <div>
                                            <p className="text-[8px] font-black text-white/40 uppercase tracking-widest mb-0.5">Recipient Entity</p>
                                            <p className="text-xs font-bold font-mono tracking-wider">{selectedTransaction.recipient}</p>
                                        </div>
                                    </div>
                                    <Activity className="absolute -bottom-4 -right-4 h-24 w-24 text-white/5" />
                                </div>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                            <button className="flex-1 py-3 bg-white border border-slate-200 text-slate-900 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-all shadow-sm">Audit Trail</button>
                            <button className="p-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all"><ExternalLink className="w-5 h-5" /></button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminWallet;
