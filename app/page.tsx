import Image from "next/image";

interface Movie {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
}


const RatingBadge = ({ vote }: { vote: number }) => {
  const percentage = Math.round(vote * 10);
  const color = percentage >= 70 ? "#21d07a" : percentage >= 40 ? "#d2d531" : "#db2360";

  return (
    // ปรับขนาดลงเหลือ w-9 h-9 (ประมาณ 36px)
    <div className="relative w-9 h-9 bg-[#081c22] rounded-full flex items-center justify-center shadow-lg border-[1.5px] border-[#081c22]">
      <span className="text-white text-[10px] font-bold z-10">
        {percentage}<sup className="text-[5px] font-normal">%</sup>
      </span>
      <svg className="absolute inset-0 w-full h-full rotate-[-90deg]" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="16" fill="none" stroke="#204529" strokeWidth="2" />
        <circle
          cx="18" cy="18" r="16" fill="none" stroke={color} strokeWidth="2"
          strokeDasharray={`${percentage}, 100`} strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

async function getMovies(query?: string) {
  const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
  const url = query 
    ? `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=en-US&page=1`
    : `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=en-US&page=1`;

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) return { results: [] };
  return res.json();
}

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = (await searchParams).q;
  const data = await getMovies(query);

  const movies: Movie[] = data.results.slice(0, 36);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans">
    
      <header className="bg-[#0f172a]/80 backdrop-blur-xl sticky top-0 z-50 border-b border-white/5 shadow-2xl">
        <div className="container mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-xl font-black tracking-tighter text-white cursor-pointer">
            MOVIE<span className="text-[#1ed5a9]">LOG</span>
          </h1>
          <form action="/" method="GET" className="relative w-full max-w-md group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#1ed5a9] to-[#01b4e4] rounded-full blur opacity-30 group-focus-within:opacity-100 transition duration-500"></div>
            <div className="relative flex items-center bg-[#1e293b] rounded-full overflow-hidden border border-gray-700">
              <span className="pl-4 text-gray-500">🔍</span>
              <input 
                name="q" type="text" defaultValue={query} placeholder="Search movies..." 
                className="w-full bg-transparent py-2 px-3 text-sm outline-none placeholder-gray-500 text-white"
              />
              <button type="submit" className="bg-gradient-to-r from-[#1ed5a9] to-[#01b4e4] px-4 py-2 text-sm font-bold text-[#0d253f] hover:brightness-110 transition">
                Search
              </button>
            </div>
          </form>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h2 className="text-sm font-medium mb-8 text-gray-400 uppercase tracking-widest">
          {query ? `Results for "${query}"` : "Popular Movies"}
        </h2>
        
       
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 xl:grid-cols-11 2xl:grid-cols-13 gap-x-3 gap-y-8">
          {movies.map((movie) => (
            <div key={movie.id} className="group relative">
              
            
              <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-xl bg-[#1e293b] border border-white/5 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#1ed5a9]/50">
                {movie.poster_path ? (
                  <Image
                
                    src={`https://image.tmdb.org/t/p/w185${movie.poster_path}`}
                    alt={movie.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[8px] text-gray-600 italic">No Image</div>
                )}
                
               
                <div className="absolute -bottom-4 left-2 z-20">
                  <RatingBadge vote={movie.vote_average} />
                </div>
              </div>

              <div className="mt-6 px-1">
                <h3 className="text-[10px] font-bold leading-tight group-hover:text-[#1ed5a9] transition-colors line-clamp-2">
                  {movie.title}
                </h3>
                <p className="text-[9px] text-gray-500 mt-0.5 font-medium">
                  {movie.release_date ? movie.release_date.split('-')[0] : ''}
                </p>
              </div>

            </div>
          ))}
        </div>
      </main>
       <footer className="py-8 text-center text-[9px] text-gray-700 border-t border-white/5">
        <p>2026 MOVIELOG</p>
      </footer>
    </div>
  );
}