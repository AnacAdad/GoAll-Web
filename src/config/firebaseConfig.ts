import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDHcJO7_0ngx_33TQ_5fIoB5_JJyPVXsko",
  authDomain: "goall-30777.firebaseapp.com",
  projectId: "goall-30777",
  storageBucket: "goall-30777.firebasestorage.app",
  messagingSenderId: "549195954867",
  appId: "1:549195954867:web:6d60b4ef23398e63c34ec6",
  measurementId: "G-KJK46CL23G",
};

const useEmulators = import.meta.env.VITE_USE_EMULATORS === "true";
const app = initializeApp(
  useEmulators
    ? { apiKey: "demo-key", authDomain: "localhost", projectId: "demo-goall" }
    : firebaseConfig,
);

export const auth = getAuth(app);
export const db = getFirestore(app);
if (useEmulators) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099");
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
