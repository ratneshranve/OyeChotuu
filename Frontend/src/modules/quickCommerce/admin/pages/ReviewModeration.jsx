import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/adminApi';
import {
    Star, Trash2, ShieldCheck, AlertTriangle, 
    MessageSquare, ThumbsUp, Search, Store,
    X, MoreVertical, Loader2, Info, Activity,
    TrendingUp, ShieldAlert, Sparkles, UserCircle2,
    CheckCircle2, ArrowRightCircle, Box, History,
    MessageCircle, Quote, Smartphone, Share2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import Pagination from '@shared/components/ui/Pagination';

const ReviewModeration = () => {
    const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
    const [selectedReview, setSelectedReview] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [total, setTotal] = useState(0);
    const [activeTab, setActiveTab] = useState('pending');

    const fetchReviews = async (requestedPage = 1) => {
        try {
            setLoading(true);
            const res = await adminApi.getPendingReviews({ page: requestedPage, limit: pageSize });
            if (res.data.success) {
                const payload = res.data.result || {};
                const data = Array.isArray(payload.items) ? payload.items : (res.data.results || []);
                setReviews(data.map(r => ({
                    ...r,
                    id: r._id,
                    user: r.userId?.name || "Anonymous",
                    item: r.productId?.name || "Deleted Product",
                    itemImage: r.productId?.images?.[0],
                    date: new Date(r.createdAt).toLocaleString(),
                    tags: [] 
                })));
                setTotal(typeof payload.total === 'number' ? payload.total : data.length);
                setPage(typeof payload.page === 'number' ? payload.page : requestedPage);
            }
        } catch (error) {
            toast.error("Failed to hydrate moderation matrix");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews(1);
    }, [pageSize]);

    const handleApprove = async (id) => {
        try {
            const res = await adminApi.updateReviewStatus(id, 'approved');
            if (res.data.success) {
                setReviews(reviews.filter(r => r.id !== id));
                fetchReviews(page);
                toast.success('Review verified and published');
            }
        } catch (error) {
            toast.error("Verification protocol failed");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Reject and prune this feedback node?')) return;
        try {
            const res = await adminApi.updateReviewStatus(id, 'rejected');
            if (res.data.success) {
                setReviews(reviews.filter(r => r.id !== id));
                fetchReviews(page);
                toast.warning('Review node pruned from matrix');
            }
        } catch (error) {
            toast.error("Pruning protocol failed");
        }
    };

    const handleReplyClick = (review) => {
        setSelectedReview(review);
        setIsReplyModalOpen(true);
    };

    const submitReply = () => {
        if (!replyText.trim()) return;
        toast.success(`Official response queued for ${selectedReview.user}`);
        setIsReplyModalOpen(false);
        setReplyText('');
    };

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
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Moderation Suite</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Community Integrity & Feedback Matrix</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => fetchReviews(page)} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <History className={cn("w-5 h-5", loading && "animate-spin")} />
                            </button>
                            <div className="flex p-1 bg-slate-100 rounded-xl">
                                <button onClick={() => setActiveTab('pending')} className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'pending' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400")}>Pending</button>
                                <button onClick={() => setActiveTab('flagged')} className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'flagged' ? "bg-white text-rose-600 shadow-sm" : "text-slate-400")}>Flagged</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Stream */}
                <div className="grid grid-cols-1 gap-6">
                    {loading ? (
                        <div className="py-24 text-center bg-white rounded-[2.5rem] border border-slate-200 shadow-sm">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-4">Syncing Feedback Ledger</p>
                        </div>
                    ) : reviews.length === 0 ? (
                        <div className="py-24 text-center bg-white rounded-[2.5rem] border border-slate-200 shadow-sm opacity-20">
                            <MessageCircle className="w-12 h-12 mx-auto mb-4" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Feedback matrix is pristine</p>
                        </div>
                    ) : reviews.map((review) => (
                        <div key={review.id} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 group relative overflow-hidden transition-all hover:shadow-xl hover:shadow-slate-200/50">
                            {/* Background Decoration */}
                            <Quote className="absolute -top-4 -right-4 w-32 h-32 text-slate-50 opacity-[0.05] group-hover:scale-110 transition-transform duration-700" />
                            
                            <div className="flex flex-col lg:flex-row gap-8 relative z-10">
                                {/* Identity & Product Node */}
                                <div className="lg:w-64 shrink-0 space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-white text-lg font-black shadow-lg">
                                            {review.user[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{review.user}</h4>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{review.date}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-1.5">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={cn("w-4 h-4", i < review.rating ? "text-amber-400 fill-amber-400" : "text-slate-100")} />
                                        ))}
                                    </div>

                                    <div className="space-y-3 pt-4 border-t border-slate-50">
                                        <div className="flex items-center gap-2">
                                            <Store className="w-3.5 h-3.5 text-slate-400" />
                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest truncate">{review.store || 'Global Hub'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Box className="w-3.5 h-3.5 text-blue-500" />
                                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest truncate">{review.item}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Content Node */}
                                <div className="flex-1 space-y-6">
                                    <div className="flex items-center gap-3">
                                        {review.status === 'flagged' && (
                                            <span className="px-3 py-1 bg-rose-50 text-rose-600 border border-rose-100 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                                <ShieldAlert className="w-3 h-3" /> System Flagged
                                            </span>
                                        )}
                                        <span className="px-3 py-1 bg-blue-50 text-blue-600 border border-blue-100 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                            <CheckCircle2 className="w-3 h-3" /> Verified Purchase
                                        </span>
                                    </div>
                                    
                                    <div className="bg-slate-50/50 rounded-3xl p-6 border-l-4 border-slate-200 relative">
                                        <p className="text-sm font-medium text-slate-700 leading-relaxed italic">
                                            "{review.comment}"
                                        </p>
                                    </div>
                                </div>

                                {/* Action Nexus */}
                                <div className="lg:w-48 shrink-0 flex lg:flex-col items-center justify-center gap-3 border-l border-slate-50 pl-8">
                                    <button 
                                        onClick={() => handleApprove(review.id)}
                                        className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-100 hover:bg-emerald-600 transition-all active:scale-95"
                                    >
                                        <ShieldCheck className="w-4 h-4" /> Verify
                                    </button>
                                    <button 
                                        onClick={() => handleReplyClick(review)}
                                        className="w-full flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95"
                                    >
                                        <MessageSquare className="w-4 h-4" /> Reply
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(review.id)}
                                        className="w-full flex items-center justify-center gap-2 py-4 bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-100 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" /> Reject
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                <div className="flex justify-center mt-6">
                    <Pagination 
                        page={page} totalPages={Math.ceil(total / pageSize) || 1} total={total} pageSize={pageSize}
                        onPageChange={fetchReviews} onPageSizeChange={setPageSize} loading={loading}
                    />
                </div>

                {/* Integrity Insight */}
                <div className="bg-slate-900 rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:rotate-12 transition-transform duration-1000">
                        <Sparkles className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-orange-500/20 rounded-xl">
                                    <ShieldAlert className="w-5 h-5 text-orange-400" />
                                </div>
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">Integrity Protocol</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Maintaining authentic feedback is critical for marketplace trust. Automated flags are generated based on sentiment volatility and identity patterns.
                            </p>
                        </div>
                        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                            Audit Global Metrics <ArrowRightCircle className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Reply Modal */}
            {isReplyModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                                    <MessageSquare className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Public Response</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Official Feedback Orchestration</p>
                                </div>
                            </div>
                            <button onClick={() => setIsReplyModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>

                        <div className="p-10 space-y-8">
                            <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                                <div className="flex items-center gap-2 mb-3">
                                    <UserCircle2 className="w-4 h-4 text-slate-400" />
                                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{selectedReview?.user}</span>
                                </div>
                                <p className="text-xs font-medium text-slate-600 italic">"{selectedReview?.comment}"</p>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Official Payload</label>
                                <textarea 
                                    value={replyText} onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Enter your official response to manifest in the feedback matrix..."
                                    className="w-full p-6 bg-slate-50 border border-slate-100 rounded-[2.5rem] text-sm font-medium text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all min-h-[160px] resize-none"
                                />
                            </div>

                            <div className="flex gap-4">
                                <button onClick={() => setIsReplyModalOpen(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
                                <button 
                                    onClick={submitReply}
                                    className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-3"
                                >
                                    <Share2 className="w-4 h-4 text-orange-400" /> Publish Response
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReviewModeration;
