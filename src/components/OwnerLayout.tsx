import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "./Navbar";
import { ExploreIcon } from "./ExploreIcon";
import "./owner.css";
export function OwnerLayout({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="owner-page">
      <Navbar />
      <main id="conteudo" tabIndex={-1}>
        <section className="owner-hero">
          <div className="owner-container">
            <nav className="owner-breadcrumb" aria-label="Caminho da página">
              <Link to="/">GoAll</Link>
              <span aria-hidden="true">/</span>
              <Link to="/meus-estabelecimentos">Área do responsável</Link>
            </nav>
            <div className="owner-hero-row">
              <div>
                <p className="owner-eyebrow">INFORMAÇÃO QUE ACOLHE</p>
                <h1>{title}</h1>
                <p className="owner-description">{description}</p>
              </div>
              {action}
            </div>
          </div>
        </section>
        <div className="owner-container owner-content">
          {children}
          <footer className="owner-footer">
            <span>GoAll.</span>
            <p>Informação para escolher. Autonomia para ir.</p>
            <Link to="/">
              Voltar à consulta pública
              <ExploreIcon name="arrow" />
            </Link>
          </footer>
        </div>
      </main>
    </div>
  );
}
