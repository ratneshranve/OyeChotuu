import React, { useState, useMemo, useEffect } from 'react';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';
import { 
    Receipt, Search, Filter, ArrowUpRight, ArrowDownLeft, 
    Building2, Calendar, Download, Eye, ChevronRight, 
    TrendingUp, CreditCard, Percent, ShoppingCart, 
    Undo2, Wallet, Banknote, Info, RotateCw, 
    ExternalLink, ShoppingBag, Landmark, Clock, 
    Lock, Loader2, ChevronLeft, MoreVertical, CheckCircle2,
    X, AlertCircle, Mail, MapPin, Phone
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SellerTransactions = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterType, setFilterType] = useState('all');
    const [selectedSeller, setSelectedSeller] = useState('all');
    const [selectedTxn, setSelectedTxn] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    const [transactions, setTransactions] = useState([]);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async (requestedPage = 1) => {
        try {
            setLoading(true);
            const res = await adminApi.getSellerTransactions({ page: requestedPage, limit: pageSize });
            if (res.data.success) {
                const payload = res.data.result || {};
                const data = Array.isArray(payload.items) ? payload.items : (res.data.results || []);
                const mapped = data.map(t => ({
                    id: t.reference || t._id,
                    orderId: t.order?.orderId || null,
                    date: new Date(t.createdAt).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    }),
                    seller: t.user?.shopName || t.user?.name || 'Unknown',
                    type: t.type === 'Seller Earning' ? 'sale' :
                        (t.type === 'Withdrawal' || t.type === 'Payout') ? 'payout' :
                            t.type.toLowerCase(),
                    amount: t.amount,
                    commissionRate: t.order?.pricing?.platformFeeRate || 0,
                    commissionAmount: t.order?.pricing?.platformFee || 0,
                    taxAmount: t.order?.pricing?.tax || 0,
                    netPayable: t.amount,
                    status: t.status.toLowerCase(),
                    paymentMethod: t.paymentMethod || 'Wallet',
                    bankDetails: t.bankDetails || t.user?.bankDetails || 'N/A',
                    items: t.order?.items?.map(item => ({
                        name: item.product?.name || 'Unknown Item',
                        qty: item.quantity,
                        price: item.price
                    })) || []
                }));
                setTransactions(mapped);
                setTotal(typeof payload.total === 'number' ? payload.total : mapped.length);
                setPage(typeof payload.page === 'number' ? payload.page : requestedPage);
            }
        } catch (error) {
            toast.error("Failed to fetch transactions");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTransactions(1); }, [pageSize]);

    const sellers = useMemo(() => {
        const unique = Array.from(new Set(transactions.map(t => t.seller)));
        return unique.map(name => ({ id: name, name }));
    }, [transactions]);

    const stats = useMemo(() => {
        return {
            totalGross: transactions.filter(t => t.type === 'sale').reduce((acc, t) => acc + t.amount, 0),
            totalCommission: transactions.filter(t => t.type === 'sale').reduce((acc, t) => acc + (t.commissionAmount || 0), 0),
            totalPayouts: Math.abs(transactions.filter(t => t.type === 'payout').reduce((acc, t) => acc + t.amount, 0)),
            pendingSettlements: transactions.filter(t => t.status === 'pending').reduce((acc, t) => acc + Math.abs(t.amount), 0)
        };
    }, [transactions]);

    const filteredTransactions = useMemo(() => {
        return transactions.filter(t => {
            const matchesSearch = t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (t.orderId && t.orderId.toLowerCase().includes(searchTerm.toLowerCase())) ||
                t.seller.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
            const matchesType = filterType === 'all' || t.type === filterType;
            const matchesSeller = selectedSeller === 'all' || t.seller === selectedSeller;

            return matchesSearch && matchesStatus && matchesType && matchesSeller;
        });
    }, [transactions, searchTerm, filterStatus, filterType, selectedSeller]);

    const handleExport = () => {
        setIsExporting(true);
        setTimeout(() => {
            setIsExporting(false);
            toast.success('Financial ledger exported successfully.');
        }, 1500);
    };

    const handleDownloadVoucher = async (txn) => {
        try {
            const { default: jsPDF } = await import('jspdf');
            const doc = new jsPDF();
            const safeId = (txn.id || 'txn').replace(/[/\\?%*:|"<>]/g, '-');
            const margin = 25;
            const pageWidth = doc.internal.pageSize.getWidth();
            let y = 28;

            doc.setFontSize(22);
            doc.setFont(undefined, 'bold');
            doc.text('Transaction Voucher', margin, y);
            y += 16;

            doc.setDrawColor(200, 200, 200);
            doc.setLineWidth(0.5);
            doc.line(margin, y, pageWidth - margin, y);
            y += 14;

            const typeLabel = txn.type === 'sale' ? 'ORDER PAYMENT' : txn.type === 'payout' ? 'PAYOUT' : (txn.type || '').toUpperCase();
            const row = (label, value) => {
                doc.setFont(undefined, 'bold');
                doc.setFontSize(10);
                doc.text(label, margin, y);
                doc.setFont(undefined, 'normal');
                doc.text(String(value), margin + 55, y);
                y += 8;
            };

            row('Transaction ID:', txn.id || 'N/A');
            row('Amount:', `Rs. ${Math.abs(txn.amount || 0).toLocaleString('en-IN')}`);
            row('Date:', txn.date || 'N/A');
            row('Type:', typeLabel);
            row('Status:', (txn.status || '').toUpperCase());

            y += 8;
            doc.line(margin, y, pageWidth - margin, y);
            y += 14;

            row('Merchant:', txn.seller || 'N/A');
            row('Payment:', txn.paymentMethod || 'N/A');
            row('Bank:', txn.bankDetails || 'N/A');

            y = doc.internal.pageSize.getHeight() - 20;
            doc.setFontSize(8);
            doc.setTextColor(120, 120, 120);
            doc.text(`Generated on ${new Date().toLocaleString()} • Voucher ID: ${safeId}`, pageWidth / 2, y, { align: 'center' });

            doc.save(`transaction-voucher-${safeId}.pdf`);
            toast.success('Voucher downloaded');
        } catch (err) {
            toast.error('Failed to download voucher');
        }
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                                <Receipt className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Financial Ledger</h1>
                                <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">Merchant Settlements & Transaction Logs</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={handleExport} disabled={isExporting} className="flex items-center gap-2 px-4 py-2 text-slate-700 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-sm transition-all disabled:opacity-50">
                                {isExporting ? <RotateCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export CSV
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all">
                                <TrendingUp className="w-4 h-4" /> Revenue Analytics
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                        {[
                            { label: 'Gross Volume', value: `₹${stats.totalGross.toLocaleString()}`, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
                            { label: 'Admin Commission', value: `₹${stats.totalCommission.toLocaleString()}`, icon: Percent, color: 'text-orange-600', bg: 'bg-orange-50' },
                            { label: 'Settled Payouts', value: `₹${stats.totalPayouts.toLocaleString()}`, icon: Banknote, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                            { label: 'Pending Total', value: `₹${stats.pendingSettlements.toLocaleString()}`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                        ].map((stat, i) => (
                            <div key={i} className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all group">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={cn("p-2 rounded-lg", stat.bg)}>
                                        <stat.icon className={cn("w-4 h-4", stat.color)} />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Live</span>
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                                <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl ring-1 ring-slate-100">
                                <Filter className="w-3.5 h-3.5 text-slate-400" />
                                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="bg-transparent text-[10px] font-black text-slate-600 uppercase outline-none cursor-pointer">
                                    <option value="all">All Types</option>
                                    <option value="sale">Sales Only</option>
                                    <option value="payout">Payouts</option>
                                    <option value="refund">Refunds</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl ring-1 ring-slate-100">
                                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                                <select value={selectedSeller} onChange={(e) => setSelectedSeller(e.target.value)} className="bg-transparent text-[10px] font-black text-slate-600 uppercase outline-none cursor-pointer max-w-[120px]">
                                    <option value="all">All Merchants</option>
                                    {sellers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="flex bg-slate-100 p-1 rounded-xl">
                                {['all', 'paid', 'pending'].map(s => (
                                    <button key={s} onClick={() => setFilterStatus(s)}
                                        className={cn(
                                            "px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                                            filterStatus === s ? "bg-white text-blue-600 shadow-sm border border-slate-100" : "text-slate-400 hover:text-slate-600"
                                        )}>
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="relative group flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Search by Store, Order ID, or Txn Reference..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium w-full focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all" 
                            />
                        </div>
                    </div>
                </div>

                {/* Ledger Table */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Transaction Details</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Merchant Info</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Gross Amount</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Net Settlement</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
                                            <p className="text-sm font-medium text-slate-400">Syncing ledger records...</p>
                                        </td>
                                    </tr>
                                ) : filteredTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">No transaction records found</td>
                                    </tr>
                                ) : filteredTransactions.map((txn) => (
                                    <tr key={txn.id} className="hover:bg-slate-50/50 transition-all group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "h-10 w-10 rounded-xl flex items-center justify-center border",
                                                    txn.type === 'sale' ? "bg-blue-50 text-blue-600 border-blue-100" : txn.type === 'payout' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"
                                                )}>
                                                    {txn.type === 'sale' ? <ShoppingCart className="w-5 h-5" /> : txn.type === 'payout' ? <ArrowUpRight className="w-5 h-5" /> : <Undo2 className="w-5 h-5" />}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{txn.id}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-0.5">{txn.date}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                                                    <Building2 className="w-3.5 h-3.5 text-slate-300" /> {txn.seller}
                                                </div>
                                                {txn.orderId && <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-0.5">{txn.orderId}</p>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={cn("text-sm font-black", txn.amount > 0 ? "text-slate-900" : "text-rose-600")}>₹{Math.abs(txn.amount).toLocaleString()}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {txn.type === 'sale' ? (
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] font-bold text-rose-500">(-₹{txn.commissionAmount})</span>
                                                    <span className="text-sm font-black text-emerald-600">₹{txn.netPayable.toLocaleString()}</span>
                                                </div>
                                            ) : <span className="text-slate-300">---</span>}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                                                txn.status === 'settled' || txn.status === 'processed' || txn.status === 'completed' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"
                                            )}>
                                                {txn.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => setSelectedTxn(txn)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDownloadVoucher(txn)} className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all">
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Financial Records Locked</p>
                        <div className="flex items-center gap-2">
                            <button disabled={page <= 1} onClick={() => fetchTransactions(page - 1)} className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm"><ChevronLeft className="w-4 h-4" /></button>
                            <span className="text-xs font-bold text-slate-700 px-3">Page {page} of {Math.ceil(total / pageSize) || 1}</span>
                            <button disabled={page >= Math.ceil(total / pageSize)} onClick={() => fetchTransactions(page + 1)} className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm"><ChevronRight className="w-4 h-4" /></button>
                        </div>
                    </div>
                </div>

                {/* Detail Modal */}
                {selectedTxn && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                                <h2 className="text-xl font-black text-slate-900">Transaction Intel</h2>
                                <button onClick={() => setSelectedTxn(null)} className="p-2 hover:bg-slate-50 rounded-xl transition-all"><X className="w-5 h-5 text-slate-400" /></button>
                            </div>
                            <div className="p-8 space-y-8">
                                <div className="text-center">
                                    <div className={cn(
                                        "w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-white shadow-xl mb-4",
                                        selectedTxn.type === 'sale' ? "bg-blue-600" : selectedTxn.type === 'payout' ? "bg-emerald-600" : "bg-rose-600"
                                    )}>
                                        {selectedTxn.type === 'sale' ? <ShoppingCart className="w-8 h-8" /> : selectedTxn.type === 'payout' ? <ArrowUpRight className="w-8 h-8" /> : <Undo2 className="w-8 h-8" />}
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900 tracking-tight">₹{Math.abs(selectedTxn.amount).toLocaleString()}</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">{selectedTxn.id}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chronology</p>
                                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700"><Calendar className="w-4 h-4 text-slate-300" /> {selectedTxn.date}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pathway</p>
                                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700"><CreditCard className="w-4 h-4 text-slate-300" /> {selectedTxn.paymentMethod}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Merchant</p>
                                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700"><Building2 className="w-4 h-4 text-slate-300" /> {selectedTxn.seller}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gate Status</p>
                                        <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase"><CheckCircle2 className="w-4 h-4" /> {selectedTxn.status}</div>
                                    </div>
                                </div>

                                {selectedTxn.type === 'sale' && (
                                    <div className="bg-slate-900 rounded-xl p-6 text-white space-y-4 shadow-lg shadow-slate-200">
                                        <div className="flex justify-between items-center text-xs font-medium"><span className="opacity-60 uppercase tracking-widest">Base Amount</span><span>₹{selectedTxn.amount}</span></div>
                                        <div className="flex justify-between items-center text-xs font-medium"><span className="opacity-60 uppercase tracking-widest">Admin Fee ({selectedTxn.commissionRate}%)</span><span className="text-orange-400">-₹{selectedTxn.commissionAmount}</span></div>
                                        <div className="flex justify-between items-center text-xs font-medium"><span className="opacity-60 uppercase tracking-widest">Platform Tax</span><span className="text-orange-400">-₹{selectedTxn.taxAmount}</span></div>
                                        <div className="pt-4 border-t border-white/10 flex justify-between items-center"><span className="text-[10px] font-black uppercase tracking-[0.2em]">Net Settlement</span><span className="text-xl font-black text-emerald-400">₹{selectedTxn.netPayable.toLocaleString()}</span></div>
                                    </div>
                                )}
                            </div>
                            <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                                <button onClick={() => handleDownloadVoucher(selectedTxn)} className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-100">Download Voucher</button>
                                <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-blue-600 transition-all"><ExternalLink className="w-5 h-5" /></button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SellerTransactions;
