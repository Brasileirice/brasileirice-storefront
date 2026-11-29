import type { ComponentChildren } from 'preact';

/** Cabeçalho comum das seções: título, linha de apoio e ação opcional à direita. */
export function SectionHead({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ComponentChildren;
}) {
  return (
    <header class="account-head">
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action}
    </header>
  );
}
