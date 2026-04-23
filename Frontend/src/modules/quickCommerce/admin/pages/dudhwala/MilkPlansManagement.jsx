import React, { useEffect, useState } from 'react';
import Card from '@shared/components/ui/Card';
import PageHeader from '@shared/components/ui/PageHeader';
import { adminApi } from '../../services/adminApi';
import { toast } from 'sonner';

const initialForm = {
    name: '',
    type: 'cow',
    pricePerLitre: 60,
    availableQuantityOptions: '0.5,1,2',
    timeSlots: '5-7 AM,7-9 AM',
    isActive: true,
    description: '',
};

export default function MilkPlansManagement() {
    const [plans, setPlans] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadPlans = async () => {
        try {
            setLoading(true);
            const res = await adminApi.getMilkPlans({ includeInactive: true });
            setPlans(res?.data?.results || res?.data?.result?.items || []);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load plans');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPlans();
    }, []);

    const onSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            ...form,
            pricePerLitre: Number(form.pricePerLitre || 0),
            availableQuantityOptions: String(form.availableQuantityOptions || '')
                .split(',')
                .map((v) => Number(v.trim()))
                .filter((n) => Number.isFinite(n) && n > 0),
            timeSlots: String(form.timeSlots || '')
                .split(',')
                .map((v) => v.trim())
                .filter(Boolean),
        };

        try {
            if (editingId) {
                await adminApi.updateMilkPlan(editingId, payload);
                toast.success('Plan updated');
            } else {
                await adminApi.createMilkPlan(payload);
                toast.success('Plan created');
            }
            setForm(initialForm);
            setEditingId(null);
            loadPlans();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Unable to save plan');
        }
    };

    const editPlan = (plan) => {
        setEditingId(plan._id);
        setForm({
            name: plan.name || '',
            type: plan.type || 'cow',
            pricePerLitre: plan.pricePerLitre || 0,
            availableQuantityOptions: (plan.availableQuantityOptions || []).join(','),
            timeSlots: (plan.timeSlots || []).join(','),
            isActive: plan.isActive !== false,
            description: plan.description || '',
        });
    };

    const toggleStatus = async (plan) => {
        try {
            await adminApi.updateMilkPlanStatus(plan._id, !(plan.isActive === true));
            loadPlans();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Unable to update status');
        }
    };

    return (
        <div className="ds-section-spacing">
            <PageHeader title="Milk Plans Management" description="Create and manage Dudhwala plans" />

            <Card title={editingId ? 'Edit Plan' : 'Add Plan'} className="ring-1 ring-slate-100">
                <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input className="border rounded-xl px-3 py-2" placeholder="Plan name" value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} required />
                    <select className="border rounded-xl px-3 py-2" value={form.type} onChange={(e) => setForm((s) => ({ ...s, type: e.target.value }))}>
                        <option value="cow">Cow</option>
                        <option value="buffalo">Buffalo</option>
                        <option value="mix">Mix</option>
                        <option value="other">Other</option>
                    </select>
                    <input className="border rounded-xl px-3 py-2" type="number" step="0.01" placeholder="Price / litre" value={form.pricePerLitre} onChange={(e) => setForm((s) => ({ ...s, pricePerLitre: e.target.value }))} required />
                    <input className="border rounded-xl px-3 py-2" placeholder="Qty options: 0.5,1,2" value={form.availableQuantityOptions} onChange={(e) => setForm((s) => ({ ...s, availableQuantityOptions: e.target.value }))} required />
                    <input className="border rounded-xl px-3 py-2 md:col-span-2" placeholder="Time slots: 5-7 AM,7-9 AM" value={form.timeSlots} onChange={(e) => setForm((s) => ({ ...s, timeSlots: e.target.value }))} required />
                    <input className="border rounded-xl px-3 py-2 md:col-span-2" placeholder="Description" value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} />
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((s) => ({ ...s, isActive: e.target.checked }))} /> Active</label>
                    <div className="flex justify-end gap-2 md:col-span-2">
                        {editingId && <button type="button" className="px-4 py-2 rounded-xl border" onClick={() => { setEditingId(null); setForm(initialForm); }}>Cancel</button>}
                        <button className="px-4 py-2 rounded-xl bg-primary text-white" type="submit">{editingId ? 'Update Plan' : 'Create Plan'}</button>
                    </div>
                </form>
            </Card>

            <Card title="Plans List" className="ring-1 ring-slate-100">
                {loading ? (
                    <div className="text-sm text-slate-500">Loading plans...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left border-b">
                                    <th className="py-2">Name</th><th>Type</th><th>Price/L</th><th>Qty options</th><th>Time slots</th><th>Status</th><th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {plans.map((p) => (
                                    <tr key={p._id} className="border-b">
                                        <td className="py-2 font-semibold">{p.name}</td>
                                        <td>{p.type}</td>
                                        <td>{p.pricePerLitre}</td>
                                        <td>{(p.availableQuantityOptions || []).join(', ')}</td>
                                        <td>{(p.timeSlots || []).join(', ')}</td>
                                        <td>{p.isActive ? 'Active' : 'Disabled'}</td>
                                        <td className="space-x-2">
                                            <button className="text-blue-600" onClick={() => editPlan(p)}>Edit</button>
                                            <button className="text-orange-600" onClick={() => toggleStatus(p)}>{p.isActive ? 'Disable' : 'Enable'}</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
}
