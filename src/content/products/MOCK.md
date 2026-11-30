# Produtos de demonstração (mock)

Para visualizar a loja com variedade de itens enquanto o catálogo real não vem do back-end,
há **47 produtos fictícios**: nomes inspirados na coleção Verão 27, preços aleatórios e fotos
reaproveitadas ou provisórias. Eles **não são produtos à venda**.

Como reconhecer:

- `sku` começa com `MOCK-` e o `id` vai de 9001 a 9047 (variações a partir de 90001);
- a descrição longa termina com "Produto de demonstração";
- as imagens provisórias ficam em `src/assets/images/products/mock/`;
- 18 mocks usam fotos capturadas de stories e reels do @brasileiricepraia, em
  `src/assets/images/products/instagram/` (baixa resolução, só para visualizar; trocar pelas
  fotos originais da loja).

Categoria criada para eles: `acessorios` (em `src/content/categories.json`).

## Como remover

Quando o catálogo vier do banco, apague os JSON com `sku` `MOCK-…` e a pasta de imagens:

```powershell
Get-ChildItem src/content/products/*.json | Where-Object { (Get-Content $_ -Raw) -match '"sku": "MOCK-' } | Remove-Item
Remove-Item -Recurse src/assets/images/products/mock, src/assets/images/products/instagram
```

Este arquivo pode ser apagado junto.
