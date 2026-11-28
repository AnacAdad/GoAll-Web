import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { DeclarationNotice } from "../components/DeclarationNotice";
import { getPlace } from "../services/placeService";
import { accessibilityFeatures } from "../utils/places";
import type { Place } from "../types";
export function PlaceDetails() {
  const { id } = useParams();
  return <PlaceContent key={id} />;
}

function PlaceContent() {
  const { id } = useParams();
  const [state, setState] = useState<{ place?: Place | null; error?: string }>(
    {},
  );
  useEffect(() => {
    let active = true;
    getPlace(id!)
      .then((place) => {
        if (active) setState({ place });
      })
      .catch(() => {
        if (active)
          setState({ error: "Não foi possível carregar o estabelecimento." });
      });
    return () => {
      active = false;
    };
  }, [id]);
  const place = state.place;
  return (
    <>
      <Navbar />
      <main
        id="conteudo"
        tabIndex={-1}
        className="max-w-3xl mx-auto p-6 space-y-6"
      >
        <Link className="text-indigo-800 underline" to="/">
          Voltar à consulta
        </Link>
        {state.error ? (
          <p role="alert">{state.error}</p>
        ) : place === undefined ? (
          <p role="status">Carregando…</p>
        ) : !place ? (
          <h1>Estabelecimento não encontrado</h1>
        ) : (
          <>
            <h1 className="text-3xl font-bold">{place.name}</h1>
            <p>{place.category}</p>
            <p>{place.address}</p>
            <DeclarationNotice place={place} />
            <section className="panel space-y-4">
              <h2 className="text-xl font-bold">Recursos informados</h2>
              <p>
                A ausência de um recurso na declaração não comprova sua
                inexistência. Consulte o estabelecimento em caso de dúvida.
              </p>
              <ul className="space-y-3">
                {accessibilityFeatures.map((feature) => (
                  <li key={feature} className="border-b border-slate-200 pb-2">
                    <strong>{feature}</strong>:{" "}
                    {place.declaredFeatures.includes(feature)
                      ? "Disponível, segundo a declaração"
                      : "Não informado"}
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
    </>
  );
}
