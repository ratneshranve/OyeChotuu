import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
    Plus, ChevronRight, ChevronDown, Trash2, Pencil, FolderOpen,
    Folder, Tag, Search, Filter, X, Image as ImageIcon,
    AlertTriangle, Eye, EyeOff, Upload, LayoutGrid, ListTree, RefreshCw,
    Loader2, MoreVertical, Layers, Boxes, MapPin, ExternalLink,
    Zap, Sparkles, ShieldCheck, CheckCircle2, History, ArrowRightCircle,
    Hash, FileText, Smartphone, Share2, Activity,
    Box, GitBranch, Target, Palette, CheckCircle, Database
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';

const CategoryManagement = () => {
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expanded, setExpanded] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [parentUnits, setParentUnits] = useState([]);

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        status: 'active',
        type: 'header',
        parentId: ''
    });

    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const fileInputRef = useRef(null);
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => { fetchCategories(); }, []);

    const fetchCategories = async () => {
        setIsLoading(true);
        try {
            const [categoriesRes, parentsRes] = await Promise.all([
                adminApi.getCategories(),
                adminApi.getParentUnits()
            ]);
            if (categoriesRes.data.success) {
                setCategories(categoriesRes.data.results || categoriesRes.data.result || []);
            }
            if (parentsRes.data.success) {
                setParentUnits(parentsRes.data.results || parentsRes.data.result || []);
            }
        } catch (error) { toast.error('Failed to hydrate taxonomy network'); }
        finally { setIsLoading(false); }
    };

    const toggleExpand = (id) => {
        setExpanded(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const filteredCategories = useMemo(() => {
        const filterNode = (node) => {
            const name = node.name || '';
            const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === 'all' || node.status === filterStatus;
            let filteredChildren = [];
            if (node.children) filteredChildren = node.children.map(filterNode).filter(Boolean);
            if ((matchesSearch && matchesStatus) || filteredChildren.length > 0) {
                return { ...node, children: filteredChildren };
            }
            return null;
        };
        if (!searchTerm && filterStatus === 'all') return categories;
        return categories.map(filterNode).filter(Boolean);
    }, [categories, searchTerm, filterStatus]);

    const handleSave = async () => {
        if (!formData.name) return toast.error('Taxonomy name is required');
        setIsSaving(true);
        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            if (imageFile) data.append('image', imageFile);

            const response = editingItem 
                ? await adminApi.updateCategory(editingItem._id, data)
                : await adminApi.createCategory(data);

            if (response.data.success) {
                toast.success(`Taxonomy ${editingItem ? 'updated' : 'initialized'} successfully`);
                setIsAddModalOpen(false);
                setEditingItem(null);
                setFormData({ name: '', slug: '', description: '', status: 'active', type: 'header', parentId: '' });
                setImageFile(null);
                setPreviewUrl(null);
                fetchCategories();
            }
        } catch (error) { toast.error(error.response?.data?.message || 'Taxonomy synchronization failed'); }
        finally { setIsSaving(false); }
    };

    const confirmDelete = async () => {
        try {
            const response = await adminApi.deleteCategory(deleteTarget._id);
            if (response.data.success) {
                toast.success('Node pruned successfully');
                setIsDeleteModalOpen(false);
                setDeleteTarget(null);
                fetchCategories();
            }
        } catch (error) { toast.error('Pruning protocol failed'); }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name || '',
            slug: item.slug || '',
            description: item.description || '',
            status: item.status || 'active',
            type: item.type || 'header',
            parentId: item.parentId?._id || item.parentId || ''
        });
        setPreviewUrl(item.image);
        setIsAddModalOpen(true);
    };

    const CategoryRow = ({ node, level = 0 }) => {
        const isExpanded = expanded.includes(node._id);
        const hasChildren = node.children && node.children.length > 0;

        return (
            <div className="group/row">
                <div className={cn(
                    "flex items-center gap-6 px-8 py-5 transition-all hover:bg-slate-50 border-b border-slate-50",
                    level > 0 && "bg-slate-50/10"
                )}>
                    <div style={{ paddingLeft: `${level * 40}px` }} className="flex items-center gap-4 flex-1 min-w-0">
                        {hasChildren ? (
                            <button onClick={() => toggleExpand(node._id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-white hover:text-blue-500 hover:shadow-sm transition-all shrink-0">
                                {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                            </button>
                        ) : <div className="w-8 shrink-0" />}
                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shrink-0 shadow-sm group-hover/row:border-blue-200 transition-all">
                            {node.image ? <img src={node.image} className="w-full h-full object-cover p-2" /> : <Folder className="w-6 h-6 text-slate-200" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">{node.name}</h4>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{node.type}</span>
                                <div className="h-2 w-px bg-slate-200" />
                                <span className={cn(
                                    "px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                    node.status === 'active' ? "text-emerald-500 bg-emerald-50" : "text-rose-500 bg-rose-50"
                                )}>{node.status}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 opacity-0 group-hover/row:opacity-100 transition-opacity">
                        <button onClick={() => handleEdit(node)} className="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                            <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => { setDeleteTarget(node); setIsDeleteModalOpen(true); }} className="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:border-rose-100 rounded-xl transition-all shadow-sm">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                {isExpanded && hasChildren && (
                    <div className="animate-in slide-in-from-top-2 duration-300">
                        {node.children.map(child => <CategoryRow key={child._id} node={child} level={level + 1} />)}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <ListTree className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Taxonomy Orchestrator</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Hierarchical Category & Node Management</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={fetchCategories} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <button onClick={() => { setEditingItem(null); setFormData({ name: '', slug: '', description: '', status: 'active', type: 'header', parentId: '' }); setIsAddModalOpen(true); }} className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all">
                                <Plus className="w-4 h-4 text-orange-400" /> Initialize Node
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filter & Search Protocol */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex flex-wrap items-center gap-4 flex-1 max-w-3xl">
                            <div className="relative group flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Filter taxonomy nodes..." className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all" />
                            </div>
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-6 py-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none text-slate-600 cursor-pointer">
                                <option value="all">Global Status</option><option value="active">Active</option><option value="inactive">Inactive</option>
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Nodes: {categories.length}</span>
                        </div>
                    </div>
                </div>

                {/* Taxonomy Tree */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden min-h-[600px]">
                    {isLoading ? (
                        <div className="py-24 text-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Hydrating Taxonomy Matrix</p></div>
                    ) : filteredCategories.length === 0 ? (
                        <div className="py-24 text-center opacity-20"><Boxes className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No taxonomy nodes found</p></div>
                    ) : (
                        <div className="divide-y divide-slate-50">
                            {filteredCategories.map(node => <CategoryRow key={node._id} node={node} />)}
                        </div>
                    )}
                </div>

                {/* Taxonomy Insight */}
                <div className="bg-slate-900 rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                        <Sparkles className="w-64 h-64 text-white" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-orange-500/20 rounded-xl">
                                    <Activity className="w-5 h-5 text-orange-400" />
                                </div>
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">Taxonomy Intelligence</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Taxonomy nodes define the navigational core of the marketplace. Hierarchical binding ensures inventory integrity and discovery precision across all segments.
                            </p>
                        </div>
                        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                            Audit Network Map <ArrowRightCircle className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Initialization Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                                    <Layers className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Node Orchestration</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Taxonomy Segment Modulation Protocol</p>
                                </div>
                            </div>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>

                        <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto">
                            <div className="flex gap-10">
                                <div className="w-48 shrink-0 space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Visual Asset</label>
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full aspect-square bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group overflow-hidden"
                                    >
                                        {previewUrl ? (
                                            <img src={previewUrl} className="w-full h-full object-cover" />
                                        ) : (
                                            <>
                                                <Upload className="w-8 h-8 text-slate-300 group-hover:text-blue-500" />
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Upload Node</span>
                                            </>
                                        )}
                                    </div>
                                    <input type="file" ref={fileInputRef} onChange={(e) => { const file = e.target.files[0]; if(file) { setImageFile(file); setPreviewUrl(URL.createObjectURL(file)); } }} className="hidden" accept="image/*" />
                                </div>
                                <div className="flex-1 space-y-8">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Node Identity Name</label>
                                        <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="E.g. Fresh Groceries" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all uppercase tracking-tight" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Taxonomy Type</label>
                                            <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                <option value="header">Header Node</option><option value="unit">Unit Node</option><option value="category">Category Node</option>
                                            </select>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Parent Nexus</label>
                                            <select value={formData.parentId} onChange={(e) => setFormData({ ...formData, parentId: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                <option value="">No Parent (Root)</option>
                                                {parentUnits.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Strategic Narrative</label>
                                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Narrative for taxonomy discovery context..." className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-600 outline-none min-h-[100px] resize-none" />
                            </div>

                            <div className="grid grid-cols-2 gap-8 pt-4">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Node Identifier (Slug)</label>
                                    <input type="text" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} placeholder="e.g. fresh-groceries" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-500 outline-none" />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational State</label>
                                    <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                        <option value="active">ACTIVE</option><option value="inactive">INACTIVE</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                            <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
                            <button 
                                onClick={handleSave} disabled={isSaving}
                                className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-emerald-400" />} Commit Node
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 flex flex-col items-center text-center bg-slate-50/50 border-b border-slate-100">
                            <div className="w-20 h-20 rounded-[2rem] bg-rose-500 shadow-xl shadow-rose-100 text-white flex items-center justify-center mb-6">
                                <AlertTriangle className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Prune Taxonomy Node</h3>
                            <p className="text-sm font-medium text-slate-600 mt-6 leading-relaxed px-4">
                                You are about to permanently remove the taxonomy node <span className="font-black text-slate-900 uppercase">{deleteTarget?.name}</span>. This will recursively disconnect all children from the network.
                            </p>
                        </div>
                        <div className="p-8 flex gap-4 bg-white">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
                            <button onClick={confirmDelete} className="flex-[2] py-4 bg-rose-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-rose-100 hover:bg-rose-700 transition-all active:scale-95">
                                Delete Node
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CategoryManagement;
