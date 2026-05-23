'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronDown, LogOut, Users, User } from 'lucide-react';
import { api } from '../lib/api';

interface Profile {
  id: string;
  name: string;
  avatarUrl: string | null;
  isKid: boolean;
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfile, setActiveProfile] = useState<Profile | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Monitor scroll to trigger navbar solid background
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch profiles and set the active profile from localStorage
  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const token = localStorage.getItem('chillflix_token');
        if (!token) {
          router.push('/login');
          return;
        }

        const data = await api.get('/api/profiles');
        setProfiles(data);

        const activeId = localStorage.getItem('chillflix_profile_id');
        const active = data.find((p: Profile) => p.id === activeId);
        if (active) {
          setActiveProfile(active);
        } else if (data.length > 0) {
          // If no active profile or not found, fall back to first profile
          setActiveProfile(data[0]);
          localStorage.setItem('chillflix_profile_id', data[0].id);
        } else {
          // No profiles found, redirect to select screen
          router.push('/profiles');
        }
      } catch (err) {
        console.error('Failed to load profiles inside navbar:', err);
        router.push('/login');
      }
    };

    loadProfiles();
  }, [router]);

  const switchProfile = (profile: Profile) => {
    localStorage.setItem('chillflix_profile_id', profile.id);
    setActiveProfile(profile);
    setShowDropdown(false);
    // Reload page to refresh all active requests with new profile context
    window.location.reload();
  };

  const handleLogout = () => {
    localStorage.removeItem('chillflix_token');
    localStorage.removeItem('chillflix_profile_id');
    router.push('/login');
  };

  return (
    <nav 
      className={`fixed top-0 w-full z-50 px-6 md:px-12 py-4 flex items-center justify-between transition-all duration-300 ${
        isScrolled ? 'bg-[#0a0a0a]/95 shadow-md border-b border-white/5 backdrop-blur-md' : 'bg-transparent'
      }`}
      style={{
        background: isScrolled ? undefined : 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, transparent 100%)'
      }}
    >
      {/* Left side: Logo + Navigation Links */}
      <div className="flex items-center gap-10">
        <h1 
          onClick={() => router.push('/')}
          className="text-2xl md:text-3xl font-black tracking-tighter cursor-pointer text-[#e50914] select-none hover:opacity-90 transition-opacity"
          style={{ fontStyle: 'normal' }}
        >
          CHILLFLIX
        </h1>
        
        <div className="hidden md:flex items-center gap-6 text-sm text-zinc-300">
          <span 
            onClick={() => router.push('/')}
            className={`cursor-pointer hover:text-white transition-colors select-none ${
              pathname === '/' ? 'text-white font-bold' : ''
            }`}
          >
            Beranda
          </span>
          <span 
            onClick={() => router.push('/film')}
            className={`cursor-pointer hover:text-white transition-colors select-none ${
              pathname === '/film' ? 'text-white font-bold' : ''
            }`}
          >
            Film
          </span>
          <span 
            className="cursor-pointer text-zinc-500 hover:text-zinc-400 transition-colors select-none pointer-events-none"
          >
            Serial
          </span>
          <span 
            className="cursor-pointer text-zinc-500 hover:text-zinc-400 transition-colors select-none pointer-events-none"
          >
            Daftar Saya
          </span>
        </div>
      </div>

      {/* Right side: Active Profile & Dropdown */}
      <div className="relative">
        {activeProfile && (
          <div 
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 cursor-pointer group select-none"
          >
            {activeProfile.avatarUrl ? (
              <img 
                src={activeProfile.avatarUrl} 
                alt={activeProfile.name}
                className="w-8 h-8 rounded object-cover border border-white/10 group-hover:border-white/40 transition-colors"
              />
            ) : (
              <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center text-white font-bold border border-white/10 group-hover:border-white/40 transition-colors">
                <User size={16} />
              </div>
            )}
            <span className="hidden sm:inline text-sm text-zinc-300 group-hover:text-white transition-colors max-w-[100px] truncate">
              {activeProfile.name}
            </span>
            <ChevronDown size={14} className={`text-zinc-400 group-hover:text-white transition-transform duration-300 ${
              showDropdown ? 'rotate-180' : ''
            }`} />
          </div>
        )}

        {/* Dropdown Menu */}
        {showDropdown && (
          <div className="absolute right-0 mt-3 w-56 rounded-lg bg-[#0e0e0e] border border-white/10 shadow-2xl p-2 z-50 animate-fade-in text-sm overflow-hidden">
            <div className="px-3 py-2 text-xs text-zinc-500 font-medium border-b border-white/5 select-none">
              Ganti Profil
            </div>
            
            <div className="max-h-48 overflow-y-auto py-1">
              {profiles
                .filter(p => p.id !== activeProfile?.id)
                .map(profile => (
                  <div 
                    key={profile.id}
                    onClick={() => switchProfile(profile)}
                    className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 cursor-pointer text-zinc-300 hover:text-white transition-colors"
                  >
                    {profile.avatarUrl ? (
                      <img 
                        src={profile.avatarUrl} 
                        alt={profile.name} 
                        className="w-6 h-6 rounded object-cover"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded bg-zinc-700 flex items-center justify-center text-white text-xs font-bold">
                        {profile.name[0]}
                      </div>
                    )}
                    <span className="truncate">{profile.name}</span>
                    {profile.isKid && (
                      <span className="text-[10px] bg-yellow-500/20 text-yellow-500 font-bold px-1.5 py-0.2 rounded">
                        KIDS
                      </span>
                    )}
                  </div>
                ))}
            </div>

            <div className="border-t border-white/5 mt-1 pt-1">
              <div 
                onClick={() => router.push('/profiles')}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 cursor-pointer text-zinc-400 hover:text-white transition-colors"
              >
                <Users size={16} />
                <span>Kelola Profil</span>
              </div>
              <div 
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-red-950/20 hover:text-red-400 cursor-pointer text-red-500 transition-colors"
              >
                <LogOut size={16} />
                <span>Keluar</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
