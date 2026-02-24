import { useState } from 'react';
import { useStore } from '../../../providers/StoreProvider';
import { Search, ChevronDown } from 'lucide-react';
import { OrderStatus } from '../../../shared/types/types';
import { toast } from 'sonner';

const statusOptions: OrderStatus[] = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const statusColors: Record<string, string> = {
    Processing: 'bg-blue-100 text-blue-700',
    Confirmed: 'bg-indigo-100 text-indigo-700',
    Shipped: 'bg-purple-100 text-purple-700',
    Delivered: 'bg-green-100 text-green-700',
    Cancelled: 'bg-red-100 text-red-700',
};
const paymentColors: Record<string, string> = {
    Paid: 'bg-green-100 text-green-700',
    Pending: 'bg-amber-100 text-amber-700',
    Failed: 'bg-red-100 text-red-700',
    Refunded: 'bg-gray-100 text-gray-700',
};

export function AdminOrders() {
    const store = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    // Safely handle undefined orders
    const orders = store.orders || [];
    
    const filtered = orders.filter(o => {
        const matchesSearch = o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            o.customerName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = !statusFilter || o.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleStatusChange = (orderId: string, status: OrderStatus) => {
        store.updateOrderStatus(orderId, status);
        toast.success(`Order ${orderId} updated to ${status}`);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
                    <p className="text-sm text-gray-500 mt-1">{orders.length} orders total</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search orders..."
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 w-56"
                        />
                    </div>
                    <select
                        value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40"
                    >
                        <option value="">All Statuses</option>
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-[#F8C8DC]/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-[#FDF8FA]">
                            <tr>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Order ID</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Customer</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Items</th>
                                <th className="text-right px-4 py-3 font-semibold text-gray-600">Total</th>
                                <th className="text-center px-4 py-3 font-semibold text-gray-600">Payment</th>
                                <th className="text-center px-4 py-3 font-semibold text-gray-600">Status</th>
                                <th className="text-center px-4 py-3 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filtered.map(order => (
                                <tr key={order.id} className="hover:bg-[#FDF8FA]/50 transition-colors">
                                    <td className="px-4 py-3 font-medium text-gray-800">{order.id}</td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <p className="text-gray-800">{order.customerName}</p>
                                            <p className="text-xs text-gray-400">{order.customerEmail}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">{order.date}</td>
                                    <td className="px-4 py-3 text-gray-500">{(order.items || []).length} item(s)</td>
                                    <td className="px-4 py-3 text-right font-semibold">KES {(order.total || 0).toLocaleString()}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${paymentColors[order.paymentStatus] || ''}`}>
                                            {order.paymentStatus}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || ''}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="relative inline-block">
                                            <select
                                                value={order.status}
                                                onChange={e => handleStatusChange(order.id, e.target.value as OrderStatus)}
                                                className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#F8C8DC]/40 bg-white"
                                            >
                                                {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filtered.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                        <p>No orders found</p>
                    </div>
                )}
            </div>
        </div>
    );
}
