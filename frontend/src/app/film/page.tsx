'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import Navbar from '../../components/Navbar';
import FYCSection from '../../components/FYCSection';
import MovieDetailModal from '../../components/MovieDetailModal';
import Footer from '../../components/Footer';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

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

const ITEMS_PER_PAGE = 12;

export default function FilmPage() {
  const router = useRouter();

  const [fycMovies, setFycMovies] = useState<Movie[]>([]);
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
  const [currentPageMovies, setCurrentPageMovies] = useState<Movie[]>([]);

  // Filtering states
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortSelect, setSortSelect] = useState('default');
  const [ratingFilter, setRatingFilter] = useState('all');
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Authenticate and fetch content
  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const token = localStorage.getItem('chillflix_token');
        if (!token) {
          router.push('/login');
          return;
        }

        const catalog: Movie[] = await api.get('/api/content');
        setAllMovies(catalog);
        setFilteredMovies(catalog);

        // Populate For Your Choice (FYC) with high rated movies (e.g. rating >= 8.5)
        const fyc = catalog.filter(m => m.ratingScore !== null && m.ratingScore >= 8.5);
        // Fall back to first 4 if not enough
        setFycMovies(fyc.length > 0 ? fyc : catalog.slice(0, 4));

      } catch (err) {
        console.error('Failed to load film catalog:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, [router]);

  // Apply sorting, category filtering, and rating filters
  useEffect(() => {
    let movies = [...allMovies];

    // 1. Filter by category
    if (activeCategory !== 'all') {
      movies = movies.filter(m => m.genres.some(g => g.genre.slug === activeCategory));
    }

    // 2. Filter by minimum ratingScore
    if (ratingFilter !== 'all') {
      const minScore = parseFloat(ratingFilter);
      movies = movies.filter(m => m.ratingScore !== null && m.ratingScore >= minScore);
    }

    // 3. Apply sorting
    switch (sortSelect) {
      case 'az':
        movies.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'za':
        movies.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'rating-desc':
        movies.sort((a, b) => (b.ratingScore || 0) - (a.ratingScore || 0));
        break;
      case 'rating-asc':
        movies.sort((a, b) => (a.ratingScore || 0) - (b.ratingScore || 0));
        break;
      case 'year-desc':
        movies.sort((a, b) => b.releaseYear - a.releaseYear);
        break;
      case 'year-asc':
        movies.sort((a, b) => a.releaseYear - b.releaseYear);
        break;
      default:
        // Default: Sort by release year descending
        movies.sort((a, b) => b.releaseYear - a.releaseYear);
    }

    setFilteredMovies(movies);
    setCurrentPage(1); // Reset page on filter/sort change
  }, [activeCategory, sortSelect, ratingFilter, allMovies]);

  // Chunk array for pagination
  useEffect(() => {
    const total = Math.max(1, Math.ceil(filteredMovies.length / ITEMS_PER_PAGE));
    setTotalPages(total);

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    setCurrentPageMovies(filteredMovies.slice(start, end));
  }, [filteredMovies, currentPage]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#e50914] border-r-2 border-r-[#e50914]/20" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-white">
      {/* Navigation */}
      <Navbar />

      {/* Main Container */}
      <main className="px-6 md:px-12 py-24 space-y-12 flex-grow">
        
        {/* For Your Choice premium slider */}
        <FYCSection 
          movies={fycMovies} 
          onSelectMovie={(id) => setSelectedMovieId(id)} 
        />

        {/* Catalog Browse Section */}
        <section className="space-y-6">
          
          {/* Header Controls (Sort + Rating Dropdowns) */}
          <div className="flex flex-col gap-4 border-t border-white/5 pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h3 className="text-xl sm:text-2xl font-bold">Semua Film</h3>
              
              {/* Sorting and Rating selections */}
              <div className="flex items-center gap-3 select-none">
                <select 
                  value={sortSelect}
                  onChange={(e) => setSortSelect(e.target.value)}
                  className="bg-zinc-900 border border-white/10 text-white text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-[#e50914] cursor-pointer"
                >
                  <option value="default">Urutkan</option>
                  <option value="az">A - Z</option>
                  <option value="za">Z - A</option>
                  <option value="rating-desc">Rating Tertinggi</option>
                  <option value="rating-asc">Rating Terendah</option>
                  <option value="year-desc">Terbaru</option>
                  <option value="year-asc">Terlama</option>
                </select>

                <select 
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="bg-zinc-900 border border-white/10 text-white text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-[#e50914] cursor-pointer"
                >
                  <option value="all">Semua Rating</option>
                  <option value="9">Rating 9+</option>
                  <option value="8">Rating 8+</option>
                  <option value="7">Rating 7+</option>
                </select>
              </div>
            </div>

            {/* Category Genre Filters */}
            <div className="flex flex-wrap gap-2 select-none">
              <button 
                onClick={() => setActiveCategory('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'all' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Semua
              </button>
              <button 
                onClick={() => setActiveCategory('aksi')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'aksi' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Aksi
              </button>
              <button 
                onClick={() => setActiveCategory('horor')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'horor' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Horor
              </button>
              <button 
                onClick={() => setActiveCategory('romantis')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'romantis' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Romantis
              </button>
              <button 
                onClick={() => setActiveCategory('scifi')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'scifi' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Sci-Fi
              </button>
              <button 
                onClick={() => setActiveCategory('petualangan')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'petualangan' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Petualangan
              </button>
              <button 
                onClick={() => setActiveCategory('komedi')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'komedi' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Komedi
              </button>
              <button 
                onClick={() => setActiveCategory('misteri')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'misteri' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Misteri
              </button>
              <button 
                onClick={() => setActiveCategory('musikal')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'musikal' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Musikal
              </button>
              <button 
                onClick={() => setActiveCategory('kriminal')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
                  activeCategory === 'kriminal' ? 'bg-[#e50914] text-white font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                Kriminal
              </button>
            </div>
          </div>

          {/* Grid Layout of Movies */}
          {currentPageMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {currentPageMovies.map((movie) => (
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
                  
                  {/* Floating Gold Rating Badge */}
                  {movie.ratingScore && (
                    <div className="absolute top-2 right-2 rating-badge px-2 py-0.5 rounded text-[10px] font-bold text-yellow-400 flex items-center gap-1">
                      <Star size={10} className="fill-current" />
                      <span>{movie.ratingScore.toFixed(1)}</span>
                    </div>
                  )}

                  <div className="p-2.5">
                    <p className="text-xs sm:text-sm font-medium truncate text-zinc-200 group-hover:text-white transition-colors">
                      {movie.title}
                    </p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[10px] text-zinc-500 capitalize">
                        {movie.genres?.[0]?.genre?.name || 'Genre'}
                      </span>
                      <span className="text-[10px] text-zinc-600 font-medium">
                        {movie.releaseYear}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-zinc-900/10 border border-white/5 rounded-2xl select-none">
              <p className="text-sm text-zinc-500">Tidak ada film ditemukan yang cocok dengan kriteria filter.</p>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12 select-none">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="page-btn px-3.5 py-2 rounded bg-zinc-900 border border-white/5 text-sm text-white hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-zinc-900 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft size={16} />
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`page-btn px-3.5 py-1.5 rounded text-sm transition ${
                    page === currentPage 
                      ? 'bg-[#e50914] text-white font-bold' 
                      : 'bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="page-btn px-3.5 py-2 rounded bg-zinc-900 border border-white/5 text-sm text-white hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-zinc-900 disabled:cursor-not-allowed transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Detail overlay & player */}
      {selectedMovieId && (
        <MovieDetailModal 
          movieId={selectedMovieId} 
          onClose={() => setSelectedMovieId(null)}
        />
      )}
    </div>
  );
}
