import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, ShoppingCart, Moon, Sun, User } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { itemCount, grandTotal } = useCart();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-surface-800/80 backdrop-blur-xl border-b border-surface-200 dark:border-surface-700 px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-xl transition-colors"
          >
            <Menu size={22} className="text-surface-600 dark:text-surface-300" />
          </button>
          <div className="hidden sm:block">
            <h2 className="text-sm font-semibold text-surface-800 dark:text-surface-100">
              Welcome back, {user?.name || 'User'}
            </h2>
            <p className="text-xs text-surface-500 dark:text-surface-400">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Cart button */}
          <button
            onClick={() => navigate('/cart')}
            className="relative p-2.5 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-xl transition-all duration-200 group"
          >
            <ShoppingCart size={20} className="text-surface-600 dark:text-surface-300 group-hover:text-primary-600" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-danger-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-scale-in">
                {itemCount}
              </span>
            )}
          </button>

          {/* Dark mode toggle */}
          <button
            onClick={() => setDark(!dark)}
            className="p-2.5 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-xl transition-all duration-200"
          >
            {dark ? (
              <Sun size={20} className="text-warn-400" />
            ) : (
              <Moon size={20} className="text-surface-600" />
            )}
          </button>

          {/* User info */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-surface-100 dark:bg-surface-700 rounded-xl">
            <div className="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center">
              <User size={14} className="text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-surface-700 dark:text-surface-200">{user?.name}</p>
              <p className="text-[10px] text-surface-500 capitalize">{user?.role}</p>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-2.5 hover:bg-danger-500/10 rounded-xl transition-all duration-200 group"
            title="Logout"
          >
            <LogOut size={20} className="text-surface-500 group-hover:text-danger-500" />
          </button>
        </div>
      </div>
    </header>
  );
}
