import { useState } from 'react';
import { useStore } from '../../../providers/StoreProvider';
import { Search, DollarSign, TrendingUp, CreditCard, AlertTriangle } from 'lucide-react';

export function AdminPayments() {
    const store = useStore();
    const summary = store.getDashboardSummary();
    const [searchTerm, setSearchTerm] = useState('');

    // Safely handle undefined payments
    const payments = store.payments || [];
    
    const filtered = payments.filter(p =>
        p.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.transactionCode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const cards = [
        { label: 'Total Revenue', value: `KES ${(summary.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
        { label: 'Cost of Goods', value: `KES ${(summary.totalCostOfGoods || 0).toLocaleString()}`, icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Net Profit', value: `KES ${(summary.netProfit || 0).toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Refunded', value: `KES ${(summary.refundedAmount || 0).toLocaleString()}`, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Payments</h1>
                    <p className="text-sm text-gray-500 mt-1">{payments.length} total transactions</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search payments..."
                        className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 w-64"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                        <div key={idx} className={`${card.bg} rounded-xl p-4 border border-gray-100`}>
                            <div className="flex items-center gap-3">
                                <Icon className={`w-8 h-8 ${card.color}`} />
                                <div>
                                    <p className="text-xs text-gray-500">{card.label}</p>
                                    <p className={`text-lg font-bold ${card.color}`}>{card.value}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-[#F8C8DC]/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-[#FDF8FA]">
                            <tr>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Transaction</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Customer</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Order</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Method</th>
                                <th className="text-right px-4 py-3 font-semibold text-gray-600">Amount</th>
                                <th className="text-center px-4 py-3 font-semibold text-gray-600">Status</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filtered.map(payment => (
                                <tr key={payment.id} className="hover:bg-[#FDF8FA]/50">
                                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{payment.transactionCode}</td>
                                    <td className="px-4 py-3 text-gray-800">{payment.customer}</td>
                                    <td className="px-4 py-3 text-gray-500">{payment.orderId}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs ${payment.method === 'M-Pesa' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                            {payment.method}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold">KES {payment.amount.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${payment.status === 'Paid' ? 'bg-green-100 text-green-700' :
                                                payment.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}>
                                            {payment.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">{payment.date}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && <div className="text-center py-12 text-gray-400"><p>No payments found</p></div>}
            </div>
        </div>
    );
}
