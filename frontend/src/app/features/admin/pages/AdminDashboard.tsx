import { useStore } from '../../../providers/StoreProvider';
import { TrendingUp, Package, ShoppingCart, Users, DollarSign, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export function AdminDashboard() {
    const store = useStore();
    const summary = store.getDashboardSummary();
    const lowStock = store.getLowStockProducts();
    const recentOrders = (store.orders || []).slice(0, 5);
    const weeklySales = store.getWeeklySales();
    const paymentBreakdown = store.getPaymentMethodBreakdown();

    const summaryCards = [
        { label: 'Total Revenue', value: `KES ${(summary.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'from-green-400 to-green-600', trend: '+12%' },
        { label: 'Total Orders', value: (summary.totalOrders || 0).toString(), icon: ShoppingCart, color: 'from-blue-400 to-blue-600', trend: '+8%' },
        { label: 'Total Products', value: (summary.totalProducts || 0).toString(), icon: Package, color: 'from-purple-400 to-purple-600', trend: '+5%' },
        { label: 'Total Customers', value: (summary.totalCustomers || 0).toString(), icon: Users, color: 'from-pink-400 to-pink-600', trend: '+15%' },
        { label: 'Net Profit', value: `KES ${(summary.netProfit || 0).toLocaleString()}`, icon: TrendingUp, color: 'from-emerald-400 to-emerald-600', trend: '+18%' },
        { label: 'Pending Payments', value: `KES ${(summary.pendingPayments || 0).toLocaleString()}`, icon: AlertTriangle, color: 'from-amber-400 to-amber-600', trend: '-3%' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">Welcome back! Here's your store overview.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {summaryCards.map((card, idx) => {
                    const Icon = card.icon;
                    const isPositive = card.trend?.startsWith('+');
                    return (
                        <div key={idx} className="bg-white rounded-xl p-5 shadow-sm border border-[#F8C8DC]/10 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-gray-500 font-medium">{card.label}</span>
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg`}>
                                    <Icon className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-gray-800 mb-2">{card.value}</p>
                            {card.trend && (
                                <div className={`flex items-center gap-1 text-xs font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                    {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                    <span>{card.trend} from last month</span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Weekly Sales */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F8C8DC]/10">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Weekly Sales</h2>
                    <div className="space-y-3">
                        {weeklySales.map((day, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <span className="text-sm text-gray-500 w-20">{day.day.slice(0, 3)}</span>
                                <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] rounded-full transition-all"
                                        style={{ width: `${Math.min(100, (day.sales / Math.max(...weeklySales.map(d => d.sales), 1)) * 100)}%` }}
                                    />
                                </div>
                                <span className="text-sm font-medium text-gray-700 w-24 text-right">KES {(day.sales || 0).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F8C8DC]/10">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Payment Methods</h2>
                    <div className="space-y-4">
                        {paymentBreakdown.map((method, idx) => (
                            <div key={idx}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">{method.name}</span>
                                    <span className="font-medium">{method.value}%</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-3">
                                    <div
                                        className={`h-full rounded-full transition-all ${method.name === 'M-Pesa' ? 'bg-green-500' : 'bg-blue-500'}`}
                                        style={{ width: `${method.value}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-4 border-t">
                        <h3 className="text-sm font-semibold text-gray-600 mb-2">Financial Summary</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Cost of Goods</span>
                                <span className="font-medium">KES {(summary.totalCostOfGoods || 0).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Expenses</span>
                                <span className="font-medium">KES {(summary.totalExpenses || 0).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Refunded</span>
                                <span className="font-medium text-red-500">KES {(summary.refundedAmount || 0).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F8C8DC]/10">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Orders</h2>
                    <div className="space-y-3">
                        {recentOrders.length === 0 ? (
                            <p className="text-gray-400 text-sm">No orders yet</p>
                        ) : (
                            recentOrders.map(order => (
                                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">{order.id}</p>
                                        <p className="text-xs text-gray-400">{order.customerName} • {order.date}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold">KES {(order.total || 0).toLocaleString()}</p>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${order.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' :
                                                order.paymentStatus === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}>
                                            {order.paymentStatus}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-[#F8C8DC]/10">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                        Low Stock Alerts
                    </h2>
                    <div className="space-y-3">
                        {lowStock.length === 0 ? (
                            <p className="text-gray-400 text-sm">All products are well stocked 🎉</p>
                        ) : (
                            lowStock.map(product => (
                                <div key={product.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <img src={product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{product.name}</p>
                                            <p className="text-xs text-gray-400">{product.type}</p>
                                        </div>
                                    </div>
                                    <span className={`text-sm font-semibold ${product.stock === 0 ? 'text-red-500' : 'text-amber-500'}`}>
                                        {product.stock === 0 ? 'Out of Stock' : `${product.stock} left`}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
