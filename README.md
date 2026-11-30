# Brasileirice — loja virtual

[![CI](https://github.com/Brasileirice/brasileirice-storefront/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Brasileirice/brasileirice-storefront/actions/workflows/ci.yml)
![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![Preact](https://img.shields.io/badge/Preact-11-673AB8?logo=preact&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-green)](LICENSE)

Front-end da **Brasileirice**, loja de moda praia e resortwear. O site é gerado como HTML
estático, com JavaScript apenas nas partes interativas, e está preparado para receber um
back-end sem reescrever a interface.

| Página inicial                                                          | Página de produto                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Página inicial com banner e seção de novidades](docs/images/home.jpg) | ![Página de produto com foto, preço e tamanhos](docs/images/produto.jpg) |

[Funcionalidades](#funcionalidades) · [Tecnologias](#tecnologias) ·
[Começando](#começando) · [Arquitetura](#arquitetura) ·
[Editando o conteúdo](#editando-o-conteúdo) · [Publicação](#publicação) ·
[Limitações](#limitações-atuais)

## Funcionalidades

- **Catálogo:** uma URL por produto e por categoria, com ordenação e paginação.
- **Busca:** por nome, categoria ou SKU, sem diferenciar acentos nem maiúsculas.
- **Produto:** galeria com zoom e tela cheia, escolha de variação, avaliações e dados
  estruturados para buscadores.
- **Carrinho:** painel lateral e página própria, com cálculo de frete por CEP.
- **Checkout:** formulário validado, endereço preenchido pelo CEP e pedido enviado ao
  WhatsApp da loja.
- **Páginas de apoio:** minha conta (demonstração), sobre, contato, políticas e 404.

Parte desses recursos ainda é local ou simulada. Veja as
[limitações atuais](#limitações-atuais).

## Tecnologias

| Área      | Ferramenta                                                   |
| --------- | ------------------------------------------------------------ |
| Site      | [Astro](https://astro.build)                                 |
| Interface | [Preact](https://preactjs.com) em ilhas interativas          |
| Estado    | [Nano Stores](https://github.com/nanostores/nanostores)      |
| Linguagem | [TypeScript](https://www.typescriptlang.org) no modo estrito |
| Estilos   | CSS puro, separado por componente e por página               |
| Testes    | [Vitest](https://vitest.dev)                                 |
| Qualidade | ESLint, Prettier e GitHub Actions                            |

## Começando

É preciso ter o Node.js 24 (mínimo 22.23.4).

```bash
git clone https://github.com/Brasileirice/brasileirice-storefront.git
cd brasileirice-storefront
npm install
npm run dev
```

O site abre em <http://localhost:4321>.

| Comando              | O que faz                                                  |
| -------------------- | ---------------------------------------------------------- |
| `npm run dev`        | Servidor de desenvolvimento                                |
| `npm run build`      | Gera o site em `dist/`                                     |
| `npm run preview`    | Serve o conteúdo de `dist/`                                |
| `npm test`           | Testes das regras de negócio e dos serviços                |
| `npm run test:watch` | Testes a cada alteração                                    |
| `npm run lint`       | ESLint                                                     |
| `npm run typecheck`  | Verificação de tipos (inclui arquivos `.astro`)            |
| `npm run format`     | Formata o código com Prettier                              |
| `npm run check`      | Tudo o que a CI roda: formato, lint, tipos, testes e build |

## Arquitetura

```mermaid
flowchart LR
  pages["pages / layouts"] --> components --> stores --> services --> external["navegador ou API"]
  pages & components & stores & services --> domain["domain (regras puras)"]
```

A camada `domain` concentra as regras de negócio e não conhece interface, rede nem
armazenamento; o ESLint garante isso. Os componentes acessam dados por contratos
assíncronos, e a implementação de cada um é escolhida em
[`src/services/index.ts`](src/services/index.ts): é ali que o back-end entra.

```
src/
  pages/        Rotas
  layouts/      Esqueleto HTML comum
  components/   Componentes .astro (estáticos) e .tsx (interativos)
  domain/       Regras de negócio puras: catálogo, carrinho, frete, checkout, pedido
  services/     Acesso a dados, atrás de contratos
  stores/       Estado compartilhado entre componentes
  server/       Leitura do catálogo e imagens durante o build
  content/      Produtos, categorias e políticas
  config/       Dados da loja, frete e destaques da home
  styles/       CSS por componente e por página
  assets/       Imagens (otimizadas no build)
  lib/          Utilidades
tests/          Testes (Vitest)
```

As decisões de arquitetura e o que o back-end precisa entregar estão em
[docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Editando o conteúdo

| O que mudar                        | Onde                                |
| ---------------------------------- | ----------------------------------- |
| Produtos                           | `src/content/products/`, um por vez |
| Categorias e itens do menu         | `src/content/categories.json`       |
| Políticas (Markdown)               | `src/content/policies/`             |
| Contatos, endereço e redes sociais | `src/config/store.ts`               |
| Banners e "Novidades"              | `src/config/home.ts`                |
| Tabela de frete                    | `src/config/shipping.ts`            |

Cada produto é um arquivo JSON, e o nome do arquivo vira a URL
(`top-rafa-gerbera.json` → `/produto/top-rafa-gerbera/`). Uma variação com preço `0`
aparece riscada.

Dados inválidos (categoria inexistente, campo faltando, variação incoerente) interrompem o
build com uma mensagem explicando o problema.

## Publicação

Rode `npm run build` e publique a pasta `dist/` em qualquer hospedagem estática. Variáveis
opcionais do build:

| Variável    | Para quê                                                                    |
| ----------- | --------------------------------------------------------------------------- |
| `SITE_URL`  | Domínio público; habilita URL canônica, imagens absolutas e sitemap         |
| `BASE_PATH` | Subpasta, quando o site não fica na raiz (ex.: `/brasileirice-storefront/`) |

Cada push na `main` publica o site no GitHub Pages
(`.github/workflows/pages.yml`), que preenche as duas variáveis sozinho.

## Limitações atuais

Dependem do back-end, que ainda não existe.

| Recurso               | Situação                                                      |
| --------------------- | ------------------------------------------------------------- |
| Carrinho              | Salvo no navegador (só referências; o preço vem do catálogo)  |
| Frete                 | Tabela estimada por região do CEP; endereço via ViaCEP        |
| Pagamento             | Pedido enviado ao WhatsApp da loja; nenhum cartão é coletado  |
| Cupons                | Nenhum cadastrado: todo código é recusado                     |
| Login e cadastro      | **Demonstração: qualquer senha é aceita.** Não é autenticação |
| Pedidos e avaliações  | Salvos só no navegador do visitante                           |
| Ordenação             | Popularidade e avaliação ordenam por mais recente             |
| Formulário de contato | Abre o WhatsApp com a mensagem pronta                         |

## Contribuindo

1. Faça a alteração e rode `npm run check`.
2. Separe os commits por assunto, com mensagens em inglês no padrão
   `feat:`, `fix:`, `docs:`, `ci:` ou `chore:`.

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
