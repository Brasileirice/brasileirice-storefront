# Brasileirice — site estático

Réplica do site WordPress/WooCommerce **brasileirice.com.br** feita só com **HTML, CSS e JavaScript** (sem framework, sem build).

## Como rodar

Qualquer servidor estático serve. Exemplo com Python:

```powershell
python -m http.server 5510
```

Depois abra <http://localhost:5510>. Também funciona direto no GitHub Pages, Netlify, Vercel etc.

## Estrutura

```
index.html                 Home (carrossel, Novidades, Acessórios, Resortwear)
loja.html                  Loja: ?categoria=tops  ?s=busca  ?orderby=price  ?pagina=2
produto.html               Produto: ?p=slug-do-produto (aceita ?tamanho=m para pré-selecionar)
carrinho.html              Carrinho completo com cupom e cálculo de frete
checkout.html              Finalização do pedido (envia o pedido pelo WhatsApp)
minha-conta.html           Login / cadastro / painel com pedidos
sobre.html, contato.html   Páginas institucionais
entrega-e-frete.html, pagamento.html, seguranca.html,
trocas-e-devolucoes.html, direito-de-arrependimento.html   Políticas

css/style.css              Todo o visual (cores, fontes e medidas copiadas do original)
js/data.js                 Produtos, variações, estoque, categorias e textos das políticas
js/app.js                  Cabeçalho, rodapé, carrinho lateral, busca, frete, botões flutuantes
js/pages.js                Lógica de cada página
assets/img/                Imagens baixadas do site original
```

Cabeçalho e rodapé são montados por `js/app.js`, então editar o menu ou o rodapé ali muda todas as páginas.

## Editando produtos

Tudo fica em `js/data.js` (`window.BR_DATA.products`). Cada produto tem `name`, `price`, `categories`,
`images` (`full` = foto grande, `thumb` = 300×420), `attributes` (Tamanho, Cor) e `variations`
(uma por combinação, com `price`, `in_stock` e `stock`). Uma variação com preço `0` aparece riscada,
igual ao comportamento do WooCommerce.

A lista **Novidades** da home é `BR_DATA.novidades` (slugs dos produtos).

## O que é diferente do WordPress (por não haver servidor)

| Recurso | No original | Nesta versão |
|---|---|---|
| Carrinho | Sessão do WooCommerce | `localStorage` do navegador |
| Frete | Correios/Jadlog em tempo real | Tabela estimada por região do CEP em `js/app.js` (`STORE.shipping`), com valores-base medidos no original; o endereço é buscado no ViaCEP |
| Pagamento | Mercado Pago (cartão, Pix) | O pedido é montado e enviado para o WhatsApp da loja, onde o pagamento é combinado. Nenhum dado de cartão é coletado |
| Cupons | WooCommerce | Qualquer código retorna "cupom não existe" (não há cupons cadastrados no original) |
| Minha conta / avaliações | Banco de dados | Salvos só no navegador do visitante |
| Formulário de contato | SureForms (e-mail) | Abre o WhatsApp com a mensagem pronta |

Para ter pagamento online de verdade, o próximo passo é integrar um checkout hospedado
(link de pagamento do Mercado Pago, por exemplo) no envio do formulário em `js/pages.js` → `initCheckout`.
