'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Play, Plus, Check, Star, Clock, Calendar, Volume2, Info } from 'lucide-react';
import { api } from '../lib/api';

interface GenreJunction {
  genre: {
    name: string;
    slug: string;
  };
}

interface Season {
  id: string;
  seasonNumber: number;
  title: string | null;
  episodes: Episode[];
}

interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  description: string;
  videoUrl: string;
  durationSeconds: number;
  thumbnailUrl: string | null;
}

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
  genres: GenreJunction[];
  seasons?: Season[];
}

interface MovieDetailModalProps {
  movieId: string;
  onClose: () => void;
  onWatchlistChanged?: () => void;
}

export default function MovieDetailModal({ movieId, onClose, onWatchlistChanged }: MovieDetailModalProps) {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastUpdatedTime = useRef<number>(0);

  // Load detailed movie data from API
  useEffect(() => {
    const loadMovieDetail = async () => {
      try {
        setLoading(true);
        const data = await api.get(`/api/content/${movieId}`);
        setMovie(data);

        // Fetch watchlist to check if currently included
        const watchlist = await api.get('/api/watchlist');
        const exists = watchlist.some((w: any) => w.contentId === movieId);
        setInWatchlist(exists);

        // If it's a TV show, pre-select the first episode
        if (data.isSeries && data.seasons?.length > 0 && data.seasons[0].episodes?.length > 0) {
          setActiveEpisode(data.seasons[0].episodes[0]);
        }
      } catch (err) {
        console.error('Failed to load movie details:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMovieDetail();
  }, [movieId]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Watchlist Toggle
  const toggleWatchlist = async () => {
    if (!movie) return;
    try {
      if (inWatchlist) {
        await api.delete(`/api/watchlist/${movie.id}`);
        setInWatchlist(false);
      } else {
        await api.post('/api/watchlist', { contentId: movie.id });
        setInWatchlist(true);
      }
      if (onWatchlistChanged) onWatchlistChanged();
    } catch (err) {
      console.error('Watchlist toggle failed:', err);
    }
  };

  // Playback Progress Beacon
  const saveProgress = async (currentTime: number, isFinished = false) => {
    if (!movie) return;
    try {
      await api.post('/api/progress', {
        contentId: movie.id,
        episodeId: movie.isSeries ? activeEpisode?.id : null,
        resumeTimeSeconds: Math.floor(currentTime),
        isFinished,
      });
      lastUpdatedTime.current = currentTime;
    } catch (err) {
      console.error('Failed to save playback progress:', err);
    }
  };

  // Listen to video time updates to trigger progress reports
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    // Save progress every 10 seconds of watched time
    if (Math.abs(video.currentTime - lastUpdatedTime.current) >= 10) {
      saveProgress(video.currentTime);
    }
  };

  // Save final position when video finishes
  const handleVideoEnded = () => {
    const video = videoRef.current;
    if (!video) return;
    saveProgress(video.currentTime, true);
    setIsPlaying(false);
  };

  // Save progress when user exits / closes player
  const stopPlayback = () => {
    const video = videoRef.current;
    if (video) {
      saveProgress(video.currentTime, false);
    }
    setIsPlaying(false);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 modal-overlay flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#e50914] border-r-2 border-r-[#e50914]/20" />
      </div>
    );
  }

  if (!movie) return null;

  const currentPlayUrl = movie.isSeries ? activeEpisode?.videoUrl : movie.videoUrl;

  return (
    <div className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-4 overflow-y-auto">
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl bg-zinc-950 border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-fade-in my-8">
        
        {/* Close Button */}
        <button 
          onClick={isPlaying ? stopPlayback : onClose}
          className="absolute top-4 right-4 z-50 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full border border-white/10 transition-colors"
        >
          <X size={20} />
        </button>

        {/* Video Player Active State */}
        {isPlaying && currentPlayUrl ? (
          <div className="relative w-full aspect-video bg-black">
            <video
              ref={videoRef}
              src={currentPlayUrl}
              autoPlay
              controls
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleVideoEnded}
              className="w-full h-full object-contain"
            />
            {/* Control bar label overlay */}
            <div className="absolute top-4 left-4 bg-black/60 px-3 py-1.5 rounded text-xs text-zinc-300 font-bold border border-white/5 pointer-events-none">
              Sedang Memutar: {movie.title} {movie.isSeries ? `— ${activeEpisode?.title} (Ep ${activeEpisode?.episodeNumber})` : ''}
            </div>
          </div>
        ) : (
          /* Detailed Static View State */
          <div>
            {/* Hero Banner Backdrop */}
            <div className="relative w-full h-64 sm:h-96 bg-zinc-900">
              <img 
                src={movie.backdropUrl} 
                alt={movie.title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              
              {/* Overlay Left Content */}
              <div className="absolute bottom-6 left-6 md:left-12 max-w-lg">
                <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-md">
                  {movie.title}
                </h2>
                
                {/* Meta details list */}
                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs sm:text-sm text-zinc-300">
                  {movie.ratingScore && (
                    <span className="rating-badge px-2 py-0.5 rounded text-yellow-400 font-bold flex items-center gap-1">
                      <Star size={12} className="fill-current" />
                      {movie.ratingScore.toFixed(1)}
                    </span>
                  )}
                  <span className="bg-zinc-800 text-zinc-400 font-bold px-2 py-0.5 rounded">
                    {movie.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {movie.releaseYear}
                  </span>
                  {!movie.isSeries && movie.durationSeconds && (
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {Math.floor(movie.durationSeconds / 60)}m
                    </span>
                  )}
                </div>

                {/* Primary Action Buttons */}
                <div className="flex items-center gap-3 mt-6">
                  {currentPlayUrl && (
                    <button 
                      onClick={() => setIsPlaying(true)}
                      className="flex items-center gap-2 bg-[#e50914] hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-lg text-sm transition-colors active:scale-[0.98]"
                    >
                      <Play size={16} className="fill-current" />
                      <span>Tonton Sekarang</span>
                    </button>
                  )}
                  <button 
                    onClick={toggleWatchlist}
                    className="flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-white p-2.5 rounded-lg border border-white/5 transition-colors active:scale-[0.98]"
                  >
                    {inWatchlist ? <Check size={18} className="text-green-500" /> : <Plus size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Detailed Body Section */}
            <div className="px-6 md:px-12 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Description */}
              <div className="md:col-span-2 space-y-4">
                <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                  {movie.description}
                </p>
                
                {/* Genres display */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="text-xs text-zinc-500 font-medium">Genre:</span>
                  {movie.genres.map(g => (
                    <span 
                      key={g.genre.slug} 
                      className="bg-zinc-900 border border-white/5 text-zinc-400 text-xs px-2.5 py-0.8 rounded-full capitalize"
                    >
                      {g.genre.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Seasons & Episodes Browser (If TV Show Series) */}
              {movie.isSeries && movie.seasons && movie.seasons.length > 0 && (
                <div className="space-y-4 bg-zinc-900/40 border border-white/5 rounded-xl p-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Info size={14} className="text-[#e50914]" />
                    <span>Daftar Episode</span>
                  </h3>
                  
                  <div className="space-y-2 max-h-56 overflow-y-auto scroll-container pr-1">
                    {movie.seasons.flatMap(s => s.episodes).map(ep => (
                      <div 
                        key={ep.id}
                        onClick={() => {
                          setActiveEpisode(ep);
                          setIsPlaying(true);
                        }}
                        className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-colors ${
                          activeEpisode?.id === ep.id 
                            ? 'bg-[#e50914]/20 border border-[#e50914]/40 text-white' 
                            : 'bg-zinc-900 border border-transparent hover:bg-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <div className="flex flex-col truncate pr-2">
                          <span className="text-xs font-bold truncate">
                            {ep.episodeNumber}. {ep.title}
                          </span>
                          <span className="text-[10px] text-zinc-500 truncate mt-0.5">
                            {ep.description}
                          </span>
                        </div>
                        <Play size={12} className="flex-shrink-0 fill-current" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
