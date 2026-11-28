# Brasileirice — loja virtual

Front-end da loja **Brasileirice** (moda praia), feito com [Astro](https://astro.build),
[Preact](https://preactjs.com) e TypeScript. O build gera um site estático.

## Requisitos

Node.js 24 (mínimo 22.23.4).

## Comandos

| Comando             | O que faz                                                  |
| ------------------- | ---------------------------------------------------------- |
| `npm install`       | Instala as dependências                                    |
| `npm run dev`       | Servidor de desenvolvimento em <http://localhost:4321>     |
| `npm run build`     | Gera o site em `dist/`                                     |
| `npm run preview`   | Serve o conteúdo de `dist/`                                |
| `npm test`          | Testes das regras de negócio e dos serviços                |
| `npm run lint`      | ESLint                                                     |
| `npm run typecheck` | Verificação de tipos (inclui arquivos `.astro`)            |
| `npm run format`    | Formata o código com Prettier                              |
| `npm run check`     | Tudo o que a CI roda: formato, lint, tipos, testes e build |

## Estrutura

```
src/
  pages/        Rotas (uma URL por produto e por categoria)
  layouts/      Esqueleto HTML comum
  components/   Componentes .astro (estáticos) e .tsx (interativos)
  domain/       Regras de negócio puras: catálogo, carrinho, frete, checkout, pedido
  services/     Acesso a dados, atrás de contratos (aqui entra o back-end)
  stores/       Estado compartilhado entre componentes
  server/       Leitura do catálogo e imagens durante o build
  content/      Produtos, categorias e políticas
  config/       Dados da loja, frete e destaques da home
  assets/       Imagens (otimizadas no build)
  styles/       CSS por componente e por página
  lib/          Utilidades
tests/          Testes (Vitest)
```

As decisões de arquitetura e o que o back-end precisa entregar estão em
[docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Editando o conteúdo

- **Produto:** um arquivo em `src/content/products/`. O nome do arquivo vira a URL
  (`top-rafa-gerbera.json` → `/produto/top-rafa-gerbera/`). Uma variação com preço `0`
  aparece riscada.
- **Categorias:** `src/content/categories.json`.
- **Políticas:** arquivos Markdown em `src/content/policies/`.
- **Contatos, endereço e redes sociais:** `src/config/store.ts`.
- **Banners e "Novidades":** `src/config/home.ts`.

Dados inválidos (categoria inexistente, campo faltando, variação incoerente) interrompem o
build com uma mensagem explicando o problema.

## Publicação

Publique a pasta `dist/` em qualquer hospedagem estática. Variáveis opcionais no build:

| Variável    | Para quê                                                               |
| ----------- | ---------------------------------------------------------------------- |
| `SITE_URL`  | Domínio público; habilita URL canônica, imagens absolutas e sitemap    |
| `BASE_PATH` | Subpasta, quando o site não fica na raiz (ex.: `/brasileirice-store/`) |

## Limitações atuais (dependem do back-end)

| Recurso               | Situação                                                      |
| --------------------- | ------------------------------------------------------------- |
| Carrinho              | Salvo no navegador (só referências; o preço vem do catálogo)  |
| Frete                 | Tabela estimada por região do CEP; endereço via ViaCEP        |
| Pagamento             | Pedido enviado ao WhatsApp da loja; nenhum cartão é coletado  |
| Cupons                | Nenhum cadastrado: todo código é recusado                     |
| Login e cadastro      | **Demonstração: qualquer senha é aceita.** Não é autenticação |
| Pedidos e avaliações  | Salvos só no navegador do visitante                           |
| Formulário de contato | Abre o WhatsApp com a mensagem pronta                         |
