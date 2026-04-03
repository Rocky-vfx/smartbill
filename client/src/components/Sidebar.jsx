import { NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Receipt,
  History,
  PlusCircle,
  X,
  Store,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/products', icon: Package, label: 'Products' },
  { to: '/products/new', icon: PlusCircle, label: 'Add Product' },
  { to: '/cart', icon: ShoppingCart, label: 'Cart', showBadge: true },
  { to: '/sales', icon: History, label: 'Sales History' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { itemCount } = useCart();
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-surface-800 text-white z-50 transform transition-transform duration-300 ease-in-out flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-surface-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg">
              <Store size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">QuickMart</h1>
              <p className="text-xs text-surface-400">Billing System</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 hover:bg-surface-700 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label, showBadge }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative
                ${isActive
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                  : 'text-surface-300 hover:bg-surface-700/60 hover:text-white'
                }`
              }
            >
              <Icon size={20} className="shrink-0" />
              <span>{label}</span>
              {showBadge && itemCount > 0 && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-danger-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center animate-scale-in">
                  {itemCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-surface-700">
          <div className="text-xs text-surface-500 text-center">
            © 2026 QuickMart POS
          </div>
        </div>
      </aside>
    </>
  );
}
