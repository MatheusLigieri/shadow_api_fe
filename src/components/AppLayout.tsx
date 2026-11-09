import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <header className="border-b border-white/8">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-5 py-5 sm:px-8">
          <NavLink
            aria-label="Shadow API — início"
            className="group flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
            to="/suites"
          >
            <span className="grid size-9 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-sm font-bold text-cyan-200">
              S
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-wide text-slate-100">
                Shadow API
              </span>
              <span className="block text-xs text-slate-400">
                Comparação de respostas
              </span>
            </span>
          </NavLink>

          <nav aria-label="Navegação principal">
            <NavLink
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                  isActive
                    ? "bg-white/8 text-cyan-200"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`
              }
              to="/suites"
            >
              Suites
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-6xl px-5 pb-8 text-xs text-slate-400 sm:px-8">
        Compare o comportamento das suas APIs, step a step.
      </footer>
    </div>
  );
}
