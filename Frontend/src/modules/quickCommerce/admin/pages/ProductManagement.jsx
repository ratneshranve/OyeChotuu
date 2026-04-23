import React, { useState, useMemo, useEffect } from 'react';
import { adminApi } from '../services/adminApi';
import { toast } from 'sonner';
import {
    Search, Plus, Eye, Pencil, Trash2, Package, RefreshCw, ChevronLeft, ChevronRight,
    Camera, Info, LayoutGrid, Tag, AlertCircle, CheckCircle2, ChevronDown,
    Filter, X, ShoppingCart, ArrowUpRight, BarChart3, MoreVertical, Loader2,
    Store, Layers, AlertTriangle, Zap, Sparkles, Box, ListTree, Target,
    ShieldCheck, ArrowRightCircle, IndianRupee, History, Smartphone,
    FileText, Image as ImageIcon, Upload, Activity, Share2, Calendar,
    UserCheck, Database, Palette, Boxes, GitBranch
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Pagination from '@shared/components/ui/Pagination';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [modalTab, setModalTab] = useState('general');

    const [formData, setFormData] = useState({
        name: '', slug: '', sku: '', description: '', price: '', salePrice: '',
        stock: '', lowStockAlert: 5, unit: 'packet', header: '', categoryId: '',
        subcategoryId: '', status: 'active', isFeatured: false, tags: '',
        weight: '', brand: '', mainImage: null, galleryImages: [],
        variants: [{ id: Date.now(), name: 'Default', price: '', salePrice: '', stock: '', sku: '' }]
    });

    const [viewingVariants, setViewingVariants] = useState(null);
    const [isVariantsViewModalOpen, setIsVariantsViewModalOpen] = useState(false);

    const fetchCategories = async () => {
        try {
            const response = await adminApi.getCategoryTree();
            if (response.data.success) {
                setCategories(response.data.results || response.data.result || []);
            }
        } catch (error) { console.error('Failed to fetch categories'); }
    };

    const fetchProducts = async (requestedPage = 1) => {
        setIsLoading(true);
        try {
            const params = { page: requestedPage, limit: pageSize };
            if (searchTerm) params.search = searchTerm;
            if (filterCategory !== 'all') params.category = filterCategory;
            if (filterStatus !== 'all') params.status = filterStatus;

            const response = await adminApi.getProducts(params);
            if (response.data.success) {
                const payload = response.data.result || {};
                const list = Array.isArray(payload.items) ? payload.items : (response.data.results || []);
                setProducts(list);
                setTotal(typeof payload.total === 'number' ? payload.total : list.length);
                setPage(typeof payload.page === 'number' ? payload.page : requestedPage);
            }
        } catch (error) { toast.error('Failed to hydrate inventory matrix'); }
        finally { setIsLoading(false); }
    };

    useEffect(() => { fetchCategories(); }, []);
    useEffect(() => {
        const timer = setTimeout(() => { fetchProducts(1); }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm, filterCategory, filterStatus, pageSize]);

    const handleSave = async () => {
        if (!editingItem) return toast.error('Only product editing is allowed for admins');
        if (!formData.name || !formData.price || !formData.stock || !formData.header || !formData.categoryId || !formData.subcategoryId) {
            return toast.error('Please fill all required protocol fields');
        }

        setIsSaving(true);
        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('slug', formData.slug);
            data.append('sku', formData.sku);
            data.append('description', formData.description);
            data.append('price', Number(formData.price));
            data.append('salePrice', Number(formData.salePrice) || 0);
            data.append('stock', Number(formData.stock));
            data.append('lowStockAlert', Number(formData.lowStockAlert) || 5);
            data.append('unit', formData.unit);
            data.append('headerId', formData.header);
            data.append('categoryId', formData.categoryId);
            data.append('subcategoryId', formData.subcategoryId);
            data.append('status', formData.status);
            data.append('isFeatured', formData.isFeatured);
            data.append('tags', formData.tags);
            data.append('weight', formData.weight);
            data.append('brand', formData.brand);
            data.append('variants', JSON.stringify(formData.variants));

            if (formData.mainImage instanceof File) data.append('mainImage', formData.mainImage);
            formData.galleryImages.forEach(img => { if (img instanceof File) data.append('galleryImages', img); });

            const response = await adminApi.updateProduct(editingItem._id, data);
            if (response.data.success) {
                toast.success('Inventory protocol updated successfully');
                setIsProductModalOpen(false);
                fetchProducts(page);
            }
        } catch (error) { toast.error(error.response?.data?.message || 'Inventory synchronization failed'); }
        finally { setIsSaving(false); }
    };

    const confirmDelete = async () => {
        try {
            const response = await adminApi.deleteProduct(itemToDelete._id);
            if (response.data.success) {
                toast.success('Node pruned successfully');
                setIsDeleteModalOpen(false);
                fetchProducts(page);
            }
        } catch (error) { toast.error('Pruning protocol failed'); }
    };

    const handleEdit = (product) => {
        setEditingItem(product);
        setFormData({
            name: product.name || '',
            slug: product.slug || '',
            sku: product.sku || '',
            description: product.description || '',
            price: product.price || '',
            salePrice: product.salePrice || '',
            stock: product.stock || '',
            lowStockAlert: product.lowStockAlert || 5,
            unit: product.unit || 'packet',
            header: product.headerId?._id || product.headerId || '',
            categoryId: product.categoryId?._id || product.categoryId || '',
            subcategoryId: product.subcategoryId?._id || product.subcategoryId || '',
            status: product.status || 'active',
            isFeatured: product.isFeatured || false,
            tags: Array.isArray(product.tags) ? product.tags.join(', ') : (product.tags || ''),
            weight: product.weight || '',
            brand: product.brand || '',
            mainImage: product.image,
            galleryImages: product.images || [],
            variants: Array.isArray(product.variants) && product.variants.length > 0 
                ? product.variants.map(v => ({ ...v, id: v._id || Date.now() }))
                : [{ id: Date.now(), name: 'Default', price: product.price, salePrice: product.salePrice, stock: product.stock, sku: product.sku }]
        });
        setModalTab('general');
        setIsProductModalOpen(true);
    };

    return (
        <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-100">
                                <Package className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Inventory Matrix</h1>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Global Entity & Asset Management Hub</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => fetchProducts(page)} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-slate-100">
                                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
                            </button>
                            <div className="h-10 w-px bg-slate-100 mx-2" />
                            <div className="flex items-center gap-2 px-6 py-2.5 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Entity Nodes</span>
                                <span className="text-sm font-black text-slate-900">{total}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter & Search Protocol */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-4 flex-1">
                            <div className="relative group flex-1 max-w-md">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search entity identity, SKU or brand..." className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all" />
                            </div>
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-6 py-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none text-slate-600 cursor-pointer">
                                <option value="all">Global Status</option><option value="active">Active</option><option value="draft">Draft</option><option value="out_of_stock">Out of Stock</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Product Nodes List */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Entity Asset</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity & Metrics</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Taxonomy Matrix</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock Node</th>
                                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {isLoading ? (
                                    <tr><td colSpan={5} className="py-24 text-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" /><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Syncing Inventory Ledger</p></td></tr>
                                ) : products.length === 0 ? (
                                    <tr><td colSpan={5} className="py-24 text-center opacity-20"><Box className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest">No entity nodes found</p></td></tr>
                                ) : products.map((product) => (
                                    <tr key={product._id} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shrink-0 shadow-sm group-hover:border-blue-200 transition-all relative">
                                                {product.image ? (
                                                    <img src={product.image} className="w-full h-full object-cover p-2" alt="" />
                                                ) : <Package className="w-6 h-6 text-slate-200" />}
                                                {product.isFeatured && <div className="absolute top-1 right-1"><Sparkles className="w-3 h-3 text-orange-400 fill-orange-400" /></div>}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-slate-900 tracking-tight uppercase leading-tight">{product.name}</span>
                                                <div className="flex items-center gap-3 mt-1.5">
                                                    <span className="text-[10px] font-mono font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">{product.sku || 'NO-SKU'}</span>
                                                    <div className="h-3 w-px bg-slate-200" />
                                                    <span className="text-sm font-black text-slate-900">₹{product.salePrice || product.price}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 bg-slate-100 rounded-md text-[8px] font-black text-slate-500 uppercase">{product.headerId?.name || 'Header'}</span>
                                                    <ChevronRight className="w-2.5 h-2.5 text-slate-300" />
                                                    <span className="px-2 py-0.5 bg-slate-100 rounded-md text-[8px] font-black text-slate-500 uppercase">{product.categoryId?.name || 'Category'}</span>
                                                </div>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{product.subcategoryId?.name || 'Subcategory'}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-2">
                                                    <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", (product.stock || 0) > (product.lowStockAlert || 5) ? "bg-emerald-500" : "bg-rose-500")} />
                                                    <span className="text-sm font-black text-slate-900">{product.stock || 0}</span>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase">{product.unit}</span>
                                                </div>
                                                <span className={cn(
                                                    "text-[8px] font-black uppercase mt-1 px-1.5 py-0.5 rounded w-fit",
                                                    product.status === 'active' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                                                )}>{product.status}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => { setViewingVariants(product); setIsVariantsViewModalOpen(true); }} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleEdit(product)} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-xl transition-all shadow-sm">
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => { setItemToDelete(product); setIsDeleteModalOpen(true); }} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:border-rose-100 rounded-xl transition-all shadow-sm">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    <div className="p-8 border-t border-slate-50 bg-slate-50/30">
                        <Pagination 
                            currentPage={page} 
                            totalPages={Math.ceil(total / pageSize)} 
                            onPageChange={(p) => fetchProducts(p)} 
                        />
                    </div>
                </div>

                {/* Inventory Insight */}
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
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">Inventory Intelligence</h4>
                            </div>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Entity node precision ensures supply-chain integrity. Real-time stock telemetry and taxonomy binding drive conversion metrics across all discovery paths.
                            </p>
                        </div>
                        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center gap-3">
                            Audit Performance Matrix <ArrowRightCircle className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Inventory Orchestration Modal */}
            {isProductModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                                    <Box className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Inventory Orchestration</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Entity Node Modulation Protocol</p>
                                </div>
                            </div>
                            <button onClick={() => setIsProductModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>

                        <div className="flex h-[600px]">
                            {/* Sidebar Tabs */}
                            <div className="w-64 border-r border-slate-100 bg-slate-50/30 p-6 space-y-2">
                                {[
                                    { id: 'general', label: 'General Node', icon: Tag },
                                    { id: 'pricing', label: 'Pricing & Flow', icon: IndianRupee },
                                    { id: 'taxonomy', label: 'Taxonomy Matrix', icon: GitBranch },
                                    { id: 'operations', label: 'Operations', icon: Activity },
                                    { id: 'assets', label: 'Asset Gallery', icon: ImageIcon },
                                    { id: 'variants', label: 'Entity Variants', icon: Boxes },
                                ].map((tab) => (
                                    <button 
                                        key={tab.id} onClick={() => setModalTab(tab.id)}
                                        className={cn(
                                            "w-full flex items-center gap-3 px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all text-left",
                                            modalTab === tab.id ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50"
                                        )}
                                    >
                                        <tab.icon className="w-4 h-4 shrink-0" /> {tab.label}
                                    </button>
                                ))}
                                
                                {/* Live Preview Card */}
                                <div className="mt-auto p-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
                                    <div className="aspect-square bg-slate-50 rounded-2xl mb-3 flex items-center justify-center overflow-hidden">
                                        {formData.mainImage ? <img src={typeof formData.mainImage === 'string' ? formData.mainImage : URL.createObjectURL(formData.mainImage)} className="w-full h-full object-cover p-2" /> : <Package className="w-8 h-8 text-slate-200" />}
                                    </div>
                                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight truncate leading-tight">{formData.name || 'Entity Name'}</p>
                                    <p className="text-[9px] font-black text-blue-600 mt-1">₹{formData.salePrice || formData.price || '0.00'}</p>
                                </div>
                            </div>

                            <div className="flex-1 p-10 overflow-y-auto space-y-8 scrollbar-premium">
                                {modalTab === 'general' && (
                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Entity Name</label>
                                            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="E.g. Premium Avocado" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none uppercase tracking-tight" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Slug Identifier</label>
                                                <input type="text" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-500 outline-none" />
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SKU Protocol</label>
                                                <input type="text" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-mono font-black text-blue-600 outline-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Entity Narrative</label>
                                            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Narrative for discovery context..." className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-600 outline-none min-h-[150px] resize-none leading-relaxed" />
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'pricing' && (
                                    <div className="space-y-8">
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base Price (₹)</label>
                                                <input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-lg font-black text-slate-900 outline-none" />
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sale Price (₹)</label>
                                                <input type="number" value={formData.salePrice} onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-lg font-black text-emerald-600 outline-none" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit Modulation</label>
                                                <select value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                    <option value="packet">PACKET</option><option value="kg">KILOGRAM</option><option value="gram">GRAM</option><option value="liter">LITER</option><option value="piece">PIECE</option>
                                                </select>
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Entity Weight</label>
                                                <input type="text" value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} placeholder="E.g. 500g" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Brand Identity</label>
                                            <input type="text" value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-black text-slate-900 outline-none" />
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'taxonomy' && (
                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Layers className="w-3 h-3" /> Header Node</label>
                                            <select value={formData.header} onChange={(e) => setFormData({ ...formData, header: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                <option value="">SELECT HEADER</option>
                                                {categories.filter(c => c.type === 'header').map(c => <option key={c._id} value={c._id}>{c.name.toUpperCase()}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><GitBranch className="w-3 h-3" /> Taxonomy Category</label>
                                            <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                <option value="">SELECT CATEGORY</option>
                                                {categories.find(c => c._id === formData.header)?.children?.filter(c => c.type === 'category').map(c => <option key={c._id} value={c._id}>{c.name.toUpperCase()}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ListTree className="w-3 h-3" /> Sub-Taxonomy Node</label>
                                            <select value={formData.subcategoryId} onChange={(e) => setFormData({ ...formData, subcategoryId: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                <option value="">SELECT SUBCATEGORY</option>
                                                {categories.find(c => c._id === formData.header)?.children?.find(c => c._id === formData.categoryId)?.children?.map(c => <option key={c._id} value={c._id}>{c.name.toUpperCase()}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'operations' && (
                                    <div className="space-y-8">
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock Telemetry</label>
                                                <input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-lg font-black text-slate-900 outline-none" />
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Low Stock Threshold</label>
                                                <input type="number" value={formData.lowStockAlert} onChange={(e) => setFormData({ ...formData, lowStockAlert: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-lg font-black text-rose-500 outline-none" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational State</label>
                                                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none">
                                                    <option value="active">ACTIVE</option><option value="draft">DRAFT</option><option value="out_of_stock">OUT OF STOCK</option>
                                                </select>
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Featured Protocol</label>
                                                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                    <input type="checkbox" checked={formData.isFeatured} onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })} className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500" />
                                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Global Spotlight</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'assets' && (
                                    <div className="space-y-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><ImageIcon className="w-3 h-3" /> Primary Asset</label>
                                            <div className="w-48 aspect-square bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group overflow-hidden relative">
                                                {formData.mainImage ? (
                                                    <img src={typeof formData.mainImage === 'string' ? formData.mainImage : URL.createObjectURL(formData.mainImage)} className="w-full h-full object-cover p-4" />
                                                ) : (
                                                    <>
                                                        <Upload className="w-8 h-8 text-slate-300 group-hover:text-blue-500" />
                                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Upload Asset</span>
                                                    </>
                                                )}
                                                <input type="file" onChange={(e) => setFormData({ ...formData, mainImage: e.target.files[0] })} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><LayoutGrid className="w-3 h-3" /> Gallery Matrix</label>
                                            <div className="grid grid-cols-4 gap-4">
                                                {formData.galleryImages.map((img, i) => (
                                                    <div key={i} className="aspect-square bg-slate-50 rounded-2xl border border-slate-100 relative group overflow-hidden">
                                                        <img src={typeof img === 'string' ? img : URL.createObjectURL(img)} className="w-full h-full object-cover p-2" />
                                                        <button onClick={() => setFormData({ ...formData, galleryImages: formData.galleryImages.filter((_, idx) => idx !== i) })} className="absolute top-2 right-2 p-1.5 bg-white rounded-lg shadow-sm text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
                                                    </div>
                                                ))}
                                                <div className="aspect-square bg-slate-50 rounded-2xl border-2 border-dashed border-slate-100 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all relative">
                                                    <Plus className="w-6 h-6 text-slate-300" />
                                                    <input type="file" multiple onChange={(e) => setFormData({ ...formData, galleryImages: [...formData.galleryImages, ...Array.from(e.target.files)] })} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {modalTab === 'variants' && (
                                    <div className="space-y-8">
                                        <div className="flex items-center justify-between">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entity Variant Matrix</h4>
                                            <button onClick={() => setFormData({ ...formData, variants: [...formData.variants, { id: Date.now(), name: '', price: '', salePrice: '', stock: '', sku: '' }] })} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg shadow-slate-100">
                                                <Plus className="w-3.5 h-3.5 text-orange-400" /> New Variant
                                            </button>
                                        </div>
                                        <div className="space-y-4">
                                            {formData.variants.map((v, i) => (
                                                <div key={v.id} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-6 relative group">
                                                    <div className="grid grid-cols-2 gap-6">
                                                        <input type="text" value={v.name} onChange={(e) => { const vs = [...formData.variants]; vs[i].name = e.target.value; setFormData({ ...formData, variants: vs }); }} placeholder="Variant Identity (e.g. 1kg)" className="p-3 bg-white border border-slate-100 rounded-xl text-xs font-black uppercase tracking-tight outline-none" />
                                                        <input type="text" value={v.sku} onChange={(e) => { const vs = [...formData.variants]; vs[i].sku = e.target.value.toUpperCase(); setFormData({ ...formData, variants: vs }); }} placeholder="SKU Protocol" className="p-3 bg-white border border-slate-100 rounded-xl text-xs font-mono font-black text-blue-600 outline-none" />
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-6">
                                                        <div className="space-y-2">
                                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Price (₹)</span>
                                                            <input type="number" value={v.price} onChange={(e) => { const vs = [...formData.variants]; vs[i].price = e.target.value; setFormData({ ...formData, variants: vs }); }} className="w-full p-3 bg-white border border-slate-100 rounded-xl text-sm font-black outline-none" />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Sale (₹)</span>
                                                            <input type="number" value={v.salePrice} onChange={(e) => { const vs = [...formData.variants]; vs[i].salePrice = e.target.value; setFormData({ ...formData, variants: vs }); }} className="w-full p-3 bg-white border border-slate-100 rounded-xl text-sm font-black text-emerald-600 outline-none" />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock</span>
                                                            <input type="number" value={v.stock} onChange={(e) => { const vs = [...formData.variants]; vs[i].stock = e.target.value; setFormData({ ...formData, variants: vs }); }} className="w-full p-3 bg-white border border-slate-100 rounded-xl text-sm font-black outline-none" />
                                                        </div>
                                                    </div>
                                                    {formData.variants.length > 1 && (
                                                        <button onClick={() => setFormData({ ...formData, variants: formData.variants.filter((_, idx) => idx !== i) })} className="absolute -top-2 -right-2 p-2 bg-white border border-slate-100 text-rose-500 rounded-xl shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-4 h-4" /></button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                            <button onClick={() => setIsProductModalOpen(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Abort</button>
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

            {/* Variants View Modal */}
            {isVariantsViewModalOpen && viewingVariants && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg">
                                    <Boxes className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">{viewingVariants.name}</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Variant Matrix Visualization</p>
                                </div>
                            </div>
                            <button onClick={() => setIsVariantsViewModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="w-6 h-6" /></button>
                        </div>
                        <div className="p-10 space-y-6">
                            {(viewingVariants.variants || []).map((v, i) => (
                                <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center">
                                            <span className="text-[10px] font-black text-slate-400">V{i+1}</span>
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{v.name || 'Default'}</p>
                                            <p className="text-[9px] font-mono font-black text-blue-600 mt-0.5">{v.sku || 'NO-SKU'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                        <div className="text-right">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Price</p>
                                            <p className="text-sm font-black text-slate-900">₹{v.salePrice || v.price}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Stock</p>
                                            <p className="text-sm font-black text-slate-900">{v.stock || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-8 bg-slate-50 border-t border-slate-100">
                            <button onClick={() => setIsVariantsViewModalOpen(false)} className="w-full py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Close Matrix</button>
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
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Prune Entity Node</h3>
                            <p className="text-sm font-medium text-slate-600 mt-6 leading-relaxed px-4">
                                You are about to permanently remove the entity node <span className="font-black text-slate-900 uppercase">{itemToDelete?.name}</span> from the inventory matrix. This manifest update is irreversible.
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

export default ProductManagement;
