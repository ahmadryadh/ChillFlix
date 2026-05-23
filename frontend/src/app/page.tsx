'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Plus, Check, Star, PlayCircle, Clock, Info } from 'lucide-react';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import TrendingSection from '../components/TrendingSection';
import MovieDetailModal from '../components/MovieDetailModal';
import Footer from '../components/Footer';

interface Movie {
  id: string;
  title: string;
  description: string;
  releaseYear: number;
  rating: string;
  ratingScore: number | null;
  thumbnailUrl: string;
  backdropUrl: string;
  videoUrl: string | null;
  durationSeconds: number | null;
  isSeries: boolean;
  genres: {
    genre: {
      name: string;
      slug: string;
    };
  }[];
}

interface ContinueWatchingItem {
  id: string;
  resumeTimeSeconds: number;
  isFinished: boolean;
  content: {
    id: string;
    title: string;
    description: string;
    thumbnailUrl: string;
    backdropUrl: string;
    isSeries: boolean;
    durationSeconds: number | null;
  };
  episode: {
    id: string;
    title: string;
    episodeNumber: number;
    seasonId: string;
    durationSeconds: number;
  } | null;
}

export default function HomePage() {
  const router = useRouter();

  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [continueWatching, setContinueWatching] = useState<ContinueWatchingItem[]>([]);
  const [browseMovies, setBrowseMovies] = useState<Movie[]>([]);
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
  
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [profileId, setProfileId] = useState<string | null>(null);

  // Authenticate and fetch data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const token = localStorage.getItem('chillflix_token');
        const activeProfileId = localStorage.getItem('chillflix_profile_id');
        
        if (!token) {
          router.push('/login');
          return;
        }

        if (!activeProfileId) {
          router.push('/profiles');
          return;
        }

        setProfileId(activeProfileId);

        // Fetch genres/categories list
        const genres = await api.get('/api/genres');

        // Fetch full content catalog
        const catalog: Movie[] = await api.get('/api/content');
        setBrowseMovies(catalog);
        setFilteredMovies(catalog);

        // Populate Trending (first 4 items in catalog)
        setTrendingMovies(catalog.slice(0, 4));

        // Fetch watchlist IDs
        const currentWatchlist = await api.get('/api/watchlist');
        setWatchlist(currentWatchlist.map((w: any) => w.contentId));

        // Fetch active progress for Continue Watching
        const progressList = await api.get('/api/progress');
        setContinueWatching(progressList);

      } catch (err) {
        console.error('Failed to load dashboard:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [router]);

  // Handle Watchlist Change
  const refreshWatchlist = async () => {
    try {
      const currentWatchlist = await api.get('/api/watchlist');
      setWatchlist(currentWatchlist.map((w: any) => w.contentId));
    } catch (err) {
      console.error('Failed to reload watchlist:', err);
    }
  };

  // Handle Category Filter click
  const handleCategoryClick = (category: string) => {
    setActiveCategory(category);
    if (category === 'all') {
      setFilteredMovies(browseMovies);
    } else {
      const filtered = browseMovies.filter(m => 
        m.genres.some(g => g.genre.slug === category)
      );
      setFilteredMovies(filtered);
    }
  };

  const toggleWatchlistItem = async (movieId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (watchlist.includes(movieId)) {
        await api.delete(`/api/watchlist/${movieId}`);
        setWatchlist(watchlist.filter(id => id !== movieId));
      } else {
        await api.post('/api/watchlist', { contentId: movieId });
        setWatchlist([...watchlist, movieId]);
      }
    } catch (err) {
      console.error('Failed to toggle watchlist:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#e50914] border-r-2 border-r-[#e50914]/20" />
      </div>
    );
  }

  // Pick first movie from trending or browse to show as Hero
  const heroMovie = browseMovies.length > 0 ? browseMovies[0] : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-white">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      {heroMovie && (
        <header className="relative w-full h-[70vh] sm:h-[80vh] bg-zinc-900 overflow-hidden">
          <img 
            src="https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=1920" 
            alt="Hero Background"
            className="absolute inset-0 w-full h-full object-cover select-none"
          />
          <div className="hero-overlay absolute inset-0 z-10" />
          
          <div className="relative z-20 flex flex-col justify-center h-full px-8 md:px-16 max-w-2xl">
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black leading-tight fade-up drop-shadow-lg text-white tracking-tight">
              Tonton & Download Film Favoritmu
            </h2>
            <p className="mt-4 text-zinc-300 text-sm sm:text-base md:text-lg fade-up fade-up-d1 leading-relaxed drop-shadow">
              Streaming ribuan film dan serial terbaru kapan saja, di mana saja. Download untuk ditonton offline.
            </p>
            
            <div className="flex items-center gap-3 mt-6 fade-up fade-up-d2">
              <button 
                onClick={() => setSelectedMovieId(heroMovie.id)}
                className="flex items-center gap-2 px-6 py-3 rounded-lg font-bold bg-white text-black hover:bg-white/90 transition shadow-lg active:scale-[0.98] text-sm sm:text-base cursor-pointer"
              >
                <Play size={16} className="fill-current" />
                <span>Tonton Sekarang</span>
              </button>
              <button 
                onClick={() => setSelectedMovieId(heroMovie.id)}
                className="flex items-center gap-2 px-6 py-3 rounded-lg font-bold bg-[#333333] hover:bg-[#444444] text-white transition active:scale-[0.98] text-sm sm:text-base cursor-pointer"
              >
                <Info size={16} />
                <span>Info Selengkapnya</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Layout */}
      <main className="px-6 md:px-12 py-10 space-y-12 flex-grow">
        
        {/* Continue Watching Section (Dynamic from Playback Progress API) */}
        {continueWatching.length > 0 && (
          <section className="fade-up fade-up-d3 select-none">
            <h3 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
              <Clock size={20} className="text-[#e50914]" />
              <span>Lanjutkan Menonton</span>
            </h3>
            
            <div className="scroll-container flex gap-4 overflow-x-auto pb-4">
              {continueWatching.map((item) => {
                const totalSeconds = item.episode ? item.episode.durationSeconds : (item.content.durationSeconds || 734);
                const percent = Math.min(100, Math.floor((item.resumeTimeSeconds / totalSeconds) * 100));

                return (
                  <div 
                    key={item.id}
                    onClick={() => setSelectedMovieId(item.content.id)}
                    className="flex-shrink-0 w-60 rounded-xl overflow-hidden bg-zinc-900 border border-white/5 card-hover cursor-pointer relative group"
                  >
                    <img 
                      src={item.content.thumbnailUrl} 
                      alt={item.content.title}
                      className="w-full h-36 object-cover"
                    />
                    
                    {/* Dark opacity play overlay */}
                    <div className="absolute top-0 inset-x-0 h-36 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
                      <PlayCircle size={40} className="text-white fill-black/60 shadow-xl" />
                    </div>

                    <div className="p-3">
                      <p className="text-xs sm:text-sm font-bold truncate text-zinc-200">
                        {item.content.title}
                      </p>
                      {item.episode ? (
                        <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                          S1:E{item.episode.episodeNumber} — {item.episode.title}
                        </p>
                      ) : (
                        <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                          Film Lengkap
                        </p>
                      )}

                      {/* Resume Progress Bar */}
                      <div className="w-full bg-zinc-800 h-1 rounded-full mt-3 overflow-hidden">
                        <div 
                          className="bg-[#e50914] h-1 rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[9px] text-zinc-600 mt-1">
                        <span>{Math.floor(item.resumeTimeSeconds / 60)}m ditonton</span>
                        <span>{percent}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Trending Section */}
        <TrendingSection 
          movies={trendingMovies} 
          onSelectMovie={(id) => setSelectedMovieId(id)} 
        />

        {/* Browse Section */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
              <span>Jelajahi Film</span>
            </h3>
            
            {/* Genre Category Filters */}
            <div className="flex flex-wrap gap-2 select-none">
              <button 
                onClick={() => handleCategoryClick('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'all' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                Semua
              </button>
              <button 
                onClick={() => handleCategoryClick('aksi')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'aksi' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                Aksi
              </button>
              <button 
                onClick={() => handleCategoryClick('horor')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'horor' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                Horor
              </button>
              <button 
                onClick={() => handleCategoryClick('romantis')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'romantis' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                Romantis
              </button>
              <button 
                onClick={() => handleCategoryClick('scifi')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'scifi' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                Sci-Fi
              </button>
              <button 
                onClick={() => handleCategoryClick('petualangan')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'petualangan' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                Petualangan
              </button>
            </div>
          </div>

          {/* Catalog movies grid */}
          {filteredMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {filteredMovies.map((movie) => (
                <div 
                  key={movie.id}
                  onClick={() => setSelectedMovieId(movie.id)}
                  className="rounded-lg overflow-hidden bg-zinc-900 border border-white/5 card-hover cursor-pointer group relative"
                >
                  <img 
                    src={movie.thumbnailUrl} 
                    alt={movie.title}
                    loading="lazy"
                    className="w-full h-64 object-cover"
                  />
                  <div className="p-2.5">
                    <p className="text-xs sm:text-sm font-medium truncate text-zinc-200 group-hover:text-white transition-colors">
                      {movie.title}
                    </p>
                    <span className="text-[10px] text-zinc-500 capitalize mt-1 block">
                      {movie.genres?.[0]?.genre?.name || 'Genre'}
                    </span>
                  </div>

                  {/* Add to watchlist hover corner control */}
                  <button 
                    onClick={(e) => toggleWatchlistItem(movie.id, e)}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-black/90 p-1.5 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity z-30"
                  >
                    {watchlist.includes(movie.id) ? (
                      <Check size={14} className="text-green-500" />
                    ) : (
                      <Plus size={14} className="text-white" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-zinc-900/10 border border-white/5 rounded-2xl select-none">
              <p className="text-sm text-zinc-500">Tidak ada film ditemukan dalam kategori ini.</p>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Detail & Video Modal */}
      {selectedMovieId && (
        <MovieDetailModal 
          movieId={selectedMovieId} 
          onClose={() => setSelectedMovieId(null)}
          onWatchlistChanged={refreshWatchlist}
        />
      )}
    </div>
  );
}
