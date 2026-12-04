import { Button } from "../components/Button";
import { PageHeader } from "../components/PageHeader";

export function NotFoundPage() {
  return (
    <section className="surface">
      <PageHeader
        description="O endereço informado não corresponde a uma tela disponível."
        title="Página não encontrada"
      />
      <Button to="/suites">Ir para suites</Button>
    </section>
  );
}
