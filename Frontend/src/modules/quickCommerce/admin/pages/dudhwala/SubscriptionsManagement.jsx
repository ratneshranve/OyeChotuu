import React, { useEffect, useState } from 'react';
import Card from '@shared/components/ui/Card';
import PageHeader from '@shared/components/ui/PageHeader';
import { adminApi } from '../../services/adminApi';
import { toast } from 'sonner';

export default function SubscriptionsManagement() {
    const [items, setItems] = useState([]);
    const [detail, setDetail] = useState(null);
    const [filters, setFilters] = useState({ status: 'all', milkType: '' });

    const load = async () => {
        try {
            const res = await adminApi.getMilkSubscriptions(filters);
            setItems(res?.data?.result?.items || res?.data?.results || []);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load subscriptions');
        }
    };

    useEffect(() => {
        load();
    }, [filters.status, filters.milkType]);

    const openDetail = async (id) => {
        try {
            const res = await adminApi.getMilkSubscriptionById(id);
            setDetail(res?.data?.result || null);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load details');
        }
    };

    return (
        <div className="ds-section-spacing">
            <PageHeader title="Subscriptions" description="All user milk subscriptions (prepaid)" />

            <Card className="ring-1 ring-slate-100" title="Filters">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <select className="border rounded-xl px-3 py-2" value={filters.status} onChange={(e) => setFilters((s) => ({ ...s, status: e.target.value }))}>
                        <option value="all">All</option>
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                    <select className="border rounded-xl px-3 py-2" value={filters.milkType} onChange={(e) => setFilters((s) => ({ ...s, milkType: e.target.value }))}>
                        <option value="">All milk types</option>
                        <option value="cow">Cow</option>
                        <option value="buffalo">Buffalo</option>
                        <option value="mix">Mix</option>
                    </select>
                </div>
            </Card>

            <Card title="Subscriptions List" className="ring-1 ring-slate-100">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left border-b">
                                <th className="py-2">User</th><th>Phone</th><th>Plan</th><th>Qty</th><th>Days</th><th>Time</th><th>Start</th><th>Status</th><th>Next Delivery</th><th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((s) => (
                                <tr key={s._id} className="border-b">
                                    <td className="py-2">{s.user?.name || 'User'}</td>
                                    <td>{s.user?.phone || '-'}</td>
                                    <td>{s.plan?.name || s.planSnapshot?.name || '-'}</td>
                                    <td>{s.quantity}</td>
                                    <td>{s.repeatType === 'custom' ? (s.selectedDays || []).join(',') : s.repeatType}</td>
                                    <td>{s.timeSlot}</td>
                                    <td>{s.startDate ? new Date(s.startDate).toLocaleDateString() : '-'}</td>
                                    <td>{s.status}</td>
                                    <td>{s.nextDeliveryDate ? new Date(s.nextDeliveryDate).toLocaleDateString() : '-'}</td>
                                    <td><button className="text-blue-600" onClick={() => openDetail(s._id)}>View</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {detail && (
                <Card title="Subscription Detail" className="ring-1 ring-slate-100">
                    <pre className="text-xs bg-slate-50 rounded-xl p-3 overflow-x-auto">{JSON.stringify(detail, null, 2)}</pre>
                </Card>
            )}
        </div>
    );
}
