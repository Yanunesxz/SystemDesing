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
  - mudou o acabamento (`docs/10`) → "Acabamento: a matéria das peças" na seção 3, "Não parecer gerado" na seção 7, a regra 19 na seção 11 e a seção "Acabamento" da vitrine;
  - o CSS inteiro **não** entra mais no documento (saiu na v0.10.0): a IA precisa das classes e da marcação, que estão na seção 5;
  - mudou o processo (`docs/00`) → seção 0 e `templates/PROMPT-NOVO-PROJETO.md`; mudou leis de UX (`docs/08`) → seção 7; mudou comunicação (`docs/09`) → seção 8;
  - mudou a versão → atualize o número no topo, em todos os links (com o `integrity` novo) e no Anexo.
- Mudou `ui/tokens.css` ou `ui/componentes.css`? Confira a vitrine (`index.html` na raiz) e as telas de `ui/exemplos/` nos temas claro e escuro, com o tema padrão, com uma cor de cliente e com uma da lista, em 360px, 375px, 1280px e 1920px. Rode a regra 19 nas telas de exemplo: todas passam com 0 sinal. Componente novo entra também na vitrine, num card com exemplo funcionando, e precisa funcionar nos dois temas e no celular.
- Mudou qualquer arquivo de `ui/` (`tokens.css`, `componentes.css`, `movimento.js`, `cor.js`, `campos.js`, `midia.js`, `painel.js`, `som.js`, `diagnostico.js`)? Rode `bash ui/min/gerar.sh`, que refaz a versão leve de [`ui/min/`](ui/min/), a dos links. Mudou a leve, muda o `integrity` de todos os links dela: gere com `openssl dgst -sha384 -binary ui/min/ARQUIVO | openssl base64 -A` e escreva `sha384-<resultado>` em todo lugar. O workflow `.github/workflows/conferir.yml` confere os dois. Nunca edite `ui/min/` à mão. Tag publicada nunca é movida: errou, publique a próxima versão.
- Mudou uma regra de `docs/07` ou o `ui/diagnostico.js`? Os dois andam juntos: regra nova ou alterada muda o teste, a seção 11 do `PADRAO-CPDTECH.md` e a tabela "Quais regras valem para cada tipo". Rode a aba em `ui/exemplos/diagnostico.html` nos dois perfis: a loja de exemplo tem que continuar acusando os erros de propósito e o sistema interno não pode acusar nada falso.
- Visual: só Manrope, sem itálico, só preto/branco/cinza + cores de status. Cor do cliente só em `--color-brand`.
- **Base e extras** ([decisão 0019](decisoes/0019-base-e-extras.md)): o que serve para todo projeto é base e vem ligado; o resto é extra, vem desligado e entra na tabela da seção 0 do `PADRAO-CPDTECH.md` e de `docs/00` com o sinal que pede, quando fica de fora e como liga. Peça nova que não é para todos nasce como extra, com o arquivo dela em `docs/extras/`, e os exemplos de `ui/exemplos/` mostram a base: onde aparece um extra (a cor em Configurações, a meta e o ranking na Visão geral, as abas e o catálogo no app de rua), um comentário ali mesmo diz que é extra.
- **Peça de extra com script** ([decisão 0021](decisoes/0021-pecas-prontas-em-extras.md)) mora em `ui/campos.js`, `ui/midia.js` ou `ui/painel.js`, pendura em `window.YNPecas`, liga sozinha quando aparece na página e avisa por evento: quem grava é o sistema. A conta que não toca na página vem antes do `if (!doc) return`, para rodar no servidor. O desenho fica no `ui/componentes.css`. Arquivo novo entra também no `ui/min/gerar.sh`, no `conferir.yml`, no `templates/padrao.d.ts` e no `conferir-padrao.mjs`.
- Tirou um detalhe do `PADRAO-CPDTECH.md` para encurtar? Deixe o link dele na mesma linha. Sem o link, a IA gasta mais procurando o que foi cortado do que gastaria lendo.
- A cor é uma só nos dois temas, a do cliente e a da pessoa: nada de um tom para o claro e outro para o escuro. Quem se ajusta ao fundo é a marca fina (`--color-brand-mark`) e o contorno do botão. Cor pronta (`data-accent`, em `ui/tokens.css`): letra branca ou preta com 4,5:1 ou mais. Mudou a lista? Atualize a tabela de `docs/extras/cor-por-pessoa.md` (e a checagem do banco), o `movimento.js` (`VALE`), o `conferir-padrao.mjs`, os dois cartões da vitrine e o exemplo de Configurações. Peça nova que mostra "faça isto" ou "é aqui" lê `--color-brand` ou `--color-brand-mark`, nunca uma cor escrita. A cartela, a roda e a régua moram no `ui/cor.js`: mudou um tom (`BORDA`, `TONS`), meça a letra em todos os pontos, nos dois temas, parado, com o mouse em cima e apertado: 4,5:1 ou mais.
- Vidro é extra (`data-glass="on"`) e só no que flutua ([decisão 0017](decisoes/0017-aparencia-e-vidro.md)). Toda peça precisa ficar certa sem ele, que é o normal. O desfoque fica escrito num lugar só, no fim do `ui/componentes.css`, com o valor direto (o Safari 18 ignora variável ali) e na própria barra presa, nunca num filho dela (some no iOS 26). Mudou o preenchimento (`--glass-*`)? Meça o contraste com fundo preto e branco atrás, sem o desfoque.
- Acabamento ([decisão 0020](decisoes/0020-acabamento-das-pecas.md)): o que se aperta tem relevo, o que se preenche tem rebaixo e o que só se lê é liso. As medidas são tokens (`--plate*`, `--relief-*`, `--brand-*`) e as peças ficam juntas, no fim do `ui/componentes.css`; nenhuma outra regra escreve luz ou sombra. Mudou a luz ou uma cor do botão? Meça a letra com a luz por cima em umas 6.000 cores, nos dois temas, parado, com o mouse e apertado: 4,5:1 ou mais.
- Um bloco cheio por tela (o botão principal). Estado é véu de tinta (`--color-hover`, `--color-selected`, `--color-pressed`), status é sinal e palavra, rótulo é em caixa normal. Altura de botão, campo e linha só dos tokens `--control-*` e `--row-height`.
- `:has()` só escreve na própria peça: `.yn-x:has(...) { --yn-y: none; }`, e o filho lê a variável. Regra que mira o filho comum (`.yn-x:has(...) > .yn-btn`, `tr`, `*`) faz qualquer clique recalcular a página inteira: num rascunho da v0.10.0, marcar uma linha entre mil levava 352 ms; sem isso, 56. O `conferir.yml` barra.
- Nenhuma classe ou token existente é renomeado ou removido sem versão MAJOR: 8 sistemas dependem deles.
- Clique não trava (`docs/02`, "Resposta na hora"): só `transform` e `opacity` se animam, nunca duas animações na mesma propriedade do mesmo elemento, nenhuma `startViewTransition`, nada girando fora da tela. Mudou animação ou script? Meça com a CPU 4 vezes mais lenta numa tela de 2560px, e a página parada tem que gastar zero.
- Toda peça que se clica reage no aperto (`:active`), no mouse e no dedo, e a regra do mouse em cima leva `:not(:active)`, senão ela ganha. `:hover` que mostra, esconde ou muda tamanho fica dentro de `@media (hover: hover)`: fora dali, no Safari do celular, o toque não vira clique (aconteceu na vitrine da v0.10.0; o `conferir.yml` barra). Peça nova entra no bloco "Apertar", no fim do `ui/componentes.css`.
- Ícone com fundo colorido só no número (`.yn-kpi__icon`, [decisão 0023](decisoes/0023-icone-no-numero.md)), e a cor é da situação, nunca de enfeite. Em qualquer outro lugar, ícone solto.
- Movimento ([decisão 0022](decisoes/0022-acabamento-de-movimento.md)): entra em até 200 ms e sai em 120. Nada passa de 400 ms (`--duration-slow`, quase nunca), duração e curva só dos tokens, o que se usa toda hora (menu, busca, abas) não anima e tudo funciona com "reduzir movimento" e `data-motion="off"`. Detalhe novo entra na seção Movimento da vitrine, num card com o exemplo funcionando **e com quem faz assim**, com o endereço. Não achou empresa séria que faça? É moda: fica de fora, e o motivo vai para a lista "Ficou de fora".
- Nunca apague um `TODO(definir)` sem colocar a decisão no lugar.
- Informações sobre APIs de terceiros (Mercado Livre, Shopee, Meta/WhatsApp) mudam: quando citar limites ou prazos, indique que devem ser conferidos na documentação oficial.

## Nunca colocar aqui

Repositório público: nada de tokens, senhas, preços, margens, propostas, contratos ou dados de clientes.
