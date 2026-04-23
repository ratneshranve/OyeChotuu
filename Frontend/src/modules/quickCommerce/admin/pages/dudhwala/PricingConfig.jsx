import React, { useEffect, useState } from 'react';
import Card from '@shared/components/ui/Card';
import PageHeader from '@shared/components/ui/PageHeader';
import { adminApi } from '../../services/adminApi';
import { toast } from 'sonner';

const initialState = {
    defaultPricePerLitre: 60,
    taxPercent: 0,
    deliveryCharges: 0,
    minOrderQuantity: 0.5,
};

export default function PricingConfig() {
    const [config, setConfig] = useState(initialState);

    const load = async () => {
        try {
            const res = await adminApi.getMilkConfig();
            setConfig({ ...initialState, ...(res?.data?.result || {}) });
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load config');
        }
    };

    useEffect(() => {
        load();
    }, []);

    const save = async (e) => {
        e.preventDefault();
        try {
            await adminApi.updateMilkConfig({
                defaultPricePerLitre: Number(config.defaultPricePerLitre || 0),
                taxPercent: Number(config.taxPercent || 0),
                deliveryCharges: Number(config.deliveryCharges || 0),
                minOrderQuantity: Number(config.minOrderQuantity || 0.5),
            });
            toast.success('Config updated');
            load();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to save config');
        }
    };

    return (
        <div className="ds-section-spacing">
            <PageHeader title="Pricing & Config" description="Global Dudhwala pricing settings" />
            <Card title="Global Settings" className="ring-1 ring-slate-100">
                <form className="grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={save}>
                    <input className="border rounded-xl px-3 py-2" type="number" step="0.01" value={config.defaultPricePerLitre} onChange={(e) => setConfig((s) => ({ ...s, defaultPricePerLitre: e.target.value }))} placeholder="Default price/litre" required />
                    <input className="border rounded-xl px-3 py-2" type="number" step="0.01" value={config.taxPercent} onChange={(e) => setConfig((s) => ({ ...s, taxPercent: e.target.value }))} placeholder="Tax %" required />
                    <input className="border rounded-xl px-3 py-2" type="number" step="0.01" value={config.deliveryCharges} onChange={(e) => setConfig((s) => ({ ...s, deliveryCharges: e.target.value }))} placeholder="Delivery charges" required />
                    <input className="border rounded-xl px-3 py-2" type="number" step="0.1" value={config.minOrderQuantity} onChange={(e) => setConfig((s) => ({ ...s, minOrderQuantity: e.target.value }))} placeholder="Min order qty" required />
                    <div className="md:col-span-2 flex justify-end">
                        <button className="px-4 py-2 rounded-xl bg-primary text-white" type="submit">Save</button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
