import React, { useState } from 'react';
import {
    Send, Paperclip, Link2, Users, MapPin, Clock, Image as ImageIcon,
    Smartphone, Sparkles, Zap, AlertCircle, CheckCircle2,
    BarChart3, Megaphone, Bell, LayoutPanelLeft, Phone, X,
    ChevronRight, Loader2, Info, Share2, Target, History,
    MessageSquare, Activity, ShieldCheck, ArrowUpRight,
    ArrowRightCircle, MousePointer2, Smartphone as PhoneIcon,
    Layers, Globe, Zap as FlashIcon, Sparkle, RefreshCw,
    TrendingUp, Radio
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useSettings } from '@core/context/SettingsContext';

const NotificationComposer = () => {
    const { settings } = useSettings();
    const appName = (settings?.appName || 'Marketplace').toUpperCase();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [selectedSegment, setSelectedSegment] = useState('all');
    const [deepLink, setDeepLink] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [isSending, setIsSending] = useState(false);

    const segments = [
        { id: 'all', label: 'Global Network', count: '12,504', description: 'Universal Broadcast', icon: Globe, color: 'text-blue-600', bg: 'bg-blue-50' },
        { id: 'lapsed', label: 'Re-engagement', count: '3,210', description: 'Inactive > 30 days', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
        { id: 'power', label: 'Loyalty Tier', count: '850', description: 'High Frequency', icon: Sparkles, color: 'text-purple-600', bg: 'bg-purple-50' },
        { id: 'new', label: 'Early Adopters', count: '1,420', description: 'Last 7 Days', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    ];

    const handleSend = () => {
        if (!title || !message) {
            toast.warning('Semantic fields required for broadcast protocol');
            return;
        }
        setIsSending(true);
        toast.info(`Initializing transmission to ${segments.find(s => s.id === selectedSegment)?.count} nodes...`);
        setTimeout(() => {
            setIsSending(false);
            toast.success('Campaign launched successfully');
            setTitle('');
            setMessage('');
            setDeepLink('');
            setImageUrl('');
        }, 2000);
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <Megaphone className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Broadcast Command</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Global Engagement & Retention Orchestrator</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="hidden md:flex flex-col items-end px-6 border-r border-slate-100 mr-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Signal Quota</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 w-[85%]" />
                                    </div>
                                    <p className="text-xs font-black text-slate-900 tracking-tighter">45K / 50K</p>
                                </div>
                            </div>
                            <button className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <History className="w-5 h-5" />
                            </button>
                            <button className="p-3 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all border border-slate-100">
                                <BarChart3 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left: Composer & Segments */}
                    <div className="lg:col-span-8 space-y-8">
                        
                        {/* Target Segmentation Nodes */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {segments.map((seg) => (
                                <button
                                    key={seg.id}
                                    onClick={() => setSelectedSegment(seg.id)}
                                    className={cn(
                                        "flex flex-col p-5 rounded-3xl border transition-all text-left relative group",
                                        selectedSegment === seg.id 
                                            ? "bg-white border-blue-200 shadow-xl shadow-blue-50 -translate-y-1" 
                                            : "bg-white/50 border-transparent hover:bg-white hover:border-slate-100"
                                    )}
                                >
                                    <div className={cn(
                                        "w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-colors",
                                        selectedSegment === seg.id ? seg.bg : "bg-slate-100"
                                    )}>
                                        <seg.icon className={cn("w-5 h-5", selectedSegment === seg.id ? seg.color : "text-slate-400")} />
                                    </div>
                                    <h4 className={cn(
                                        "text-[10px] font-black uppercase tracking-widest",
                                        selectedSegment === seg.id ? "text-slate-900" : "text-slate-500"
                                    )}>
                                        {seg.label}
                                    </h4>
                                    <p className="text-lg font-black text-slate-900 mt-1 tracking-tighter">{seg.count}</p>
                                    <p className="text-[9px] font-bold text-slate-400 mt-1 line-clamp-1 uppercase tracking-tight">{seg.description}</p>
                                    {selectedSegment === seg.id && (
                                        <div className="absolute top-4 right-4 animate-in fade-in zoom-in duration-300">
                                            <Target className="w-4 h-4 text-blue-500" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Campaign Blueprint */}
                        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                                        <MessageSquare className="w-4 h-4" />
                                    </div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Campaign Blueprint</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="px-3 py-1 bg-rose-50 text-rose-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-rose-100 flex items-center gap-1.5">
                                        <div className="w-1 h-1 rounded-full bg-rose-500 animate-pulse" /> High Priority
                                    </div>
                                </div>
                            </div>
                            
                            <div className="p-10 space-y-10">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center px-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Signal Header</label>
                                        <span className={cn(
                                            "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                                            title.length > 40 ? "text-rose-500 bg-rose-50" : "text-slate-300 bg-slate-50"
                                        )}>{title.length} / 50</span>
                                    </div>
                                    <input 
                                        type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={50}
                                        placeholder="E.g. FLASH SALE: 60% OFF FOR 2 HOURS!" 
                                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all uppercase tracking-tight" 
                                    />
                                </div>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-center px-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Transmission Payload</label>
                                        <span className={cn(
                                            "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                                            message.length > 140 ? "text-rose-500 bg-rose-50" : "text-slate-300 bg-slate-50"
                                        )}>{message.length} / 160</span>
                                    </div>
                                    <textarea 
                                        value={message} onChange={(e) => setMessage(e.target.value)} maxLength={160}
                                        placeholder="Type your engagement narrative here..." 
                                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-600 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all min-h-[120px] resize-none leading-relaxed" 
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Link2 className="w-3 h-3" /> Network Path (Deep Link)</label>
                                        <input 
                                            type="text" value={deepLink} onChange={(e) => setDeepLink(e.target.value)}
                                            placeholder="oyechotuu://offers/flash-sale" 
                                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] font-mono font-bold text-blue-600 outline-none" 
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ImageIcon className="w-3 h-3" /> Visual Packet (Image URL)</label>
                                        <input 
                                            type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
                                            placeholder="https://assets.oyechotuu.com/promo.jpg" 
                                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] font-mono font-bold text-slate-500 outline-none" 
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
                                <button 
                                    onClick={handleSend} disabled={isSending}
                                    className="px-10 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-3"
                                >
                                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-emerald-400" />} Initialize Transmission
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right: Simulation Preview */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-6 space-y-6">
                            <div className="bg-slate-900 rounded-[3rem] p-4 shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                                <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.3em] text-center mb-4">Live Simulation</p>
                                
                                <div className="bg-[#f0f0f0] rounded-[2.5rem] aspect-[9/19.5] relative overflow-hidden flex flex-col items-center">
                                    {/* Phone Header */}
                                    <div className="w-full h-8 flex justify-between px-6 items-end pb-1">
                                        <span className="text-[10px] font-bold text-slate-900">9:41</span>
                                        <div className="flex gap-1.5">
                                            <div className="w-4 h-2.5 border border-slate-900 rounded-sm" />
                                            <div className="w-3.5 h-3.5 bg-slate-900 rounded-full" />
                                        </div>
                                    </div>

                                    {/* Wallpaper Mock */}
                                    <div className="absolute inset-0 z-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-20" />

                                    {/* Notification Card */}
                                    <div className="w-[90%] mt-12 bg-white/80 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-white/50 relative z-10 animate-in slide-in-from-top-4 duration-700">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-5 h-5 rounded-lg bg-orange-500 flex items-center justify-center shadow-sm">
                                                    <FlashIcon className="w-3 h-3 text-white" />
                                                </div>
                                                <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{appName}</span>
                                            </div>
                                            <span className="text-[9px] font-bold text-slate-400 uppercase">Now</span>
                                        </div>
                                        <h5 className="text-xs font-black text-slate-900 leading-tight uppercase line-clamp-1">{title || 'Your Signal Header'}</h5>
                                        <p className="text-[11px] font-medium text-slate-600 mt-1 leading-relaxed line-clamp-2">{message || 'Transmission payload narrative will manifest here once initialized...'}</p>
                                        
                                        {imageUrl && (
                                            <div className="mt-3 rounded-xl overflow-hidden aspect-video bg-slate-100">
                                                <img src={imageUrl} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display='none'} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Home Indicator */}
                                    <div className="absolute bottom-2 w-24 h-1 bg-slate-900/10 rounded-full" />
                                </div>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 rounded-xl">
                                        <Activity className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Signal Integrity</h4>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        <span>Latency Protocol</span>
                                        <span className="text-emerald-500">Optimized</span>
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        <span>Deep Link Validation</span>
                                        <span className={cn(deepLink ? "text-emerald-500" : "text-amber-500")}>{deepLink ? "Verified" : "Pending"}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        <span>Target Segment</span>
                                        <span className="text-blue-600">{segments.find(s => s.id === selectedSegment)?.label}</span>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-50">
                                    <p className="text-[9px] font-medium text-slate-400 leading-relaxed italic">
                                        Broadcasts are subject to global throughput quotas. High-priority signals manifest immediately across the targeted network nodes.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NotificationComposer;
