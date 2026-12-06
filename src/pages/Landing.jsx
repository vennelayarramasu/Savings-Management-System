import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Wallet, ShieldCheck, Target, ArrowDownLeft } from 'lucide-react';

export default function Landing() {
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800 font-sans">
      {/* Navbar */}
      <nav className="flex items-center justify-between p-6 bg-white shadow-xs border-b border-gray-100">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">SMS</span>
          <span className="hidden sm:inline text-xs font-medium text-gray-400 border-l border-gray-200 pl-2.5">
            Savings Management System
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-emerald-700">
            Sign In
          </Link>
          <Link
            to="/register"
            className="text-sm font-medium bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 shadow-xs"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-16 bg-white text-center">
        <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
          Smart Savings Management
        </Badge>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight max-w-3xl">
          Centralized Personal <br />
          <span className="text-emerald-600">Savings Management</span> System
        </h1>
        <p className="mt-6 text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
          Record deposits & withdrawals, automate balance calculations, set financial goals, track progress, and generate comprehensive reports.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button as="a" href="/login" variant="primary" className="px-6 py-3 text-base">
            Sign In to Dashboard
          </Button>
          <Button as="a" href="/register" variant="secondary" className="px-6 py-3 text-base">
            Create New Account
          </Button>
        </div>
      </section>

      {/* Feature cards */}
      <section id="features" className="grid md:grid-cols-3 gap-6 p-6 max-w-6xl mx-auto w-full">
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold mb-2 text-gray-900">Accurate Balance Calculation</h3>
          <p className="text-sm text-gray-600">
            Calculates current savings balance using <code className="font-mono text-xs bg-gray-100 px-1 py-0.5 rounded">Total Deposits − Total Withdrawals</code> with overdraft prevention.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold mb-2 text-gray-900">Savings Goals & Progress</h3>
          <p className="text-sm text-gray-600">
            Set target amounts, view live progress percentages <code className="font-mono text-xs bg-gray-100 px-1 py-0.5 rounded">(Amount Saved ÷ Target) × 100</code>, and monitor remaining milestones.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100">
          <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold mb-2 text-gray-900">Secure Personal Space</h3>
          <p className="text-sm text-gray-600">
            Role-based access protection. Securely manage your savings account, monitor historical trends, and customize categories.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 text-white py-8 mt-12">
        <div className="max-w-4xl mx-auto text-center px-4">
          <p className="text-sm font-semibold">Savings Management System (SMS)</p>
          <p className="mt-2 text-xs text-emerald-300">
            Developed in accordance with the Software Requirements Specification (SRS).
          </p>
          <p className="mt-4 text-xs text-emerald-400/60">
            © {currentYear} SMS. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
