import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminApi } from '../services/adminApi';
import { 
    Search, Download, Eye, Trash2, IndianRupee, Clock, 
    CheckCircle2, ShoppingBag, ChevronDown, RefreshCw,
    Filter, MoreVertical, MapPin, Calendar, Package,
    ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { toast } from 'sonner';
import { getLegacyStatusFromOrder, adminRouteMatchesOrder } from '@/shared/utils/orderStatus';
import { cn } from '@/lib/utils';

const OrdersList = () => {
    const { status = 'all' } = useParams();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [orders, setOrders] = useState([]);
    const [page, setPage] = useState(1);
    const [pageSize] = useState(25);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchOrders = async (requestedPage = 1) => {
        setIsLoading(true);
        try {
            const params = { page: requestedPage, limit: pageSize };
            if (status !== 'all') params.status = status;
            const response = await adminApi.getOrders(params);
            if (response.data.success) {
                const payload = response.data.result || {};
                const dbOrders = Array.isArray(payload.items) ? payload.items : (response.data.results || []);
                const formatted = dbOrders.map(o => ({
                    id: String(o.orderId || o._id || ''),
                    _id: o._id,
                    orderType: String(o.orderType || 'quick').toLowerCase(),
                    customer: String(o.customer?.name || 'Unknown'),
                    seller: String(o.seller?.shopName || o.storeName || 'Unknown'),
                    items: o.items?.length || 0,
                    amount: o.pricing?.total || 0,
                    status: String(getLegacyStatusFromOrder(o) || 'pending'),
                    workflowStatus: o.workflowStatus,
                    workflowVersion: o.workflowVersion,
                    returnStatus: o.returnStatus,
                    date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '',
                    time: o.createdAt ? new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '',
                    payment: o.payment?.method === 'cod' ? 'COD' : 'Digital',
                }));
                setOrders(formatted);
                setTotal(typeof payload.total === 'number' ? payload.total : formatted.length);
                setPage(typeof payload.page === 'number' ? payload.page : requestedPage);
            }
        } catch { toast.error('Failed to load orders'); }
        finally { setIsLoading(false); }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try { 
            await adminApi.updateOrderStatus(orderId, { status: newStatus }); 
            toast.success(`Order status updated to ${newStatus}`); 
            fetchOrders(page); 
        } catch { toast.error('Failed to update status'); }
    };

    const handleDeleteOrder = async (order) => {
        const id = String(order?.id || order?._id || '').trim();
        if (!id || !window.confirm(`Delete order #${id}? This cannot be undone.`)) return;
        try { 
            await adminApi.deleteOrder(id); 
            toast.success(`Order #${id} deleted`); 
            setOrders(p => p.filter(i => i.id !== order.id)); 
        } catch (e) { toast.error(e?.response?.data?.message || 'Failed to delete order'); }
    };

    useEffect(() => { fetchOrders(1); }, [pageSize, status]);

    const stats = useMemo(() => {
        const totalEarnings = orders.reduce((s, o) => s + o.amount, 0);
        const active = orders.filter(o => ['pending','confirmed','packed','out_for_delivery'].includes(o.status)).length;
        return [
            { label: 'Total Revenue', value: `₹${totalEarnings.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Active Orders', value: active, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Avg. Prep Time', value: '18m', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Delivery Rate', value: '98.2%', icon: CheckCircle2, color: 'text-purple-600', bg: 'bg-purple-50' },
        ];
    }, [orders]);

    const filteredOrders = useMemo(() => orders.filter(o => {
        const term = (searchTerm || '').toLowerCase();
        return (String(o.id).toLowerCase().includes(term) || String(o.customer).toLowerCase().includes(term) || String(o.seller).toLowerCase().includes(term))
            && adminRouteMatchesOrder(status, o);
    }), [orders, searchTerm, status]);

    const pageTitle = status === 'all' ? 'Order Management' : status.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');

    const getStatusStyle = (s) => {
        const map = {
            pending: 'bg-amber-50 text-amber-700 border-amber-200',
            confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
            packed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            out_for_delivery: 'bg-purple-50 text-purple-700 border-purple-200',
            delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            cancelled: 'bg-red-50 text-red-700 border-red-200'
        };
        return map[s.toLowerCase()] || 'bg-slate-50 text-slate-700 border-slate-200';
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                                <ShoppingBag className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">{pageTitle}</h1>
                                <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">Quick Commerce Logistics Control</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => fetchOrders(page)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 text-slate-700 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-sm transition-all">
                                <Download className="w-4 h-4" /> Export
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                        {stats.map((stat, i) => (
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

                {/* Orders Table Container */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Order Queue</h2>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 ring-1 ring-blue-100">{total} Total</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder="Order ID, Customer, Shop..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium w-64 focus:w-80 transition-all focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500" 
                                />
                            </div>
                            <button className="p-2 text-slate-400 hover:text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all">
                                <Filter className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Order Detail</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Seller</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
                                            <p className="text-sm font-medium text-slate-400">Loading orders...</p>
                                        </td>
                                    </tr>
                                ) : filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center text-slate-400">No orders found</td>
                                    </tr>
                                ) : filteredOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50/50 transition-all group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
                                                    <Package className="w-5 h-5 text-blue-500" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">#{order.id}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <Calendar className="w-3 h-3 text-slate-400" />
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{order.date} • {order.time}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-bold text-slate-900">{order.customer}</p>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <MapPin className="w-3 h-3 text-slate-400" />
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Primary Location</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="px-3 py-1 bg-slate-100 rounded-lg inline-block">
                                                <p className="text-[11px] font-bold text-slate-700">{order.seller}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-slate-900">₹{order.amount.toLocaleString()}</span>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{order.items} Items • {order.payment}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-black uppercase border tracking-tighter", getStatusStyle(order.status))}>
                                                {order.status.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => navigate(`/admin/orders/${order._id}`)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="View Details">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDeleteOrder(order)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all">
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Showing {filteredOrders.length} of {total} records</p>
                        <div className="flex items-center gap-2">
                            <button 
                                disabled={page <= 1} 
                                onClick={() => { setPage(p => p - 1); fetchOrders(page - 1); }} 
                                className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="text-xs font-bold text-slate-700 px-3">Page {page} of {Math.ceil(total / pageSize) || 1}</span>
                            <button 
                                disabled={page >= Math.ceil(total / pageSize)} 
                                onClick={() => { setPage(p => p + 1); fetchOrders(page + 1); }} 
                                className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-all shadow-sm"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrdersList;
