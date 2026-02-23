import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import {
    bestSellingData, monthlyRevenueData, customerGrowthData,
    categorySalesData, profitTrendData,
} from '../data/adminMockData';

const PIE_COLORS = ['#F8C8DC', '#D4A5B8', '#E8B4C8', '#C9939F', '#F5E0E8'];

export function AdminAnalytics() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
                <p className="text-sm text-gray-500 mt-1">Insights into your business performance.</p>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {/* Best-selling Handbags */}
                <div className="bg-white rounded-2xl p-5 border border-[#F8C8DC]/20 shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">Best-selling Handbags</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={bestSellingData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0e4e8" horizontal={false} />
                            <XAxis type="number" tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#666' }} axisLine={false} tickLine={false} width={95} />
                            <Tooltip formatter={(value: number) => [value, 'Units Sold']} contentStyle={{ borderRadius: '12px', border: '1px solid #F8C8DC' }} />
                            <Bar dataKey="sold" fill="#F8C8DC" radius={[0, 6, 6, 0]} barSize={18} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Monthly Revenue Report */}
                <div className="bg-white rounded-2xl p-5 border border-[#F8C8DC]/20 shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">Monthly Revenue Report</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={monthlyRevenueData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0e4e8" />
                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <Tooltip formatter={(value: number) => [`KES ${value.toLocaleString()}`, 'Revenue']} contentStyle={{ borderRadius: '12px', border: '1px solid #F8C8DC' }} />
                            <Line type="monotone" dataKey="revenue" stroke="#D4A5B8" strokeWidth={2.5} dot={{ fill: '#D4A5B8', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Sales by Category */}
                <div className="bg-white rounded-2xl p-5 border border-[#F8C8DC]/20 shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">Sales by Category</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={categorySalesData} cx="50%" cy="50%"
                                outerRadius={70} innerRadius={40} paddingAngle={3}
                                dataKey="sales" nameKey="category"
                            >
                                {categorySalesData.map((_, index) => (
                                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => [value, 'Units']} />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Stock-selling Handbags */}
                <div className="bg-white rounded-2xl p-5 border border-[#F8C8DC]/20 shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">Stock vs Sales</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={bestSellingData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0e4e8" />
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#999' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #F8C8DC' }} />
                            <Bar dataKey="sold" fill="#E8B4C8" radius={[6, 6, 0, 0]} barSize={24} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Customer Growth */}
                <div className="bg-white rounded-2xl p-5 border border-[#F8C8DC]/20 shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4">Customer Growth</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={customerGrowthData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0e4e8" />
                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <Tooltip formatter={(value: number) => [value, 'Customers']} contentStyle={{ borderRadius: '12px', border: '1px solid #F8C8DC' }} />
                            <Line type="monotone" dataKey="customers" stroke="#C9939F" strokeWidth={2.5} dot={{ fill: '#C9939F', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Profit Trend */}
                <div className="bg-white rounded-2xl p-5 border border-[#F8C8DC]/20 shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#D4A5B8]" /> Profit Trend
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={profitTrendData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0e4e8" />
                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: '#999' }} axisLine={false} tickLine={false} />
                            <Tooltip formatter={(value: number) => [`KES ${value.toLocaleString()}`, 'Profit']} contentStyle={{ borderRadius: '12px', border: '1px solid #F8C8DC' }} />
                            <Line type="monotone" dataKey="profit" stroke="#F8C8DC" strokeWidth={2.5} dot={{ fill: '#F8C8DC', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
