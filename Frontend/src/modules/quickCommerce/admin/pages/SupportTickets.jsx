import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/adminApi';
import {
    MessageSquare, Search, Filter, User, Building2, Truck,
    Send, MoreVertical, Clock, CheckCircle2, AlertTriangle,
    ChevronRight, Loader2, X, Info, ExternalLink, ShieldCheck,
    Mail, Phone, MapPin, Hash, RefreshCw, CalendarDays,
    ArrowLeft, History, MessageCircle, Zap, Sparkles, UserCircle2,
    SendHorizontal, ArrowRightCircle, Target, Briefcase, Activity,
    Paperclip, UserCircle, Smartphone, Globe, Shield, Smile
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const SupportTickets = () => {
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [reply, setReply] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [tickets, setTickets] = useState([]);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [total, setTotal] = useState(0);

    const fetchTickets = async (requestedPage = 1) => {
        try {
            setLoading(true);
            const res = await adminApi.getTickets({ page: requestedPage, limit: pageSize });
            if (res.data.success) {
                const payload = res.data.result || {};
                const data = Array.isArray(payload.items) ? payload.items : (res.data.results || []);
                setTickets(data.map(t => ({
                    ...t,
                    id: t._id,
                    ticketCode: t._id.slice(-6).toUpperCase(),
                    user: t.userId?.name || "Unknown",
                    date: new Date(t.createdAt).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                    }),
                    messages: (t.messages || []).map((m, i) => ({
                        ...m,
                        id: m._id || m.id || `msg-${t._id}-${i}`,
                        time: new Date(m.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }))
                })));
                setTotal(typeof payload.total === 'number' ? payload.total : data.length);
                setPage(typeof payload.page === 'number' ? payload.page : requestedPage);
            }
        } catch (error) {
            toast.error("Failed to hydrate support matrix");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTickets(1); }, [pageSize]);

    const handleSendReply = async () => {
        if (!reply.trim() || !selectedTicket) return;

        try {
            const res = await adminApi.replyTicket(selectedTicket.id, reply);
            if (res.data.success) {
                const updatedTicketData = res.data.result;
                const newMessage = {
                    ...updatedTicketData.messages[updatedTicketData.messages.length - 1],
                    time: "Just now"
                };

                const updatedTickets = tickets.map(t => {
                    if (t.id === selectedTicket.id) {
                        return { ...t, messages: [...t.messages, newMessage], status: 'processing' };
                    }
                    return t;
                });

                setTickets(updatedTickets);
                setSelectedTicket({
                    ...selectedTicket,
                    messages: [...selectedTicket.messages, newMessage],
                    status: 'processing'
                });
                setReply('');
                toast.success('Response synchronized with user node');
            }
        } catch (error) {
            toast.error("Transmission failed");
        }
    };

    const handleResolve = async (id) => {
        if (!window.confirm('Terminate this resolution protocol?')) return;
        try {
            const res = await adminApi.updateTicketStatus(id, 'closed');
            if (res.data.success) {
                setTickets(tickets.map(t => t.id === id ? { ...t, status: 'closed' } : t));
                if (selectedTicket?.id === id) {
                    setSelectedTicket({ ...selectedTicket, status: 'closed' });
                }
                toast.success(`Protocol ${id.slice(-6).toUpperCase()} terminated`);
            }
        } catch (error) {
            toast.error("Resolution protocol failed");
        }
    };

    const filteredTickets = tickets.filter(t =>
        t.id.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.subject || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto h-[calc(100vh-120px)] flex flex-col gap-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 shrink-0">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <MessageSquare className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Support Terminal</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Global Issue Resolution & Mediation Portal</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="hidden md:flex flex-col items-end px-6 border-r border-slate-100 mr-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Protocols</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                                    <p className="text-sm font-black text-slate-900 tracking-tighter">{tickets.filter(t => t.status !== 'closed').length}</p>
                                </div>
                            </div>
                            <button onClick={() => fetchTickets(page)} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RefreshCw className={cn("w-5 h-5", loading && "animate-spin")} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex flex-col lg:flex-row gap-8 min-h-0 overflow-hidden">
                    {/* Left: Communication Stream */}
                    <div className={cn(
                        "lg:w-[420px] flex flex-col gap-4 min-h-0 transition-all",
                        selectedTicket && "hidden lg:flex"
                    )}>
                        <div className="bg-white rounded-3xl border border-slate-200 p-4 shrink-0 shadow-sm">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search protocols or nodes..." className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all" />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-premium">
                            {loading && tickets.length === 0 ? (
                                <div className="py-24 text-center bg-white rounded-3xl border border-slate-200 opacity-50"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /></div>
                            ) : filteredTickets.length === 0 ? (
                                <div className="py-24 text-center bg-white rounded-3xl border border-slate-200 opacity-20"><Activity className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No active protocols</p></div>
                            ) : filteredTickets.map((ticket) => (
                                <div key={ticket.id} onClick={() => setSelectedTicket(ticket)} className={cn("p-6 rounded-[2rem] border transition-all cursor-pointer group relative", selectedTicket?.id === ticket.id ? "bg-white border-blue-200 shadow-xl shadow-blue-50 -translate-y-1" : "bg-white/50 border-slate-100 hover:bg-white hover:border-slate-200")}>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                                <UserCircle2 className="w-6 h-6 text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight truncate max-w-[120px]">{ticket.user}</p>
                                                <p className="text-[9px] font-mono font-black text-blue-600 mt-0.5">#{ticket.ticketCode}</p>
                                            </div>
                                        </div>
                                        <span className={cn(
                                            "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                            ticket.status === 'closed' ? "bg-slate-100 text-slate-400" : ticket.status === 'open' ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-blue-50 text-blue-600 border border-blue-100"
                                        )}>{ticket.status}</span>
                                    </div>
                                    <h5 className="text-xs font-black text-slate-900 tracking-tight line-clamp-1 mb-2 uppercase">{ticket.subject || 'UNTITLED PROTOCOL'}</h5>
                                    <p className="text-[10px] font-medium text-slate-500 line-clamp-2 leading-relaxed">{ticket.messages[ticket.messages.length - 1]?.message}</p>
                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-3 h-3 text-slate-300" />
                                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{ticket.date}</span>
                                        </div>
                                        {ticket.messages.length > 0 && (
                                            <div className="flex items-center gap-1 px-2 py-0.5 bg-slate-50 rounded-lg">
                                                <MessageCircle className="w-3 h-3 text-blue-500" />
                                                <span className="text-[9px] font-black text-slate-500">{ticket.messages.length}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Resolution Nexus */}
                    <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col overflow-hidden relative">
                        {selectedTicket ? (
                            <>
                                <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                                    <div className="flex items-center gap-4">
                                        <button onClick={() => setSelectedTicket(null)} className="lg:hidden p-2 text-slate-400 hover:bg-white rounded-xl"><ArrowLeft className="w-5 h-5" /></button>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shadow-lg">
                                                <Shield className="w-5 h-5 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{selectedTicket.user}</p>
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Protocol Nexus #{selectedTicket.ticketCode}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {selectedTicket.status !== 'closed' && (
                                            <button onClick={() => handleResolve(selectedTicket.id)} className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-50">
                                                <CheckCircle2 className="w-4 h-4" /> Terminate
                                            </button>
                                        )}
                                        <button className="p-3 text-slate-400 hover:text-slate-900 transition-colors"><MoreVertical className="w-5 h-5" /></button>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-premium bg-slate-50/20">
                                    <div className="max-w-3xl mx-auto space-y-8">
                                        {selectedTicket.messages.map((msg, idx) => {
                                            const isUser = msg.senderType === 'user' || msg.senderType === 'customer';
                                            return (
                                                <div key={msg.id || idx} className={cn("flex flex-col", isUser ? "items-start" : "items-end")}>
                                                    <div className={cn("flex items-center gap-3 mb-2 px-1", isUser ? "flex-row" : "flex-row-reverse")}>
                                                        <div className="w-6 h-6 rounded-lg bg-white border border-slate-100 flex items-center justify-center shrink-0">
                                                            {isUser ? <User className="w-3.5 h-3.5 text-slate-400" /> : <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />}
                                                        </div>
                                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{isUser ? selectedTicket.user : 'Resolution Agent'} · {msg.time}</span>
                                                    </div>
                                                    <div className={cn("max-w-[85%] p-6 rounded-[2rem] shadow-sm relative group", isUser ? "bg-white border border-slate-100 text-slate-700 rounded-tl-sm" : "bg-slate-900 text-white rounded-tr-sm shadow-xl shadow-slate-200")}>
                                                        <p className="text-sm font-medium leading-[1.6] tracking-tight">{msg.message}</p>
                                                        <div className={cn("absolute -top-1 w-2 h-2", isUser ? "-left-1 bg-white border-l border-t border-slate-100 rotate-45" : "-right-1 bg-slate-900 rotate-45")} />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="p-8 border-t border-slate-100 bg-white">
                                    <div className="max-w-3xl mx-auto">
                                        {selectedTicket.status === 'closed' ? (
                                            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 text-center">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mediation Protocol Terminated</p>
                                            </div>
                                        ) : (
                                            <div className="relative group">
                                                <textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Type resolution narrative..." className="w-full p-6 pr-24 bg-slate-50 border border-slate-100 rounded-[2.5rem] text-sm font-medium text-slate-600 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all min-h-[100px] resize-none leading-relaxed" />
                                                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                                                    <button className="p-3 text-slate-400 hover:text-blue-600 transition-colors"><Paperclip className="w-5 h-5" /></button>
                                                    <button onClick={handleSendReply} className="p-4 bg-slate-900 text-white rounded-2xl hover:bg-blue-600 transition-all shadow-lg active:scale-95"><SendHorizontal className="w-5 h-5" /></button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                                <div className="w-24 h-24 rounded-[3rem] bg-slate-50 flex items-center justify-center mb-8 relative">
                                    <MessageCircle className="w-10 h-10 text-slate-200" />
                                    <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-400 animate-pulse border-2 border-white" />
                                </div>
                                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Resolutions Desk</h3>
                                <p className="text-sm font-medium text-slate-400 mt-4 max-w-sm leading-relaxed">
                                    Initialize a mediation protocol by selecting an active ticket from the communication stream.
                                </p>
                                
                                {/* Insight Card Overlay */}
                                <div className="mt-20 p-8 bg-slate-900 rounded-[2.5rem] text-left max-w-md relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                                        <Sparkles className="w-32 h-32 text-white" />
                                    </div>
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 bg-orange-500/20 rounded-xl">
                                                <Activity className="w-4 h-4 text-orange-400" />
                                            </div>
                                            <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Mediation Protocol</h4>
                                        </div>
                                        <p className="text-[11px] font-medium text-slate-400 leading-relaxed">
                                            Protocols are subject to real-time mediation tracking. Ensure high-empathy responses to maintain node satisfaction across the network.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupportTickets;
