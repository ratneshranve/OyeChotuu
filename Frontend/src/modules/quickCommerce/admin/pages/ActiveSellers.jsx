import React, { useEffect, useMemo, useState } from 'react';
import { 
    Search, RefreshCw, Eye, Building2, Phone, Mail, 
    MapPin, CheckCircle, Calendar, ShieldCheck, 
    TrendingUp, UserCheck, MoreVertical, ChevronRight,
    ArrowUpRight, Package, Store, Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { adminApi } from '../services/adminApi';
import { cn } from '@/lib/utils';

const formatDate = (value) => {
    if (!value) return 'N/A';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
};

const ActiveSellers = () => {
    const navigate = useNavigate();
    const [sellers, setSellers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const loadActiveSellers = async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.getSellers();
            const items = response?.data?.result?.items || response?.data?.data?.items || response?.data?.result || [];
            setSellers(Array.isArray(items) ? items : []);
        } catch (error) {
            toast.error('Failed to load approved sellers');
            setSellers([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { loadActiveSellers(); }, []);

    const filteredSellers = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return sellers;
        return sellers.filter((seller) =>
            [seller.shopName, seller.ownerName, seller.email, seller.phone, seller.category, seller.location]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(query))
        );
    }, [searchTerm, sellers]);

    const stats = useMemo(() => ({
        total: sellers.length,
        withLocation: sellers.filter((s) => s.location).length,
        withDocs: sellers.filter((s) =>
            s?.documents?.shopLicenseNumber || s?.documents?.gstNumber ||
            s?.documents?.panNumber || s?.documents?.fssaiNumber
        ).length,
    }), [sellers]);

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                                <Store className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Merchant Directory</h1>
                                <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">Active Network Management</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={loadActiveSellers} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 text-slate-700 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-sm transition-all">
                                <TrendingUp className="w-4 h-4" /> Growth Insights
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                        {[
                            { label: 'Active Sellers', val: stats.total, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                            { label: 'Geocoded Stores', val: stats.withLocation, icon: MapPin, color: 'text-blue-600', bg: 'bg-blue-50' },
                            { label: 'Verified Documents', val: stats.withDocs, icon: ShieldCheck, color: 'text-purple-600', bg: 'bg-purple-50' },
                        ].map((stat, i) => (
                            <div key={i} className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all group">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={cn("p-2 rounded-lg", stat.bg)}>
                                        <stat.icon className={cn("w-4 h-4", stat.color)} />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Live Network</span>
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                                <p className="text-xl font-bold text-slate-900">{stat.val}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Seller Table Container */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Merchant Database</h2>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 ring-1 ring-blue-100">{filteredSellers.length} Results</span>
                        </div>
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Search by Shop, Owner, Area..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium w-64 focus:w-80 transition-all focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500" 
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Merchant</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Contact</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Classification</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Activation Date</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Operations</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
                                            <p className="text-sm font-medium text-slate-400">Syncing merchant data...</p>
                                        </td>
                                    </tr>
                                ) : filteredSellers.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">No merchants found in the directory</td>
                                    </tr>
                                ) : filteredSellers.map((seller) => {
                                    const id = seller._id || seller.id;
                                    return (
                                        <tr key={id} className="hover:bg-slate-50/50 transition-all group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center border border-blue-100">
                                                        <Building2 className="w-5 h-5 text-blue-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900">{seller.shopName || 'Store'}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{seller.ownerName || 'Merchant'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                                        <Mail className="w-3.5 h-3.5 text-slate-300" /> {seller.email || 'N/A'}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                                        <Phone className="w-3.5 h-3.5 text-slate-300" /> {seller.phone || 'N/A'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="inline-flex flex-col gap-1">
                                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                                        <span className="text-[10px] font-bold text-slate-700 uppercase">{seller.category || 'General'}</span>
                                                    </div>
                                                    {seller.location && (
                                                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 truncate max-w-[150px]">
                                                            <MapPin className="w-3 h-3" /> {seller.location}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                                    <Calendar className="w-3.5 h-3.5 text-slate-300" />
                                                    {formatDate(seller.createdAt || seller.applicationDate)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={() => navigate(`/admin/sellers/${id}`)}
                                                        className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-[10px] font-black uppercase tracking-tighter hover:bg-slate-50 shadow-sm transition-all flex items-center gap-1.5"
                                                    >
                                                        <Eye className="w-3.5 h-3.5" /> Dossier
                                                    </button>
                                                    <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all">
                                                        <MoreVertical className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 bg-slate-50/30 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Network health is stable
                        </p>
                        <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase">
                            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online</span>
                            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Offline</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActiveSellers;
