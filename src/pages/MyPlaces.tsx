import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { OwnerLayout } from "../components/OwnerLayout";
import { ExploreIcon } from "../components/ExploreIcon";
import { getMyPlaces } from "../services/placeService";
import type { Place } from "../types";
export function MyPlaces() {
  const location = useLocation();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getMyPlaces()
      .then((data) => {
        if (active) setPlaces(data);
      })
      .catch(() => {
        if (active)
          setError(
            "Não foi possível carregar seus estabelecimentos. Tente novamente.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const confirmed = places.filter((place) => place.declarationAccepted).length;
  const pending = places.length - confirmed;
  return (
    <OwnerLayout
      title="Meus estabelecimentos"
      description="Cuide das informações dos seus locais e ajude mais pessoas a planejar uma visita."
      action={
        <Link className="owner-button owner-button-lime" to="/novo">
          <span aria-hidden="true">+</span>Cadastrar estabelecimento
        </Link>
      }
    >
      {typeof location.state?.message === "string" && (
        <p role="status" className="owner-alert owner-alert-success">
          <ExploreIcon name="check" />
          {location.state.message}
        </p>
      )}
      {loading ? (
        <div className="owner-empty" role="status">
          <ExploreIcon name="compass" />
          <p>Carregando seus estabelecimentos…</p>
        </div>
      ) : error ? (
        <div className="owner-empty" role="alert">
          <ExploreIcon name="info" />
          <h2>Não conseguimos carregar seus locais</h2>
          <p>{error}</p>
          <button
            className="owner-button"
            onClick={() => {
              setError("");
              setLoading(true);
              setAttempt((value) => value + 1);
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <section
            className="owner-stats"
            aria-label="Resumo dos seus cadastros"
          >
            <div className="owner-stat">
              <span className="owner-stat-icon">
                <ExploreIcon name="building" />
              </span>
              <div>
                <p>Estabelecimentos</p>
                <strong>{places.length}</strong>
                <span>vinculados à sua conta</span>
              </div>
            </div>
            <div className="owner-stat">
              <span className="owner-stat-icon owner-stat-sage">
                <ExploreIcon name="check" />
              </span>
              <div>
                <p>Declarações registradas</p>
                <strong>{confirmed}</strong>
                <span>responsabilidade confirmada no cadastro</span>
              </div>
            </div>
            <div className="owner-stat">
              <span className="owner-stat-icon owner-stat-sand">
                <ExploreIcon name="info" />
              </span>
              <div>
                <p>Confirmações pendentes</p>
                <strong>{pending}</strong>
                <span>registros anteriores a revisar</span>
              </div>
            </div>
          </section>
          <div className="owner-section-heading">
            <div>
              <p className="owner-section-eyebrow">SEUS LUGARES NO GOALL</p>
              <h2>Informações sempre por perto</h2>
            </div>
            <p>
              {places.length}{" "}
              {places.length === 1 ? "local cadastrado" : "locais cadastrados"}
            </p>
          </div>
          {places.length === 0 ? (
            <div className="owner-empty">
              <span className="owner-empty-icon">
                <ExploreIcon name="building" />
              </span>
              <h2>Seu primeiro lugar começa aqui</h2>
              <p>
                Você ainda não cadastrou estabelecimentos. Adicione um local
                pelo qual você é responsável e informe seus recursos de
                acessibilidade.
              </p>
              <Link to="/novo" className="owner-button">
                Cadastrar meu primeiro estabelecimento
                <ExploreIcon name="arrow" />
              </Link>
            </div>
          ) : (
            <ul className="owner-place-grid">
              {places.map((place) => (
                <li key={place.id} className="owner-place-card">
                  <div className="owner-place-top">
                    <span className="owner-place-icon">
                      <ExploreIcon name="building" />
                    </span>
                    <span
                      className={`owner-status ${place.declarationAccepted ? "" : "owner-status-pending"}`}
                    >
                      {place.declarationAccepted
                        ? "Declaração registrada"
                        : "Confirmação pendente"}
                    </span>
                  </div>
                  <p className="owner-category">
                    {place.category || "Estabelecimento"}
                  </p>
                  <h3>{place.name}</h3>
                  <p className="owner-place-address">
                    <ExploreIcon name="pin" />
                    {place.address}
                  </p>
                  <div className="owner-resource-summary">
                    <span>
                      {place.declaredFeatures.length}{" "}
                      {place.declaredFeatures.length === 1
                        ? "recurso informado"
                        : "recursos informados"}
                    </span>
                    <ul aria-label={`Recursos de ${place.name}`}>
                      {place.declaredFeatures.length ? (
                        place.declaredFeatures.map((feature) => (
                          <li key={feature}>
                            <ExploreIcon name="check" />
                            {feature}
                          </li>
                        ))
                      ) : (
                        <li>
                          Edite o cadastro para informar os recursos
                          disponíveis.
                        </li>
                      )}
                    </ul>
                  </div>
                  <p className="owner-update">
                    Última atualização:{" "}
                    {place.updatedAt?.toDate
                      ? place.updatedAt.toDate().toLocaleDateString("pt-BR")
                      : "não informada"}
                  </p>
                  <div className="owner-place-actions">
                    <Link
                      className="owner-button"
                      to={`/estabelecimentos/${place.id}/editar`}
                      aria-label={`Editar ${place.name}`}
                    >
                      Editar informações
                      <ExploreIcon name="arrow" />
                    </Link>
                    <Link
                      className="owner-text-link"
                      to={`/local/${place.id}`}
                      aria-label={`Consultar página pública de ${place.name}`}
                    >
                      Ver página pública
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <aside className="owner-info-strip">
            <ExploreIcon name="info" />
            <div>
              <h2>A informação também faz parte do acolhimento</h2>
              <p>
                Revise os dados sempre que as condições do local mudarem. As
                informações são autodeclaradas e não representam certificação
                técnica de acessibilidade.
              </p>
            </div>
          </aside>
        </>
      )}
    </OwnerLayout>
  );
}
