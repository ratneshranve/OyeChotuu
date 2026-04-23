import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminApi } from '../services/adminApi';
import {
    ChevronLeft, Box, Truck, User, Calendar, Clock, Printer,
    Download, Mail, Phone, Copy, CreditCard, AlertCircle,
    Package, Navigation, Store, Info, MapPin, Eye, ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const OrderDetail = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchDetail = async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.getOrderDetails(orderId);
            if (response.data.success) {
                setOrder(response.data.result);
            }
        } catch (error) {
            toast.error("Failed to load order details");
        } finally {
            setIsLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        try {
            await adminApi.updateOrderStatus(orderId, { status: newStatus });
            toast.success(`Order status updated to ${newStatus}`);
            fetchDetail();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    useEffect(() => {
        if (orderId) fetchDetail();
    }, [orderId]);

    const getStatusStyles = (status) => {
        const s = status?.toLowerCase() || '';
        switch (s) {
            case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'confirmed': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'packed': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
            case 'out_for_delivery': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'delivered': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'cancelled': return 'bg-rose-100 text-rose-700 border-rose-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
                <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm font-medium text-slate-500">Loading order details...</p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 text-center p-8 bg-slate-50">
                <AlertCircle className="h-12 w-12 text-slate-300" />
                <h2 className="text-lg font-bold text-slate-900">Order Not Found</h2>
                <button onClick={() => navigate(-1)} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">Return to List</button>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen space-y-6">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600 shadow-sm"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-bold text-slate-900">Order #{order.orderId}</h1>
                            <div className="relative">
                                <select
                                    value={order.status}
                                    onChange={(e) => handleStatusUpdate(e.target.value)}
                                    className={cn(
                                        "text-[10px] pl-3 pr-8 py-1 rounded-lg font-bold uppercase tracking-wider border appearance-none cursor-pointer focus:outline-none transition-all shadow-sm",
                                        getStatusStyles(order.status)
                                    )}
                                >
                                    {['pending', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'].map(s => (
                                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 opacity-50" />
                            </div>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {new Date(order.createdAt).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all shadow-sm">
                        <Printer className="h-4 w-4" />
                        Print
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                        <Download className="h-4 w-4" />
                        Invoice
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Items and Totals */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <Box className="h-4 w-4 text-blue-500" />
                                Order Items
                            </h3>
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold uppercase">{order.items?.length || 0} Items</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Item Details</th>
                                        <th className="px-6 py-3 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">Price</th>
                                        <th className="px-6 py-3 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">Qty</th>
                                        <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {order.items?.map((item) => (
                                        <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-12 w-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                                                        {item.image ? (
                                                            <img src={item.image} alt="" className="w-full h-full object-cover" />
                                                        ) : <Package className="h-5 w-5 text-slate-300" />}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900">{item.name}</p>
                                                        <p className="text-[10px] font-medium text-slate-400 mt-0.5 uppercase tracking-widest">SKU: {item.product?._id?.slice(-6).toUpperCase() || 'N/A'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center text-sm font-semibold text-slate-600">₹{item.price}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">x{item.quantity}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right text-sm font-bold text-slate-900">₹{item.price * item.quantity}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-6 bg-slate-50/50 flex justify-end">
                            <div className="w-full max-w-[280px] space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500 font-medium">Subtotal</span>
                                    <span className="text-slate-900 font-bold">₹{order.pricing?.subtotal || 0}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500 font-medium">Delivery Fee</span>
                                    <span className="text-emerald-600 font-bold">₹{order.pricing?.deliveryFee || 0}</span>
                                </div>
                                <div className="h-px bg-slate-200" />
                                <div className="flex justify-between">
                                    <span className="text-sm font-bold text-slate-900">Total Amount</span>
                                    <span className="text-lg font-bold text-blue-600">₹{order.pricing?.total || 0}</span>
                                </div>
                                <div className="pt-2">
                                    <div className="flex items-center justify-between px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                                            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">{order.payment?.method || 'CASH'}</span>
                                        </div>
                                        <span className={cn(
                                            "text-[9px] font-bold uppercase px-1.5 py-0.5 rounded",
                                            order.payment?.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                        )}>{order.payment?.status || 'PENDING'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Store Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <Store className="h-4 w-4 text-orange-500" />
                                Store Information
                            </h3>
                            <button className="p-1.5 rounded-lg hover:bg-slate-50 text-blue-600 transition-all"><ExternalLink className="w-4 h-4" /></button>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center font-bold text-orange-600 text-xl">
                                {order.seller?.shopName?.[0] || 'S'}
                            </div>
                            <div>
                                <h4 className="text-base font-bold text-slate-900 leading-tight">{order.seller?.shopName || 'Unknown Store'}</h4>
                                <p className="text-xs text-slate-500 mt-0.5">Owner: {order.seller?.name || 'N/A'}</p>
                                <div className="flex items-center gap-3 mt-2">
                                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400"><Phone className="w-3 h-3" /> {order.seller?.phone || 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Customer and Delivery */}
                <div className="space-y-6">
                    {/* Customer Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6 flex items-center gap-2">
                            <User className="h-4 w-4 text-blue-500" />
                            Customer Details
                        </h3>
                        <div className="flex items-center gap-4 mb-6">
                            <div className="h-14 w-14 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-xl">
                                {order.customer?.name?.[0] || 'C'}
                            </div>
                            <div>
                                <h4 className="text-base font-bold text-slate-900 leading-tight">{order.customer?.name || 'Walk-in Customer'}</h4>
                                <p className="text-xs text-slate-500 mt-0.5">ID: {order.customer?._id?.slice(-8) || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-sm">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0"><Mail className="w-4 h-4 text-slate-400" /></div>
                                <span className="text-slate-600 font-medium truncate">{order.customer?.email || 'No email provided'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0"><Phone className="w-4 h-4 text-slate-400" /></div>
                                <span className="text-slate-600 font-medium">{order.customer?.phone || 'No phone provided'}</span>
                            </div>
                            <div className="pt-2">
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Delivery Address</span>
                                        <button 
                                            onClick={() => order.address?.location && window.open(`https://www.google.com/maps/search/?api=1&query=${order.address.location.lat},${order.address.location.lng}`, '_blank')}
                                            className="text-[10px] font-bold text-blue-600 flex items-center gap-1 hover:underline"
                                        >
                                            <MapPin className="w-3 h-3" /> View Maps
                                        </button>
                                    </div>
                                    <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                                        {order.address?.address}, {order.address?.landmark && `${order.address.landmark}, `}{order.address?.city}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Rider Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <Truck className="h-4 w-4 text-emerald-500" />
                                Delivery Partner
                            </h3>
                            <span className={cn(
                                "px-2 py-0.5 rounded text-[9px] font-bold uppercase",
                                order.deliveryBoy ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"
                            )}>{order.deliveryBoy ? 'Assigned' : 'Unassigned'}</span>
                        </div>
                        {order.deliveryBoy ? (
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center font-bold text-emerald-600">
                                    {order.deliveryBoy.name?.[0]}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900">{order.deliveryBoy.name}</h4>
                                    <p className="text-xs text-slate-500 mt-0.5">{order.deliveryBoy.phone}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="py-2 text-center">
                                <p className="text-xs font-medium text-slate-400">Waiting for assignment...</p>
                            </div>
                        )}
                    </div>

                    {/* Timeline/Info */}
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
                        <h4 className="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <Info className="w-4 h-4" />
                            Order Intelligence
                        </h4>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] text-blue-600 font-medium">Slot</span>
                                <span className="text-[10px] text-blue-900 font-bold uppercase">{order.timeSlot || 'Standard'}</span>
                            </div>
                            {order.cancelReason && (
                                <div className="pt-2 border-t border-blue-100">
                                    <span className="text-[10px] text-red-600 font-bold uppercase block mb-1">Cancel Reason</span>
                                    <p className="text-[11px] text-red-700 italic">"{order.cancelReason}"</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetail;
