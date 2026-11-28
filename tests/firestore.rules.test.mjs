import { after, before, beforeEach, test } from "node:test";
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  deleteDoc,
  GeoPoint,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
let env;
const data = (uid = "owner") => ({
  name: "Café de teste",
  address: "Teresina, PI",
  category: "Cafeteria",
  location: new GeoPoint(-5.09, -42.8),
  declaredFeatures: ["Rampa de acesso"],
  declarationAccepted: true,
  createdBy: uid,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});
const ref = (uid, id = "cafe") =>
  doc(
    uid
      ? env.authenticatedContext(uid).firestore()
      : env.unauthenticatedContext().firestore(),
    "places",
    id,
  );
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-goall",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "places", "cafe"), data());
  });
});
after(async () => {
  await env.cleanup();
});
test("consulta e listagem públicas sem autenticação", async () => {
  await assertSucceeds(getDoc(ref(null)));
  await assertSucceeds(
    getDocs(collection(env.unauthenticatedContext().firestore(), "places")),
  );
});
test("cadastro exige autenticação e autoria própria", async () => {
  await assertFails(setDoc(ref(null, "new"), data()));
  await assertFails(setDoc(ref("other", "new"), data("owner")));
  await assertSucceeds(setDoc(ref("owner", "new"), data("owner")));
});
test("somente o responsável altera o estabelecimento", async () => {
  const edit = { name: "Café atualizado", updatedAt: serverTimestamp() };
  await assertFails(updateDoc(ref(null), edit));
  await assertFails(updateDoc(ref("other"), edit));
  await assertSucceeds(updateDoc(ref("owner"), edit));
});
test("autoria e data de criação são imutáveis", async () => {
  await assertFails(
    updateDoc(ref("owner"), {
      createdBy: "other",
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(
    updateDoc(ref("owner"), {
      createdAt: Timestamp.fromMillis(0),
      updatedAt: serverTimestamp(),
    }),
  );
});
test("campos de avaliação e outros campos arbitrários são recusados", async () => {
  await assertFails(
    updateDoc(ref("owner"), { averageRating: 5, updatedAt: serverTimestamp() }),
  );
  await assertFails(setDoc(ref("owner", "new"), { ...data(), role: "admin" }));
});
test("declaração, recursos e data da atualização são validados", async () => {
  await assertFails(
    setDoc(ref("owner", "new"), { ...data(), declarationAccepted: false }),
  );
  await assertFails(
    setDoc(ref("owner", "new"), {
      ...data(),
      declaredFeatures: ["Certificado"],
    }),
  );
  await assertFails(
    updateDoc(ref("owner"), {
      name: "Alterado",
      updatedAt: Timestamp.fromMillis(0),
    }),
  );
  await assertFails(
    updateDoc(ref("owner"), { name: "", updatedAt: serverTimestamp() }),
  );
});
test("novo cadastro não sobrescreve registro de outro responsável", async () => {
  await assertFails(setDoc(ref("other"), data("other")));
});
test("responsável pode atualizar registros legados sem apagar os dados anteriores", async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "places", "legacy"), {
      name: "Legado",
      address: "Teresina",
      category: "Loja",
      location: new GeoPoint(-5, -42),
      verifiedFeatures: ["Libras"],
      averageRating: 4,
      createdBy: "owner",
      createdAt: Timestamp.fromMillis(1),
    });
  });
  await assertSucceeds(
    updateDoc(ref("owner", "legacy"), {
      declaredFeatures: ["Atendimento em Libras"],
      declarationAccepted: true,
      updatedAt: serverTimestamp(),
    }),
  );
});
test("painel consulta somente registros vinculados à conta", async () => {
  const db = env.authenticatedContext("owner").firestore();
  const result = await assertSucceeds(
    getDocs(query(collection(db, "places"), where("createdBy", "==", "owner"))),
  );
  if (result.size !== 1)
    throw new Error("Registro do responsável não encontrado");
});
test("exclusão, comentários, avaliações e favoritos permanecem fora do escopo", async () => {
  await assertFails(deleteDoc(ref("owner")));
  const db = env.authenticatedContext("owner").firestore();
  await assertFails(setDoc(doc(db, "reviews", "new"), { rating: 5 }));
  await assertFails(setDoc(doc(db, "users", "owner"), { favorites: ["cafe"] }));
});
