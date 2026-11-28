import { test } from "node:test";
import assert from "node:assert/strict";
import {
  filterPlaces,
  normalizeFeatures,
  validCoordinates,
} from "../src/utils/places.ts";
test("dados antigos permanecem consultáveis com os nomes padronizados", () => {
  assert.deepEqual(
    normalizeFeatures([
      "Libras",
      "Estacionamento",
      "Libras",
      null,
      "Inventado",
    ]),
    ["Atendimento em Libras", "Estacionamento reservado"],
  );
  assert.deepEqual(normalizeFeatures(undefined), []);
});
test("busca e filtros se combinam e aceitam acentos", () => {
  const places = [
    {
      name: "Café Central",
      address: "Teresina",
      category: "Cafeteria",
      declaredFeatures: ["Rampa de acesso", "Piso tátil"],
    },
    {
      name: "Outro Café",
      address: "Teresina",
      category: "Cafeteria",
      declaredFeatures: ["Rampa de acesso"],
    },
    {
      name: "Loja",
      address: "Parnaíba",
      category: "Loja",
      declaredFeatures: ["Piso tátil"],
    },
  ];
  assert.equal(
    filterPlaces(places, "cafe", ["Rampa de acesso", "Piso tátil"]).length,
    1,
  );
  assert.equal(filterPlaces(places, "PARNAIBA", []).length, 1);
  assert.equal(filterPlaces(places, "", []).length, 3);
  assert.equal(filterPlaces(places, "Loja", ["Rampa de acesso"]).length, 0);
});
test("coordenadas inválidas não são aceitas", () => {
  assert.equal(validCoordinates(-5.09, -42.8), true);
  for (const [lat, lon] of [
    [91, 0],
    [0, -181],
    [NaN, 0],
    [0, Infinity],
  ])
    assert.equal(validCoordinates(lat, lon), false);
});
