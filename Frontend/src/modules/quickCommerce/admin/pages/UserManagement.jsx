import React from 'react';
import { 
    UserPlus, ShieldCheck, Mail, Phone, MoreVertical, 
    Trash2, Edit, CheckCircle2, XCircle, Search, 
    Filter, RefreshCw, Smartphone, Key, Briefcase,
    Zap, Sparkles, UserCircle2, ArrowRightCircle,
    Activity, Target, Shield, Globe, Lock, ShieldAlert
} from 'lucide-react';
import { cn } from '@/lib/utils';

const UserManagement = () => {
    // Mock data for internal users
    const users = [
        { id: 1, name: "Arjun Sharma", email: "arjun.s@oyechotuu.com", role: "Super Admin", status: "active", phone: "+91 98765 43210" },
        { id: 2, name: "Priya Patel", email: "priya.p@oyechotuu.com", role: "Operations Manager", status: "active", phone: "+91 87654 32109" },
        { id: 3, name: "Vikram Singh", email: "vikram.s@oyechotuu.com", role: "Customer Support", status: "active", phone: "+91 76543 21098" },
        { id: 4, name: "Sneha Reddy", email: "sneha.r@oyechotuu.com", role: "Finance Auditor", status: "inactive", phone: "+91 65432 10987" },
    ];

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <ShieldCheck className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Access Control</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Internal Operation & Permissions Management</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RefreshCw className="w-5 h-5" />
                            </button>
                            <button className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                                <UserPlus className="w-4 h-4 text-orange-400" /> New Operator
                            </button>
                        </div>
                    </div>
                </div>

                {/* Sub-Header Actions */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex p-1 bg-slate-50 rounded-2xl w-fit border border-slate-100">
                            <button className="px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white text-blue-600 shadow-lg border border-slate-100">Active Agents</button>
                            <button className="px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all">Global Directory</button>
                        </div>
                        <div className="flex items-center gap-4 flex-1 max-w-xl">
                            <div className="relative group w-full">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder="Filter by name, email or operational role..."
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Operator Identity</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Operational Role</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Vector</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {users.map((user) => (
                                    <tr key={user.id} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-sm group-hover:border-blue-200 transition-all group-hover:scale-105">
                                                    <UserCircle2 className="w-7 h-7 text-slate-200" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-slate-900 tracking-tighter uppercase">{user.name}</span>
                                                    <span className="text-[10px] font-mono font-black text-blue-600 uppercase tracking-tighter mt-1">{user.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-slate-100 rounded-xl group-hover:bg-blue-50 transition-colors">
                                                    <Briefcase className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
                                                </div>
                                                <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{user.role}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2">
                                                <Smartphone className="w-4 h-4 text-slate-300" />
                                                <span className="text-[11px] font-bold text-slate-600 tracking-tighter">{user.phone}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-center">
                                                <span className={cn(
                                                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 border",
                                                    user.status === 'active' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"
                                                )}>
                                                    <div className={cn("w-1 h-1 rounded-full", user.status === 'active' ? "bg-emerald-500 animate-pulse" : "bg-rose-500")} />
                                                    {user.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:border-rose-100 rounded-xl transition-all shadow-sm">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <button className="p-3 bg-slate-900 text-white rounded-xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-200">
                                                    <Key className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Access Policy Insight */}
                <div className="bg-slate-900 rounded-[2.5rem] p-10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:rotate-12 transition-transform duration-1000">
                        <Lock className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
                        <div className="max-w-xl">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 bg-orange-500/20 rounded-xl">
                                    <ShieldAlert className="w-6 h-6 text-orange-400" />
                                </div>
                                <h4 className="text-xl font-black text-white uppercase tracking-tight">Security Protocol Enforcement</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 leading-relaxed">
                                Internal access nodes are subject to multi-layered security protocols. Consistently audit operator permissions to ensure least-privilege alignment across the global operational matrix.
                            </p>
                        </div>
                        <button className="px-10 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-100 transition-all shadow-xl flex items-center gap-3">
                            Audit Permission Matrix <ArrowRightCircle className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
