import React, { useEffect, useMemo, useState } from 'react';
import { 
    Search, RefreshCw, Check, X, Building2, Phone, 
    Mail, Calendar, Clock, ChevronRight, UserPlus,
    CheckCircle2, AlertCircle, FileText, MapPin, Loader2,
    ShieldCheck, XCircle, MoreVertical, Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '../services/adminApi';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const formatDate = (value) => {
    if (!value) return 'N/A';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return 'N/A';
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
};

const PendingSellers = () => {
    const navigate = useNavigate();
    const [sellers, setSellers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const loadPendingSellers = async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.getPendingSellers();
            const items = response?.data?.result?.items || response?.data?.data?.items || response?.data?.result || [];
            setSellers(Array.isArray(items) ? items : []);
        } catch {
            toast.error('Failed to load pending sellers');
            setSellers([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { loadPendingSellers(); }, []);

    const handleApprove = async (id) => {
        try {
            await adminApi.approveSeller(id);
            toast.success('Seller approved successfully');
            setSellers(prev => prev.filter(s => (s._id || s.id) !== id));
        } catch { toast.error('Failed to approve seller'); }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Reject this seller application?')) return;
        try {
            await adminApi.rejectSeller(id);
            toast.success('Seller rejected');
            setSellers(prev => prev.filter(s => (s._id || s.id) !== id));
        } catch { toast.error('Failed to reject seller'); }
    };

    const filteredSellers = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return sellers;
        return sellers.filter(s =>
            [s.shopName, s.ownerName, s.email, s.phone, s.category]
                .filter(Boolean).some(v => String(v).toLowerCase().includes(query))
        );
    }, [searchTerm, sellers]);

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                                <UserPlus className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Seller Onboarding</h1>
                                <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">New Partnership Applications</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={loadPendingSellers} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 text-slate-700 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-sm transition-all">
                                <FileText className="w-4 h-4" /> Policy Guidelines
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                        {[
                            { label: 'Pending Review', val: sellers.length, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
                            { label: 'Map Verified', val: sellers.filter(s => s.location).length, color: 'text-blue-600', bg: 'bg-blue-50', icon: MapPin },
                            { label: 'Docs Submitted', val: sellers.filter(s => s?.documents?.gstNumber).length, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: ShieldCheck },
                        ].map((stat, i) => (
                            <div key={i} className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all group">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={cn("p-2 rounded-lg", stat.bg)}>
                                        <stat.icon className={cn("w-4 h-4", stat.color)} />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Live</span>
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                                <p className="text-xl font-bold text-slate-900">{stat.val}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Table Section */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Application Queue</h2>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 ring-1 ring-amber-100">{filteredSellers.length} Pending</span>
                        </div>
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Search by Shop, Owner, Phone..." 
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
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Applicant Info</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Contact Details</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Business Category</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Submission Date</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Decision</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
                                            <p className="text-sm font-medium text-slate-400">Loading applications...</p>
                                        </td>
                                    </tr>
                                ) : filteredSellers.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">No pending applications found</td>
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
                                                        <p className="text-sm font-bold text-slate-900">{seller.shopName || 'Unnamed Store'}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{seller.ownerName || 'Unknown Owner'}</p>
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
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                                    <span className="text-[10px] font-bold text-slate-700 uppercase">{seller.category || 'General'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                                    <Calendar className="w-3.5 h-3.5 text-slate-300" />
                                                    {formatDate(seller.applicationDate || seller.createdAt)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={() => navigate(`/admin/sellers/${id}`)}
                                                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                        title="View Dossier"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleApprove(id)}
                                                        className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-[10px] font-black uppercase tracking-tighter hover:bg-emerald-600 shadow-md shadow-emerald-100 transition-all flex items-center gap-1.5"
                                                    >
                                                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                                                    </button>
                                                    <button 
                                                        onClick={() => handleReject(id)}
                                                        className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                        title="Reject Application"
                                                    >
                                                        <XCircle className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 bg-slate-50/30 border-t border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">
                            Authorized personnel only. All decisions are logged for compliance.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PendingSellers;
