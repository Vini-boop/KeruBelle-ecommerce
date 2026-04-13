import { useState } from 'react';
import { Upload, X, DollarSign, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../../providers/StoreProvider';
import { toast } from 'sonner';
import { BagType, Material, Size } from '../../../shared/types/types';

const CATEGORIES = ['Tote', 'Shoulder', 'Crossbody', 'Clutch', 'Backpack'] as const;
const SIZES = ['Small', 'Medium', 'Large'] as const;
const MATERIALS = ['Leather', 'Faux Leather', 'Fabric'] as const;
const COLORS = [
    { name: 'Baby Pink', hex: '#F8C8DC' },
    { name: 'Blush', hex: '#E8B4C8' },
    { name: 'Rose Gold', hex: '#C9939F' },
    { name: 'Ivory', hex: '#FFFFF0' },
    { name: 'White', hex: '#FFFFFF' },
    { name: 'Mauve', hex: '#E0B0C8' },
    { name: 'Dusty Rose', hex: '#D4A5B8' },
    { name: 'Tan', hex: '#D2B48C' },
    { name: 'Cream', hex: '#FFFDD0' },
    { name: 'Black', hex: '#1a1a1a' },
];

export function AddNewHandbag() {
    const store = useStore();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '', description: '', category: '' as string,
        costPrice: '', sellingPrice: '', discountPrice: '',
        colors: ['Baby Pink'] as string[], size: '' as string,
        material: '' as string, stock: '',
    });
    const [images, setImages] = useState<string[]>([]);
    const [dragOver, setDragOver] = useState(false);
    const [loading, setLoading] = useState(false);
    const [successProduct, setSuccessProduct] = useState<any>(null);

    const costPrice = parseFloat(form.costPrice) || 0;
    const sellingPrice = parseFloat(form.sellingPrice) || 0;
    const profit = sellingPrice - costPrice;
    const profitMargin = sellingPrice > 0 ? ((profit / sellingPrice) * 100).toFixed(1) : '0';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const toggleColor = (colorName: string) => {
        setForm(prev => ({
            ...prev,
            colors: prev.colors.includes(colorName)
                ? prev.colors.filter(c => c !== colorName)
                : [...prev.colors, colorName],
        }));
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const files = Array.from(e.dataTransfer.files);
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = () => setImages(prev => [...prev, reader.result as string]);
                reader.readAsDataURL(file);
            }
        });
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = () => setImages(prev => [...prev, reader.result as string]);
            reader.readAsDataURL(file);
        });
    };

    const handleSave = async () => {
        if (!form.name || !form.category || !form.material || !form.size || 
            !form.costPrice || !form.sellingPrice || !form.stock || images.length === 0) {
            toast.error('Please fill in all required fields and upload at least one image');
            return;
        }

        setLoading(true);
        try {
            const newProduct = await store.addProduct({
                name: form.name,
                type: form.category as BagType,
                material: form.material as Material,
                sizes: [form.size as Size],
                colors: form.colors,
                costPrice: parseFloat(form.costPrice),
                sellingPrice: parseFloat(form.sellingPrice),
                discountPrice: form.discountPrice ? parseFloat(form.discountPrice) : undefined,
                stock: parseInt(form.stock),
                image: images[0], // Main image
                images: images, // All images
                description: form.description,
                featured: false,
                newArrival: true,
                bestSeller: false,
                limitedEdition: false,
            });

            // Show success feedback with product info
            setSuccessProduct(newProduct);
            toast.success(`✓ "${newProduct.name}" added to your store!`);
            
            // Reset form
            setForm({
                name: '',
                description: '',
                category: '',
                costPrice: '',
                sellingPrice: '',
                discountPrice: '',
                colors: ['Baby Pink'],
                size: '',
                material: '',
                stock: '',
            });
            setImages([]);
            
            // Navigate to home page after 1.5 seconds to show the product
            setTimeout(() => {
                navigate('/');
            }, 1500);
            
        } catch (error: any) {
            toast.error(error.message || 'Failed to add product');
            console.error('Error adding product:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl">
            {/* Success Overlay */}
            {successProduct && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in scale-in duration-300">
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                                <CheckCircle className="w-8 h-8 text-green-600" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Product Added!</h2>
                        <p className="text-center text-gray-600 mb-4">
                            <span className="font-semibold text-[#D4A5B8]">"{successProduct.name}"</span> has been added to your store and is now visible to customers.
                        </p>
                        <div className="bg-[#F8C8DC]/10 rounded-xl p-4 mb-6">
                            <p className="text-sm text-gray-700">
                                <span className="font-medium">Redirecting you to the home page...</span>
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div>
                <h1 className="text-2xl font-bold text-gray-800">Add New Handbag</h1>
                <p className="text-sm text-gray-500 mt-1">Fill in the details to add a new handbag to your store.</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#F8C8DC]/20 shadow-sm space-y-6">
                {/* Name & Description */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Handbag Name</label>
                        <input
                            name="name" value={form.name} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all"
                            placeholder="e.g. Rosé Elegance Tote"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <input
                            name="description" value={form.description} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all"
                            placeholder="Brief product description"
                        />
                    </div>
                </div>

                {/* Category & Pricing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            name="category" value={form.category} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all bg-white"
                        >
                            <option value="">Select category</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price (KES)</label>
                        <input
                            name="costPrice" type="number" value={form.costPrice} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all"
                            placeholder="0"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price (KES)</label>
                        <input
                            name="sellingPrice" type="number" value={form.sellingPrice} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all"
                            placeholder="0"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Discount Price (KES)</label>
                        <input
                            name="discountPrice" type="number" value={form.discountPrice} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all"
                            placeholder="Optional"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Material</label>
                        <select
                            name="material" value={form.material} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all bg-white"
                        >
                            <option value="">Select material</option>
                            {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
                        <input
                            name="stock" type="number" value={form.stock} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F8C8DC]/40 focus:border-[#F8C8DC] transition-all"
                            placeholder="0"
                        />
                    </div>
                </div>

                {/* Size */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
                    <div className="flex gap-3">
                        {SIZES.map(s => (
                            <button
                                key={s}
                                onClick={() => setForm({ ...form, size: s })}
                                className={`px-5 py-2 rounded-full text-sm font-medium border transition-all ${form.size === s
                                        ? 'bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white border-transparent shadow-sm'
                                        : 'border-gray-200 text-gray-600 hover:border-[#F8C8DC] hover:text-[#D4A5B8]'
                                    }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Colors */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Colors</label>
                    <div className="flex flex-wrap gap-2">
                        {COLORS.map(c => (
                            <button
                                key={c.name}
                                onClick={() => toggleColor(c.name)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${form.colors.includes(c.name)
                                        ? 'border-[#F8C8DC] bg-[#F8C8DC]/10 text-[#D4A5B8]'
                                        : 'border-gray-200 text-gray-500 hover:border-[#F8C8DC]'
                                    }`}
                            >
                                <span className="w-4 h-4 rounded-full border border-gray-200 flex-shrink-0" style={{ backgroundColor: c.hex }} />
                                {c.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Image Upload */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload Multiple Images</label>
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${dragOver ? 'border-[#F8C8DC] bg-[#F8C8DC]/5' : 'border-gray-200 hover:border-[#F8C8DC]/50'
                            }`}
                        onClick={() => document.getElementById('file-upload')?.click()}
                    >
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">Drag & drop images here or <span className="text-[#D4A5B8] font-medium">browse</span></p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB each</p>
                        <input id="file-upload" type="file" accept="image/*" multiple className="hidden" onChange={handleFileInput} />
                    </div>
                    {images.length > 0 && (
                        <div className="flex gap-3 mt-3 flex-wrap">
                            {images.map((img, i) => (
                                <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200">
                                    <img src={img} alt="" className="w-full h-full object-cover" />
                                    <button
                                        onClick={() => setImages(prev => prev.filter((_, j) => j !== i))}
                                        className="absolute top-1 right-1 w-5 h-5 bg-white/80 rounded-full flex items-center justify-center"
                                    >
                                        <X className="w-3 h-3 text-gray-600" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Profit Preview + Save */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 px-4 py-2 bg-[#F8C8DC]/10 rounded-full">
                            <span className="w-3 h-3 rounded-full bg-[#F8C8DC]" />
                            <span className="text-sm font-medium text-[#D4A5B8]">Baby Pink</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full">
                            <DollarSign className="w-4 h-4 text-green-500" />
                            <span className="text-sm font-medium text-green-600">
                                Profit: KES {profit.toLocaleString()} ({profitMargin}%)
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="sm:ml-auto w-full sm:w-auto px-10 py-3 bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white font-semibold rounded-full shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Save Handbag'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
