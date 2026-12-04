import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { SkipLink } from "flyer-react";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <SkipLink href="#conteudo">Pular para o conteúdo</SkipLink>
      <header className="app-header">
        <div className="app-header__inner app-container">
          <Link aria-label="Shadow API — início" className="app-brand" to="/suites">
            <span aria-hidden="true" className="app-brand__mark">
              S
            </span>
            <span className="app-brand__text">
              <span className="app-brand__name">Shadow API</span>
              <span className="app-brand__tagline">Comparação de respostas</span>
            </span>
          </Link>

          <nav aria-label="Navegação principal">
            <NavLink className="topbar__link" to="/suites">
              Suites
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="app-main app-container" id="conteudo" tabIndex={-1}>
        {children}
      </main>

      <footer className="footer">
        <div className="footer__inner app-container">
          <span>Compare o comportamento das suas APIs, step a step.</span>
        </div>
      </footer>
    </>
  );
}
