import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';

export default function Register() {
  const { signUp, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!signUp) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="p-8 bg-white rounded shadow">
          <p className="text-red-600">Supabase configuration is missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.</p>

      </div>
    </div>
    );
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    const { data, error: signError } = await signUp({
      full_name: form.full_name,
      email: form.email,
      password: form.password,
    });
    setSubmitting(false);
    if (signError) {
      setError(signError.message);
    } else {
      // After sign up, Supabase will send confirmation email.
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left artwork side */}
      <div className="hidden md:flex md:w-1/2 bg-navy-900 text-white flex-col justify-center p-8 space-y-6">
  <p className="text-sm uppercase tracking-wider text-emerald-300">WELCOME TO YOUR SAVINGS JOURNEY</p>
  <h1 className="text-3xl font-bold leading-snug">Your future finances<br/>begin here.</h1>
  <p className="text-gray-300">Every deposit, every goal, every dream—keep them in sight and watch them grow.</p>
  <blockquote className="border-l-4 border-emerald-400 pl-4 italic text-gray-300">
    <p>“Saving isn’t a sprint; it’s a steady climb.”</p>
    <footer className="mt-2 text-sm text-emerald-200">– The SMS mindset</footer>
  </blockquote>
</div>

      
      {/* Right form side */}
      <div className="flex flex-1 items-center justify-center p-8 bg-gray-50">
        <form className="w-full max-w-md space-y-4" onSubmit={handleSubmit}>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Account</h1>
          <Badge>Start saving today</Badge>
          <Input label="Full Name" name="full_name" value={form.full_name} onChange={handleChange} required />
          <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
          <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />
          <Input label="Confirm Password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Register'}
          </Button>
          <p className="text-center text-sm text-gray-600">
            Already have an account? <Link to="/login" className="text-emerald-600 hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
