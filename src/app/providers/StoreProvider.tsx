import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import type {
    Product, Order, OrderItem, Payment, Expense, Customer, Promotion,
    InventoryItem, InventoryLog, DashboardSummary, OrderStatus, PaymentStatus,
    PaymentMethod, Size, BagType,
} from '../shared/types/types';
import {
    seedProducts, seedOrders, seedPayments, seedExpenses,
    seedPromotions, seedCustomers,
} from '../lib/services/data';

// ─── Storage Keys ──────────────────────────────────────────────
const KEYS = {
    products: 'kb_products',
    orders: 'kb_orders',
    payments: 'kb_payments',
    expenses: 'kb_expenses',
    customers: 'kb_customers',
    promotions: 'kb_promotions',
    initialized: 'kb_store_initialized',
};

// ─── Helpers ───────────────────────────────────────────────────
function loadFromStorage<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function saveToStorage<T>(key: string, data: T) {
    localStorage.setItem(key, JSON.stringify(data));
}

function generateId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
}

function generateTransactionCode(method: PaymentMethod): string {
    const prefix = method === 'M-Pesa' ? 'SHK' : 'CRD';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = prefix;
    for (let i = 0; i < 7; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    return code;
}

// ─── Context Type ──────────────────────────────────────────────
interface StoreContextType {
    // Data
    products: Product[];
    orders: Order[];
    payments: Payment[];
    expenses: Expense[];
    customers: Customer[];
    promotions: Promotion[];

    // Product actions
    addProduct: (product: Omit<Product, 'id' | 'salesCount' | 'createdAt'>) => Product;
    updateProduct: (id: string, updates: Partial<Product>) => void;
    deleteProduct: (id: string) => void;
    getProductById: (id: string) => Product | undefined;

    // Order actions
    createOrder: (params: {
        items: { productId: string; quantity: number; color: string; size: Size }[];
        address: string;
        customerName: string;
        customerEmail: string;
        customerPhone?: string;
        paymentMethod: PaymentMethod;
        discountCode?: string;
    }) => Order;
    updateOrderStatus: (orderId: string, status: OrderStatus) => void;

    // Payment actions
    processPayment: (orderId: string) => { success: boolean; payment?: Payment };
    markPaymentFailed: (orderId: string) => void;

    // Inventory actions
    getInventory: () => InventoryItem[];
    restockProduct: (productId: string, quantity: number) => void;
    getLowStockProducts: () => Product[];

    // Expense actions
    addExpense: (expense: Omit<Expense, 'id'>) => void;
    deleteExpense: (id: string) => void;

    // Customer actions
    getCustomer: (email: string) => Customer | undefined;

    // Promotion actions
    addPromotion: (promo: Omit<Promotion, 'id'>) => void;
    updatePromotion: (id: string, updates: Partial<Promotion>) => void;
    deletePromotion: (id: string) => void;
    validatePromoCode: (code: string) => { valid: boolean; discount: number };

    // Computed
    getDashboardSummary: () => DashboardSummary;
    getBestSellers: () => Product[];
    getNewArrivals: () => Product[];
    getFeaturedProducts: () => Product[];
    getLimitedEdition: () => Product[];
    getRevenueByMonth: () => { month: string; revenue: number }[];
    getSalesByCategory: () => { category: string; sales: number; fill: string }[];
    getWeeklySales: () => { day: string; sales: number }[];
    getProfitTrend: () => { month: string; profit: number }[];
    getCustomerGrowth: () => { month: string; customers: number }[];
    getPaymentMethodBreakdown: () => { name: string; value: number }[];
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// ─── Provider ──────────────────────────────────────────────────
export function StoreProvider({ children }: { children: ReactNode }) {
    // Initialize from localStorage or seed data
    const isInitialized = localStorage.getItem(KEYS.initialized) === 'true';

    const [products, setProducts] = useState<Product[]>(() =>
        loadFromStorage(KEYS.products, isInitialized ? [] : seedProducts)
    );
    const [orders, setOrders] = useState<Order[]>(() =>
        loadFromStorage(KEYS.orders, isInitialized ? [] : seedOrders)
    );
    const [payments, setPayments] = useState<Payment[]>(() =>
        loadFromStorage(KEYS.payments, isInitialized ? [] : seedPayments)
    );
    const [expenses, setExpenses] = useState<Expense[]>(() =>
        loadFromStorage(KEYS.expenses, isInitialized ? [] : seedExpenses)
    );
    const [customers, setCustomers] = useState<Customer[]>(() =>
        loadFromStorage(KEYS.customers, isInitialized ? [] : seedCustomers)
    );
    const [promotions, setPromotions] = useState<Promotion[]>(() =>
        loadFromStorage(KEYS.promotions, isInitialized ? [] : seedPromotions)
    );

    // Mark as initialized after first load
    useEffect(() => {
        if (!isInitialized) {
            localStorage.setItem(KEYS.initialized, 'true');
        }
    }, []);

    // Persist all data on changes
    useEffect(() => { saveToStorage(KEYS.products, products); }, [products]);
    useEffect(() => { saveToStorage(KEYS.orders, orders); }, [orders]);
    useEffect(() => { saveToStorage(KEYS.payments, payments); }, [payments]);
    useEffect(() => { saveToStorage(KEYS.expenses, expenses); }, [expenses]);
    useEffect(() => { saveToStorage(KEYS.customers, customers); }, [customers]);
    useEffect(() => { saveToStorage(KEYS.promotions, promotions); }, [promotions]);

    // ─── Product Actions ───────────────────────────────────────
    const addProduct = useCallback((productData: Omit<Product, 'id' | 'salesCount' | 'createdAt'>): Product => {
        const newProduct: Product = {
            ...productData,
            id: generateId('P'),
            salesCount: 0,
            createdAt: new Date().toISOString().split('T')[0],
        };
        setProducts(prev => [newProduct, ...prev]);
        return newProduct;
    }, []);

    const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    }, []);

    const deleteProduct = useCallback((id: string) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    }, []);

    const getProductById = useCallback((id: string) => {
        return products.find(p => p.id === id);
    }, [products]);

    // ─── Order Actions ─────────────────────────────────────────
    const createOrder = useCallback((params: {
        items: { productId: string; quantity: number; color: string; size: Size }[];
        address: string;
        customerName: string;
        customerEmail: string;
        customerPhone?: string;
        paymentMethod: PaymentMethod;
        discountCode?: string;
    }): Order => {
        // Build order items from product data
        const orderItems: OrderItem[] = params.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            if (!product) throw new Error(`Product ${item.productId} not found`);
            return {
                productId: item.productId,
                productName: product.name,
                quantity: item.quantity,
                unitPrice: product.discountPrice || product.sellingPrice,
                costPrice: product.costPrice,
                color: item.color,
                size: item.size,
            };
        });

        const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

        // Apply discount
        let discount = 0;
        if (params.discountCode) {
            const result = validatePromoCode(params.discountCode);
            if (result.valid) {
                discount = subtotal * (result.discount / 100);
                // Increment promo usage
                setPromotions(prev => prev.map(p =>
                    p.code === params.discountCode!.toUpperCase()
                        ? { ...p, usageCount: p.usageCount + 1 }
                        : p
                ));
            }
        }

        // Delivery fee (free over KES 5000)
        const afterDiscount = subtotal - discount;
        const delivery = afterDiscount >= 5000 ? 0 : 250;
        const total = afterDiscount + delivery;

        const order: Order = {
            id: `ORD-${Date.now().toString().slice(-6)}`,
            date: new Date().toISOString().split('T')[0],
            items: orderItems,
            subtotal,
            discount,
            delivery,
            total,
            status: 'Processing',
            paymentStatus: 'Pending',
            paymentMethod: params.paymentMethod,
            address: params.address,
            customerName: params.customerName,
            customerEmail: params.customerEmail,
            customerPhone: params.customerPhone,
            statusHistory: [{ status: 'Processing', date: new Date().toISOString() }],
        };

        setOrders(prev => [order, ...prev]);

        // Upsert customer
        setCustomers(prev => {
            const existing = prev.find(c => c.email === params.customerEmail);
            if (existing) {
                return prev.map(c => c.email === params.customerEmail ? {
                    ...c,
                    totalOrders: c.totalOrders + 1,
                    totalSpent: c.totalSpent + total,
                    lastOrder: order.date,
                } : c);
            }
            return [...prev, {
                id: generateId('C'),
                name: params.customerName,
                email: params.customerEmail,
                phone: params.customerPhone || '',
                totalOrders: 1,
                totalSpent: total,
                joinDate: order.date,
                lastOrder: order.date,
            }];
        });

        // Fire notification event for admin dashboard
        window.dispatchEvent(new CustomEvent('kerubelle:new-order', {
            detail: { orderId: order.id, customerName: params.customerName, total: order.total },
        }));

        return order;
    }, [products]);

    const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
        setOrders(prev => prev.map(o => {
            if (o.id === orderId) {
                return {
                    ...o,
                    status,
                    statusHistory: [...o.statusHistory, { status, date: new Date().toISOString() }],
                };
            }
            return o;
        }));
    }, []);

    // ─── Payment Actions ───────────────────────────────────────
    const processPayment = useCallback((orderId: string): { success: boolean; payment?: Payment } => {
        const order = orders.find(o => o.id === orderId);
        if (!order) return { success: false };

        const txCode = generateTransactionCode(order.paymentMethod || 'M-Pesa');
        const payment: Payment = {
            id: generateId('PAY'),
            orderId,
            customer: order.customerName,
            method: order.paymentMethod || 'M-Pesa',
            transactionCode: txCode,
            amount: order.total,
            status: 'Paid',
            date: new Date().toISOString().split('T')[0],
        };

        // Save payment
        setPayments(prev => [payment, ...prev]);

        // Update order status
        setOrders(prev => prev.map(o => {
            if (o.id === orderId) {
                return {
                    ...o,
                    paymentStatus: 'Paid' as PaymentStatus,
                    transactionCode: txCode,
                    statusHistory: [...o.statusHistory, { status: o.status, date: new Date().toISOString() }],
                };
            }
            return o;
        }));

        // Reduce stock & increase salesCount
        order.items.forEach(item => {
            setProducts(prev => prev.map(p => {
                if (p.id === item.productId) {
                    return {
                        ...p,
                        stock: Math.max(0, p.stock - item.quantity),
                        salesCount: p.salesCount + item.quantity,
                    };
                }
                return p;
            }));
        });

        return { success: true, payment };
    }, [orders]);

    const markPaymentFailed = useCallback((orderId: string) => {
        setOrders(prev => prev.map(o =>
            o.id === orderId ? { ...o, paymentStatus: 'Failed' as PaymentStatus } : o
        ));
    }, []);

    // ─── Inventory Actions ─────────────────────────────────────
    const getInventory = useCallback((): InventoryItem[] => {
        return products.map(p => {
            // Build inventory history from paid orders
            const history: InventoryLog[] = [];

            // Find paid order items for this product
            orders.forEach(o => {
                if (o.paymentStatus === 'Paid') {
                    o.items.forEach(item => {
                        if (item.productId === p.id) {
                            history.push({ date: o.date, action: 'Sold', quantity: -item.quantity });
                        }
                    });
                }
            });

            return {
                productId: p.id,
                productName: p.name,
                currentStock: p.stock,
                lowStockThreshold: 5,
                lastRestocked: p.createdAt,
                history,
            };
        });
    }, [products, orders]);

    const restockProduct = useCallback((productId: string, quantity: number) => {
        setProducts(prev => prev.map(p =>
            p.id === productId ? { ...p, stock: p.stock + quantity } : p
        ));
    }, []);

    const getLowStockProducts = useCallback((): Product[] => {
        return products.filter(p => p.stock <= 5);
    }, [products]);

    // ─── Expense Actions ───────────────────────────────────────
    const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
        setExpenses(prev => [{ ...expense, id: generateId('EXP') }, ...prev]);
    }, []);

    const deleteExpense = useCallback((id: string) => {
        setExpenses(prev => prev.filter(e => e.id !== id));
    }, []);

    // ─── Customer Actions ──────────────────────────────────────
    const getCustomer = useCallback((email: string) => {
        return customers.find(c => c.email === email);
    }, [customers]);

    // ─── Promotion Actions ─────────────────────────────────────
    const addPromotion = useCallback((promo: Omit<Promotion, 'id'>) => {
        setPromotions(prev => [{ ...promo, id: generateId('PROMO') }, ...prev]);
    }, []);

    const updatePromotion = useCallback((id: string, updates: Partial<Promotion>) => {
        setPromotions(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    }, []);

    const deletePromotion = useCallback((id: string) => {
        setPromotions(prev => prev.filter(p => p.id !== id));
    }, []);

    const validatePromoCode = useCallback((code: string): { valid: boolean; discount: number } => {
        const promo = promotions.find(
            p => p.code.toUpperCase() === code.toUpperCase() && p.active && p.usageCount < p.maxUsage
        );
        if (!promo) return { valid: false, discount: 0 };
        const now = new Date().toISOString().split('T')[0];
        if (now < promo.startDate || now > promo.endDate) return { valid: false, discount: 0 };
        return { valid: true, discount: promo.discountPercent };
    }, [promotions]);

    // ─── Computed Values ───────────────────────────────────────
    const getDashboardSummary = useCallback((): DashboardSummary => {
        const paidOrders = orders.filter(o => o.paymentStatus === 'Paid');
        const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
        const totalCostOfGoods = paidOrders.reduce((sum, o) =>
            sum + o.items.reduce((s, i) => s + i.costPrice * i.quantity, 0), 0
        );
        const totalExpensesAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
        const refundedAmount = orders
            .filter(o => o.paymentStatus === 'Refunded')
            .reduce((sum, o) => sum + o.total, 0);
        const pendingPayments = orders
            .filter(o => o.paymentStatus === 'Pending')
            .reduce((sum, o) => sum + o.total, 0);

        return {
            totalRevenue,
            totalOrders: orders.length,
            totalProducts: products.length,
            totalCustomers: customers.length,
            netProfit: totalRevenue - totalCostOfGoods - totalExpensesAmount,
            pendingPayments,
            totalCostOfGoods,
            totalExpenses: totalExpensesAmount,
            refundedAmount,
        };
    }, [orders, products, expenses, customers]);

    const getBestSellers = useCallback((): Product[] => {
        return [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 8);
    }, [products]);

    const getNewArrivals = useCallback((): Product[] => {
        return [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
    }, [products]);

    const getFeaturedProducts = useCallback((): Product[] => {
        return products.filter(p => p.featured);
    }, [products]);

    const getLimitedEdition = useCallback((): Product[] => {
        return products.filter(p => p.limitedEdition);
    }, [products]);

    const getRevenueByMonth = useCallback(() => {
        const monthMap: Record<string, number> = {};
        const paidOrders = orders.filter(o => o.paymentStatus === 'Paid');
        paidOrders.forEach(o => {
            const d = new Date(o.date);
            const key = d.toLocaleString('default', { month: 'short' });
            monthMap[key] = (monthMap[key] || 0) + o.total;
        });
        return Object.entries(monthMap).map(([month, revenue]) => ({ month, revenue }));
    }, [orders]);

    const CATEGORY_COLORS: Record<string, string> = {
        Tote: '#F8C8DC', Crossbody: '#D4A5B8', Clutch: '#E8B4C8',
        Shoulder: '#C9939F', Backpack: '#F5E0E8', Mini: '#E0B0C8',
    };

    const getSalesByCategory = useCallback(() => {
        const catMap: Record<string, number> = {};
        products.forEach(p => {
            catMap[p.type] = (catMap[p.type] || 0) + p.salesCount;
        });
        return Object.entries(catMap).map(([category, sales]) => ({
            category,
            sales,
            fill: CATEGORY_COLORS[category] || '#F8C8DC',
        }));
    }, [products]);

    const getWeeklySales = useCallback(() => {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayMap: Record<string, number> = {};
        dayNames.forEach(d => { dayMap[d] = 0; });

        const paidOrders = orders.filter(o => o.paymentStatus === 'Paid');
        paidOrders.forEach(o => {
            const d = new Date(o.date);
            const dayName = dayNames[d.getDay()];
            dayMap[dayName] += o.total;
        });

        return dayNames.map(day => ({ day, sales: dayMap[day] }));
    }, [orders]);

    const getProfitTrend = useCallback(() => {
        const monthMap: Record<string, number> = {};
        const paidOrders = orders.filter(o => o.paymentStatus === 'Paid');
        paidOrders.forEach(o => {
            const d = new Date(o.date);
            const key = d.toLocaleString('default', { month: 'short' });
            const orderProfit = o.items.reduce((sum, i) =>
                sum + (i.unitPrice - i.costPrice) * i.quantity, 0
            );
            monthMap[key] = (monthMap[key] || 0) + orderProfit;
        });
        return Object.entries(monthMap).map(([month, profit]) => ({ month, profit }));
    }, [orders]);

    const getCustomerGrowth = useCallback(() => {
        const monthMap: Record<string, number> = {};
        customers.forEach(c => {
            const d = new Date(c.joinDate);
            const key = d.toLocaleString('default', { month: 'short' });
            monthMap[key] = (monthMap[key] || 0) + 1;
        });
        let cumulative = 0;
        return Object.entries(monthMap).map(([month, count]) => {
            cumulative += count;
            return { month, customers: cumulative };
        });
    }, [customers]);

    const getPaymentMethodBreakdown = useCallback(() => {
        const paidPayments = payments.filter(p => p.status === 'Paid');
        const total = paidPayments.length || 1;
        const mpesa = paidPayments.filter(p => p.method === 'M-Pesa').length;
        const card = total - mpesa;
        return [
            { name: 'M-Pesa', value: Math.round((mpesa / total) * 100) },
            { name: 'Card', value: Math.round((card / total) * 100) },
        ];
    }, [payments]);

    // ─── Context Value ─────────────────────────────────────────
    const value = useMemo<StoreContextType>(() => ({
        products, orders, payments, expenses, customers, promotions,
        addProduct, updateProduct, deleteProduct, getProductById,
        createOrder, updateOrderStatus,
        processPayment, markPaymentFailed,
        getInventory, restockProduct, getLowStockProducts,
        addExpense, deleteExpense,
        getCustomer,
        addPromotion, updatePromotion, deletePromotion, validatePromoCode,
        getDashboardSummary, getBestSellers, getNewArrivals, getFeaturedProducts,
        getLimitedEdition, getRevenueByMonth, getSalesByCategory, getWeeklySales,
        getProfitTrend, getCustomerGrowth, getPaymentMethodBreakdown,
    }), [
        products, orders, payments, expenses, customers, promotions,
        addProduct, updateProduct, deleteProduct, getProductById,
        createOrder, updateOrderStatus,
        processPayment, markPaymentFailed,
        getInventory, restockProduct, getLowStockProducts,
        addExpense, deleteExpense,
        getCustomer,
        addPromotion, updatePromotion, deletePromotion, validatePromoCode,
        getDashboardSummary, getBestSellers, getNewArrivals, getFeaturedProducts,
        getLimitedEdition, getRevenueByMonth, getSalesByCategory, getWeeklySales,
        getProfitTrend, getCustomerGrowth, getPaymentMethodBreakdown,
    ]);

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// ─── Hook ──────────────────────────────────────────────────────
export function useStore() {
    const context = useContext(StoreContext);
    if (!context) throw new Error('useStore must be used within a StoreProvider');
    return context;
}
