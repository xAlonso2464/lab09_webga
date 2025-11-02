import { omdbSearchSSR } from "./lib/omdbServer";
import type { OmdbDetail } from "./lib/types";
import { POPULAR_IMDB_IDS } from "./lib/popular";
import MovieCard from "./components/MovieCard";
import ClientSearch from "./components/ClientSearch";

// Rotación diaria simple: así no ves siempre lo mismo
function rotateDaily<T>(arr: T[]) {
  const offset = new Date().getDate() % arr.length;
  return [...arr.slice(offset), ...arr.slice(0, offset)];
}

async function getPopularSSR(): Promise<OmdbDetail[]> {
  const ids = rotateDaily(POPULAR_IMDB_IDS).slice(0, 12); // muestra 12
  const results = await Promise.all(ids.map((i) => omdbSearchSSR({ i }) as Promise<OmdbDetail>));
  return results.filter((r) => r && r.Response === "True");
}

export default async function OmdbGalleryPage() {
  const popular = await getPopularSSR();

  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-500 via-purple-600 to-indigo-700 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white drop-shadow">
            🎬 Galería de Películas y Series
          </h1>
          <p className="text-white/90 mt-2">SSR para portada · CSR para búsqueda y detalle con modal</p>
        </header>

        {/* SSR: POPULARES reales por ID */}
        <section className="bg-white/90 backdrop-blur rounded-2xl shadow-2xl p-6 border-4 border-white mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <h2 className="text-2xl font-bold text-gray-800">Populares (SSR)</h2>
          </div>

          {popular.length === 0 ? (
            <p className="text-sm text-gray-500">No se encontraron resultados.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {popular.map((m) => (
                <MovieCard
                  key={m.imdbID}
                  title={m.Title}
                  year={m.Year}
                  type={m.Type}
                  poster={m.Poster}
                />
              ))}
            </div>
          )}

          <div className="mt-4 p-3 bg-green-50 rounded-lg border-2 border-green-200">
            <p className="text-xs text-green-800">
              ✅ Esta sección no requiere que escribas nada: se obtiene en el servidor por IDs (mejor SEO y contenido listo).
            </p>
          </div>
        </section>

        {/* CSR: búsqueda interactiva + modal */}
        <ClientSearch />
      </div>
    </div>
  );
}
