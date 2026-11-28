import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  runTransaction,
  GeoPoint,
  deleteField,
  serverTimestamp,
} from "firebase/firestore";
import type { DocumentSnapshot } from "firebase/firestore";
import { auth, db } from "../config/firebaseConfig";
import type { Place } from "../types";
import { normalizeFeatures, validCoordinates } from "../utils/places";

function readPlace(snapshot: DocumentSnapshot): Place {
  const data = snapshot.data()!;
  return {
    id: snapshot.id,
    name: data.name || "",
    address: data.address || "",
    category: data.category || "",
    location: data.location,
    declaredFeatures: normalizeFeatures(
      data.declaredFeatures ?? data.verifiedFeatures,
    ),
    createdBy: data.createdBy,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    declarationAccepted: data.declarationAccepted === true,
    osmType: data.osmType,
    osmId: data.osmId ? String(data.osmId) : undefined,
  };
}
export async function getPlaces(): Promise<Place[]> {
  const result = await getDocs(collection(db, "places"));
  return result.docs.map(readPlace);
}
export async function getPlace(id: string): Promise<Place | null> {
  const result = await getDoc(doc(db, "places", id));
  return result.exists() ? readPlace(result) : null;
}
export async function getMyPlaces(): Promise<Place[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Entre na sua conta para continuar.");
  const result = await getDocs(
    query(collection(db, "places"), where("createdBy", "==", uid)),
  );
  return result.docs.map(readPlace);
}
export interface PlaceInput {
  name: string;
  address: string;
  category: string;
  latitude: number;
  longitude: number;
  declaredFeatures: string[];
  declarationAccepted: boolean;
  osmType?: string;
  osmId?: string;
}
export async function savePlace(
  input: PlaceInput,
  id?: string,
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Entre na sua conta para continuar.");
  if (!input.declarationAccepted)
    throw new Error("Confirme sua responsabilidade pelas informações.");
  if (!input.name.trim() || !input.address.trim() || !input.category.trim())
    throw new Error("Preencha nome, categoria e endereço.");
  if (!validCoordinates(input.latitude, input.longitude))
    throw new Error("Coordenadas inválidas.");
  const data = {
    name: input.name.trim(),
    address: input.address.trim(),
    category: input.category.trim(),
    location: new GeoPoint(input.latitude, input.longitude),
    declaredFeatures: normalizeFeatures(input.declaredFeatures),
    declarationAccepted: true,
    updatedAt: serverTimestamp(),
    ...(input.osmType && input.osmId
      ? { osmType: input.osmType, osmId: input.osmId }
      : {}),
  };
  if (id) {
    const existing = await getPlace(id);
    if (!existing || existing.createdBy !== uid)
      throw new Error("Você só pode editar seus próprios estabelecimentos.");
    await updateDoc(doc(db, "places", id), {
      ...data,
      ...(!input.osmType || !input.osmId
        ? { osmType: deleteField(), osmId: deleteField() }
        : {}),
    });
    return id;
  }
  const places = await getPlaces();
  if (
    places.some(
      (place) =>
        place.name.trim().toLocaleLowerCase() ===
          data.name.toLocaleLowerCase() &&
        Math.abs(place.location.latitude - input.latitude) < 0.0001 &&
        Math.abs(place.location.longitude - input.longitude) < 0.0001,
    )
  ) {
    throw new Error("Este estabelecimento já está cadastrado.");
  }
  const ref =
    input.osmType && input.osmId
      ? doc(db, "places", `osm_${input.osmType}_${input.osmId}`)
      : doc(collection(db, "places"));
  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(ref);
    if (existing.exists())
      throw new Error("Este estabelecimento já está cadastrado.");
    transaction.set(ref, {
      ...data,
      createdBy: uid,
      createdAt: serverTimestamp(),
    });
  });
  return ref.id;
}
