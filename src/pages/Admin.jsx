import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSavings } from '../context/SavingsContext';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import {
  ShieldAlert,
  Users,
  Layers,
  BarChart2,
  Settings,
  Activity,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function Admin() {
  const { user, isAdmin, usersList, toggleUserStatus, updateUser } = useAuth();
  const {
    allTransactions,
    categories,
    addCategory,
    deleteCategory,
    auditLogs,
    systemStats,
    formatCurrency,
  } = useSavings();

  const [activeTab, setActiveTab] = useState('users');

  // Category Modal state
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState('withdrawal');
  const [catError, setCatError] = useState('');

  // User Edit Modal state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState('user');
  const [editUserStatus, setEditUserStatus] = useState('active');

  // TC12: Unauthorized user accesses administrator page -> Access denied
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-2xl border border-rose-200 shadow-xl text-center space-y-5">
        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <div>
          <Badge className="bg-rose-100 text-rose-800 font-mono text-xs">
            ACCESS DENIED
          </Badge>
          <h2 className="text-2xl font-bold text-gray-900 mt-2">
            Administrator Access Required
          </h2>
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
            You are logged in as <span className="font-semibold text-gray-800">{user?.email}</span> with role{' '}
            <span className="font-semibold text-rose-600 uppercase">{user?.role || 'user'}</span>.
            Access to administrator functions is restricted to authorized administrative personnel.
          </p>
        </div>

        <div className="pt-2">
          <Link to="/dashboard">
            <Button variant="primary" className="w-full">
              Return to User Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Handle Add Category
  const handleAddCategorySubmit = (e) => {
    e.preventDefault();
    setCatError('');
    const res = addCategory({ name: newCatName, type: newCatType });
    if (!res.success) {
      setCatError(res.error);
    } else {
      setNewCatName('');
      setCategoryModalOpen(false);
    }
  };

  // Handle Open Edit User
  const handleOpenEditUser = (u) => {
    setEditingUser(u);
    setEditUserName(u.name || u.full_name || '');
    setEditUserRole(u.role || 'user');
    setEditUserStatus(u.status || 'active');
    setUserModalOpen(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    updateUser(editingUser.id, {
      name: editUserName,
      full_name: editUserName,
      role: editUserRole,
      status: editUserStatus,
    });
    setUserModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Badge className="bg-emerald-100 text-emerald-800">Administrator Console</Badge>
            <span className="text-xs text-gray-400">SRS Section 1.3 & 4.1</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">System Administration</h1>
          <p className="text-sm text-gray-500">
            Manage registered accounts, transaction categories, and system-level operations.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 bg-gray-200/70 p-1 rounded-xl text-xs font-medium">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center ${
              activeTab === 'users' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-3.5 h-3.5 mr-1.5" />
            Users ({usersList.length})
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center ${
              activeTab === 'categories' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 mr-1.5" />
            Categories ({categories.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center ${
              activeTab === 'reports' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5 mr-1.5" />
            System Metrics
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center ${
              activeTab === 'audit' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 mr-1.5" />
            Audit Logs
          </button>
        </div>
      </div>

      {/* System Stats Overview Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <span className="text-xs text-gray-400 font-semibold uppercase">Total Users</span>
          <p className="text-2xl font-bold text-gray-900 mt-1">{usersList.length}</p>
          <p className="text-xs text-emerald-600 mt-0.5">
            {usersList.filter((u) => u.status === 'active').length} Active
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <span className="text-xs text-gray-400 font-semibold uppercase">System Transactions</span>
          <p className="text-2xl font-bold text-gray-900 mt-1">{systemStats.totalSystemTransactions}</p>
          <p className="text-xs text-gray-400 mt-0.5">Processed overall</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <span className="text-xs text-gray-400 font-semibold uppercase">Total Deposits</span>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {formatCurrency(systemStats.totalSystemDeposits)}
          </p>
          <p className="text-xs text-emerald-600 mt-0.5">Inflow</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <span className="text-xs text-gray-400 font-semibold uppercase">Total Withdrawals</span>
          <p className="text-2xl font-bold text-rose-600 mt-1">
            {formatCurrency(systemStats.totalSystemWithdrawals)}
          </p>
          <p className="text-xs text-rose-500 mt-0.5">Outflow</p>
        </div>
      </div>

      {/* TAB 1: USER MANAGEMENT (SRS 1.3: View and manage registered user accounts, activate/deactivate) */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Registered User Accounts</h2>
              <p className="text-xs text-gray-500">
                SRS 1.3: "View and manage registered user accounts. Activate, deactivate, or update user accounts."
              </p>
            </div>
            <Badge className="bg-blue-50 text-blue-700">{usersList.length} Accounts</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50/70">
                <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {usersList.map((u) => {
                  const isCurrent = u.id === user.id;
                  const isActive = u.status === 'active';

                  return (
                    <tr key={u.id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-4 font-semibold text-gray-900 flex items-center space-x-2">
                        <span>{u.name || u.full_name || 'User'}</span>
                        {isCurrent && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">
                            You
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600 font-mono text-xs">{u.email}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium uppercase ${
                            u.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {u.role || 'user'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {isActive ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" />
                              Deactivated
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-400 text-xs">
                        {u.created_at ? u.created_at.split('T')[0] : '2026-11-01'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleOpenEditUser(u)}
                            className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                            title="Edit User Role/Name"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleUserStatus(u.id)}
                            disabled={isCurrent}
                            className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                              isActive
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            } ${isCurrent ? 'opacity-40 cursor-not-allowed' : ''}`}
                            title={isCurrent ? 'Cannot deactivate yourself' : isActive ? 'Deactivate account' : 'Activate account'}
                          >
                            {isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORY MANAGEMENT (SRS 1.3: Manage transaction categories and system settings) */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Transaction Categories</h2>
              <p className="text-xs text-gray-500">
                SRS 4.4 Categories: category_id, category_name, category_type ('deposit' | 'withdrawal')
              </p>
            </div>
            <Button
              onClick={() => {
                setCatError('');
                setCategoryModalOpen(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center text-xs"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Category
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Deposit Categories */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-emerald-800 flex items-center">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full mr-2" />
                Deposit Categories
              </h3>
              <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden bg-gray-50/40">
                {categories
                  .filter((c) => c.type === 'deposit')
                  .map((cat) => (
                    <div key={cat.id} className="p-3 flex items-center justify-between bg-white">
                      <span className="text-sm font-medium text-gray-800">{cat.name}</span>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="text-gray-400 hover:text-rose-600 p-1"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Withdrawal Categories */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-rose-800 flex items-center">
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-full mr-2" />
                Withdrawal Categories
              </h3>
              <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden bg-gray-50/40">
                {categories
                  .filter((c) => c.type === 'withdrawal')
                  .map((cat) => (
                    <div key={cat.id} className="p-3 flex items-center justify-between bg-white">
                      <span className="text-sm font-medium text-gray-800">{cat.name}</span>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="text-gray-400 hover:text-rose-600 p-1"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SYSTEM METRICS & REPORTS (SRS 1.3: Generate system-level reports) */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">System-Level Overview & Reserves</h2>
            <p className="text-xs text-gray-500">
              Aggregated system metrics across all registered accounts in the Savings Management System.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-emerald-50/70 border border-emerald-100 rounded-2xl">
              <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                System Total Deposits
              </span>
              <p className="text-3xl font-extrabold text-emerald-900 mt-2">
                {formatCurrency(systemStats.totalSystemDeposits)}
              </p>
              <p className="text-xs text-emerald-700 mt-1">Across all registered users</p>
            </div>

            <div className="p-5 bg-rose-50/70 border border-rose-100 rounded-2xl">
              <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
                System Total Withdrawals
              </span>
              <p className="text-3xl font-extrabold text-rose-900 mt-2">
                {formatCurrency(systemStats.totalSystemWithdrawals)}
              </p>
              <p className="text-xs text-rose-700 mt-1">Total outflow processed</p>
            </div>

            <div className="p-5 bg-sky-50/70 border border-sky-100 rounded-2xl">
              <span className="text-xs font-semibold text-sky-800 uppercase tracking-wider">
                System Net Reserves
              </span>
              <p className="text-3xl font-extrabold text-sky-900 mt-2">
                {formatCurrency(systemStats.systemNetReserves)}
              </p>
              <p className="text-xs text-sky-700 mt-1">Net accumulated savings</p>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl text-xs text-gray-600 space-y-2">
            <h4 className="font-semibold text-gray-800">SRS 2.1 Project Objectives Fulfilled:</h4>
            <p>1. Maintain savings records in one centralized system.</p>
            <p>2. Record deposits and withdrawals accurately with zero loss.</p>
            <p>3. Calculate available savings balance automatically using dynamic queries.</p>
            <p>4. Allow users to create and monitor savings goals with real-time percentage indicators.</p>
            <p>5. Provide secure, role-based access to user and administrator functions.</p>
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS (SRS 1.3: Monitor system activity and maintain basic records) */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
          <div className="border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">System Activity Audit Log</h2>
            <p className="text-xs text-gray-500">
              Live audit trail of system events, logins, and transaction actions.
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-start justify-between text-xs">
                <div>
                  <span className="font-semibold text-gray-900 mr-2">{log.action}</span>
                  <span className="text-gray-500">{log.details}</span>
                </div>
                <div className="text-right text-gray-400 font-mono whitespace-nowrap pl-4">
                  {log.timestamp.replace('T', ' ').slice(0, 19)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Creation Modal */}
      <Modal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title="Add New Category"
      >
        <form onSubmit={handleAddCategorySubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g. Freelance Consulting, Dividends"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-gray-900"
            >
              <option value="deposit">Deposit</option>
              <option value="withdrawal">Withdrawal</option>
            </select>
          </div>

          {catError && <p className="text-xs text-rose-600">{catError}</p>}

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCategoryModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Category
            </Button>
          </div>
        </form>
      </Modal>

      {/* User Edit Modal */}
      <Modal
        isOpen={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title="Edit User Profile"
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              value={editUserName}
              onChange={(e) => setEditUserName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">System Role</label>
            <select
              value={editUserRole}
              onChange={(e) => setEditUserRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-gray-900"
            >
              <option value="user">User</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account Status</label>
            <select
              value={editUserStatus}
              onChange={(e) => setEditUserStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-gray-900"
            >
              <option value="active">Active</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setUserModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default Admin;
