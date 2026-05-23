'use client';

interface Movie {
  id: string;
  title: string;
  thumbnailUrl: string;
}

interface TrendingSectionProps {
  movies: Movie[];
  onSelectMovie: (id: string) => void;
}

export default function TrendingSection({ movies, onSelectMovie }: TrendingSectionProps) {
  if (movies.length === 0) return null;

  return (
    <section className="fade-up fade-up-d3 select-none">
      <h3 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
        <span>🔥 Sedang Trending</span>
      </h3>
      
      {/* Horizontal Scroll Slider */}
      <div className="scroll-container flex gap-4 overflow-x-auto pb-4 cursor-grab active:cursor-grabbing">
        {movies.map((movie) => (
          <div 
            key={movie.id}
            onClick={() => onSelectMovie(movie.id)}
            className="flex-shrink-0 w-44 sm:w-56 rounded-lg overflow-hidden card-hover cursor-pointer"
          >
            <img 
              src={movie.thumbnailUrl} 
              alt={movie.title}
              loading="lazy"
              className="w-full h-64 sm:h-80 object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
