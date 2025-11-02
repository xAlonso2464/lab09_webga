"use client";

import { useEffect, useMemo, useState } from "react";
import MovieCard from "./MovieCard";
import Modal from "./Modal";
import type { OmdbDetail, OmdbSearchItem, OmdbSearchResponse } from "../lib/types";

const OMDB_KEY = "f1def80d"; // tu key pública

function useDebounce<T>(value: T, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

export default function ClientSearch() {
  const [query, setQuery] = useState("marvel");
  const [year, setYear] = useState("");
  const [results, setResults] = useState<OmdbSearchItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<OmdbDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(query);
  const debouncedYear = useDebounce(year);

  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim()) {
        setResults(null);
        setError(null);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const url = new URL("https://www.omdbapi.com/");
        url.searchParams.set("apikey", OMDB_KEY);
        url.searchParams.set("s", debouncedQuery.trim());
        if (debouncedYear.trim()) url.searchParams.set("y", debouncedYear.trim());

        const res = await fetch(url.toString(), { cache: "no-store" });
        const data: OmdbSearchResponse = await res.json();
        if (data.Response === "True") {
          setResults(data.Search || []);
          setError(null);
        } else {
          setResults([]);
          setError(data.Error || "Sin resultados");
        }
      } catch {
        setError("Error consultando OMDb");
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debouncedQuery, debouncedYear]);

  const openDetail = async (imdbID: string) => {
    setSelectedId(imdbID);
    setDetail(null);
    setDetailLoading(true);
    try {
      const url = new URL("https://www.omdbapi.com/");
      url.searchParams.set("apikey", OMDB_KEY);
      url.searchParams.set("i", imdbID);
      const res = await fetch(url.toString(), { cache: "no-store" });
      const data: OmdbDetail = await res.json();
      setDetail(data);
    } finally {
      setDetailLoading(false);
    }
  };

  const hasResults = useMemo(() => (results?.length || 0) > 0, [results]);

return (
  <div className="bg-white/90 backdrop-blur rounded-2xl shadow-2xl p-6 border-4 border-white">
    <div className="flex items-center gap-2 mb-4">
      <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
      <h2 className="text-2xl font-bold text-gray-800">Búsqueda (CSR)</h2>
    </div>

    {/* Etiquetas + estilos para evitar texto blanco */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <label className="md:col-span-2">
        <span className="block text-sm font-medium text-gray-700 mb-1">Título</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ej: marvel, batman, suits…"
          className="w-full p-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 outline-none
                     bg-white text-gray-900 placeholder-gray-500"
        />
      </label>

      <label>
        <span className="block text-sm font-medium text-gray-700 mb-1">Año (opcional)</span>
        <input
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="Ej: 2012"
          className="w-full p-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 outline-none
                     bg-white text-gray-900 placeholder-gray-500"
        />
      </label>
    </div>

    <div className="mt-4 p-3 bg-blue-50 rounded-lg border-2 border-blue-200">
      <p className="text-xs text-blue-800">🔎 Resultados en tiempo real sin recargar la página.</p>
    </div>

      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-500 mx-auto" />
        </div>
      )}

      {!loading && error && <p className="text-center mt-6 text-sm text-red-600">{error}</p>}

      {!loading && hasResults && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results!.map((m) => (
            <MovieCard
              key={m.imdbID}
              title={m.Title}
              year={m.Year}
              poster={m.Poster}
              type={m.Type}
              onClick={() => openDetail(m.imdbID)}
            />
          ))}
        </div>
      )}

      <Modal open={!!selectedId} onClose={() => setSelectedId(null)}>
        {detailLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-500 mx-auto" />
          </div>
        ) : detail ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              {detail.Poster && detail.Poster !== "N/A" ? (
                <img src={detail.Poster} alt={detail.Title} className="w-full rounded-xl shadow" />
              ) : (
                <div className="w-full aspect-[2/3] rounded-xl bg-gray-100 grid place-items-center text-gray-400">
                  No Image
                </div>
              )}
            </div>
            <div className="md:col-span-2">
              <h3 className="text-2xl font-bold">{detail.Title}</h3>
              <p className="text-gray-600">
                {detail.Year} · {detail.Runtime} · {detail.Genre}
              </p>
              <p className="mt-3 text-sm text-gray-700">{detail.Plot}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><span className="font-semibold">Director:</span> {detail.Director}</div>
                <div><span className="font-semibold">Actores:</span> {detail.Actors}</div>
                <div><span className="font-semibold">Idioma:</span> {detail.Language}</div>
                <div><span className="font-semibold">País:</span> {detail.Country}</div>
                <div><span className="font-semibold">IMDb:</span> {detail.imdbRating} ({detail.imdbVotes} votos)</div>
                {detail.totalSeasons && (
                  <div><span className="font-semibold">Temporadas:</span> {detail.totalSeasons}</div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-500">Sin detalle disponible.</p>
        )}
      </Modal>
    </div>
  );
}
