import { useState } from 'react';
import { useStore } from '../../../providers/StoreProvider';
import { Search, ChevronDown, CheckCircle, Clock, Truck, Package, XCircle } from 'lucide-react';
import { OrderStatus } from '../../../shared/types/types';
import { toast } from 'sonner';

const statusOptions = ['Processing', 'Packed', 'Shipped', 'Delivered'] as const;
type StatusOption = typeof statusOptions[number];

const statusColors: Record<string, string> = {
    Processing: 'bg-blue-100 text-blue-700',
    Packed: 'bg-indigo-100 text-indigo-700',
    Shipped: 'bg-purple-100 text-purple-700',
    Delivered: 'bg-green-100 text-green-700',
};
const paymentColors: Record<string, string> = {
    Paid: 'bg-green-100 text-green-700',
    Pending: 'bg-amber-100 text-amber-700',
    Failed: 'bg-red-100 text-red-700',
    Refunded: 'bg-gray-100 text-gray-700',
};

const statusIcons: Record<string, any> = {
    Processing: Clock,
    Packed: Package,
    Shipped: Truck,
    Delivered: CheckCircle,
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

    const handleStatusChange = (orderId: string, newStatus: StatusOption) => {
        if (confirm(`Are you sure you want to update order ${orderId} to ${newStatus}?`)) {
            try {
                store.updateOrderStatus(orderId, newStatus);
                toast.success(`✅ Order ${orderId} updated to ${newStatus}`);
            } catch (error: any) {
                console.error('Error updating order:', error);
                toast.error('Failed to update order status');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Orders Management</h1>
                    <p className="text-sm text-gray-500 mt-1">Track and manage all customer orders</p>
                </div>
                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search by ID or customer..."
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 w-64 transition-all"
                        />
                    </div>
                    <select
                        value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 bg-white cursor-pointer hover:border-[#F8C8DC] transition-all"
                    >
                        <option value="">All Statuses</option>
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-[#F8C8DC]/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gradient-to-r from-[#FDF8FA] to-[#FFF5F9] border-b border-[#F8C8DC]/20">
                            <tr>
                                <th className="text-left px-6 py-4 font-semibold text-gray-700">Order ID</th>
                                <th className="text-left px-6 py-4 font-semibold text-gray-700">Customer</th>
                                <th className="text-left px-6 py-4 font-semibold text-gray-700">Date</th>
                                <th className="text-center px-6 py-4 font-semibold text-gray-700">Items</th>
                                <th className="text-right px-6 py-4 font-semibold text-gray-700">Total</th>
                                <th className="text-center px-6 py-4 font-semibold text-gray-700">Payment</th>
                                <th className="text-center px-6 py-4 font-semibold text-gray-700">Status</th>
                                <th className="text-center px-6 py-4 font-semibold text-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filtered.map(order => {
                                const StatusIcon = statusIcons[order.status] || Clock;
                                return (
                                    <tr key={order.id} className="hover:bg-[#FFF5F9]/30 transition-all duration-200 group">
                                        <td className="px-6 py-4">
                                            <span className="font-semibold text-gray-800">{order.id}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-800">{order.customerName}</p>
                                                <p className="text-xs text-gray-500">{order.customerEmail}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{order.date}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="inline-flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full text-xs font-medium text-gray-700">
                                                {(order.items || []).length}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="font-bold text-gray-900">KES {(order.total || 0).toLocaleString()}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${paymentColors[order.paymentStatus] || ''}`}>
                                                {order.paymentStatus === 'Paid' && <CheckCircle className="w-3 h-3" />}
                                                {order.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusColors[order.status] || ''}`}>
                                                <StatusIcon className="w-3.5 h-3.5" />
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="relative inline-block group/select">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => {
                                                        const value = e.target.value as StatusOption;
                                                        if (statusOptions.includes(value)) {
                                                            handleStatusChange(order.id, value);
                                                        }
                                                    }}
                                                    className="text-xs font-medium border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 bg-white cursor-pointer hover:border-[#F8C8DC] hover:shadow-md transition-all duration-200 appearance-none pr-8"
                                                    style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23F8C8DC'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1em 1em'}}
                                                >
                                                    {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {filtered.length === 0 && (
                    <div className="text-center py-16">
                        <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500 text-lg font-medium">No orders found</p>
                        <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
                    </div>
                )}
            </div>
        </div>
    );
}
