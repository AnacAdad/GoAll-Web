import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { User } from "firebase/auth";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../config/firebaseConfig";
import logoImg from "../assets/logo2.png";
export function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  async function logout() {
    try {
      await signOut(auth);
      setOpen(false);
      navigate("/");
    } catch {
      setError("Não foi possível sair. Tente novamente.");
    }
  }
  return (
    <header className="bg-slate-900 text-white">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <nav
        aria-label="Navegação principal"
        className="max-w-6xl mx-auto p-4 flex flex-wrap items-center justify-between gap-4"
      >
        <Link to="/" className="flex items-center gap-3 text-2xl font-bold">
          <img src={logoImg} alt="" className="w-10 h-10 rounded-full" />
          GoAll
        </Link>
        <button
          type="button"
          className="md:hidden border rounded-lg px-3 py-2"
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen(!open)}
        >
          {open ? "Fechar menu" : "Abrir menu"}
        </button>
        <div
          id="menu-principal"
          className={`${open ? "flex" : "hidden"} w-full flex-col gap-4 md:w-auto md:flex md:flex-row md:items-center`}
        >
          <Link to="/" onClick={() => setOpen(false)}>
            Explorar
          </Link>
          <Link to="/sobre" onClick={() => setOpen(false)}>
            Sobre o projeto
          </Link>
          {user ? (
            <>
              <Link to="/meus-estabelecimentos" onClick={() => setOpen(false)}>
                Meus estabelecimentos
              </Link>
              <Link to="/novo" onClick={() => setOpen(false)}>
                Cadastrar estabelecimento
              </Link>
              <button type="button" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <Link to="/login">Área do responsável</Link>
          )}
        </div>
      </nav>
      {error && (
        <p role="alert" className="max-w-6xl mx-auto p-4">
          {error}
        </p>
      )}
    </header>
  );
}
