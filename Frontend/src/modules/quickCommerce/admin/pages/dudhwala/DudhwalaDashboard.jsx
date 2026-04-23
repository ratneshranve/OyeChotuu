import React, { useEffect, useState } from 'react';
import Card from '@shared/components/ui/Card';
import PageHeader from '@shared/components/ui/PageHeader';
import { adminApi } from '../../services/adminApi';
import { toast } from 'sonner';

export default function DudhwalaDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            setLoading(true);
            const res = await adminApi.getDudhwalaDashboard();
            setData(res?.data?.result || {});
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load Dudhwala dashboard');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const stats = [
        { label: 'Total Subscribers', value: data?.totalSubscribers ?? 0 },
        { label: 'Active Subscriptions', value: data?.activeSubscriptions ?? 0 },
        { label: 'Today Deliveries', value: data?.todayDeliveries ?? 0 },
        { label: 'Total Milk Required Today (L)', value: data?.totalMilkRequiredToday ?? 0 },
        { label: 'Revenue Daily', value: `Rs ${Number(data?.revenueDaily || 0).toFixed(2)}` },
        { label: 'Revenue Monthly', value: `Rs ${Number(data?.revenueMonthly || 0).toFixed(2)}` },
    ];

    return (
        <div className="ds-section-spacing">
            <PageHeader
                title="Dudhwala Dashboard"
                description="Prepaid milk subscription overview"
                actions={
                    <button className="ds-btn ds-btn-md bg-primary text-white" onClick={load}>
                        Refresh
                    </button>
                }
            />

            {loading ? (
                <div className="text-sm text-slate-500">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {stats.map((s) => (
                        <Card key={s.label} title={s.label} className="ring-1 ring-slate-100">
                            <div className="text-2xl font-black text-slate-900">{s.value}</div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
