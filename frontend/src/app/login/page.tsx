'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Film, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    const token = localStorage.getItem('chillflix_token');
    const profileId = localStorage.getItem('chillflix_profile_id');
    if (token) {
      if (profileId) {
        router.push('/');
      } else {
        router.push('/profiles');
      }
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        // Handle Login
        const data = await api.post('/api/auth/login', { email, password });
        localStorage.setItem('chillflix_token', data.token);
        router.push('/profiles');
      } else {
        // Handle Signup
        const data = await api.post('/api/auth/signup', { email, password });
        localStorage.setItem('chillflix_token', data.token);
        localStorage.setItem('chillflix_profile_id', data.profile.id);
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black/90 p-4 overflow-hidden">
      {/* Background Graphic Grid */}
      <div 
        className="absolute inset-0 z-0 opacity-20 filter blur-sm scale-105"
        style={{
          backgroundImage: "url('https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=1200')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black z-0" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md bg-zinc-950/80 border border-white/10 rounded-2xl p-8 md:p-10 shadow-2xl backdrop-blur-md fade-up">
        {/* Logo and Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-[#e50914] rounded-xl flex items-center justify-center text-white font-black mb-3 shadow-lg shadow-red-600/30">
            <Film size={24} />
          </div>
          <h2 className="text-3xl font-black text-[#e50914] tracking-tight">CHILLFLIX</h2>
          <p className="text-sm text-zinc-400 mt-1 select-none">
            {isLogin ? 'Masuk untuk lanjut menonton' : 'Daftar akun ChillFlix baru'}
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="flex items-center gap-3 bg-red-950/30 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-6 animate-pulse">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider select-none">Email</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3.5 top-3.5 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full bg-zinc-900 border border-white/10 focus:border-[#e50914] rounded-lg px-11 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider select-none">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-3.5 text-zinc-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-900 border border-white/10 focus:border-[#e50914] rounded-lg px-11 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#e50914] hover:bg-red-700 text-white font-bold rounded-lg py-3 mt-4 transition-all duration-200 shadow-lg shadow-red-600/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Memuat...' : isLogin ? 'Masuk Sekarang' : 'Daftar Sekarang'}
          </button>
        </form>

        {/* Toggle Switch */}
        <div className="mt-8 text-center text-sm text-zinc-400 border-t border-white/5 pt-6 select-none">
          {isLogin ? (
            <span>
              Baru di ChillFlix?{' '}
              <button 
                onClick={() => { setIsLogin(false); setError(null); }}
                className="text-[#e50914] font-bold hover:underline"
              >
                Daftar Sekarang
              </button>
            </span>
          ) : (
            <span>
              Sudah punya akun?{' '}
              <button 
                onClick={() => { setIsLogin(true); setError(null); }}
                className="text-[#e50914] font-bold hover:underline"
              >
                Masuk di Sini
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
