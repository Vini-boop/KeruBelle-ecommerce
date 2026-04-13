import { useState } from 'react';
import { useStore } from '../../../providers/StoreProvider';
import { Product } from '../../../shared/types/types';
import { Search, Trash2, Edit2, Eye, Package, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export function AdminProducts() {
    const store = useStore();
    const [searchTerm, setSearchTerm] = useState('');

    // Edit flow state
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [editForm, setEditForm] = useState<any>({
        name: '', type: '', material: '', sizes: [] as string[], colors: [] as string[],
        costPrice: '', sellingPrice: '', discountPrice: '', stock: '', image: '', description: '', featured: false, newArrival: false, bestSeller: false, limitedEdition: false
    });

    const openEdit = (p: Product) => {
        setEditingProduct(p);
        setEditForm({
            name: p.name || '', type: p.type || '', material: p.material || '', sizes: p.sizes || [], colors: p.colors || [],
            costPrice: String(p.costPrice || ''), sellingPrice: String(p.sellingPrice || ''), discountPrice: p.discountPrice ? String(p.discountPrice) : '',
            stock: String(p.stock || ''), image: p.image || '', description: p.description || '',
            featured: !!p.featured, newArrival: !!p.newArrival, bestSeller: !!p.bestSeller, limitedEdition: !!p.limitedEdition
        });
    };

    const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type, checked } = e.target as any;
        if (type === 'checkbox') {
            setEditForm((s: any) => ({ ...s, [name]: checked }));
        } else {
            setEditForm((s: any) => ({ ...s, [name]: value }));
        }
    };

    const handleSaveEdit = async () => {
        if (!editingProduct) return;
        try {
            const updates: any = {
                name: editForm.name,
                type: editForm.type,
                material: editForm.material,
                sizes: editForm.sizes,
                colors: editForm.colors,
                costPrice: parseFloat(editForm.costPrice) || 0,
                sellingPrice: parseFloat(editForm.sellingPrice) || 0,
                discountPrice: editForm.discountPrice ? parseFloat(editForm.discountPrice) : null,
                stock: parseInt(editForm.stock) || 0,
                image: editForm.image,
                images: editingProduct.images || [],
                description: editForm.description,
                featured: !!editForm.featured,
                newArrival: !!editForm.newArrival,
                bestSeller: !!editForm.bestSeller,
                limitedEdition: !!editForm.limitedEdition,
            };

            await store.updateProduct(editingProduct.id, updates);
            toast.success(`✅ Updated "${updates.name}"`);
            setEditingProduct(null);
        } catch (err: any) {
            console.error(err);
            toast.error(err?.message || 'Failed to update product');
        }
    };

    const closeEdit = () => setEditingProduct(null);

    const filtered = store.products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = (id: string, name: string) => {
        if (confirm(`Delete "${name}"? This cannot be undone.`)) {
            try {
                store.deleteProduct(id);
                toast.success(`✅ "${name}" deleted successfully`);
            } catch (error: any) {
                console.error('Error deleting product:', error);
                toast.error('Failed to delete product');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Products</h1>
                    <p className="text-sm text-gray-500 mt-1">{store.products.length} products total</p>
                </div>
                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search products..."
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 w-64 transition-all hover:border-[#F8C8DC]"
                        />
                    </div>
                    <Link to="/admin/add-product" className="px-5 py-2.5 bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white rounded-lg text-sm font-semibold hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2 group">
                        <Package className="w-4 h-4 group-hover:rotate-12 transition-transform" /> Add Product
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map(product => {
                    const profit = (product.sellingPrice - product.costPrice);
                    const profitPercent = Math.round((profit / product.costPrice) * 100);
                    return (
                        <div key={product.id} className="bg-white rounded-xl shadow-sm border border-[#F8C8DC]/10 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                <div className="absolute top-2 right-2 flex gap-1">
                                    {product.stock === 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium shadow-sm">Out of Stock</span>}
                                    {product.stock > 0 && product.stock <= 5 && <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full font-medium shadow-sm">Low Stock</span>}
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="font-semibold text-gray-800 text-sm truncate">{product.name}</h3>
                                <p className="text-xs text-gray-400 mt-1">{product.type} • {product.material}</p>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-[#D4A5B8] font-bold">KES {(product.sellingPrice || 0).toLocaleString()}</span>
                                    <span className="text-xs text-gray-400">Stock: {product.stock}</span>
                                </div>
                                <div className="flex justify-between items-center mt-1">
                                    <span className="text-xs text-gray-500">Cost: KES {(product.costPrice || 0).toLocaleString()}</span>
                                    <span className={`text-xs font-medium ${profitPercent > 30 ? 'text-green-600' : 'text-amber-600'}`}>
                                        Profit: {profitPercent}%
                                    </span>
                                </div>
                                <div className="flex justify-between items-center mt-1 text-xs text-gray-400">
                                    <span>Sales: {product.salesCount}</span>
                                    <span>Added: {product.createdAt}</span>
                                </div>
                                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                                    <Link to={`/product/${product.id}`} className="flex-1 text-center py-2 px-3 text-xs border border-gray-200 rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-600 hover:border-blue-200 transition-all duration-200 group-hover:shadow-md">
                                        <Eye className="w-3.5 h-3.5 inline mr-1 group-hover:scale-110 transition-transform" /> View
                                    </Link>
                                    <button onClick={() => openEdit(product)} className="flex-1 text-center py-2 px-3 text-xs border border-blue-200 text-blue-600 rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:border-blue-300 hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:scale-95">
                                        <Edit2 className="w-3.5 h-3.5 inline mr-1 group-hover:rotate-12 transition-transform" /> Edit
                                    </button>
                                    <button onClick={() => handleDelete(product.id, product.name)} className="flex-1 text-center py-2 px-3 text-xs border border-red-200 text-red-500 rounded-lg hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 hover:border-red-300 hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:scale-95">
                                        <Trash2 className="w-3.5 h-3.5 inline mr-1 group-hover:scale-110 transition-transform" /> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {/* Edit modal */}
            {editingProduct && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Edit Product</h3>
                            <button onClick={closeEdit} className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg">
                                <XCircle className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input name="name" value={editForm.name} onChange={handleEditChange} placeholder="Name" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all" />
                            <input name="type" value={editForm.type} onChange={handleEditChange} placeholder="Type" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all" />
                            <input name="material" value={editForm.material} onChange={handleEditChange} placeholder="Material" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all" />
                            <input name="costPrice" value={editForm.costPrice} onChange={handleEditChange} placeholder="Cost Price" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all" />
                            <input name="sellingPrice" value={editForm.sellingPrice} onChange={handleEditChange} placeholder="Selling Price" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all" />
                            <input name="discountPrice" value={editForm.discountPrice} onChange={handleEditChange} placeholder="Discount Price" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all" />
                            <input name="stock" value={editForm.stock} onChange={handleEditChange} placeholder="Stock" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all" />
                            <input name="image" value={editForm.image} onChange={handleEditChange} placeholder="Image URL" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all col-span-2" />
                            <textarea name="description" value={editForm.description} onChange={handleEditChange} placeholder="Description" rows={3} className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-transparent transition-all col-span-2 resize-none" />
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={closeEdit} className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 hover:shadow-md transition-all duration-200 active:scale-95">
                                Cancel
                            </button>
                            <button onClick={handleSaveEdit} className="px-6 py-2.5 bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 group">
                                <span className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 group-hover:rotate-12 transition-transform" /> Save Changes
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No products found</p>
                </div>
            )}
        </div>
    );
}
