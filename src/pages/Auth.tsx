import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../config/firebaseConfig";
import { Navbar } from "../components/Navbar";
export function Auth() {
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        setMessage(
          "Se houver uma conta para este e-mail, você receberá instruções para recuperar a senha.",
        );
        return;
      }
      if (mode === "login")
        await signInWithEmailAndPassword(auth, email.trim(), password);
      else {
        if (!name.trim()) throw new Error("Informe seu nome.");
        const result = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await updateProfile(result.user, { displayName: name.trim() });
      }
      const from: unknown = location.state?.from;
      navigate(
        typeof from === "string" &&
          from.startsWith("/") &&
          !from.startsWith("//")
          ? from
          : "/meus-estabelecimentos",
        { replace: true },
      );
    } catch (err) {
      const messages: Record<string, string> = {
        "auth/invalid-credential": "E-mail ou senha incorretos.",
        "auth/email-already-in-use": "Este e-mail já está cadastrado.",
        "auth/weak-password": "Use uma senha com pelo menos seis caracteres.",
        "auth/invalid-email": "Informe um e-mail válido.",
        "auth/too-many-requests":
          "Muitas tentativas. Aguarde e tente novamente.",
      };
      setError(
        err instanceof FirebaseError
          ? messages[err.code] || "Não foi possível concluir. Tente novamente."
          : err instanceof Error
            ? err.message
            : "Não foi possível concluir.",
      );
    } finally {
      setBusy(false);
    }
  }
  function switchMode(next: typeof mode) {
    setMode(next);
    setError("");
    setMessage("");
    setPassword("");
  }
  return (
    <>
      <Navbar />
      <main
        id="conteudo"
        tabIndex={-1}
        className="max-w-lg mx-auto p-6 space-y-6"
      >
        <h1 className="text-3xl font-bold">
          {mode === "login"
            ? "Área do responsável"
            : mode === "register"
              ? "Criar conta do responsável"
              : "Recuperar senha"}
        </h1>
        <p>
          Utilize sua conta para cadastrar e atualizar os estabelecimentos pelos
          quais você é responsável. A consulta pública não exige login.
        </p>
        <form className="panel space-y-5" onSubmit={submit} aria-busy={busy}>
          <fieldset disabled={busy} className="space-y-5">
            <legend className="sr-only">Dados de acesso</legend>
            {mode === "register" && (
              <div>
                <label htmlFor="name" className="block mb-2">
                  Nome completo
                </label>
                <input
                  className="field"
                  id="name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block mb-2">
                E-mail
              </label>
              <input
                className="field"
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {mode !== "reset" && (
              <div>
                <label htmlFor="password" className="block mb-2">
                  Senha
                </label>
                <input
                  className="field"
                  id="password"
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={6}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}
            <button className="action" type="submit">
              {mode === "login"
                ? "Entrar"
                : mode === "register"
                  ? "Criar conta"
                  : "Enviar instruções"}
            </button>
          </fieldset>
          {busy && <p role="status">Aguarde…</p>}
          {error && (
            <p role="alert" className="text-red-800">
              {error}
            </p>
          )}
          {message && <p role="status">{message}</p>}
        </form>
        <div className="flex flex-col items-start gap-4">
          <button
            disabled={busy}
            className="text-indigo-800 underline"
            onClick={() => switchMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login"
              ? "Criar conta do responsável"
              : "Voltar ao login"}
          </button>
          {mode === "login" && (
            <button
              disabled={busy}
              className="text-indigo-800 underline"
              onClick={() => switchMode("reset")}
            >
              Esqueci minha senha
            </button>
          )}
          <Link className="text-indigo-800 underline" to="/">
            Continuar na consulta pública
          </Link>
        </div>
      </main>
    </>
  );
}
