import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { auth } from "../config/firebaseConfig";
import { OwnerLayout } from "../components/OwnerLayout";
import { ExploreIcon } from "../components/ExploreIcon";
import { getPlace, savePlace } from "../services/placeService";
import {
  accessibilityFeatures,
  featureGuidance,
  categories,
  validCoordinates,
} from "../utils/places";
import type { Place } from "../types";
import { geocodeAddress } from "../services/geocoding";
import { LocationPreview } from "../components/LocationPreview";

export function AddPlace() {
  const { id } = useParams();
  return <PlaceForm key={id || "new"} />;
}

function PlaceForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [existing, setExisting] = useState<Place | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState(params.get("name") || "");
  const [address, setAddress] = useState(params.get("address") || "");
  const [category, setCategory] = useState("");
  const [latitude, setLatitude] = useState(params.get("lat") || "");
  const [longitude, setLongitude] = useState(params.get("lon") || "");
  const [osm, setOsm] = useState({
    type: params.get("osm_type") || "",
    id: params.get("osm_id") || "",
  });
  const [features, setFeatures] = useState<string[]>([]);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    let active = true;
    getPlace(id)
      .then((place) => {
        if (!active) return;
        if (!place || place.createdBy !== auth.currentUser?.uid) {
          setLoadError(
            "Você só pode editar os estabelecimentos cadastrados na sua conta.",
          );
          return;
        }
        setExisting(place);
        setName(place.name);
        setAddress(place.address);
        setCategory(place.category);
        setFeatures(place.declaredFeatures);
        setLatitude(String(place.location.latitude));
        setLongitude(String(place.location.longitude));
        setOsm({ type: place.osmType || "", id: place.osmId || "" });
      })
      .catch(() => {
        if (active)
          setLoadError("Não foi possível carregar o estabelecimento.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);
  function changeAddress(value: string) {
    setAddress(value);
    setLatitude("");
    setLongitude("");
    setOsm({ type: "", id: "" });
    setMessage("");
    setLocationError("");
  }
  async function locate() {
    if (locating || busy) return;
    setLocating(true);
    setLocationError("");
    setMessage("");
    try {
      const result = await geocodeAddress(address);
      setLatitude(result.latitude);
      setLongitude(result.longitude);
      setOsm({ type: result.osmType, id: result.osmId });
      setMessage(
        `Endereço localizado: ${result.displayName}. Confira o ponto no mapa antes de salvar.`,
      );
    } catch (err) {
      setLocationError(
        err instanceof Error
          ? err.message
          : "Não foi possível localizar o endereço.",
      );
    } finally {
      setLocating(false);
    }
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || locating) return;
    setBusy(true);
    setError("");
    try {
      if (!latitude.trim() || !longitude.trim())
        throw new Error(
          "Localize o endereço ou preencha as coordenadas antes de salvar.",
        );
      await savePlace(
        {
          name,
          address,
          category,
          latitude: Number(latitude),
          longitude: Number(longitude),
          declaredFeatures: features,
          declarationAccepted: accepted,
          osmType: osm.type,
          osmId: osm.id,
        },
        id,
      );
      navigate("/meus-estabelecimentos", {
        state: {
          message: id
            ? "Estabelecimento atualizado."
            : "Estabelecimento cadastrado.",
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar. Tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  const hasLocation = Boolean(
    latitude.trim() &&
    longitude.trim() &&
    validCoordinates(Number(latitude), Number(longitude)),
  );
  return (
    <OwnerLayout
      title={id ? "Editar estabelecimento" : "Cadastrar estabelecimento"}
      description={
        id
          ? "Revise os recursos e mantenha as informações do seu local atualizadas."
          : "Apresente seu estabelecimento e os recursos que podem acolher diferentes necessidades."
      }
      action={
        <Link className="owner-back-link" to="/meus-estabelecimentos">
          <ExploreIcon name="list" />
          Meus estabelecimentos
        </Link>
      }
    >
      {loading ? (
        <div className="owner-empty" role="status">
          Carregando estabelecimento…
        </div>
      ) : loadError ? (
        <div className="owner-empty" role="alert">
          <ExploreIcon name="info" />
          <h2>Não foi possível abrir este cadastro</h2>
          <p>{loadError}</p>
          <Link className="owner-button" to="/meus-estabelecimentos">
            Voltar aos meus estabelecimentos
          </Link>
        </div>
      ) : (
        <div className="owner-form-layout">
          <form id="place-form" onSubmit={submit} aria-busy={busy || locating}>
            <fieldset disabled={busy || locating} className="owner-form-fields">
              <legend className="sr-only">Cadastro do estabelecimento</legend>
              <section
                id="identificacao"
                className="owner-form-section"
                aria-labelledby="identification-title"
              >
                <div className="owner-form-section-heading">
                  <span aria-hidden="true">01</span>
                  <div>
                    <h2 id="identification-title">Vamos conhecer seu lugar</h2>
                    <p>
                      Informe como o estabelecimento deve aparecer na consulta
                      pública.
                    </p>
                  </div>
                  <ExploreIcon name="building" />
                </div>
                <div className="owner-field-grid">
                  <div className="owner-field-group">
                    <label htmlFor="place-name">
                      Nome do estabelecimento <span>(obrigatório)</span>
                    </label>
                    <input
                      id="place-name"
                      className="owner-input"
                      required
                      maxLength={160}
                      placeholder="Ex.: Café do Centro"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="owner-field-group">
                    <label htmlFor="category">
                      Categoria <span>(obrigatório)</span>
                    </label>
                    <select
                      id="category"
                      className="owner-input"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="">Selecione uma categoria</option>
                      {categories.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>
              <section
                id="localizacao"
                className="owner-form-section"
                aria-labelledby="location-title"
              >
                <div className="owner-form-section-heading">
                  <span aria-hidden="true">02</span>
                  <div>
                    <h2 id="location-title">Onde podemos encontrar você?</h2>
                    <p>
                      Um endereço completo ajuda a localizar corretamente o
                      estabelecimento.
                    </p>
                  </div>
                  <ExploreIcon name="pin" />
                </div>
                <div className="owner-field-group">
                  <label htmlFor="address">
                    Endereço completo, incluindo cidade e estado{" "}
                    <span>(obrigatório)</span>
                  </label>
                  <input
                    id="address"
                    className="owner-input"
                    required
                    maxLength={500}
                    aria-describedby="address-help"
                    placeholder="Rua, número, bairro, cidade e estado"
                    value={address}
                    onChange={(e) => changeAddress(e.target.value)}
                  />
                  <p id="address-help" className="owner-field-help">
                    Depois de preencher o endereço, clique no botão abaixo para
                    localizar o ponto no mapa.
                  </p>
                </div>
                <button
                  type="button"
                  className="owner-button owner-locate-button"
                  onClick={locate}
                >
                  <ExploreIcon name="map" />
                  {locating
                    ? "Localizando endereço…"
                    : "Localizar endereço no mapa"}
                </button>
                <div aria-live="polite" aria-atomic="true">
                  {locating && (
                    <p className="owner-field-help" role="status">
                      Consultando o endereço. Aguarde…
                    </p>
                  )}
                  {message && (
                    <p
                      role="status"
                      className="owner-alert owner-alert-success"
                    >
                      <ExploreIcon name="check" />
                      {message}
                    </p>
                  )}
                </div>
                {locationError && (
                  <p role="alert" className="owner-alert owner-alert-error">
                    <ExploreIcon name="info" />
                    {locationError}
                  </p>
                )}
                {hasLocation && (
                  <div className="owner-location-preview">
                    <LocationPreview
                      latitude={Number(latitude)}
                      longitude={Number(longitude)}
                    />
                  </div>
                )}
                <div className="owner-coordinate-fields">
                  <p id="coordinates-help" className="owner-field-help">
                    Confira as coordenadas encontradas ou preencha-as
                    manualmente. Ao mudar o endereço, localize-o novamente.
                    Consulta cartográfica: © OpenStreetMap contributors.
                  </p>
                  <div className="owner-field-grid">
                    <div className="owner-field-group">
                      <label htmlFor="latitude">
                        Latitude <span>(obrigatório)</span>
                      </label>
                      <input
                        id="latitude"
                        aria-describedby="coordinates-help"
                        className="owner-input"
                        type="number"
                        required
                        step="any"
                        min={-90}
                        max={90}
                        placeholder="Ex.: -5.0892"
                        value={latitude}
                        onChange={(e) => {
                          setLatitude(e.target.value);
                          setOsm({ type: "", id: "" });
                        }}
                      />
                    </div>
                    <div className="owner-field-group">
                      <label htmlFor="longitude">
                        Longitude <span>(obrigatório)</span>
                      </label>
                      <input
                        id="longitude"
                        aria-describedby="coordinates-help"
                        className="owner-input"
                        type="number"
                        required
                        step="any"
                        min={-180}
                        max={180}
                        placeholder="Ex.: -42.8016"
                        value={longitude}
                        onChange={(e) => {
                          setLongitude(e.target.value);
                          setOsm({ type: "", id: "" });
                        }}
                      />
                    </div>
                  </div>
                </div>
              </section>
              <section
                id="recursos"
                className="owner-form-section"
                aria-labelledby="features-title"
              >
                <div className="owner-form-section-heading">
                  <span aria-hidden="true">03</span>
                  <div>
                    <h2 id="features-title">
                      Quais recursos seu local oferece?
                    </h2>
                    <p>
                      Marque apenas os recursos cuja disponibilidade você
                      conhece.
                    </p>
                  </div>
                  <ExploreIcon name="filter" />
                </div>
                <p className="owner-field-help" id="features-help">
                  Itens não marcados aparecerão como “Não informado”. As
                  orientações abaixo não substituem uma avaliação técnica.
                </p>
                <fieldset
                  className="owner-feature-options"
                  aria-describedby="features-help"
                >
                  <legend className="sr-only">Recursos disponíveis</legend>
                  {accessibilityFeatures.map((feature, index) => (
                    <label
                      key={feature}
                      className={`owner-feature-option ${features.includes(feature) ? "is-checked" : ""}`}
                    >
                      <input
                        type="checkbox"
                        aria-label={feature}
                        checked={features.includes(feature)}
                        aria-describedby={`feature-${index}`}
                        onChange={(e) =>
                          setFeatures((current) =>
                            e.target.checked
                              ? [...current, feature]
                              : current.filter((item) => item !== feature),
                          )
                        }
                      />
                      <span>
                        <strong>{feature}</strong>
                        <span
                          id={`feature-${index}`}
                          className="owner-feature-guidance"
                        >
                          {featureGuidance[feature]}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              </section>
              <section
                id="revisao"
                className="owner-form-section owner-review-section"
                aria-labelledby="review-title"
              >
                <div className="owner-form-section-heading">
                  <span aria-hidden="true">04</span>
                  <div>
                    <h2 id="review-title">Tudo pronto para compartilhar?</h2>
                    <p>
                      Confira as informações e confirme sua responsabilidade
                      pelo cadastro.
                    </p>
                  </div>
                  <ExploreIcon name="check" />
                </div>
                <label
                  className={`owner-declaration ${accepted ? "is-checked" : ""}`}
                >
                  <input
                    type="checkbox"
                    required
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                  />
                  <span>
                    Declaro que sou responsável por este estabelecimento, que as
                    informações correspondem às condições conhecidas e que devo
                    mantê-las atualizadas.
                  </span>
                </label>
                <div className="owner-form-actions">
                  <Link className="owner-text-link" to="/meus-estabelecimentos">
                    Cancelar e voltar
                  </Link>
                  <button className="owner-button" type="submit">
                    {busy
                      ? "Salvando…"
                      : id
                        ? "Salvar alterações"
                        : "Cadastrar estabelecimento"}
                    <ExploreIcon name="arrow" />
                  </button>
                </div>
              </section>
            </fieldset>
            {busy && (
              <p role="status" className="owner-alert">
                Salvando informações…
              </p>
            )}
            {error && (
              <p role="alert" className="owner-alert owner-alert-error">
                <ExploreIcon name="info" />
                {error}
              </p>
            )}
          </form>
          <aside className="owner-form-sidebar" aria-label="Resumo do cadastro">
            <div className="owner-summary">
              <p className="owner-section-eyebrow">SEU LUGAR NO GOALL</p>
              <span className="owner-summary-icon">
                <ExploreIcon name="building" />
              </span>
              <h2>{name.trim() || "Seu estabelecimento"}</h2>
              <p className="owner-summary-category">
                {category || "Selecione uma categoria"}
              </p>
              <ol className="owner-step-links">
                <li>
                  <a href="#identificacao">
                    <span>01</span>Identificação
                    <ExploreIcon name="building" />
                  </a>
                </li>
                <li>
                  <a href="#localizacao">
                    <span>02</span>Localização
                    <ExploreIcon name="pin" />
                  </a>
                </li>
                <li>
                  <a href="#recursos">
                    <span>03</span>Recursos disponíveis
                    <ExploreIcon name="filter" />
                  </a>
                </li>
                <li>
                  <a href="#revisao">
                    <span>04</span>Revisão e declaração
                    <ExploreIcon name="check" />
                  </a>
                </li>
              </ol>
              <div className="owner-summary-data">
                <p>
                  <span>Recursos selecionados</span>
                  <strong>
                    {features.length} de {accessibilityFeatures.length}
                  </strong>
                </p>
                <p>
                  <span>Localização</span>
                  <strong>
                    {hasLocation ? "Coordenadas preenchidas" : "A preencher"}
                  </strong>
                </p>
              </div>
              {existing && (
                <p className="owner-field-help">
                  Última atualização:{" "}
                  {existing.updatedAt?.toDate
                    ? existing.updatedAt.toDate().toLocaleDateString("pt-BR")
                    : "não informada"}
                  .
                  {!existing.declarationAccepted &&
                    " Confirme a responsabilidade deste registro anterior ao salvar."}
                </p>
              )}
            </div>
            <div className="owner-sidebar-note">
              <ExploreIcon name="info" />
              <h2>Informação com responsabilidade</h2>
              <p>
                Os dados são declarados por você. O cadastro não constitui
                certificação técnica de acessibilidade nem vistoria presencial.
              </p>
              <p>
                Mesmo sem marcar um recurso, você pode cadastrar seu
                estabelecimento. A consulta exibirá os itens não selecionados
                como “Não informado”.
              </p>
            </div>
          </aside>
        </div>
      )}
    </OwnerLayout>
  );
}
