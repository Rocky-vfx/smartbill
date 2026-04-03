import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getDailyReportAPI, getBillsAPI } from '../services/api';
import {
  TrendingUp, ShoppingCart, Receipt, CreditCard,
  Package, History, PlusCircle, Users,
  ArrowUpRight, IndianRupee, Clock, CheckCircle2,
  AlertCircle, Sparkles, BarChart3
} from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_EMOJIS = {
  'Groceries': '🛒',
  'Dairy': '🥛',
  'Beverages': '🥤',
  'Snacks': '🍿',
  'Personal Care': '🧴',
  'Household': '🏠',
  'Stationery': '📝',
};

export default function Dashboard() {
  const { user } = useAuth();
  const { items: cartItems } = useCart();
  const [report, setReport] = useState(null);
  const [recentBills, setRecentBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reportRes, billsRes] = await Promise.all([
        getDailyReportAPI(),
        getBillsAPI({ limit: 5 }),
      ]);
      setReport(reportRes.data);
      setRecentBills(billsRes.data.bills || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const greeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const statCards = [
    {
      title: "Today's Revenue",
      value: `₹${(report?.totalSales || 0).toLocaleString('en-IN')}`,
      icon: IndianRupee,
      gradient: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/25',
      change: '+12%',
      changeColor: 'text-emerald-400',
    },
    {
      title: 'Bills Generated',
      value: report?.totalBills || 0,
      icon: Receipt,
      gradient: 'from-primary-500 to-indigo-600',
      shadow: 'shadow-primary-500/25',
      change: report?.totalBills || 0,
      changeColor: 'text-primary-400',
    },
    {
      title: 'Paid Bills',
      value: report?.paidCount || 0,
      icon: CheckCircle2,
      gradient: 'from-green-500 to-emerald-600',
      shadow: 'shadow-green-500/25',
      extra: `₹${(report?.paidAmount || 0).toLocaleString('en-IN')}`,
    },
    {
      title: 'Pending Bills',
      value: report?.pendingCount || 0,
      icon: Clock,
      gradient: 'from-amber-500 to-orange-600',
      shadow: 'shadow-amber-500/25',
      extra: `₹${(report?.pendingAmount || 0).toLocaleString('en-IN')}`,
    },
  ];

  const quickActions = [
    { title: 'New Sale', desc: 'Browse & add products', icon: ShoppingCart, link: '/products', color: 'from-primary-500 to-indigo-600' },
    { title: 'View Cart', desc: `${cartItems.length} items in cart`, icon: Package, link: '/cart', color: 'from-emerald-500 to-teal-600' },
    { title: 'Add Product', desc: 'Create new product', icon: PlusCircle, link: '/products/new', color: 'from-violet-500 to-purple-600' },
    { title: 'Sales History', desc: 'View all transactions', icon: History, link: '/sales', color: 'from-amber-500 to-orange-600' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-surface-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="dashboard" className="space-y-6 animate-fade-in">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden">
        <img
          src="/images/dashboard-banner.png"
          alt="Dashboard"
          className="w-full h-48 md:h-56 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface-900/90 via-surface-900/70 to-surface-900/40" />
        <div className="absolute inset-0 flex items-center p-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-primary-400" />
              <span className="text-primary-400 text-sm font-medium uppercase tracking-wider">{greeting()}</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Welcome, {user?.name || 'Admin'} 👋
            </h1>
            <p className="text-surface-300 max-w-md">
              Here's what's happening at your store today. {currentTime.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <div className="flex items-center gap-2 mt-3 text-surface-400 text-sm">
              <Clock className="w-4 h-4" />
              <span>{currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div
            key={i}
            className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${card.gradient} ${card.shadow} shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-in`}
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full translate-y-6 -translate-x-6" />
            <div className="relative">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <card.icon className="w-5 h-5 text-white" />
                </div>
                {card.change && (
                  <span className={`text-xs font-medium bg-white/20 px-2 py-1 rounded-full text-white`}>
                    {card.change}
                  </span>
                )}
              </div>
              <h3 className="text-white/80 text-sm font-medium">{card.title}</h3>
              <p className="text-white text-2xl font-bold mt-1">{card.value}</p>
              {card.extra && (
                <p className="text-white/70 text-sm mt-1">{card.extra}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions + Tax Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-surface-800 dark:text-surface-100 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-500" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action, i) => (
              <Link
                key={i}
                to={action.link}
                className="group relative overflow-hidden bg-white dark:bg-surface-800 rounded-2xl p-5 border border-surface-200 dark:border-surface-700 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-surface-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {action.title}
                </h3>
                <p className="text-surface-500 text-sm mt-1">{action.desc}</p>
                <ArrowUpRight className="absolute top-4 right-4 w-5 h-5 text-surface-300 group-hover:text-primary-500 transition-all group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>

        {/* Tax & Discount Summary */}
        <div>
          <h2 className="text-lg font-semibold text-surface-800 dark:text-surface-100 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-500" />
            Today's Breakdown
          </h2>
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5 space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-surface-100 dark:border-surface-700">
              <span className="text-surface-500 flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                Revenue
              </span>
              <span className="font-bold text-surface-800 dark:text-white">₹{(report?.totalSales || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-surface-100 dark:border-surface-700">
              <span className="text-surface-500 flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full" />
                Tax Collected
              </span>
              <span className="font-bold text-surface-800 dark:text-white">₹{(report?.totalTax || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-surface-100 dark:border-surface-700">
              <span className="text-surface-500 flex items-center gap-2">
                <div className="w-3 h-3 bg-amber-500 rounded-full" />
                Discounts Given
              </span>
              <span className="font-bold text-surface-800 dark:text-white">₹{(report?.totalDiscount || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center pt-3">
              <span className="text-surface-500 flex items-center gap-2">
                <div className="w-3 h-3 bg-violet-500 rounded-full" />
                Avg Bill Value
              </span>
              <span className="font-bold text-surface-800 dark:text-white">
                ₹{report?.totalBills ? Math.round((report?.totalSales || 0) / report.totalBills).toLocaleString('en-IN') : '0'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bills */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-800 dark:text-surface-100 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary-500" />
            Recent Transactions
          </h2>
          <Link
            to="/sales"
            className="text-primary-500 hover:text-primary-600 text-sm font-medium flex items-center gap-1 transition-colors"
          >
            View All <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {recentBills.length === 0 ? (
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-12 text-center">
            <Receipt className="w-12 h-12 text-surface-300 mx-auto mb-3" />
            <h3 className="text-surface-600 dark:text-surface-300 font-medium">No transactions yet</h3>
            <p className="text-surface-400 text-sm mt-1">Start by adding products to your cart</p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm hover:bg-primary-600 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" /> Browse Products
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-surface-50 dark:bg-surface-700/50">
                    <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Bill #</th>
                    <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Customer</th>
                    <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Amount</th>
                    <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Status</th>
                    <th className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
                  {recentBills.map((bill) => (
                    <tr key={bill._id} className="hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors">
                      <td className="px-5 py-4">
                        <span className="font-mono text-sm font-medium text-primary-600 dark:text-primary-400">
                          {bill.billNumber}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-medium text-surface-800 dark:text-white">{bill.customerName}</p>
                          <p className="text-xs text-surface-400">{new Date(bill.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-surface-800 dark:text-white">
                        ₹{bill.grandTotal?.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          bill.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : bill.paymentStatus === 'failed'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                        }`}>
                          {bill.paymentStatus === 'paid' ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                          {bill.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          to={`/invoice/${bill._id}`}
                          className="text-primary-500 hover:text-primary-600 text-sm font-medium transition-colors"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
