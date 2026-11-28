import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Map } from "../components/map";
import { Filters } from "../components/Filters";
import { SearchBar } from "../components/SearchBar";
import { ExploreIcon } from "../components/ExploreIcon";
import { getPlaces } from "../services/placeService";
import { filterPlaces } from "../utils/places";
import type { Place } from "../types";
export function Home() {
  const mapHeading = useRef<HTMLHeadingElement>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [term, setTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<"list" | "map">("list");
  const [selectedId, setSelectedId] = useState<string>();
  useEffect(() => {
    let active = true;
    getPlaces()
      .then((data) => {
        if (active) setPlaces(data);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar os estabelecimentos.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const results = useMemo(
    () => filterPlaces(places, term, activeFilters),
    [places, term, activeFilters],
  );
  const selection = results.some((place) => place.id === selectedId)
    ? selectedId
    : undefined;
  function showOnMap(id: string) {
    setSelectedId(id);
    setView("map");
    requestAnimationFrame(() => mapHeading.current?.focus());
  }
  return (
    <div className="explore-page">
      <Navbar />
      <main id="conteudo" tabIndex={-1}>
        <section className="explore-hero" aria-labelledby="explore-title">
          <div className="explore-container hero-content">
            <div className="hero-copy">
              <p className="hero-eyebrow">
                <span /> MAIS INFORMAÇÃO. MAIS AUTONOMIA.
              </p>
              <h1 id="explore-title">
                Lugares que <span>acolhem.</span>
              </h1>
              <p className="hero-description">
                Descubra os recursos de acessibilidade dos estabelecimentos e
                escolha seu próximo destino com mais informação.
              </p>
              <p className="hero-access">
                <ExploreIcon name="compass" />
                Consulta livre, sem precisar criar uma conta.
              </p>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="hero-orbit orbit-one" />
              <div className="hero-orbit orbit-two" />
              <div className="hero-route" />
              <span className="hero-pin">
                <ExploreIcon name="pin" />
              </span>
              <div className="hero-art-note">
                <ExploreIcon name="building" />
                <span>
                  Cada lugar tem seus recursos.
                  <br />
                  <strong>Encontre os que você precisa.</strong>
                </span>
              </div>
            </div>
          </div>
        </section>
        <div className="explore-container explore-content">
          <div className="explore-search-panel">
            <SearchBar
              onSearch={setTerm}
              places={places}
              hasFilters={activeFilters.length > 0}
            />
            <Filters
              activeFilters={activeFilters}
              setActiveFilters={setActiveFilters}
            />
          </div>
          <aside className="explore-disclosure">
            <ExploreIcon name="info" />
            <p>
              Informações declaradas pelos responsáveis. O cadastro não
              representa certificação técnica de acessibilidade.
            </p>
          </aside>
          <div className="results-toolbar">
            <div>
              <p className="section-eyebrow">EXPLORE DO SEU JEITO</p>
              <h2 ref={listHeading} tabIndex={-1} id="results-title">
                Encontre seu próximo lugar
              </h2>
              <p role="status" className="results-count">
                {loading
                  ? "Carregando estabelecimentos…"
                  : error
                    ? "Consulta indisponível no momento."
                    : `${results.length} ${results.length === 1 ? "estabelecimento encontrado" : "estabelecimentos encontrados"}${term ? ` para “${term}”` : ""}`}
              </p>
            </div>
            <div
              className="view-switch"
              role="group"
              aria-label="Visualização dos resultados no celular"
            >
              <button
                type="button"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <ExploreIcon name="list" />
                Lista
              </button>
              <button
                type="button"
                aria-pressed={view === "map"}
                onClick={() => setView("map")}
              >
                <ExploreIcon name="map" />
                Mapa
              </button>
            </div>
          </div>
          {loading ? (
            <div className="explore-state" role="status">
              <ExploreIcon name="compass" />
              <p>Preparando os lugares para você…</p>
            </div>
          ) : error ? (
            <div className="explore-state" role="alert">
              <p>{error}</p>
              <button
                className="action"
                onClick={() => {
                  setError("");
                  setLoading(true);
                  setAttempt((value) => value + 1);
                }}
              >
                Tentar novamente
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="explore-state">
              <ExploreIcon name="search" />
              <h3>Nenhum lugar por aqui ainda</h3>
              <p>
                Tente outro nome ou remova alguns filtros para ampliar a
                consulta.
              </p>
              {activeFilters.length > 0 && (
                <button className="action" onClick={() => setActiveFilters([])}>
                  Remover filtros
                </button>
              )}
            </div>
          ) : (
            <div className={`explore-results mobile-view-${view}`}>
              <section
                id="lista-estabelecimentos"
                aria-labelledby="results-title"
                className="explore-list"
                tabIndex={-1}
              >
                <ul className="place-cards">
                  {results.map((place, index) => (
                    <li
                      key={place.id}
                      className={`place-card ${selection === place.id ? "is-selected" : ""}`}
                    >
                      <div
                        className={`place-category-art category-tone-${index % 3}`}
                        aria-hidden="true"
                      >
                        <ExploreIcon name="building" />
                        <span>{String(index + 1).padStart(2, "0")}</span>
                      </div>
                      <div className="place-card-content">
                        <div className="place-card-top">
                          <span className="category-label">
                            {place.category || "Estabelecimento"}
                          </span>
                          <span
                            className="place-map-number"
                            aria-label={`Ponto ${index + 1} no mapa`}
                          >
                            {index + 1}
                          </span>
                        </div>
                        <h3>
                          <Link to={`/local/${place.id}`}>{place.name}</Link>
                        </h3>
                        <p className="place-address">
                          <ExploreIcon name="pin" />
                          <span>{place.address}</span>
                        </p>
                        <ul
                          className="feature-badges"
                          aria-label="Recursos informados"
                        >
                          {place.declaredFeatures.length ? (
                            place.declaredFeatures.map((feature) => (
                              <li key={feature}>
                                <ExploreIcon name="check" />
                                {feature}
                              </li>
                            ))
                          ) : (
                            <li className="no-features">
                              Recursos ainda não informados
                            </li>
                          )}
                        </ul>
                        <p className="place-origin">
                          {place.declarationAccepted
                            ? "Informações autodeclaradas"
                            : "Registro anterior · responsabilidade pendente de confirmação"}
                        </p>
                        <div className="place-card-actions">
                          <button
                            type="button"
                            onClick={() => showOnMap(place.id)}
                            aria-label={`Ver ${place.name} no mapa`}
                          >
                            <ExploreIcon name="map" />
                            Ver no mapa
                          </button>
                          <Link to={`/local/${place.id}`}>
                            Ver detalhes
                            <span className="sr-only"> de {place.name}</span>
                            <ExploreIcon name="arrow" />
                          </Link>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
              <aside className="explore-map-column" aria-labelledby="map-title">
                <div className="map-sticky">
                  <div className="map-panel-heading">
                    <div>
                      <p className="section-eyebrow">POR PERTO</p>
                      <h2 ref={mapHeading} tabIndex={-1} id="map-title">
                        Veja onde ficam
                      </h2>
                    </div>
                    <ExploreIcon name="map" />
                  </div>
                  <Map
                    places={results}
                    selectedId={selection}
                    onSelect={setSelectedId}
                  />
                  <div className="map-panel-footer">
                    <span className="map-dot" />
                    <p>
                      Os números no mapa correspondem aos cartões. Selecione um
                      ponto para consultar o local.
                    </p>
                  </div>
                  <a
                    href="#lista-estabelecimentos"
                    className="map-list-link"
                    onClick={() => {
                      setView("list");
                      requestAnimationFrame(() => listHeading.current?.focus());
                    }}
                  >
                    <ExploreIcon name="list" />
                    Consultar os locais em lista
                  </a>
                </div>
              </aside>
            </div>
          )}
          <footer className="explore-footer">
            <span>
              GoAll<span className="footer-dot">.</span>
            </span>
            <p>Informação para escolher. Autonomia para ir.</p>
            <Link to="/sobre">
              Conheça o projeto
              <ExploreIcon name="arrow" />
            </Link>
          </footer>
        </div>
      </main>
    </div>
  );
}
