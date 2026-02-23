import { ProductCard } from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';

export function NewArrivals() {
  const { products, loading } = useProducts();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  const newArrivalProducts = products.filter(product => product.newArrival);

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">New Arrivals</h1>
        <p className="text-gray-600">Check out our latest collection of stunning handbags</p>
      </div>
      
      {newArrivalProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {newArrivalProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-600">No new arrivals at the moment. Check back soon!</p>
        </div>
      )}
    </div>
  );
}