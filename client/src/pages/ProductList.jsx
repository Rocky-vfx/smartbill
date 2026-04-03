import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getProductsAPI, getCategoriesAPI, deleteProductAPI } from '../services/api';
import {
  Search, Filter, Plus, ShoppingCart, Edit3, Trash2,
  Grid3X3, List, Package, Tag, AlertCircle, CheckCircle,
  Box, ChevronDown, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_CONFIG = {
  'Groceries': { emoji: '🛒', gradient: 'from-amber-400 to-orange-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  'Dairy': { emoji: '🥛', gradient: 'from-blue-400 to-cyan-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  'Beverages': { emoji: '🥤', gradient: 'from-purple-400 to-violet-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  'Snacks': { emoji: '🍿', gradient: 'from-red-400 to-pink-500', bg: 'bg-red-50 dark:bg-red-900/20' },
  'Personal Care': { emoji: '🧴', gradient: 'from-teal-400 to-emerald-500', bg: 'bg-teal-50 dark:bg-teal-900/20' },
  'Household': { emoji: '🏠', gradient: 'from-indigo-400 to-blue-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
  'Stationery': { emoji: '📝', gradient: 'from-green-400 to-lime-500', bg: 'bg-green-50 dark:bg-green-900/20' },
};

const getConfig = (cat) => CATEGORY_CONFIG[cat] || { emoji: '📦', gradient: 'from-gray-400 to-gray-500', bg: 'bg-gray-50 dark:bg-gray-900/20' };

export default function ProductList() {
  const { addItem, items: cartItems } = useCart();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [search, selectedCategory]);

  const fetchProducts = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;
      const { data } = await getProductsAPI(params);
      setProducts(data.products || []);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await getCategoriesAPI();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProductAPI(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleAddToCart = (product) => {
    addItem(product);
    toast.success(`${product.name} added to cart`);
  };

  const isInCart = (id) => cartItems.some(item => item._id === id);
  const isAdmin = user?.role === 'admin';

  return (
    <div id="product-list" className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-800 dark:text-white flex items-center gap-2">
            <Package className="w-7 h-7 text-primary-500" />
            Products
          </h1>
          <p className="text-surface-500 text-sm mt-1">{products.length} products available</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/products/new"
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-0.5 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Link>
          )}
        </div>
      </div>

      {/* Search + Filters bar */}
      <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, code, or barcode..."
              className="w-full pl-12 pr-4 py-3 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl text-surface-800 dark:text-white placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all"
            />
          </div>

          {/* Category filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 pr-10 py-3 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl text-surface-800 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all appearance-none cursor-pointer min-w-[180px]"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{getConfig(cat).emoji} {cat}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none" />
          </div>

          {/* View toggle */}
          <div className="flex bg-surface-100 dark:bg-surface-700 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-surface-600 shadow-sm text-primary-500' : 'text-surface-400 hover:text-surface-600'}`}
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-surface-600 shadow-sm text-primary-500' : 'text-surface-400 hover:text-surface-600'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedCategory === ''
                ? 'bg-primary-500 text-white'
                : 'bg-surface-100 dark:bg-surface-700 text-surface-500 hover:bg-surface-200 dark:hover:bg-surface-600'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-primary-500 text-white'
                  : 'bg-surface-100 dark:bg-surface-700 text-surface-500 hover:bg-surface-200 dark:hover:bg-surface-600'
              }`}
            >
              {getConfig(cat).emoji} {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <Box className="w-16 h-16 text-surface-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-surface-600 dark:text-surface-300">No products found</h3>
          <p className="text-surface-400 mt-2">Try adjusting your search or filters</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product, i) => {
            const config = getConfig(product.category);
            const inCart = isInCart(product._id);

            return (
              <div
                key={product._id}
                className="group bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-scale-in"
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                {/* Product image/icon area */}
                <div className={`h-36 bg-gradient-to-br ${config.gradient} relative flex items-center justify-center`}>
                  <span className="text-6xl opacity-80 group-hover:scale-110 transition-transform duration-300">
                    {config.emoji}
                  </span>
                  {product.stock <= 5 && product.stock > 0 && (
                    <span className="absolute top-3 right-3 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Low Stock
                    </span>
                  )}
                  {product.stock === 0 && (
                    <span className="absolute top-3 right-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                      Out of Stock
                    </span>
                  )}
                  {inCart && (
                    <span className="absolute top-3 left-3 bg-emerald-500 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> In Cart
                    </span>
                  )}
                </div>

                {/* Product info */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-surface-800 dark:text-white truncate">{product.name}</h3>
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full mt-1 ${config.bg} text-surface-600 dark:text-surface-300`}>
                        {config.emoji} {product.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div>
                      <p className="text-xl font-bold text-surface-800 dark:text-white">₹{product.price.toFixed(2)}</p>
                      <p className="text-xs text-surface-400 mt-0.5">
                        GST {product.gstPercent}% • Stock: {product.stock}
                      </p>
                    </div>
                  </div>

                  {product.productCode && (
                    <p className="text-xs text-surface-400 mt-2 font-mono bg-surface-50 dark:bg-surface-700 px-2 py-1 rounded">
                      {product.productCode}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl text-sm font-medium hover:shadow-md hover:shadow-primary-500/25 transition-all disabled:opacity-40 disabled:hover:shadow-none"
                    >
                      <ShoppingCart className="w-4 h-4" /> Add to Cart
                    </button>
                    {isAdmin && (
                      <>
                        <Link
                          to={`/products/${product._id}/edit`}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-100 dark:bg-surface-700 text-surface-500 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(product._id)}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-100 dark:bg-surface-700 text-surface-500 hover:text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-900/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-50 dark:bg-surface-700/50">
                <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Product</th>
                <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Category</th>
                <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Price</th>
                <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Stock</th>
                <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
              {products.map((product) => {
                const config = getConfig(product.category);
                return (
                  <tr key={product._id} className="hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 bg-gradient-to-br ${config.gradient} rounded-lg flex items-center justify-center text-lg`}>
                          {config.emoji}
                        </div>
                        <div>
                          <p className="font-medium text-surface-800 dark:text-white">{product.name}</p>
                          {product.productCode && <p className="text-xs text-surface-400 font-mono">{product.productCode}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${config.bg} text-surface-600 dark:text-surface-300`}>
                        {config.emoji} {product.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-semibold text-surface-800 dark:text-white">₹{product.price.toFixed(2)}</td>
                    <td className="px-5 py-4">
                      <span className={`text-sm font-medium ${product.stock <= 5 ? 'text-amber-500' : product.stock === 0 ? 'text-red-500' : 'text-surface-600 dark:text-surface-300'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stock === 0}
                          className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-medium hover:bg-primary-600 transition-colors disabled:opacity-40"
                        >
                          Add
                        </button>
                        {isAdmin && (
                          <>
                            <Link to={`/products/${product._id}/edit`} className="text-surface-400 hover:text-primary-500 transition-colors">
                              <Edit3 className="w-4 h-4" />
                            </Link>
                            <button onClick={() => handleDelete(product._id)} className="text-surface-400 hover:text-danger-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
