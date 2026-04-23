import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft, RefreshCw, Store, Calendar, BadgeCheck, Clock,
  FileText, Mail, Phone, MapPin, ShieldCheck, Tag, Info, ExternalLink,
  User, CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '../services/adminApi';
import { cn } from '@/lib/utils';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const infoValue = (value, fallback = 'Not provided') => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string' && !value.trim()) return fallback;
  return value;
};

const SellerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [seller, setSeller] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSeller = async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getSellerRequests({ status: 'approved', limit: 500 });
      const items = response?.data?.result?.items || response?.data?.data?.items || response?.data?.result || [];
      const matchedSeller = Array.isArray(items) ? items.find((item) => String(item?._id || item?.id) === String(id)) : null;
      setSeller(matchedSeller || null);
      if (!matchedSeller) toast.error('Approved seller not found');
    } catch (error) {
      setSeller(null);
      toast.error('Failed to load seller details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadSeller(); }, [id]);

  const documentItems = useMemo(() => {
    if (!seller?.documents) return [];
    return [
      { label: 'GST Number', value: seller.documents.gstNumber },
      { label: 'PAN Number', value: seller.documents.panNumber },
      { label: 'FSSAI Number', value: seller.documents.fssaiNumber },
      { label: 'Shop License', value: seller.documents.shopLicenseNumber },
    ].filter((item) => item.value);
  }, [seller]);

  const detailCards = useMemo(() => {
    if (!seller) return [];
    return [
      { label: 'Business type', value: seller.category || seller?.shopInfo?.businessType, icon: Tag },
      { label: 'Service zone', value: seller?.shopInfo?.zoneName, icon: MapPin },
      { label: 'Opening hours', value: seller?.shopInfo?.openingHours, icon: Clock },
      { label: 'Service radius', value: seller?.serviceRadius ? `${seller.serviceRadius} km` : '', icon: ShieldCheck },
    ];
  }, [seller]);

  if (isLoading) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
            <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-medium text-slate-500">Accessing store dossier...</p>
        </div>
    );
  }

  if (!seller) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 p-8 text-center">
              <Store className="h-16 w-16 text-slate-300" />
              <h2 className="text-xl font-bold text-slate-900">Store Not Found</h2>
              <button onClick={() => navigate(-1)} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">Return to Sellers</button>
          </div>
      );
  }

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600 shadow-sm"><ChevronLeft className="h-5 w-5" /></button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Seller Dossier</h1>
            <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-medium">Quick Commerce Verified Partner</p>
          </div>
        </div>
        <button onClick={loadSeller} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 shadow-sm"><RefreshCw className="h-4 w-4" /> Refresh Data</button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="xl:col-span-2 space-y-6">
            {/* Primary Profile Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-orange-400 to-orange-600"></div>
                <div className="px-8 pb-8">
                    <div className="relative -mt-12 flex items-end justify-between gap-6 mb-6">
                        <div className="h-24 w-24 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-200">
                            <div className="w-full h-full rounded-xl bg-orange-50 flex items-center justify-center font-bold text-orange-600 text-3xl">{seller.shopName?.[0] || 'S'}</div>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> {seller.status || 'Verified'}</span>
                            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider">Partner since {new Date(seller.createdAt).getFullYear()}</span>
                        </div>
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 leading-none">{seller.shopName || 'Unnamed Store'}</h2>
                        <div className="flex items-center gap-4 mt-3">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600"><User className="w-4 h-4 text-slate-400" /> {infoValue(seller.ownerName)}</div>
                            <div className="h-1 w-1 rounded-full bg-slate-300"></div>
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600"><MapPin className="w-4 h-4 text-slate-400" /> {infoValue(seller.shopInfo?.zoneName)}</div>
                        </div>
                        <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Info className="w-5 h-5 text-blue-500" />
                                <p className="text-xs font-semibold text-slate-600">{infoValue(seller.location, 'No precise location coordinates registered.')}</p>
                            </div>
                            <button className="text-blue-600 hover:underline text-xs font-bold flex items-center gap-1"><ExternalLink className="w-3 h-3" /> View on Maps</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Verification Documents */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-6">
                    <FileText className="h-5 w-5 text-blue-500" />
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Compliance & Documents</h3>
                </div>
                {documentItems.length ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {documentItems.map((doc) => (
                            <div key={doc.label} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-all">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{doc.label}</p>
                                <p className="text-sm font-bold text-slate-800 break-all">{doc.value}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <FileText className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs font-medium text-slate-400">No verification documents on file.</p>
                    </div>
                )}
            </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6">Communication</h3>
                <div className="space-y-5">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 text-blue-600"><Mail className="w-5 h-5" /></div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</p>
                            <p className="text-sm font-bold text-slate-900 mt-0.5">{infoValue(seller.email)}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0 text-emerald-600"><Phone className="w-5 h-5" /></div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</p>
                            <p className="text-sm font-bold text-slate-900 mt-0.5">{infoValue(seller.phone)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Operational Metrics */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6">Operational Info</h3>
                <div className="space-y-4">
                    {detailCards.map((item) => (
                        <div key={item.label} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-3">
                                <item.icon className="w-4 h-4 text-slate-400" />
                                <span className="text-xs font-bold text-slate-500">{item.label}</span>
                            </div>
                            <span className="text-xs font-bold text-slate-900">{infoValue(item.value)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* System Log */}
            <div className="bg-blue-50 rounded-2xl border border-blue-100 p-6">
                <h3 className="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-4 flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> System Audit</h3>
                <div className="space-y-4">
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Approved At</span>
                        <span className="text-xs font-bold text-blue-900">{formatDate(seller.approvedAt || seller.applicationDate)}</span>
                    </div>
                    <div className="pt-3 border-t border-blue-100">
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1 block">Admin Notes</span>
                        <p className="text-xs font-semibold text-blue-800 leading-relaxed italic">"{infoValue(seller.approvalNotes, 'No internal logs registered.')}"</p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDetail;
