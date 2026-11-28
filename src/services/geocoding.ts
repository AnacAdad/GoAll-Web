import { validCoordinates } from "../utils/places.ts";

export interface AddressLocation {
  latitude: string;
  longitude: string;
  osmType: string;
  osmId: string;
  displayName: string;
}

export async function geocodeAddress(
  address: string,
  fetcher: typeof fetch = fetch,
): Promise<AddressLocation> {
  const queryAddress = address.trim();
  if (!queryAddress)
    throw new Error("Informe o endereço completo antes de localizar.");
  const params = new URLSearchParams({
    q: queryAddress,
    format: "jsonv2",
    countrycodes: "br",
    limit: "1",
    "accept-language": "pt-BR",
  });
  let response: Response;
  try {
    response = await fetcher(
      `https://nominatim.openstreetmap.org/search?${params}`,
      { signal: AbortSignal.timeout(12000) },
    );
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new Error(
        "A consulta demorou para responder. Tente novamente ou informe as coordenadas manualmente.",
      );
    }
    throw new Error(
      "Não foi possível conectar à busca de endereços. Confira sua conexão e tente novamente.",
    );
  }
  if (!response.ok)
    throw new Error(
      "O serviço de endereços está indisponível no momento. Tente novamente mais tarde ou informe as coordenadas manualmente.",
    );
  let results: unknown;
  try {
    results = await response.json();
  } catch {
    throw new Error(
      "A busca retornou uma resposta inválida. Tente novamente mais tarde.",
    );
  }
  if (!Array.isArray(results))
    throw new Error(
      "A busca retornou uma resposta inválida. Tente novamente mais tarde.",
    );
  const result: unknown = results[0];
  if (!result || typeof result !== "object")
    throw new Error(
      "Endereço não encontrado. Inclua rua, número, bairro, cidade e estado, ou informe as coordenadas manualmente.",
    );
  const data = result as Record<string, unknown>;
  if (
    typeof data.lat !== "string" ||
    !data.lat.trim() ||
    typeof data.lon !== "string" ||
    !data.lon.trim() ||
    !validCoordinates(Number(data.lat), Number(data.lon))
  ) {
    throw new Error(
      "A busca não retornou coordenadas válidas. Revise o endereço ou informe as coordenadas manualmente.",
    );
  }
  const osmType =
    typeof data.osm_type === "string" &&
    ["node", "way", "relation"].includes(data.osm_type)
      ? data.osm_type
      : "";
  const osmId =
    (typeof data.osm_id === "number" || typeof data.osm_id === "string") &&
    /^\d+$/.test(String(data.osm_id))
      ? String(data.osm_id)
      : "";
  return {
    latitude: data.lat,
    longitude: data.lon,
    osmType: osmType && osmId ? osmType : "",
    osmId: osmType && osmId ? osmId : "",
    displayName:
      typeof data.display_name === "string" ? data.display_name : queryAddress,
  };
}
