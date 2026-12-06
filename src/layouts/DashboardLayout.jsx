import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSavings } from '../context/SavingsContext';
import { Button } from '../components/Button';
import {
  LayoutDashboard,
  Receipt,
  Target,
  BarChart3,
  ShieldAlert,
  LogOut,
  Wallet,
  Menu,
  X,
  User,
  AlertTriangle,
} from 'lucide-react';

export default function DashboardLayout({ children }) {
  const { signOut, user, isAdmin, isDeactivated } = useAuth();
  const { currentBalance, formatCurrency } = useSavings();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Savings Goals', path: '/goals', icon: Target },
    { name: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
    { name: 'My Profile', path: '/profile', icon: User },
    // Only show admin panel if user is admin, or keep for role access check
    {
      name: 'Admin Panel',
      path: '/admin',
      icon: ShieldAlert,
      tag: isAdmin ? 'Admin' : undefined,
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-emerald-950 text-white flex flex-col justify-between transition-transform duration-200 transform ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Logo / Header */}
          <div className="p-6 border-b border-emerald-900/60 flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center space-x-2.5">
              <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight block leading-tight">
                  SMS
                </span>
                <span className="text-[10px] text-emerald-300 font-medium uppercase tracking-wider">
                  Savings System
                </span>
              </div>
            </Link>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-emerald-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Balance Pill in Sidebar */}
          <div className="mx-4 my-4 p-3.5 bg-emerald-900/40 border border-emerald-800/50 rounded-xl">
            <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider block">
              Available Balance
            </span>
            <span className="text-xl font-extrabold text-white mt-1 block">
              {formatCurrency(currentBalance)}
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-emerald-100/80 hover:bg-emerald-900/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </div>
                  {item.tag && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-400 text-emerald-950">
                      {item.tag}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer / User Profile & Actions */}
        <div className="p-4 border-t border-emerald-900/60 space-y-3">
          {/* Current User Info Clickable -> /profile */}
          <Link
            to="/profile"
            className="flex items-center space-x-2.5 p-2 rounded-xl hover:bg-emerald-900/50 transition-colors group"
            title="Go to My Profile"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-800 group-hover:bg-emerald-700 flex items-center justify-center text-emerald-200 font-bold text-sm shrink-0 transition-colors">
              {(user?.user_metadata?.full_name || user?.name || user?.email || 'U')[0].toUpperCase()}
            </div>
            <div className="overflow-hidden flex-1">
              <div className="flex items-center space-x-1.5">
                <span className="text-xs font-semibold text-white truncate max-w-[120px]">
                  {user?.user_metadata?.full_name || user?.name || 'User'}
                </span>
                <span
                  className={`text-[9px] uppercase px-1 rounded font-bold ${
                    isAdmin ? 'bg-purple-300 text-purple-950' : 'bg-emerald-700 text-emerald-100'
                  }`}
                >
                  {isAdmin ? 'Admin' : 'User'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-300/80 truncate max-w-[140px] font-mono">
                {user?.email}
              </p>
            </div>
          </Link>

          <Button
            onClick={handleLogout}
            variant="secondary"
            className="w-full text-xs py-2 bg-transparent border-emerald-700 text-emerald-200 hover:bg-emerald-900 hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            Log Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0 shadow-2xs">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 text-gray-500 hover:text-gray-900 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm font-semibold text-gray-700 hidden sm:block">
              Savings Management System
            </h2>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 text-xs text-gray-500 bg-gray-50 border border-gray-200/80 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Balance:</span>
              <span className="font-bold text-gray-900">{formatCurrency(currentBalance)}</span>
            </div>

            {/* Profile Avatar Icon Link */}
            <Link
              to="/profile"
              className="w-8 h-8 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-xs transition-colors"
              title="Profile Settings"
            >
              <User className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* Deactivation Banner */}
        {isDeactivated && (
          <div className="bg-rose-600 text-white px-6 py-3 flex items-center justify-between text-sm font-medium">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>
                Account Warning: Your account is currently <strong>deactivated</strong> by the system administrator. Transactions and actions may be restricted.
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="underline hover:text-rose-100 text-xs ml-4"
            >
              Sign Out
            </button>
          </div>
        )}

        {/* Main Content Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-gray-50/60">
          {children}
        </main>
      </div>
    </div>
  );
}
