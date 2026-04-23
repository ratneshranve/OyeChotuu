import React, { useEffect, useMemo, useState } from 'react';
import Card from '@shared/components/ui/Card';
import PageHeader from '@shared/components/ui/PageHeader';
import { adminApi } from '../../services/adminApi';
import { toast } from 'sonner';

export default function DailyDeliveries() {
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [rows, setRows] = useState([]);
    const [selected, setSelected] = useState([]);

    const load = async () => {
        try {
            const res = await adminApi.getMilkDeliveries({ date });
            setRows(res?.data?.result?.items || []);
            setSelected([]);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load deliveries');
        }
    };

    useEffect(() => {
        load();
    }, [date]);

    const allSelected = useMemo(() => rows.length > 0 && selected.length === rows.length, [rows, selected]);

    const toggleRow = (id) => {
        setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const markOne = async (id, status) => {
        try {
            await adminApi.updateMilkDeliveryStatus(id, status);
            load();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Action failed');
        }
    };

    const markBulk = async (status) => {
        if (!selected.length) return;
        try {
            await adminApi.bulkUpdateMilkDeliveryStatus(selected, status);
            load();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Bulk action failed');
        }
    };

    return (
        <div className="ds-section-spacing">
            <PageHeader
                title="Daily Deliveries"
                description="Operational delivery execution page"
                actions={<input className="border rounded-xl px-3 py-2" type="date" value={date} onChange={(e) => setDate(e.target.value)} />}
            />

            <Card title="Deliveries" className="ring-1 ring-slate-100">
                <div className="mb-3 flex items-center gap-2">
                    <button className="px-3 py-2 rounded-lg bg-green-600 text-white text-sm" onClick={() => markBulk('delivered')}>Bulk Mark Delivered</button>
                    <button className="px-3 py-2 rounded-lg bg-amber-500 text-white text-sm" onClick={() => markBulk('skipped')}>Bulk Mark Skipped</button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left border-b">
                                <th className="py-2"><input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? [] : rows.map((r) => r._id))} /></th>
                                <th>User</th><th>Qty</th><th>Address</th><th>Status</th><th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r._id} className="border-b">
                                    <td className="py-2"><input type="checkbox" checked={selected.includes(r._id)} onChange={() => toggleRow(r._id)} /></td>
                                    <td>{r.user?.name || 'User'} ({r.user?.phone || '-'})</td>
                                    <td>{r.quantity} L</td>
                                    <td>{r.address?.street || r.address?.city || '-'}</td>
                                    <td>{r.status}</td>
                                    <td className="space-x-2">
                                        <button className="text-green-700" onClick={() => markOne(r._id, 'delivered')}>Delivered</button>
                                        <button className="text-amber-700" onClick={() => markOne(r._id, 'skipped')}>Skipped</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
