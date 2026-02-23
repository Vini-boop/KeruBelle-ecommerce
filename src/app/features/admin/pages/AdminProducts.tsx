import { useState } from 'react';
import { useStore } from '../../../providers/StoreProvider';
import { Search, Trash2, Edit2, Eye, Package } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';

export function AdminProducts() {
    const store = useStore();
    const [searchTerm, setSearchTerm] = useState('');

    const filtered = store.products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = (id: string, name: string) => {
        if (confirm(`Delete "${name}"? This cannot be undone.`)) {
            store.deleteProduct(id);
            toast.success(`"${name}" deleted`);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Products</h1>
                    <p className="text-sm text-gray-500 mt-1">{store.products.length} products total</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search products..."
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 w-64"
                        />
                    </div>
                    <Link to="/admin/add-product" className="px-4 py-2 bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white rounded-lg text-sm font-medium hover:shadow-md transition-all flex items-center gap-2">
                        <Package className="w-4 h-4" /> Add Product
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map(product => {
                    const profit = (product.sellingPrice - product.costPrice);
                    const profitPercent = Math.round((profit / product.costPrice) * 100);
                    return (
                        <div key={product.id} className="bg-white rounded-xl shadow-sm border border-[#F8C8DC]/10 overflow-hidden hover:shadow-md transition-shadow group">
                            <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                <div className="absolute top-2 right-2 flex gap-1">
                                    {product.stock === 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">Out of Stock</span>}
                                    {product.stock > 0 && product.stock <= 5 && <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">Low Stock</span>}
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="font-semibold text-gray-800 text-sm truncate">{product.name}</h3>
                                <p className="text-xs text-gray-400 mt-1">{product.type} • {product.material}</p>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-[#D4A5B8] font-bold">KES {product.sellingPrice.toLocaleString()}</span>
                                    <span className="text-xs text-gray-400">Stock: {product.stock}</span>
                                </div>
                                <div className="flex justify-between items-center mt-1">
                                    <span className="text-xs text-gray-500">Cost: KES {product.costPrice.toLocaleString()}</span>
                                    <span className={`text-xs font-medium ${profitPercent > 30 ? 'text-green-600' : 'text-amber-600'}`}>
                                        Profit: {profitPercent}%
                                    </span>
                                </div>
                                <div className="flex justify-between items-center mt-1 text-xs text-gray-400">
                                    <span>Sales: {product.salesCount}</span>
                                    <span>Added: {product.createdAt}</span>
                                </div>
                                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                                    <Link to={`/product/${product.id}`} className="flex-1 text-center py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                        <Eye className="w-3 h-3 inline mr-1" /> View
                                    </Link>
                                    <button className="flex-1 text-center py-1.5 text-xs border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                                        <Edit2 className="w-3 h-3 inline mr-1" /> Edit
                                    </button>
                                    <button onClick={() => handleDelete(product.id, product.name)} className="flex-1 text-center py-1.5 text-xs border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                                        <Trash2 className="w-3 h-3 inline mr-1" /> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No products found</p>
                </div>
            )}
        </div>
    );
}
