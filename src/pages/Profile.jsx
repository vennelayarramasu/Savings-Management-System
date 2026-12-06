import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSavings } from '../context/SavingsContext';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Key,
  CheckCircle,
  AlertCircle,
  Calendar,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Target,
  ArrowLeft,
} from 'lucide-react';

export function Profile() {
  const { user, updateProfile, isAdmin, isDeactivated } = useAuth();
  const { currentBalance, totalDeposits, totalWithdrawals, transactions, goals, formatCurrency } = useSavings();

  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || user?.name || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleUpdate = (e) => {
    e.preventDefault();
    setNotice(null);

    if (newPassword && newPassword !== confirmPassword) {
      setNotice({ type: 'error', message: 'New passwords do not match. Please re-enter.' });
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setNotice({ type: 'error', message: 'Password must be at least 6 characters long.' });
      return;
    }

    setSubmitting(true);
    const result = updateProfile({
      full_name: fullName.trim(),
      password: newPassword ? newPassword.trim() : undefined,
    });
    setSubmitting(false);

    if (result.success) {
      setNotice({ type: 'success', message: 'Profile updated successfully!' });
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setNotice(null), 4000);
    } else {
      setNotice({ type: 'error', message: result.error || 'Failed to update profile.' });
    }
  };

  const initialLetter = (fullName || user?.email || 'U')[0].toUpperCase();

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Breadcrumb & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center mb-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">User Profile</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage your personal credentials, account details, and security settings.
          </p>
        </div>

        <Badge
          className={
            isDeactivated
              ? 'bg-rose-100 text-rose-800 border border-rose-200'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          }
        >
          {isDeactivated ? 'Account Deactivated' : 'Account Active'}
        </Badge>
      </div>

      {/* Notification Banner */}
      {notice && (
        <div
          className={`p-4 rounded-xl border flex items-center space-x-3 transition-all ${
            notice.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {notice.type === 'error' ? (
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          ) : (
            <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
          )}
          <span className="text-sm font-medium">{notice.message}</span>
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-20 h-20 rounded-2xl bg-linear-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center text-3xl font-extrabold shadow-md shrink-0">
          {initialLetter}
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">{fullName || 'User'}</h2>
            <span
              className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase w-fit mx-auto sm:mx-0 ${
                isAdmin
                  ? 'bg-purple-100 text-purple-800 border border-purple-200'
                  : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}
            >
              {isAdmin ? 'Administrator' : 'Account Holder'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-gray-500 pt-1">
            <span className="flex items-center">
              <Mail className="w-3.5 h-3.5 mr-1 text-gray-400" />
              {user?.email}
            </span>
            <span className="flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1 text-gray-400" />
              Member Since Nov 2026
            </span>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Edit Form & Financial Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Edit Profile (SRS 4.1: Stores and updates user profile information) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-xs">
          <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center">
            <User className="w-4 h-4 mr-2 text-emerald-600" />
            Update Profile Information
          </h3>
          <p className="text-xs text-gray-400 mb-6">
            Modify your display name or set a new password.
          </p>

          <form onSubmit={handleUpdate} className="space-y-4">
            {/* Email (Read-Only) */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
                />
              </div>
              <span className="text-[11px] text-gray-400 mt-1 block">
                Primary account identifier cannot be altered.
              </span>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  required
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-gray-900"
                />
              </div>
            </div>

            {/* Change Password Section */}
            <div className="pt-4 border-t border-gray-100 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center">
                <Key className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                Change Password (Optional)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Leave blank to keep same"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-gray-900"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Saving changes...' : 'Save Profile Changes'}
              </Button>
            </div>
          </form>
        </div>

        {/* Right Card: Account Snapshot */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-gray-900 flex items-center">
              <Wallet className="w-4 h-4 mr-2 text-emerald-600" />
              Financial Snapshot
            </h3>

            <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-100">
              <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
                Current Balance
              </span>
              <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                {formatCurrency(currentBalance)}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <span className="text-gray-500 flex items-center">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600 mr-1.5" />
                  Total Deposits
                </span>
                <span className="font-semibold text-gray-900">{formatCurrency(totalDeposits)}</span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <span className="text-gray-500 flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-600 mr-1.5" />
                  Total Withdrawals
                </span>
                <span className="font-semibold text-gray-900">{formatCurrency(totalWithdrawals)}</span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Transactions Recorded</span>
                <span className="font-semibold text-gray-900">{transactions.length}</span>
              </div>

              <div className="flex justify-between items-center py-1.5">
                <span className="text-gray-500 flex items-center">
                  <Target className="w-3.5 h-3.5 text-indigo-600 mr-1.5" />
                  Savings Goals
                </span>
                <span className="font-semibold text-gray-900">{goals.length} active</span>
              </div>
            </div>
          </div>

          {/* Quick links card */}
          <div className="bg-emerald-950 text-white rounded-2xl p-5 shadow-xs space-y-3">
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider block">
              Quick Shortcuts
            </span>
            <div className="space-y-2 text-xs">
              <Link
                to="/transactions"
                className="block p-2 bg-emerald-900/40 rounded-lg hover:bg-emerald-900 text-emerald-100 transition-colors"
              >
                → View Full Transaction History
              </Link>
              <Link
                to="/goals"
                className="block p-2 bg-emerald-900/40 rounded-lg hover:bg-emerald-900 text-emerald-100 transition-colors"
              >
                → Track Savings Goals Progress
              </Link>
              <Link
                to="/reports"
                className="block p-2 bg-emerald-900/40 rounded-lg hover:bg-emerald-900 text-emerald-100 transition-colors"
              >
                → Generate Financial Reports
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Profile;
