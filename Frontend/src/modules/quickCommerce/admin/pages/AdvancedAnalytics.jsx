import React, { useState } from 'react';
import {
    TrendingUp,
    TrendingDown,
    ShoppingBag,
    Users,
    Landmark,
    Clock,
    Globe,
    Filter,
    Calendar,
    Download,
    Zap,
    Activity,
    Target,
    BarChart3,
    PieChart as PieChartIcon,
    LineChart as LineChartIcon,
    ArrowUpRight,
    MapPin,
    Smartphone,
    MoreVertical,
    ChevronRight,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Info,
    IndianRupee,
    Briefcase
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const AdvancedAnalytics = () => {
    const [timeRange, setTimeRange] = useState('7d');

    const handleDownloadReport = () => {
        toast.info(`Preparing ${timeRange} Intelligence dossier...`);
        setTimeout(() => {
            toast.success('Performance report exported to protocol');
        }, 2000);
    };

    const handleViewSegmentation = () => {
        toast.info('Synchronizing granular customer vectors...');
    };

    // Mock Data
    const salesData = [
        { name: 'Mon', revenue: 45000, benchmark: 40000 },
        { name: 'Tue', revenue: 52000, benchmark: 42000 },
        { name: 'Wed', revenue: 48000, benchmark: 45000 },
        { name: 'Thu', revenue: 61000, benchmark: 48000 },
        { name: 'Fri', revenue: 55000, benchmark: 50000 },
        { name: 'Sat', revenue: 82000, benchmark: 55000 },
        { name: 'Sun', revenue: 95000, benchmark: 60000 },
    ];

    const categoryData = [
        { name: 'Fresh Grocery', value: 45, color: '#6366f1' },
        { name: 'Electronics', value: 25, color: '#f59e0b' },
        { name: 'Daily Essentials', value: 20, color: '#10b981' },
        { name: 'Bakery & Dairy', value: 10, color: '#f43f5e' },
    ];

    const hourlyHeatmap = [
        { hour: '08:00 AM', load: 30 },
        { hour: '10:00 AM', load: 65 },
        { hour: '12:00 PM', load: 85 },
        { hour: '02:00 PM', load: 45 },
        { hour: '04:00 PM', load: 55 },
        { hour: '06:00 PM', load: 95 },
        { hour: '08:00 PM', load: 75 },
    ];

    const stats = [
        { label: 'Gross GMV', value: '₹5,42,000', trend: '+12.5%', icon: IndianRupee, color: 'blue' },
        { label: 'Signal Volume', value: '1,248', trend: '+8.2%', icon: ShoppingBag, color: 'emerald' },
        { label: 'Node Network', value: '84', trend: '+2', icon: Users, color: 'orange' },
        { label: 'Unit Economics', value: '₹434', trend: '-2.1%', icon: Zap, color: 'rose' },
    ];

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <TrendingUp className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Intelligence Hub</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Advanced Analytical Matrix & Growth Engine</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex bg-slate-100 p-1 rounded-xl">
                                {['24h', '7d', '30d', '90d'].map((range) => (
                                    <button
                                        key={range}
                                        onClick={() => setTimeRange(range)}
                                        className={cn(
                                            "px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                            timeRange === range ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                                        )}
                                    >
                                        {range}
                                    </button>
                                ))}
                            </div>
                            <button 
                                onClick={handleDownloadReport}
                                className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all active:scale-95"
                            >
                                <Download className="w-4 h-4 text-orange-400" /> Export Data
                            </button>
                        </div>
                    </div>
                </div>

                {/* Primary Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((goal, i) => (
                        <div key={i} className="bg-white rounded-[2rem] p-6 border border-slate-200 shadow-sm hover:border-blue-200 transition-all group">
                            <div className="flex items-center justify-between mb-6">
                                <div className={cn(
                                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500",
                                    goal.color === 'blue' && "bg-blue-50 text-blue-600",
                                    goal.color === 'emerald' && "bg-emerald-50 text-emerald-600",
                                    goal.color === 'orange' && "bg-orange-50 text-orange-600",
                                    goal.color === 'rose' && "bg-rose-50 text-rose-600",
                                )}>
                                    <goal.icon className="w-6 h-6" />
                                </div>
                                <div className={cn(
                                    "flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black tracking-widest",
                                    goal.trend.startsWith('+') ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                                )}>
                                    {goal.trend.startsWith('+') ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                    {goal.trend}
                                </div>
                            </div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{goal.label}</p>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tighter">{goal.value}</h3>
                            <div className="mt-6 h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                                <div className={cn(
                                    "h-full rounded-full transition-all duration-1000",
                                    goal.color === 'blue' && "bg-blue-500",
                                    goal.color === 'emerald' && "bg-emerald-500",
                                    goal.color === 'orange' && "bg-orange-500",
                                    goal.color === 'rose' && "bg-rose-500",
                                )} style={{ width: '70%' }} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Growth Trend Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8 lg:p-10">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Revenue Dynamics Pulse</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-70">Real-time GMV and Transaction Benchmarking</p>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Revenue</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Network Benchmark</span>
                                </div>
                            </div>
                        </div>
                        <div className="h-[380px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }}
                                        dy={15}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }}
                                        tickFormatter={(v) => `₹${v / 1000}K`}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', background: '#fff', padding: '16px' }}
                                        itemStyle={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase' }}
                                        cursor={{ stroke: '#3b82f6', strokeWidth: 2, strokeDasharray: '5 5' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#3b82f6"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorRev)"
                                        animationDuration={2000}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="benchmark"
                                        stroke="#e2e8f0"
                                        strokeWidth={2}
                                        fill="transparent"
                                        strokeDasharray="8 8"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8 flex flex-col">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-10">Category Revenue Mix</h3>
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <div className="h-[260px] w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={75}
                                            outerRadius={100}
                                            paddingAngle={10}
                                            dataKey="value"
                                            strokeWidth={0}
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Alpha Node</span>
                                    <span className="text-2xl font-black text-slate-900 uppercase tracking-tight">Grocery</span>
                                </div>
                            </div>
                            <div className="w-full space-y-4 mt-8">
                                {categoryData.map((cat, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-blue-200 transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{cat.name}</span>
                                        </div>
                                        <span className="text-xs font-black text-slate-900 tracking-tighter">{cat.value}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detailed Pulse Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Delivery Capacity Monitoring */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Fleet Load Pulse</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Real-time Logistics Monitoring</p>
                            </div>
                            <Clock className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="space-y-6">
                            {hourlyHeatmap.map((item, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.hour}</span>
                                        <div className="flex items-center gap-2">
                                            <div className={cn(
                                                "w-1.5 h-1.5 rounded-full",
                                                item.load > 80 ? "bg-rose-500 animate-pulse" : item.load > 60 ? "bg-amber-500" : "bg-emerald-500"
                                            )} />
                                            <span className="text-[10px] font-black text-slate-900 uppercase tracking-tighter">{item.load}% CAP</span>
                                        </div>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                                        <div
                                            className={cn("h-full rounded-full transition-all duration-1000 delay-[200ms]",
                                                item.load > 80 ? "bg-rose-500" : item.load > 60 ? "bg-amber-500" : "bg-emerald-500"
                                            )}
                                            style={{ width: `${item.load}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Customer Retention Protocol */}
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group shadow-2xl shadow-slate-200">
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="flex items-center justify-between mb-10">
                                <Target className="w-10 h-10 text-blue-400" />
                                <div className="px-3 py-1 bg-white/10 rounded-full text-[9px] font-black uppercase tracking-widest">Growth Engine</div>
                            </div>
                            <h3 className="text-sm font-black text-white/50 uppercase tracking-widest mb-8">Loyalty Retention Protocol</h3>
                            
                            <div className="space-y-8 flex-1">
                                <div>
                                    <div className="flex items-end justify-between mb-2">
                                        <h2 className="text-4xl font-black tracking-tighter">78.4%</h2>
                                        <div className="flex items-center gap-1 text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-lg text-[10px] font-black">
                                            <TrendingUp className="w-3 h-3" /> +4.2%
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.25em]">Recurring Transaction Vector</p>
                                </div>

                                <div className="grid grid-cols-2 gap-8 border-t border-white/5 pt-8">
                                    <div>
                                        <h4 className="text-xl font-black tracking-tight">₹2.4K</h4>
                                        <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mt-1">LTV Average</p>
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black tracking-tight">12 Months</h4>
                                        <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mt-1">Median Tenure</p>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleViewSegmentation}
                                className="w-full py-4 mt-10 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-slate-100 transition-all active:scale-95 shadow-xl"
                            >
                                Deep Segmentation
                            </button>
                        </div>
                        <ArrowUpRight className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 group-hover:scale-110 transition-transform duration-1000" />
                    </div>

                    {/* Regional Performance Grid */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Regional Alpha Clusters</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">High-Density Growth Regions</p>
                            </div>
                            <Globe className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="space-y-3">
                            {[
                                { name: 'Powai, Mumbai', sales: '₹1.2M', growth: '+22%', status: 'ALPHA', color: 'bg-blue-50 text-blue-600' },
                                { name: 'Koramangala, BLR', sales: '₹850k', growth: '+15%', status: 'STABLE', color: 'bg-emerald-50 text-emerald-600' },
                                { name: 'Whitefield, BLR', sales: '₹620k', growth: '+34%', status: 'BURST', color: 'bg-purple-50 text-purple-600' },
                                { name: 'Hitech City, HYD', sales: '₹410k', growth: '+12%', status: 'STEADY', color: 'bg-orange-50 text-orange-600' },
                            ].map((zone, i) => (
                                <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:bg-slate-900 transition-all cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className={cn("w-2 h-10 rounded-full", zone.color.split(' ')[0])} />
                                        <div>
                                            <p className="text-[11px] font-black text-slate-900 group-hover:text-white uppercase tracking-tight transition-colors">{zone.name}</p>
                                            <p className="text-[9px] font-bold text-slate-400 group-hover:text-white/40 uppercase tracking-tighter transition-colors">{zone.sales} Cumulative GMV</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-black text-emerald-500 transition-colors">{zone.growth}</p>
                                        <span className={cn("text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest", zone.color)}>{zone.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-100 hover:text-slate-600 transition-all">
                            Expand Geo-Intelligence
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdvancedAnalytics;
