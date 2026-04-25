import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Tag } from 'lucide-react';
import { getFeaturedProducts, getCategories } from '../services/db';
import { Product, Category, formatINR, calculateDiscount } from '../types';
import { useCart } from '../context/CartContext';
import Contact from '../components/Contact';
import { getWebsiteSettings, WebsiteSettings } from '../services/websiteSettings';
import LottieLoader from '../components/LottieLoader';

const Home: React.FC = () => {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredData, categoriesData, settingsData] = await Promise.all([
          getFeaturedProducts(8),
          getCategories(),
          getWebsiteSettings()
        ]);
        setFeatured(featuredData);
        setCategories(categoriesData);
        setSettings(settingsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Show loading state while fetching settings to prevent flickering
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <LottieLoader size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative h-[85vh] bg-stone-100 overflow-hidden">
        <div className="absolute inset-0">
          <img
            className="w-full h-full object-cover object-top opacity-90"
            src={settings?.heroImage || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop"}
            alt={settings?.heroTitle || "Woman in luxury clothing"}
          />
          <div className="absolute inset-0 bg-black/10" />
        </div>
        {/* Hero Content */}
        <div className="relative h-full flex items-center bg-black/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl text-white">
              <span className="mb-4 block text-sm sm:text-base font-medium tracking-widest uppercase text-[#FFE5E5]">
                {settings?.heroSubtitle || "Freshly Baked Every Day"}
              </span>
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-serif font-medium mb-6 leading-tight whitespace-pre-line text-white shadow-sm">
                {settings?.heroTitle || "Baking Moments \nInto Memories."}
              </h1>
              <p className="text-lg sm:text-xl text-gray-200 mb-8 max-w-lg leading-relaxed mix-blend-plus-lighter">
                {settings?.heroDescription || "Discover Mariya Cake House's exclusive selection of mouth-watering cakes, delicate pastries, and custom desserts for every occasion."}
              </p>
              <Link 
                to="/shop" 
                className="inline-flex items-center px-10 py-4 bg-white text-black text-sm uppercase tracking-widest font-medium hover:bg-black hover:text-white transition duration-300 ease-out"
              >
                {settings?.heroButtonText || "Shop Now"}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-serif text-gray-900 mb-4">
              {settings?.categoriesTitle || "Curated Categories"}
            </h2>
            <p className="text-gray-500 font-light">
              {settings?.categoriesSubtitle || "Explore our most popular collections"}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/shop?category=${cat.name}`} className="group relative h-[500px] overflow-hidden bg-gray-100 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
                <img 
                  src={cat.imageUrl} 
                  alt={cat.name} 
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-8 left-8">
                  <h3 className="text-white text-3xl font-serif italic">{cat.name}</h3>
                  {cat.description && (
                    <p className="text-white/90 text-sm mt-2">{cat.description}</p>
                  )}
                  <span className="inline-block mt-2 text-white text-xs uppercase tracking-widest border-b border-white pb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                    View Products
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Featured Products */}
      <div className="bg-stone-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12 border-b border-gray-200 pb-4">
             <div>
               <h2 className="text-2xl font-serif text-gray-900">
                 {settings?.featuredTitle || "Featured Products"}
               </h2>
               <p className="text-sm text-gray-500 mt-1">
                 {settings?.featuredSubtitle || "Handpicked items just for you"}
               </p>
             </div>
             <Link to="/shop" className="text-sm uppercase tracking-wide font-medium text-gray-500 hover:text-black flex items-center transition-colors">
                View all <ArrowRight size={16} className="ml-2"/>
             </Link>
          </div>
          
          {featured.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-y-12 sm:gap-x-8">
              {featured.map((product) => {
                const discount = product.mrp && product.mrp > product.price
                  ? calculateDiscount(product.mrp, product.price)
                  : 0;

                return (
                  <div key={product.id} className="group relative bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow flex flex-col">
                    {/* Featured Badge */}
                    <div className="absolute top-2 sm:top-4 left-2 sm:left-4 z-10 bg-amber-500 text-white px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-0.5 sm:gap-1">
                      <Star size={12} fill="currentColor" className="flex-shrink-0" />
                      <span className="hidden xs:inline">Featured</span>
                    </div>

                    {/* Discount Badge */}
                    {discount > 0 && (
                      <div className="absolute top-2 sm:top-4 right-2 sm:right-4 z-10 bg-green-600 text-white px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-xs font-bold flex items-center gap-0.5 sm:gap-1">
                        <Tag size={12} className="flex-shrink-0" />
                        <span className="hidden xs:inline">{discount}% OFF</span>
                        <span className="xs:hidden">{discount}%</span>
                      </div>
                    )}

                    {/* Product Image */}
                    <Link to={`/product/${product.id}`} className="block relative aspect-[3/4] overflow-hidden bg-gray-100">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {!product.inStock && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                          <span className="text-white font-semibold text-sm uppercase tracking-wide">Out of Stock</span>
                        </div>
                      )}
                    </Link>

                    {/* Product Info */}
                    <div className="p-3 sm:p-4 flex flex-col flex-1">
                      <Link to={`/product/${product.id}`} className="block">
                        <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 group-hover:text-gray-700 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">{product.category}</p>

                      {/* Pricing */}
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className="text-base sm:text-lg font-bold text-gray-900">{formatINR(product.price)}</span>
                        {product.mrp && product.mrp > product.price && (
                          <span className="text-xs sm:text-sm text-gray-500 line-through">{formatINR(product.mrp)}</span>
                        )}
                      </div>

                      {/* Quick Add Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          if (product.inStock) {
                            addToCart(product);
                          }
                        }}
                        disabled={!product.inStock}
                        className="w-full py-2 bg-black text-white text-xs sm:text-sm font-semibold uppercase tracking-wider rounded hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed mt-auto"
                      >
                        {product.inStock ? 'Quick Add' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-gray-500">No featured products available at the moment.</p>
            </div>
          )}
        </div>
      </div>

      {/* Brand Section */}
      <section className="bg-stone-50 py-24 border-y border-stone-200">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-3xl md:text-4xl font-serif italic text-gray-800 mb-6 leading-relaxed">
            "{settings?.brandQuote || "A party without cake is just a meeting."}"
          </p>
          <div className="w-12 h-0.5 bg-black mx-auto mb-6"></div>
          <span className="text-sm font-medium tracking-[0.2em] text-gray-500 uppercase text-[#5c3a21]">
            {settings?.brandTagline || "Mariya Cake House - Crafted with Love"}
          </span>
        </div>
      </section>

      {/* Contact Section */}
      <Contact />
    </div>
  );
};

export default Home;