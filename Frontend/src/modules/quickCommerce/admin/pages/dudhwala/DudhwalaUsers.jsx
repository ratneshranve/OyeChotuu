import React, { useEffect, useState } from 'react';
import Card from '@shared/components/ui/Card';
import PageHeader from '@shared/components/ui/PageHeader';
import { adminApi } from '../../services/adminApi';
import { toast } from 'sonner';

export default function DudhwalaUsers() {
    const [items, setItems] = useState([]);

    const load = async () => {
        try {
            const res = await adminApi.getDudhwalaUsers();
            setItems(res?.data?.result?.items || res?.data?.results || []);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load users');
        }
    };

    useEffect(() => {
        load();
    }, []);

    return (
        <div className="ds-section-spacing">
            <PageHeader title="Subscribers Users" description="Only users who subscribed to Dudhwala plan" />
            <Card className="ring-1 ring-slate-100" title="Subscribers List">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left border-b">
                                <th className="py-2">Name</th><th>Phone</th><th>Active Plans</th><th>Total Spent</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((u) => (
                                <tr key={u._id} className="border-b">
                                    <td className="py-2">{u.name}</td>
                                    <td>{u.phone}</td>
                                    <td>{u.activePlansCount}</td>
                                    <td>Rs {Number(u.totalSpent || 0).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
