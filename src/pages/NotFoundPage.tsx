import { Button } from "../components/Button";
import { PageHeader } from "../components/PageHeader";

export function NotFoundPage() {
  return (
    <section className="rounded-2xl border border-white/8 bg-slate-900/70 p-6 shadow-2xl shadow-black/10 sm:p-10">
      <PageHeader
        description="O endereço informado não corresponde a uma tela disponível."
        eyebrow="Erro 404"
        title="Página não encontrada"
      />
      <Button to="/suites">Ir para suites</Button>
    </section>
  );
}
