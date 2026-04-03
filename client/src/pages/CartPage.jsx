import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createBillAPI } from '../services/api';
import {
  ShoppingBag, Trash2, Plus, Minus, Tag, User, Phone,
  CreditCard, Banknote, Smartphone, Receipt, ArrowRight,
  ShoppingCart, Sparkles, Percent, X, Package
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotal, totalTax, grandTotal, setDiscount, discount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const paymentMethods = [
    { id: 'cash', label: 'Cash', icon: Banknote, color: 'from-green-500 to-emerald-600' },
    { id: 'upi', label: 'UPI', icon: Smartphone, color: 'from-purple-500 to-violet-600' },
    { id: 'card', label: 'Card', icon: CreditCard, color: 'from-blue-500 to-indigo-600' },
  ];

  const applyDiscount = () => {
    const val = parseFloat(discountAmount);
    if (isNaN(val) || val < 0) {
      toast.error('Enter a valid discount amount');
      return;
    }
    if (val > subtotal + totalTax) {
      toast.error('Discount cannot exceed total');
      return;
    }
    setDiscount(val, couponCode);
    toast.success(`₹${val} discount applied!`);
  };

  const handleCheckout = async () => {
    if (items.length === 0) return toast.error('Cart is empty');
    setLoading(true);

    try {
      const billData = {
        items: items.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),
        customerName: customerName || 'Walk-in Customer',
        customerPhone,
        discount: discount || 0,
        discountCoupon: couponCode,
        paymentMethod,
      };

      const { data: bill } = await createBillAPI(billData);
      clearCart();
      toast.success(`Bill ${bill.billNumber} generated!`);

      if (paymentMethod === 'upi') {
        navigate(`/payment/${bill._id}`);
      } else {
        navigate(`/invoice/${bill._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate bill');
    } finally {
      setLoading(false);
    }
  };

  // Empty cart state
  if (items.length === 0) {
    return (
      <div id="cart-empty" className="flex flex-col items-center justify-center py-16 animate-fade-in">
        <img
          src="/images/empty-cart.png"
          alt="Empty Cart"
          className="w-64 h-64 object-contain mb-6 opacity-80"
        />
        <h2 className="text-2xl font-bold text-surface-800 dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-surface-500 mb-6 text-center max-w-md">
          Looks like you haven't added any products yet. Browse our catalog and start adding items to your cart.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-0.5 transition-all"
        >
          <ShoppingCart className="w-5 h-5" /> Browse Products
        </button>
      </div>
    );
  }

  return (
    <div id="cart-page" className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-800 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-7 h-7 text-primary-500" />
            Shopping Cart
          </h1>
          <p className="text-surface-500 text-sm mt-1">{items.length} item{items.length > 1 ? 's' : ''} in your cart</p>
        </div>
        <button
          onClick={clearCart}
          className="flex items-center gap-2 px-4 py-2 text-danger-500 hover:bg-danger-500/10 rounded-xl text-sm font-medium transition-colors"
        >
          <Trash2 className="w-4 h-4" /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item, i) => (
            <div
              key={item._id}
              className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-4 flex items-center gap-4 hover:shadow-md transition-all animate-slide-in"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* Product icon */}
              <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-900/30 dark:to-primary-800/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <Package className="w-8 h-8 text-primary-500" />
              </div>

              {/* Product info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-surface-800 dark:text-white truncate">{item.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-sm text-surface-500">₹{item.price.toFixed(2)}</span>
                  <span className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2 py-0.5 rounded-full">
                    GST {item.gstPercent}%
                  </span>
                </div>
              </div>

              {/* Quantity controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-surface-100 dark:bg-surface-700 hover:bg-surface-200 dark:hover:bg-surface-600 text-surface-600 dark:text-surface-300 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold text-surface-800 dark:text-white">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30 hover:bg-primary-200 dark:hover:bg-primary-800/30 text-primary-600 dark:text-primary-400 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Item total */}
              <div className="text-right min-w-[80px]">
                <p className="font-bold text-surface-800 dark:text-white">
                  ₹{(item.price * item.quantity * (1 + item.gstPercent / 100)).toFixed(2)}
                </p>
              </div>

              {/* Remove */}
              <button
                onClick={() => removeItem(item._id)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-danger-500/10 text-surface-400 hover:text-danger-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Sidebar - Customer + Payment + Summary */}
        <div className="space-y-4">
          {/* Customer Details */}
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5">
            <h3 className="font-semibold text-surface-800 dark:text-white mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-primary-500" /> Customer Details
            </h3>
            <div className="space-y-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Name (optional)"
                  className="w-full pl-10 pr-4 py-3 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl text-surface-800 dark:text-white placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all text-sm"
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone Number (optional)"
                  className="w-full pl-10 pr-4 py-3 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl text-surface-800 dark:text-white placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all text-sm"
                />
              </div>
            </div>
          </div>

          {/* Discount / Coupon */}
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5">
            <h3 className="font-semibold text-surface-800 dark:text-white mb-4 flex items-center gap-2">
              <Percent className="w-5 h-5 text-primary-500" /> Discount
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon Code"
                className="w-full px-4 py-3 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl text-surface-800 dark:text-white placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  placeholder="₹ Amount"
                  className="flex-1 px-4 py-3 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl text-surface-800 dark:text-white placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all text-sm"
                />
                <button
                  onClick={applyDiscount}
                  className="px-4 py-3 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors"
                >
                  Apply
                </button>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2 rounded-lg">
                  <span className="text-emerald-600 dark:text-emerald-400 text-sm font-medium flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Discount applied
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-300 font-bold text-sm">-₹{discount.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5">
            <h3 className="font-semibold text-surface-800 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary-500" /> Payment Method
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {paymentMethods.map(({ id, label, icon: Icon, color }) => (
                <button
                  key={id}
                  onClick={() => setPaymentMethod(id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    paymentMethod === id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-surface-200 dark:border-surface-600 hover:border-surface-300 dark:hover:border-surface-500'
                  }`}
                >
                  <div className={`w-10 h-10 bg-gradient-to-br ${color} rounded-lg flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className={`text-xs font-medium ${
                    paymentMethod === id ? 'text-primary-600 dark:text-primary-400' : 'text-surface-500'
                  }`}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bill Summary */}
          <div className="bg-gradient-to-br from-surface-800 to-surface-900 dark:from-surface-800 dark:to-surface-900 rounded-2xl p-5 text-white">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-400" /> Bill Summary
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-surface-400">Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-surface-400">Tax (GST)</span>
                <span>₹{totalTax.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-emerald-400">
                  <span>Discount</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-surface-700 pt-3 flex justify-between items-center">
                <span className="text-surface-300 font-medium">Grand Total</span>
                <span className="text-2xl font-bold text-primary-400">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full mt-5 py-3.5 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Receipt className="w-5 h-5" /> Generate Bill <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
