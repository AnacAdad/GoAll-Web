import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Place } from "../types";
interface ExternalPlace {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
  osm_type?: string;
  osm_id?: number;
}
export function SearchBar({
  onSearch,
  places,
  hasFilters,
}: {
  onSearch: (term: string) => void;
  places: Place[];
  hasFilters: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [results, setResults] = useState<ExternalPlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const request = useRef(0);
  async function search(event: FormEvent) {
    event.preventDefault();
    const term = draft.trim();
    onSearch(term);
    setResults([]);
    setError("");
    setSearched(false);
    const version = ++request.current;
    if (!term) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: term,
        format: "jsonv2",
        countrycodes: "br",
        limit: "5",
        "accept-language": "pt-BR",
      });
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`,
      );
      if (!response.ok) throw new Error();
      const data: ExternalPlace[] = await response.json();
      if (version === request.current) {
        setResults(
          data.filter(
            (result) =>
              !places.some(
                (place) =>
                  place.osmType === result.osm_type &&
                  place.osmId === String(result.osm_id),
              ),
          ),
        );
        setSearched(true);
      }
    } catch {
      if (version === request.current)
        setError(
          "A busca externa está indisponível. Os resultados cadastrados no GoAll continuam disponíveis abaixo.",
        );
    } finally {
      if (version === request.current) setLoading(false);
    }
  }
  function clear() {
    request.current++;
    setDraft("");
    onSearch("");
    setResults([]);
    setError("");
    setSearched(false);
    setLoading(false);
  }
  return (
    <section className="space-y-4" aria-label="Buscar estabelecimentos">
      <form className="space-y-2" onSubmit={search}>
        <label htmlFor="search" className="block font-bold">
          Nome, endereço ou categoria
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            id="search"
            className="field flex-1 min-w-48"
            type="search"
            placeholder="Um café, uma loja ou um endereço…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="action" disabled={loading} type="submit">
            Buscar
          </button>
          <button type="button" className="underline" onClick={clear}>
            Limpar busca
          </button>
        </div>
      </form>
      {loading && (
        <p role="status">Consultando outros locais no OpenStreetMap…</p>
      )}
      {error && <p role="status">{error}</p>}
      {searched && results.length > 0 && (
        <details className="panel">
          <summary className="cursor-pointer font-bold">
            Outros locais do OpenStreetMap, sem informações de acessibilidade (
            {results.length})
          </summary>
          <p className="mt-4">
            Estes locais não são resultados de acessibilidade do GoAll.{" "}
            {hasFilters &&
              "Os filtros de recursos não se aplicam a esta lista externa."}
          </p>
          <ul className="space-y-4 mt-4">
            {results.map((result) => {
              const params = new URLSearchParams({
                name: result.name || result.display_name.split(",")[0],
                address: result.display_name,
                lat: result.lat,
                lon: result.lon,
                osm_type: result.osm_type || "",
                osm_id: String(result.osm_id || ""),
              });
              return (
                <li
                  key={result.place_id}
                  className="border-t border-slate-300 pt-4"
                >
                  <h3 className="font-bold">
                    {result.name || result.display_name.split(",")[0]}
                  </h3>
                  <p>{result.display_name}</p>
                  <p>Sem informações de acessibilidade cadastradas.</p>
                  <Link
                    className="underline text-indigo-800"
                    to={`/novo?${params}`}
                  >
                    Sou responsável e quero cadastrar este estabelecimento
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="text-sm mt-4">© OpenStreetMap contributors</p>
        </details>
      )}
    </section>
  );
}
