'use client';

import { Star } from 'lucide-react';

interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  ratingScore: number | null;
  thumbnailUrl: string;
  isSeries: boolean;
  genres: {
    genre: {
      name: string;
    };
  }[];
}

interface FYCSectionProps {
  movies: Movie[];
  onSelectMovie: (id: string) => void;
}

export default function FYCSection({ movies, onSelectMovie }: FYCSectionProps) {
  if (movies.length === 0) return null;

  return (
    <section className="fade-up select-none">
      <h3 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
        <span>🎬 For Your Choice</span>
      </h3>
      
      {/* Horizontal Premium Slider */}
      <div className="scroll-container flex gap-5 overflow-x-auto pb-4 cursor-grab active:cursor-grabbing">
        {movies.map((movie) => (
          <div 
            key={movie.id}
            onClick={() => onSelectMovie(movie.id)}
            className="flex-shrink-0 w-52 sm:w-64 rounded-xl overflow-hidden card-hover relative cursor-pointer group"
          >
            {/* Backdrop thumbnail */}
            <img 
              src={movie.thumbnailUrl} 
              alt={movie.title}
              loading="lazy"
              className="w-full h-80 sm:h-96 object-cover"
            />
            
            {/* Lower info overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-3.5 bg-gradient-to-t from-black via-black/60 to-transparent">
              <p className="font-bold text-white text-sm sm:text-base truncate group-hover:text-red-400 transition-colors">
                {movie.title}
              </p>
              <p className="text-[10px] sm:text-xs text-zinc-400 mt-1">
                {movie.genres?.[0]?.genre?.name || 'Genre'} • {movie.releaseYear}
              </p>
            </div>
            
            {/* Floating golden rating score */}
            {movie.ratingScore && (
              <div className="absolute top-3 right-3 rating-badge px-2 py-0.5 rounded text-[10px] sm:text-xs font-bold text-yellow-400 flex items-center gap-1">
                <Star size={10} className="fill-current" />
                <span>{movie.ratingScore.toFixed(1)}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
