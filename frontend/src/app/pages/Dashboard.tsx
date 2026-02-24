import { Link, useNavigate } from 'react-router';
import { useStore } from '../providers/StoreProvider';
import { useWishlist } from '../providers/WishlistProvider';
import { useAuth } from '../providers/AuthProvider';
import { Package, MapPin, Heart, User, LogOut } from 'lucide-react';
import { useState } from 'react';
import DashboardProfileModal from './DashboardProfileModal';
import DashboardAddressesModal from './DashboardAddressesModal';

export function Dashboard() {
  const { orders, getProductById } = useStore();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);

  // Filter orders for the current logged-in user
  const userOrders = orders.filter(o => o.customerEmail === user?.email);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'Packed':
        return 'bg-blue-100 text-blue-800';
      case 'Shipped':
        return 'bg-purple-100 text-purple-800';
      case 'Out for Delivery':
        return 'bg-orange-100 text-orange-800';
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-[#FFF5F9] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            My Account
          </h1>
          <p className="text-gray-600">
            Welcome back! Manage your orders and account settings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F8C8DC]/10">
              <div className="flex flex-col items-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-[#F8C8DC] to-[#D4A5B8] rounded-full flex items-center justify-center mb-3">
                  <User className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">{user?.name || 'Pink Bliss Member'}</h3>
                <p className="text-sm text-gray-600">{user?.name || 'Loyalty Member'}</p>
              </div>

              <nav className="space-y-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 bg-[#FFF5F9] text-[#F8C8DC] rounded-lg transition-colors">
                  <Package className="w-5 h-5" />
                  <span>My Orders</span>
                </button>
                <Link
                  to="/wishlist"
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-[#FFF5F9] rounded-lg transition-colors"
                >
                  <Heart className="w-5 h-5" />
                  <span>Wishlist</span>
                </Link>
                <button onClick={() => setAddressOpen(true)} className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-[#FFF5F9] rounded-lg transition-colors">
                  <MapPin className="w-5 h-5" />
                  <span>Addresses</span>
                </button>
                <button onClick={() => setProfileOpen(true)} className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-[#FFF5F9] rounded-lg transition-colors">
                  <User className="w-5 h-5" />
                  <span>Profile</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-[#F8C8DC] to-[#D4A5B8] text-white rounded-2xl p-6">
                <Package className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-2xl font-bold mb-1">{userOrders.length}</p>
                <p className="text-sm opacity-90">Total Orders</p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-[#F8C8DC]/10">
                <Heart className="w-8 h-8 mb-2 text-[#F8C8DC]" />
                <p className="text-2xl font-bold mb-1 text-gray-900">{wishlist.length}</p>
                <p className="text-sm text-gray-600">Wishlist Items</p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-[#F8C8DC]/10">
                <Package className="w-8 h-8 mb-2 text-[#F8C8DC]" />
                <p className="text-2xl font-bold mb-1 text-gray-900">
                  {userOrders.filter(o => o.status !== 'Delivered').length}
                </p>
                <p className="text-sm text-gray-600">Active Orders</p>
              </div>
            </div>

            {/* Orders */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F8C8DC]/10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Orders</h2>
              </div>

              {userOrders.length > 0 ? (
                <div className="space-y-4">
                  {userOrders.map(order => (
                    <Link
                      key={order.id}
                      to={`/order/${order.id}`}
                      className="block p-6 border border-[#F8C8DC]/20 rounded-xl hover:border-[#F8C8DC] hover:shadow-md transition-all"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <div>
                          <p className="font-semibold text-gray-900 mb-1">
                            Order {order.id}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(order.date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                        <span
                          className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mb-4">
                        {order.items.slice(0, 3).map((item, index) => {
                          const product = getProductById(item.productId);
                          return (
                            <div
                              key={`${item.productId}-${index}`}
                              className="w-16 h-16 rounded-lg overflow-hidden bg-[#FFF5F9] flex-shrink-0"
                            >
                              {product ? (
                                <img
                                  src={product.image}
                                  alt={item.productName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="w-6 h-6 text-[#F8C8DC]" />
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {order.items.length > 3 && (
                          <div className="w-16 h-16 rounded-lg bg-[#FFF5F9] flex items-center justify-center text-sm text-gray-600">
                            +{order.items.length - 3}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                          </p>
                        </div>
                        <p className="font-semibold text-[#F8C8DC]">
                          KES {order.total.toFixed(2)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No orders yet</p>
                  <Link
                    to="/shop"
                    className="inline-block px-6 py-3 bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white rounded-full hover:shadow-lg transition-all"
                  >
                    Start Shopping
                  </Link>
                </div>
              )}
            </div>

            {/* Wishlist Preview */}
            {wishlist.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F8C8DC]/10">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Wishlist</h2>
                  <Link
                    to="/wishlist"
                    className="text-[#F8C8DC] hover:text-[#D4A5B8] transition-colors text-sm"
                  >
                    View All
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {wishlist.slice(0, 4).map(item => (
                    <Link
                      key={item.product.id}
                      to={`/product/${item.product.id}`}
                      className="block"
                    >
                      <div className="aspect-square rounded-xl overflow-hidden bg-[#FFF5F9] mb-2">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-[#F8C8DC] font-semibold">
                        KES {(item.product.sellingPrice || 0).toLocaleString()}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <DashboardProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <DashboardAddressesModal open={addressOpen} onClose={() => setAddressOpen(false)} />
    </div>
  );
}
