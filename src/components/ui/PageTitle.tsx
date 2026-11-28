import { routes } from '@/lib/routes';

interface Props {
  title: string;
  /** Passos entre "Início" e a página atual. Sem a propriedade, não há trilha. */
  trail?: Array<{ label: string; href: string }>;
}

/** Título simples, com trilha de navegação opcional. */
export function PageTitle({ title, trail }: Props) {
  return (
    <div class="container page-title">
      <h1>{title}</h1>
      {trail && (
        <nav class="breadcrumbs" aria-label="Trilha">
          {[{ label: 'Início', href: routes.home() }, ...trail].map((step) => (
            <span key={step.href}>
              <a href={step.href}>{step.label}</a>
              <span class="sep">»</span>
            </span>
          ))}
          <span>{title}</span>
        </nav>
      )}
    </div>
  );
}
