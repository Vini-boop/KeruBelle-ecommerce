import { useState } from 'react';
import { Tag, Plus, ToggleLeft, ToggleRight, Copy, CheckCircle } from 'lucide-react';
import { useStore } from '../../../providers/StoreProvider';

export function AdminPromotions() {
    const store = useStore();
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const togglePromo = async (id: string) => {
        const promo = store.promotions.find(p => p.id === id);
        if (promo) {
            try {
                await store.updatePromotion(id, { active: !promo.active });
            } catch (error) {
                console.error('Failed to toggle promotion:', error);
            }
        }
    };

    const copyCode = (code: string, id: string) => {
        navigator.clipboard.writeText(code);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Promotions</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage promo codes and active campaigns.</p>
                </div>
                <button className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white rounded-full text-sm font-medium hover:shadow-lg transition-all">
                    <Plus className="w-4 h-4" /> New Promo
                </button>
            </div>

            {/* Promotions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {store.promotions.map((promo) => (
                    <div key={promo.id} className={`bg-white rounded-2xl p-5 border shadow-sm transition-all ${promo.active ? 'border-[#F8C8DC]/30' : 'border-gray-200 opacity-70'}`}>
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Tag className="w-5 h-5 text-[#D4A5B8]" />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-gray-800">{promo.code}</span>
                                        <button onClick={() => copyCode(promo.code, promo.id)} className="p-1 hover:bg-[#F8C8DC]/10 rounded transition-colors">
                                            {copiedId === promo.id ? <CheckCircle className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500">{promo.description}</p>
                                </div>
                            </div>
                            <button onClick={() => togglePromo(promo.id)} className="flex-shrink-0">
                                {promo.active
                                    ? <ToggleRight className="w-7 h-7 text-[#F8C8DC]" />
                                    : <ToggleLeft className="w-7 h-7 text-gray-300" />
                                }
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-3 text-center">
                            <div className="p-2 bg-[#FDF8FA] rounded-xl">
                                <p className="text-lg font-bold text-[#D4A5B8]">{promo.discountPercent}%</p>
                                <p className="text-[10px] text-gray-500">Discount</p>
                            </div>
                            <div className="p-2 bg-[#FDF8FA] rounded-xl">
                                <p className="text-lg font-bold text-gray-800">{promo.usageCount}/{promo.maxUsage}</p>
                                <p className="text-[10px] text-gray-500">Usage</p>
                            </div>
                            <div className="p-2 bg-[#FDF8FA] rounded-xl">
                                <p className="text-[11px] font-semibold text-gray-600">{promo.startDate}</p>
                                <p className="text-[10px] text-gray-500">to {promo.endDate}</p>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-3">
                            <div className="w-full bg-gray-100 rounded-full h-1.5">
                                <div
                                    className="h-1.5 rounded-full bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] transition-all"
                                    style={{ width: `${(promo.usageCount / promo.maxUsage) * 100}%` }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
