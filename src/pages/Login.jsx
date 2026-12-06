import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!signIn) {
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
    setSubmitting(true);
    const { data, error: signError } = await signIn({ email: form.email, password: form.password });
    setSubmitting(false);
    if (signError) {
      setError(signError.message);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left editorial panel */}
      <div className="hidden md:flex md:w-1/2 bg-navy-900 text-white flex-col justify-center p-8 space-y-6">
        <p className="text-sm uppercase tracking-wider text-emerald-300">WELCOME BACK TO YOUR SAVINGS SPACE</p>
        <h1 className="text-3xl font-bold leading-snug">Your next chapter<br />is worth saving for.</h1>
        <p className="text-gray-300">A new home. A little breathing room. A dream you're not ready to give up on. Whatever matters to you, keep it in sight.</p>
        <blockquote className="border-l-4 border-emerald-400 pl-4 italic text-gray-300">
          <p>"Progress isn't always loud. Sometimes, it's a little set aside."</p>
          <footer className="mt-2 text-sm text-emerald-200">– The SMS mindset</footer>
        </blockquote>
      </div>
      {/* Right form side */}
      <div className="flex flex-1 items-center justify-center p-8 bg-gray-50">
        <form className="w-full max-w-md space-y-4" onSubmit={handleSubmit}>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Good to see you again.</h1>
          <Badge>Access your account</Badge>
          <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
          <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting ? 'Signing you in…' : 'Sign In'}
          </Button>
          <p className="text-center text-sm text-gray-600">
            New beginnings start here. <Link to="/register" className="text-emerald-600 hover:underline">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
