// Manually define seed data matching the frontend data
const seedProducts = [
  {
    id: 'P001', name: 'Blush Elegance Tote', type: 'Tote', material: 'Leather',
    sizes: ['Medium', 'Large'], colors: ['Baby Pink', 'Rose Gold', 'White'],
    costPrice: 2500, sellingPrice: 4500, discountPrice: 3900, stock: 24,
    image: 'https://images.unsplash.com/photo-1760624294582-5341f33f9fa4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaW5rJTIwbGVhdGhlciUyMHRvdGUlMjBiYWd8ZW58MXx8fHwxNzcxNDA5OTQzfDA&ixlib=rb-4.1.0&q=80&w=1080',
    images: [], description: 'Classic leather tote with spacious interior, perfect for work and everyday elegance.',
    featured: true, bestSeller: true, salesCount: 45, createdAt: '2026-01-15',
  },
  {
    id: 'P002', name: 'Rose Crystal Clutch', type: 'Clutch', material: 'Beaded',
    sizes: ['Mini'], colors: ['Baby Pink', 'Silver', 'Gold'],
    costPrice: 1800, sellingPrice: 3500, discountPrice: 3200, stock: 15,
    image: 'https://images.unsplash.com/photo-1701252003555-6a6cd8062367?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaW5rJTIwYmVhZGVkJTIwY2x1dGNoJTIwcHVyc2V8ZW58MXx8fHwxNzcxNDA5OTQ0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    images: [], description: 'Stunning beaded clutch with crystal embellishments, perfect for special occasions.',
    featured: true, limitedEdition: true, salesCount: 28, createdAt: '2026-01-20',
  },
  {
    id: 'P003', name: 'Soft Pink Crossbody', type: 'Crossbody', material: 'Faux Leather',
    sizes: ['Mini', 'Medium'], colors: ['Baby Pink', 'Nude', 'Peach'],
    costPrice: 1200, sellingPrice: 2800, discountPrice: 2400, stock: 38,
    image: 'https://images.unsplash.com/photo-1758499537503-315ca95c010b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaW5rJTIwY3Jvc3Nib2R5JTIwYmFnfGVufDF8fHx8MTc3MTQwOTk0NHww&ixlib=rb-4.1.0&q=80&w=1080',
    images: [], description: 'Versatile crossbody bag with adjustable strap, ideal for hands-free convenience.',
    newArrival: true, bestSeller: true, salesCount: 38, createdAt: '2026-02-01',
  }
];

const seedCustomers = [
  { id: 'C001', name: 'Akinyi Atieno', email: 'akinyi@email.com', phone: '+254712345678', totalOrders: 5, totalSpent: 22500, joinDate: '2025-11-10', lastOrder: '2026-02-18' },
  { id: 'C002', name: 'Wanjiku Mwangi', email: 'wanjiku@email.com', phone: '+254723456789', totalOrders: 3, totalSpent: 14200, joinDate: '2025-12-05', lastOrder: '2026-02-19' }
];

const seedOrders = [
  {
    id: 'ORD-001', date: '2026-02-18', subtotal: 4500, discount: 0, delivery: 250, total: 4750,
    status: 'Delivered', paymentStatus: 'Paid', paymentMethod: 'M-Pesa', transactionCode: 'SHK7X2N9LP',
    address: '123 Rose Avenue, Nairobi', customerName: 'Akinyi Atieno', customerEmail: 'akinyi@email.com',
    statusHistory: [
      { status: 'Processing', date: '2026-02-18' }, { status: 'Packed', date: '2026-02-18' },
      { status: 'Shipped', date: '2026-02-19' }, { status: 'Delivered', date: '2026-02-20' },
    ],
    items: [{ productId: 'P001', productName: 'Blush Elegance Tote', quantity: 1, unitPrice: 4500, costPrice: 2500, color: 'Baby Pink', size: 'Large' }],
  }
];

const seedPayments = [
  { id: 'PAY-001', orderId: 'ORD-001', customer: 'Akinyi Atieno', method: 'M-Pesa', transactionCode: 'SHK7X2N9LP', amount: 4750, status: 'Paid', date: '2026-02-18' }
];

const seedExpenses = [
  { id: 'EXP-001', name: 'Instagram Ads Campaign', category: 'Marketing', amount: 5000, date: '2026-02-01' },
  { id: 'EXP-002', name: 'Courier Delivery Service', category: 'Delivery', amount: 3200, date: '2026-02-05' }
];

const seedPromotions = [
  { id: 'PROMO-001', code: 'LOVE20', description: '20% off Valentine\'s collection', discountPercent: 20, usageCount: 45, maxUsage: 100, startDate: '2026-02-01', endDate: '2026-02-28', active: true }
];

module.exports = {
  seedProducts,
  seedOrders,
  seedPayments,
  seedExpenses,
  seedPromotions,
  seedCustomers
};