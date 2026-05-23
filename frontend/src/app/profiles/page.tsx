'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, User, AlertCircle, PlusCircle, Check } from 'lucide-react';
import { api } from '../../lib/api';

interface Profile {
  id: string;
  name: string;
  avatarUrl: string | null;
  isKid: boolean;
}

export default function ProfilesPage() {
  const router = useRouter();
  
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Profile creation states
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIsKid, setNewIsKid] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  // Default beautiful avatars from Unsplash
  const avatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=150&auto=format&fit=crop&q=80',
  ];

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const token = localStorage.getItem('chillflix_token');
        if (!token) {
          router.push('/login');
          return;
        }

        const data = await api.get('/api/profiles');
        setProfiles(data);
      } catch (err: any) {
        setError(err.message || 'Gagal memuat profil.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [router]);

  const handleSelectProfile = (id: string) => {
    localStorage.setItem('chillflix_profile_id', id);
    router.push('/');
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    
    setError(null);
    setCreateLoading(true);

    try {
      // Pick a random avatar from our list
      const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
      
      const newProfile = await api.post('/api/profiles', {
        name: newName,
        isKid: newIsKid,
        avatarUrl: randomAvatar,
      });

      setProfiles([...profiles, newProfile]);
      setIsCreating(false);
      setNewName('');
      setNewIsKid(false);
    } catch (err: any) {
      setError(err.message || 'Gagal membuat profil baru.');
    } finally {
      setCreateLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#e50914] border-r-2 border-r-[#e50914]/20" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] px-4 py-12 select-none">
      {/* Title */}
      <h1 className="text-3xl sm:text-5xl font-black text-center mb-12 tracking-tight fade-up">
        {isCreating ? 'Tambah Profil Baru' : 'Siapa yang menonton?'}
      </h1>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 bg-red-950/30 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-8 max-w-md animate-pulse">
          <AlertCircle size={18} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Profiles Grid */}
      {!isCreating ? (
        <div className="flex flex-wrap items-center justify-center gap-8 max-w-4xl fade-up fade-up-d1">
          {profiles.map((profile) => (
            <div 
              key={profile.id}
              onClick={() => handleSelectProfile(profile.id)}
              className="flex flex-col items-center gap-3 cursor-pointer group"
            >
              {/* Profile Avatar Frame */}
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-lg overflow-hidden border-2 border-transparent group-hover:border-white/90 group-hover:scale-105 transition-all duration-300 shadow-lg">
                {profile.avatarUrl ? (
                  <img 
                    src={profile.avatarUrl} 
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-white font-bold text-3xl">
                    {profile.name[0]}
                  </div>
                )}
                {profile.isKid && (
                  <div className="absolute top-2 right-2 rating-badge px-1.5 py-0.5 rounded text-[9px] font-bold text-yellow-400">
                    KIDS
                  </div>
                )}
              </div>
              
              {/* Profile Name */}
              <span className="text-sm sm:text-base text-zinc-400 group-hover:text-white transition-colors truncate max-w-[120px]">
                {profile.name}
              </span>
            </div>
          ))}

          {/* Add Profile Card */}
          {profiles.length < 5 && (
            <div 
              onClick={() => setIsCreating(true)}
              className="flex flex-col items-center gap-3 cursor-pointer group"
            >
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg bg-zinc-900 border-2 border-dashed border-zinc-700 flex items-center justify-center group-hover:border-white/50 group-hover:bg-zinc-800/80 group-hover:scale-105 transition-all duration-300">
                <Plus size={36} className="text-zinc-500 group-hover:text-white transition-colors" />
              </div>
              <span className="text-sm sm:text-base text-zinc-500 group-hover:text-white transition-colors">
                Tambah Profil
              </span>
            </div>
          )}
        </div>
      ) : (
        /* Inline Profile Creation Form */
        <div className="w-full max-w-md bg-zinc-950 border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-md fade-up">
          <form onSubmit={handleCreateProfile} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Nama Profil</label>
              <div className="relative">
                <User size={18} className="absolute left-3.5 top-3.5 text-zinc-500" />
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={15}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Alan Jr"
                  className="w-full bg-zinc-900 border border-white/10 focus:border-[#e50914] rounded-lg px-11 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Checkbox toggle for kid restriction */}
            <div 
              onClick={() => setNewIsKid(!newIsKid)}
              className="flex items-center gap-3 bg-zinc-900 border border-white/5 rounded-lg p-4 cursor-pointer select-none hover:bg-zinc-800/50 transition-colors"
            >
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                newIsKid ? 'bg-[#e50914] border-[#e50914]' : 'border-zinc-600'
              }`}>
                {newIsKid && <Check size={12} className="text-white font-bold" />}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">Profil Anak-Anak?</span>
                <span className="text-xs text-zinc-400 mt-0.5">Membatasi film hanya dengan rating ramah anak.</span>
              </div>
            </div>

            {/* Buttons Action */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setIsCreating(false); setNewName(''); setNewIsKid(false); }}
                className="w-1/2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg py-3 text-sm transition"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={createLoading}
                className="w-1/2 bg-[#e50914] hover:bg-red-700 text-white font-bold rounded-lg py-3 text-sm transition disabled:opacity-50"
              >
                {createLoading ? 'Membuat...' : 'Buat Profil'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
