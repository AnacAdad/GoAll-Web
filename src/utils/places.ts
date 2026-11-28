import type { Place } from "../types";

export const accessibilityFeatures = [
  "Rampa de acesso",
  "Banheiro adaptado",
  "Cardápio em Braille",
  "Piso tátil",
  "Atendimento em Libras",
  "Mesa acessível",
  "Estacionamento reservado",
];
export const featureGuidance: Record<string, string> = {
  "Rampa de acesso":
    "Informe se existe rampa para acesso ao estabelecimento. Considere obstáculos e condições de uso.",
  "Banheiro adaptado":
    "Informe se há banheiro com adaptações para pessoas com deficiência, incluindo espaço de circulação e barras de apoio.",
  "Cardápio em Braille":
    "Informe se o cardápio em Braille está disponível para consulta.",
  "Piso tátil":
    "Informe se há sinalização tátil no piso para orientação ou alerta.",
  "Atendimento em Libras":
    "Informe se há atendimento em Língua Brasileira de Sinais disponível no local.",
  "Mesa acessível":
    "Informe se há mesa que permite aproximação e acomodação de pessoa em cadeira de rodas.",
  "Estacionamento reservado":
    "Informe se há vaga reservada e sinalizada para pessoas com deficiência.",
};
export const categories = [
  "Restaurante",
  "Bar",
  "Cafeteria",
  "Shopping",
  "Loja",
  "Supermercado",
  "Hospital",
  "Clínica",
  "Farmácia",
  "Escola",
  "Faculdade",
  "Hotel",
  "Praça",
  "Cinema",
  "Academia",
  "Órgão Público",
  "Outro",
];
export function normalizeFeatures(features: unknown): string[] {
  if (!Array.isArray(features)) return [];
  return [
    ...new Set(
      features
        .filter((value): value is string => typeof value === "string")
        .map((value) =>
          value === "Libras"
            ? "Atendimento em Libras"
            : value === "Estacionamento"
              ? "Estacionamento reservado"
              : value,
        )
        .filter((value) => accessibilityFeatures.includes(value)),
    ),
  ];
}
export function validCoordinates(lat: number, lon: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
export function filterPlaces(
  places: Place[],
  query: string,
  features: string[],
): Place[] {
  const term = normalize(query.trim());
  return places.filter(
    (place) =>
      normalize(`${place.name} ${place.address} ${place.category}`).includes(
        term,
      ) &&
      features.every((feature) => place.declaredFeatures.includes(feature)),
  );
}
