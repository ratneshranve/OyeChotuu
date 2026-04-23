import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../services/adminApi';
import {
    Users, Store, Truck, BarChart3, ShoppingBag, ArrowUpRight,
    Activity, CreditCard, Package, Clock, CheckCircle, XCircle,
    UserCheck, RefreshCw, TrendingUp, DollarSign, Box, Layers,
    ChevronRight, ArrowRight, Wallet, Target, Zap, Sparkles,
    ShieldCheck, Smartphone, Globe, BoxSelect, Flame,
    ArrowRightCircle, History, MousePointer2, Radio,
    PieChart as PieChartIcon, LineChart as LineChartIcon,
    LayoutDashboard
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const INR = '\u20B9';
const fmt = (n) => `${INR}${Number(n || 0).toLocaleString('en-IN')}`;

function MetricCard({ title, value, helper, icon, accent, path, trend }) {
    const navigate = useNavigate();
    return (
        <div
            onClick={() => path && navigate(path)}
            className="group relative bg-white border border-slate-200 rounded-[2.5rem] p-8 cursor-pointer transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200 hover:-translate-y-1"
        >
            <div className="flex items-start justify-between mb-8">
                <div className={cn("p-4 rounded-2xl transition-all group-hover:scale-110 duration-500 shadow-sm", accent)}>
                    {React.cloneElement(icon, { className: "w-6 h-6" })}
                </div>
                {trend && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-full text-[9px] font-black text-emerald-600 uppercase tracking-[0.2em] border border-emerald-100">
                        <TrendingUp className="w-3 h-3" />
                        {trend}
                    </div>
                )}
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{title}</p>
                <div className="flex items-baseline gap-2">
                    <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
                </div>
                <p className="text-[11px] font-bold text-slate-500 mt-2 uppercase tracking-tight opacity-70">{helper}</p>
            </div>
            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-2 group-hover:translate-x-0">
                <ArrowUpRight className="w-5 h-5 text-slate-200" />
            </div>
        </div>
    );
}

const AdminDashboard = () => {
    const [statsData, setStatsData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getStats();
            if (res.data.success) setStatsData(res.data.result);
        } catch (error) {
            toast.error('Failed to fetch dashboard intelligence');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchStats(); }, []);

    const overview = statsData?.overview || {};
    const chartData = statsData?.revenueHistory || [];
    const categoryData = statsData?.categoryData || [];
    const recentOrders = statsData?.recentOrders || [];
    const topProducts = statsData?.topProducts || [];

    const pieColors = ['#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'];

    const getStatusBadge = (status) => {
        const map = {
            delivered: 'bg-emerald-50 text-emerald-700 border-emerald-100',
            pending: 'bg-amber-50 text-amber-700 border-amber-100',
            cancelled: 'bg-rose-50 text-rose-700 border-rose-100',
            processing: 'bg-blue-50 text-blue-700 border-blue-100',
        };
        return map[status] || 'bg-slate-50 text-slate-700 border-slate-100';
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">
                
                {/* Header Section */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-2xl shadow-orange-100 relative group overflow-hidden">
                                <LayoutDashboard className="w-8 h-8 text-white relative z-10" />
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Operations Command</h1>
                                <div className="flex items-center gap-3 mt-1.5">
                                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Live Supply Chain Telemetry</p>
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-100">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> System Optimal
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="hidden md:flex flex-col items-end px-8 border-r border-slate-100">
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Signal Last Sync</p>
                                <p className="text-sm font-black text-slate-900 tracking-tighter mt-0.5">{new Date().toLocaleTimeString()}</p>
                            </div>
                            <button 
                                onClick={fetchStats}
                                className="flex items-center gap-3 px-10 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 shadow-2xl shadow-slate-200 transition-all active:scale-95 group"
                            >
                                <RefreshCw className={cn("w-4 h-4 text-orange-400", loading && "animate-spin")} />
                                Synchronize Ledger
                            </button>
                        </div>
                    </div>
                </div>

                {/* Primary Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <MetricCard
                        title="Revenue Stream"
                        value={fmt(overview.totalRevenue)}
                        helper="Global Gross Revenue"
                        icon={<DollarSign />}
                        accent="bg-emerald-50 text-emerald-600 border border-emerald-100"
                        trend="+14.2%"
                        path="/admin/quick-commerce/wallet"
                    />
                    <MetricCard
                        title="Fulfillment Load"
                        value={Number(overview.totalOrders || 0).toLocaleString('en-IN')}
                        helper="Total Network Shipments"
                        icon={<ShoppingBag />}
                        accent="bg-orange-50 text-orange-600 border border-orange-100"
                        trend="+9.4%"
                        path="/admin/quick-commerce/orders/all"
                    />
                    <MetricCard
                        title="Merchant Nodes"
                        value={Number(overview.activeSellers || 0).toLocaleString('en-IN')}
                        helper="Verified Strategic Partners"
                        icon={<Store />}
                        accent="bg-blue-50 text-blue-600 border border-blue-100"
                        path="/admin/quick-commerce/sellers/active"
                    />
                    <MetricCard
                        title="Network Capacity"
                        value={Number(overview.activeDeliveryBoys || 0).toLocaleString('en-IN')}
                        helper="Last-Mile Fleet Nodes"
                        icon={<Truck />}
                        accent="bg-purple-50 text-purple-600 border border-purple-100"
                        path="/admin/quick-commerce/delivery/active"
                    />
                </div>

                {/* Charts Matrix */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Revenue Visualization */}
                    <div className="lg:col-span-8 bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm group">
                        <div className="flex items-center justify-between mb-10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-slate-900 rounded-2xl text-white shadow-lg">
                                    <LineChartIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Revenue Telemetry</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">30-Day Growth Visualization</p>
                                </div>
                            </div>
                            <select className="px-6 py-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none text-slate-500 cursor-pointer">
                                <option>Last 30 Days</option><option>Last 90 Days</option>
                            </select>
                        </div>
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#94a3b8'}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#94a3b8'}} dx={-10} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                                        labelStyle={{ fontWeight: 900, textTransform: 'uppercase', fontSize: '10px', color: '#64748b', marginBottom: '8px', display: 'block' }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={4} fillOpacity={1} fill="url(#revenue)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Taxonomy Distribution */}
                    <div className="lg:col-span-4 bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg">
                                <PieChartIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Taxonomy Distribution</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Entity Cluster Analysis</p>
                            </div>
                        </div>
                        <div className="h-[280px] w-full mb-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} stroke="none" />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-4">
                            {categoryData.slice(0, 4).map((cat, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-slate-50/50 rounded-2xl border border-slate-50 group hover:border-slate-100 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: pieColors[i % pieColors.length] }} />
                                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-tight">{cat.name}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-900">{cat.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sub-Ledgers Matrix */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Order Ledger */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-orange-500 rounded-2xl text-white shadow-lg">
                                    <History className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Order Ledger</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Recent Network Transactions</p>
                                </div>
                            </div>
                            <button className="p-3 text-slate-400 hover:text-blue-600 transition-colors"><ArrowRightCircle className="w-6 h-6" /></button>
                        </div>
                        <div className="flex-1">
                            <table className="w-full text-left">
                                <tbody className="divide-y divide-slate-50">
                                    {recentOrders.map((order, i) => (
                                        <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-[11px] font-mono font-black text-blue-600 uppercase">#{order.orderId || 'ORD-NODE'}</span>
                                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mt-1">{order.userName}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm font-black text-slate-900">{fmt(order.totalAmount)}</span>
                                                    <span className={cn(
                                                        "text-[8px] font-black uppercase mt-1 px-2 py-0.5 rounded-full border",
                                                        getStatusBadge(order.status)
                                                    )}>{order.status}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Top Velocity Nodes */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-600 rounded-2xl text-white shadow-lg">
                                    <Flame className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Velocity Nodes</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Highest-Conversion Assets</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1">
                            <table className="w-full text-left">
                                <tbody className="divide-y divide-slate-50">
                                    {topProducts.map((prod, i) => (
                                        <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                                        {prod.image ? <img src={prod.image} className="w-full h-full object-cover p-2" /> : <Package className="w-6 h-6 text-slate-200" />}
                                                    </div>
                                                    <div>
                                                        <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight line-clamp-1">{prod.name}</span>
                                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{prod.category}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm font-black text-slate-900">{prod.sales} Units</span>
                                                    <div className="flex items-center gap-1 mt-1">
                                                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                                                        <span className="text-[8px] font-black text-emerald-600 uppercase">Growth Node</span>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Tactical Deployment Insight */}
                <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                        <Target className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-12">
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-orange-500/20 rounded-2xl backdrop-blur-md">
                                    <ShieldCheck className="w-8 h-8 text-orange-400" />
                                </div>
                                <h3 className="text-2xl font-black uppercase tracking-tight">Tactical Operations Protocol</h3>
                            </div>
                            <p className="text-base text-slate-400 leading-relaxed font-medium">
                                Real-time network telemetry indicates optimal supply-chain flow. Strategic asset allocation and merchant node oversight are essential for maintaining conversion velocity across all discovery path protocols.
                            </p>
                        </div>
                        <button className="px-12 py-5 bg-white text-slate-900 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.3em] hover:bg-slate-100 transition-all shadow-xl active:scale-95 flex items-center gap-4">
                            Deploy Global Update <ArrowRightCircle className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
