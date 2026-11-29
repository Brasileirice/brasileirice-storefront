# Arquitetura do front-end

## Por que Astro + Preact

Uma loja precisa que os produtos existam no HTML (buscadores e primeira exibição rápida).
O Astro gera esse HTML no build e só envia JavaScript para as partes interativas
("ilhas"), escritas em Preact. O resultado continua sendo um site estático e **não impõe
nenhuma tecnologia ao back-end**.

## Camadas

```
pages / layouts ──► components ──► stores ──► services ──► (navegador ou API)
        │                │            │            │
        └────────────────┴────────────┴────────────┴──► domain  (regras puras)
```

| Camada       | Pode depender de               | Responsabilidade                    |
| ------------ | ------------------------------ | ----------------------------------- |
| `domain`     | `lib`                          | Regras de negócio, sem DOM nem rede |
| `services`   | `domain`, `lib`, `config`      | Ler e gravar dados                  |
| `stores`     | `services`, `domain`           | Estado compartilhado (nanostores)   |
| `components` | `stores`, `services`, `domain` | Interface                           |
| `server`     | `domain`, conteúdo             | Só roda no build                    |

O ESLint impede que `domain` importe interface ou serviços, ou use `window`, `document`,
`localStorage` e `fetch`.

## Componentes: `.astro` ou `.tsx`?

- `.astro`: conteúdo estático. Pequenos comportamentos (menu, carrossel, botões
  flutuantes) usam um `<script>` no próprio componente.
- `.tsx`: o que tem estado (carrinho, checkout, busca, escolha de variação).

Ilhas que dependem só de dados do navegador usam `client:only`; as que têm conteúdo útil
para buscadores são renderizadas no build e hidratadas depois.

## Ligando o back-end

Os componentes conhecem apenas as interfaces de
[`src/services/contracts.ts`](../src/services/contracts.ts). Todas são assíncronas. A
escolha da implementação acontece em um único arquivo,
[`src/services/index.ts`](../src/services/index.ts).

| Contrato          | Hoje                       | O que a API precisa oferecer                               |
| ----------------- | -------------------------- | ---------------------------------------------------------- |
| `CatalogService`  | `/api/catalog.json` gerado | Produtos e categorias (tipo `Catalog`)                     |
| `ShippingService` | Tabela local               | Cotação por CEP e quantidade de peças                      |
| `AddressService`  | ViaCEP                     | (pode continuar no ViaCEP)                                 |
| `OrderService`    | `localStorage`             | Criar, listar e consultar pedidos                          |
| `AuthService`     | Demonstração               | Login, cadastro, sessão, saída, troca de e-mail e de senha |
| `CustomerService` | `localStorage`             | Endereços e dados pessoais do cliente                      |
| `ReviewService`   | `localStorage`             | Listar e publicar avaliações                               |

Para o catálogo, há dois pontos de troca: `src/server/catalog.ts` (páginas geradas no
build) e `CatalogService` (carrinho e busca no navegador). Se preços e estoque passarem a
mudar com frequência, vale ligar a renderização sob demanda do Astro com um adaptador.

## O que o back-end não pode confiar

Tudo o que vem do navegador pode ser alterado. Ao criar um pedido, o servidor deve
receber apenas **ids de produto/variação e quantidades** e recalcular preço, estoque,
frete e desconto. Hoje `OrderDraft` leva os valores calculados no front porque o pedido é
apenas uma mensagem de WhatsApp, conferida por uma pessoa; ao ligar a API, troque esse
contrato.

A autenticação atual é só uma demonstração e precisa ser substituída antes de guardar
qualquer dado de cliente. Cookies de sessão `HttpOnly` são preferíveis a tokens no
`localStorage`.

## Dados no navegador

As chaves usam o prefixo `brasileirice:v1:` (`cart`, `shipping`, `orders`, `addresses`,
`user`, `reviews:<slug>`). Se um formato mudar de forma incompatível, troque a versão em
`src/services/storage.ts`. Dados do site anterior (prefixo `br_`) não são migrados.
