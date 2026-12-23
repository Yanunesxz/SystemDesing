# Instruções para IA — repositório SystemDesing

Este repositório **é o padrão** da CPDTech — Sistemas & Consultoria. Todos os outros sistemas seguem o que está aqui: mudar algo aqui muda a regra para tudo.

## Ao editar este repositório

- Escreva tudo em português do Brasil, direto, com exemplos reais de sistemas de empresa: CRM, representantes de vendas, produção e e-commerce (Mercado Livre, Shopee, loja virtual, WhatsApp).
- Regra que vale para qualquer sistema vai em `docs/00` a `docs/10`. Regra de um tipo de negócio vai em `docs/dominios/`.
- Aprendizado vindo de sistema de cliente entra **genérico**: nunca nome do cliente, de pessoas, números, preços, prazos internos ou regras comerciais dele.
- Toda mudança de regra:
  1. Atualiza o documento em `docs/`.
  2. Atualiza `PADRAO-CPDTECH.md` (ver abaixo).
  3. Entra no `CHANGELOG.md` com a versão correta (PATCH / MINOR / MAJOR — ver `README.md`).
  4. Se for decisão importante (muda formato de dado, stack, visual ou obriga sistemas a mudar), cria um registro em `decisoes/` a partir de `decisoes/0000-template.md`.
- **`PADRAO-CPDTECH.md` é o documento que vai para as IAs.** Toda regra nova ou alterada em `docs/` ou `ui/` também entra lá, no mesmo commit:
  - mudou cor, fonte, ícone ou medida → atualize as seções 2, 3, 4 e 6;
  - componente novo → linha na tabela de componentes da seção 5 e card na vitrine;
  - mudou `ui/tailwind.css` → substitua o bloco `@theme` da seção 5 (precisa ficar idêntico ao arquivo);
  - mudou o movimento (tokens de duração e curva, um dos detalhes ou `ui/movimento.js`) → "Movimento" na seção 5, a linha de movimento da seção 6 e `docs/02-visual.md`;
  - mudou o login (`.yn-login`, `ui/exemplos/entrar.html`) → "Login" na seção 5, `docs/02`, "Login e sessão" em `docs/06` e a tela de senha do `middleware.js`, que repete as medidas porque abre sem carregar o padrão;
  - domínio novo em `docs/dominios/` → link na seção 0 e no README;
  - mudou o acabamento (`docs/10`) → "Não parecer gerado" na seção 7, a regra 19 na seção 11 e a seção "Acabamento" da vitrine;
  - o CSS inteiro **não** entra mais no documento (saiu na v0.10.0): a IA precisa das classes e da marcação, que estão na seção 5;
  - mudou o processo (`docs/00`) → seção 0 e `templates/PROMPT-NOVO-PROJETO.md`; mudou leis de UX (`docs/08`) → seção 7; mudou comunicação (`docs/09`) → seção 8;
  - mudou a versão → atualize o número no topo, em todos os links (com o `integrity` novo) e no Anexo.
- Mudou `ui/tokens.css` ou `ui/componentes.css`? Confira a vitrine (`index.html` na raiz) e as telas de `ui/exemplos/` nos temas claro e escuro, com o tema padrão, com uma cor de cliente e com uma da lista, em 360px, 375px, 1280px e 1920px. Rode a regra 19 nas telas de exemplo: todas passam com 0 sinal. Componente novo entra também na vitrine, num card com exemplo funcionando, e precisa funcionar nos dois temas e no celular.
- Mudou `ui/tokens.css`, `ui/componentes.css`, `ui/diagnostico.js` ou `ui/movimento.js` (até um comentário)? O `integrity` de todos os links desse arquivo muda. Gere com `openssl dgst -sha384 -binary ui/ARQUIVO | openssl base64 -A`, escreva `sha384-<resultado>` em todo lugar e deixe o workflow `.github/workflows/conferir.yml` confirmar. Tag publicada nunca é movida: errou, publique a próxima versão.
- Mudou uma regra de `docs/07` ou o `ui/diagnostico.js`? Os dois andam juntos: regra nova ou alterada muda o teste, a seção 11 do `PADRAO-CPDTECH.md` e a tabela "Quais regras valem para cada tipo". Rode a aba em `ui/exemplos/diagnostico.html` nos dois perfis: a loja de exemplo tem que continuar acusando os erros de propósito e o sistema interno não pode acusar nada falso.
- Visual: só Manrope, sem itálico, só preto/branco/cinza + cores de status. Cor do cliente só em `--color-brand`.
- Cor da lista (`data-accent`, em `ui/tokens.css`): cor nova só com texto acima de 7:1 nos dois temas e longe das quatro de status. Mudou a lista? Atualize as tabelas da seção 3 do `PADRAO-CPDTECH.md` e de `docs/02`, os cartões da vitrine e os exemplos. Peça nova que mostra "faça isto" ou "é aqui" lê `--color-brand` ou `--color-brand-mark`, nunca uma cor escrita.
- Vidro só no que flutua ([decisão 0017](decisoes/0017-aparencia-e-vidro.md)). O desfoque fica escrito num lugar só, no fim do `ui/componentes.css`, com o valor direto (o Safari 18 ignora variável ali) e na própria barra presa, nunca num filho dela (some no iOS 26). Mudou o preenchimento (`--glass-*`)? Meça o contraste com fundo preto e branco atrás, sem o desfoque.
- Um bloco cheio por tela (o botão principal). Estado é véu de tinta (`--color-hover`, `--color-selected`, `--color-pressed`), status é sinal e palavra, rótulo é em caixa normal. Altura de botão, campo e linha só dos tokens `--control-*` e `--row-height`.
- `:has()` só escreve na própria peça: `.yn-x:has(...) { --yn-y: none; }`, e o filho lê a variável. Regra que mira o filho comum (`.yn-x:has(...) > .yn-btn`, `tr`, `*`) faz qualquer clique recalcular a página inteira: num rascunho da v0.10.0, marcar uma linha entre mil levava 352 ms; sem isso, 56. O `conferir.yml` barra.
- Nenhuma classe ou token existente é renomeado ou removido sem versão MAJOR: 8 sistemas dependem deles.
- Movimento: nada passa de 400 ms (`--duration-slow`), duração e curva só dos tokens, o que se usa toda hora (menu, busca, abas) não anima e tudo funciona com "reduzir movimento" e `data-motion="off"`. Detalhe novo entra na seção Movimento da vitrine, num card com o exemplo funcionando.
- Nunca apague um `TODO(definir)` sem colocar a decisão no lugar.
- Informações sobre APIs de terceiros (Mercado Livre, Shopee, Meta/WhatsApp) mudam: quando citar limites ou prazos, indique que devem ser conferidos na documentação oficial.

## Nunca colocar aqui

Repositório público: nada de tokens, senhas, preços, margens, propostas, contratos ou dados de clientes.
