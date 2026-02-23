import { Link } from 'react-router';
import { ProductCard } from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';
import { Button } from '../../../components/ui/button';
import { Sparkles, Shield, Gift, Truck, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// ─── Premium Hero Images ────────────────────────────────────────
const HERO_BG = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80&auto=format&fit=crop';
const HERO_BAG = 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80&auto=format&fit=crop';

export function Home() {
  const { products, loading } = useProducts();
  const heroRef = useRef<HTMLElement>(null);
  const [scrollY, setScrollY] = useState(0);
  const [heroVisible, setHeroVisible] = useState(false);

  // Parallax scroll effect
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Entrance animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setHeroVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF5F9]">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="absolute inset-0 rounded-full border-2 border-[#F8C8DC]/20"></div>
            <div className="absolute inset-0 rounded-full border-2 border-[#F8C8DC] border-t-transparent animate-spin"></div>
          </div>
          <p className="text-[#D4A5B8] font-medium tracking-wide text-sm uppercase">Loading KeruBelle</p>
        </div>
      </div>
    );
  }

  const featuredProducts = products.filter(p => p.featured);
  const newArrivals = products.filter(p => p.newArrival).slice(0, 4);
  const bestSellers = products.filter(p => p.bestSeller).slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* ═══════════════════════ PREMIUM HERO SECTION ═══════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-[100vh] flex items-center overflow-hidden"
      >
        {/* Background Lifestyle Image with Parallax */}
        <div
          className="absolute inset-0 w-full h-[120%]"
          style={{ transform: `translateY(${scrollY * -0.15}px)` }}
        >
          <img
            src={HERO_BG}
            alt="Luxury handbag lifestyle"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Multi-layer gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-[#F8C8DC]/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-[#F8C8DC]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/60 via-transparent to-transparent" />

        {/* Soft decorative orbs */}
        <div className="absolute top-20 right-[20%] w-96 h-96 bg-[#F8C8DC]/15 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-[10%] w-72 h-72 bg-[#D4A5B8]/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-[40%] w-48 h-48 bg-[#F8C8DC]/10 rounded-full blur-2xl" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Left — Text Content */}
            <div
              className={`text-center lg:text-left transition-all duration-1000 ease-out ${heroVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-8'
                }`}
            >
              {/* Collection Badge */}
              <div className="inline-flex items-center bg-white/90 backdrop-blur-md px-5 py-2.5 rounded-full mb-8 shadow-sm border border-[#F8C8DC]/20">
                <div className="w-2 h-2 bg-[#F8C8DC] rounded-full mr-3 animate-pulse" />
                <Sparkles className="w-4 h-4 text-[#D4A5B8] mr-2" />
                <span className="text-sm text-gray-700 font-medium tracking-wide uppercase">New Collection 2026</span>
              </div>

              {/* Headline */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-[1.1] tracking-tight">
                Elegance in
                <span
                  className="block mt-2"
                  style={{
                    background: 'linear-gradient(135deg, #F8C8DC 0%, #D4A5B8 40%, #C9939F 70%, #D4A5B8 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Every Stitch
                </span>
              </h1>

              {/* Description */}
              <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-xl leading-relaxed lg:mx-0 mx-auto">
                Discover our curated collection of luxury handbags, handcrafted for the modern woman
                who values impeccable style, enduring quality, and effortless confidence.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/shop">
                  <Button
                    className="group relative overflow-hidden px-10 py-5 rounded-full text-lg font-semibold text-white shadow-lg shadow-[#F8C8DC]/30 hover:shadow-xl hover:shadow-[#F8C8DC]/40 transition-all duration-500 hover:scale-[1.03]"
                    style={{
                      background: 'linear-gradient(135deg, #F8C8DC 0%, #D4A5B8 50%, #C9939F 100%)',
                    }}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      Shop Collection
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-[#D4A5B8] to-[#C9939F] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </Button>
                </Link>
                <Link to="/limited">
                  <Button
                    variant="outline"
                    className="group px-10 py-5 rounded-full text-lg font-semibold border-2 border-[#D4A5B8]/40 text-[#D4A5B8] hover:border-[#D4A5B8] hover:bg-[#F8C8DC]/5 backdrop-blur-sm transition-all duration-500 hover:scale-[1.03] hover:shadow-lg"
                  >
                    <Sparkles className="mr-2 w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                    Limited Edition
                  </Button>
                </Link>
              </div>

              {/* Trust indicators */}
              <div className="flex items-center gap-6 mt-10 justify-center lg:justify-start text-sm text-gray-500">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  <span>Free Delivery over KES 5,000</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  <span>Genuine Leather</span>
                </div>
              </div>
            </div>

            {/* Right — Floating Handbag Showcase */}
            <div
              className={`relative flex items-center justify-center transition-all duration-1000 delay-300 ease-out ${heroVisible
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-12 scale-95'
                }`}
            >
              {/* Glow effect behind bag */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-80 h-80 md:w-[28rem] md:h-[28rem] rounded-full bg-gradient-to-br from-[#F8C8DC]/40 via-[#D4A5B8]/20 to-transparent blur-3xl animate-pulse" />
              </div>

              {/* Secondary glow ring */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-72 h-72 md:w-96 md:h-96 rounded-full border border-[#F8C8DC]/15" />
              </div>

              {/* Floating Handbag Image */}
              <div
                className="relative z-10"
                style={{ transform: `translateY(${Math.sin(Date.now() / 2000) * 0 + scrollY * -0.05}px)` }}
              >
                <div className="relative group">
                  {/* 3D depth shadow */}
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[70%] h-8 bg-[#D4A5B8]/10 rounded-[50%] blur-xl group-hover:w-[60%] transition-all duration-700" />

                  {/* Main bag image */}
                  <img
                    src={HERO_BAG}
                    alt="KeruBelle Premium Handbag"
                    className="w-72 h-72 md:w-[22rem] md:h-[22rem] lg:w-[26rem] lg:h-[26rem] object-cover rounded-3xl shadow-2xl shadow-[#D4A5B8]/20 group-hover:shadow-3xl group-hover:shadow-[#D4A5B8]/30 transition-all duration-700 group-hover:scale-[1.02]"
                    style={{
                      animation: 'heroFloat 6s ease-in-out infinite',
                    }}
                  />

                  {/* Rose gold frame accent */}
                  <div className="absolute -inset-3 rounded-[2rem] border border-[#D4A5B8]/15 pointer-events-none" />
                  <div className="absolute -inset-6 rounded-[2.5rem] border border-[#F8C8DC]/8 pointer-events-none" />
                </div>
              </div>

              {/* Floating decorative elements */}
              <div className="absolute -top-2 right-4 md:right-8 animate-bounce" style={{ animationDuration: '3s' }}>
                <div className="w-14 h-14 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg flex items-center justify-center border border-[#F8C8DC]/20">
                  <Sparkles className="w-7 h-7 text-[#D4A5B8]" />
                </div>
              </div>

              <div className="absolute bottom-8 -left-2 md:left-4 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg px-4 py-3 border border-[#F8C8DC]/20">
                  <p className="text-xs text-gray-500">Premium Quality</p>
                  <p className="text-sm font-bold text-[#D4A5B8]">★★★★★</p>
                </div>
              </div>

              <div className="absolute top-1/2 -right-2 md:right-0 animate-pulse" style={{ animationDuration: '3s' }}>
                <div className="w-10 h-10 bg-gradient-to-br from-[#F8C8DC] to-[#D4A5B8] rounded-full shadow-lg flex items-center justify-center">
                  <span className="text-white text-xs font-bold">NEW</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade to next section */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 opacity-60">
          <span className="text-xs text-gray-500 uppercase tracking-widest">Discover</span>
          <div className="w-5 h-8 border-2 border-[#D4A5B8]/40 rounded-full flex justify-center">
            <div className="w-1 h-2 bg-[#D4A5B8] rounded-full mt-1.5 animate-bounce" />
          </div>
        </div>
      </section>

      {/* Hero floating animation keyframes */}
      <style>{`
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>

      {/* ═══════════════════════ WHY CHOOSE US ═══════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-block text-xs uppercase tracking-[0.2em] text-[#D4A5B8] font-medium mb-3">The KeruBelle Promise</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose KeruBelle</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">We're committed to delivering exceptional quality and an unforgettable shopping experience</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Shield, title: 'Premium Quality', desc: 'Handcrafted with the finest materials and meticulous attention to detail' },
              { icon: Truck, title: 'Free Delivery', desc: 'Complimentary delivery on orders over KES 5,000 nationwide' },
              { icon: Gift, title: 'Luxury Packaging', desc: 'Complimentary premium gift wrapping on every order' },
              { icon: Sparkles, title: 'Personalization', desc: 'Custom name engraving and monogramming services available' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center group hover:scale-105 transition-all duration-300">
                <div className="w-20 h-20 bg-gradient-to-br from-[#F8C8DC] to-[#D4A5B8] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl group-hover:shadow-[#F8C8DC]/30 transition-all duration-300">
                  <Icon className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ FEATURED PRODUCTS ═══════════════════════ */}
      <section className="py-20 bg-gradient-to-b from-white to-[#FFF5F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs uppercase tracking-[0.2em] text-[#D4A5B8] font-medium mb-3">Curated For You</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Featured Collection</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Handpicked favorites that define elegance and sophistication</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {featuredProducts.slice(0, 8).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center">
            <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 border-2 border-[#D4A5B8]/30 text-[#D4A5B8] rounded-full hover:border-[#D4A5B8] hover:bg-[#F8C8DC]/5 transition-all duration-300 font-medium hover:scale-105">
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ NEW ARRIVALS ═══════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-14">
            <div>
              <span className="inline-block text-xs uppercase tracking-[0.2em] text-[#D4A5B8] font-medium mb-2">Just Landed</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">New Arrivals</h2>
            </div>
            <Link to="/new" className="hidden sm:flex items-center gap-2 text-[#D4A5B8] hover:text-[#C9939F] transition-colors font-medium">
              See All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ BEST SELLERS ═══════════════════════ */}
      <section className="py-20 bg-gradient-to-b from-white to-[#FFF5F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-14">
            <div>
              <span className="inline-block text-xs uppercase tracking-[0.2em] text-[#D4A5B8] font-medium mb-2">Most Loved</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Best Sellers</h2>
            </div>
            <Link to="/shop" className="hidden sm:flex items-center gap-2 text-[#D4A5B8] hover:text-[#C9939F] transition-colors font-medium">
              See All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ SHOP BY CATEGORY ═══════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs uppercase tracking-[0.2em] text-[#D4A5B8] font-medium mb-3">Browse</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Shop By Category</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Find the perfect bag for every occasion</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'Tote', icon: '👜' },
              { name: 'Clutch', icon: '👝' },
              { name: 'Shoulder', icon: '💼' },
              { name: 'Crossbody', icon: '🎒' }
            ].map(category => (
              <Link key={category.name} to={`/shop?type=${category.name.toLowerCase()}`}>
                <div className="group bg-gradient-to-br from-[#FFF5F9] to-[#F8E8EE] rounded-2xl p-8 text-center hover:shadow-xl hover:shadow-[#F8C8DC]/15 hover:scale-105 transition-all duration-300 cursor-pointer border border-[#F8C8DC]/10 hover:border-[#F8C8DC]/30">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    {category.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 group-hover:text-[#D4A5B8] transition-colors">
                    {category.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ CTA SECTION ═══════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#F8C8DC] via-[#D4A5B8] to-[#C9939F]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjRkZGRkZGIiBzdHJva2Utd2lkdGg9IjEiIG9wYWNpdHk9IjAuMyIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-10" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Join the KeruBelle Family</h2>
          <p className="text-lg md:text-xl mb-10 opacity-90 max-w-2xl mx-auto leading-relaxed">
            Get exclusive access to new collections, special offers, and style inspiration.
            Plus, earn loyalty points with every purchase!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/shop" className="group inline-flex items-center gap-2 px-10 py-4 bg-white text-[#D4A5B8] rounded-full hover:shadow-xl hover:scale-105 transition-all duration-300 font-semibold">
              Start Shopping
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/new" className="inline-flex items-center gap-2 px-10 py-4 bg-white/15 backdrop-blur-sm text-white rounded-full hover:bg-white/25 hover:scale-105 transition-all duration-300 font-semibold border border-white/30">
              <Sparkles className="w-5 h-5" />
              New Arrivals
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ SIGNUP PROMOTION ═══════════════════════ */}
      <section className="py-24 bg-gradient-to-br from-[#FFF5F9] to-[#F8E8EE]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">Join Our Community</h2>
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Create an account to enjoy exclusive benefits, personalized recommendations, and faster checkout.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="group inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white rounded-full hover:shadow-xl hover:shadow-[#F8C8DC]/30 hover:scale-105 transition-all duration-300 font-semibold">
              <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              Create Account
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 px-10 py-4 bg-white text-[#D4A5B8] rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold border-2 border-[#F8C8DC]/30 hover:border-[#F8C8DC]">
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}