# 10 — Acabamento

Uma tela pode usar a fonte e as cores certas e ainda parecer feita por robô. O que denuncia não é uma cor errada: é a falta de decisão. Quatro cartões iguais, pílula colorida em tudo, rótulo em MAIÚSCULA ESPAÇADA, caixa dentro de caixa, texto que explica a própria tela.

Este documento diz **o que fazer no lugar**, com medida, e como conferir. O motivo da mudança está em [decisoes/0016](../decisoes/0016-visual-de-ferramenta.md). A [vitrine](https://systemdesing.vercel.app/#acabamento) mostra o vício ao lado do padrão.

## Em uma frase

**Uma coisa manda na tela, o resto apoia, e nada está ali sem motivo.**

## As 15 regras de acabamento

Os componentes `yn-*` já cumprem quase todas. O que sobra é decisão de quem monta a tela.

| # | Regra | Medida |
|---|---|---|
| 1 | **Um botão cheio por tela e um por janela aberta.** Tela só de ler não precisa de nenhum: use contorno. Menu e escolha de visão marcam com placa, filtro e linha com véu, aba com o risco; sempre com texto em tinta e peso 600, nunca com a cor cheia | até 1 bloco cheio |
| 2 | **Um número manda.** Indicadores numa faixa (`.yn-kpis`), com um maior (`.yn-kpi--lead`), nunca em cartões iguais. Número em Bold, "R$" e centavos em Regular. O ícone (`.yn-kpi__icon`) ajuda a achar o número, e a cor dele diz a situação ([decisão 0023](../decisoes/0023-icone-no-numero.md)) | 30px no que manda, 24px nos outros (20px no celular) |
| 3 | **Status se lê.** Sinal com forma e a palavra em tinta (`.yn-badge`). Pílula colorida, nunca | ○ ◐ ● ✓ × |
| 4 | **Rótulo em caixa normal**, 12 ou 14px, cinza. Maiúscula espaçada só na assinatura "CPDTECH" | 0 rótulo em maiúscula |
| 5 | **Caixa só para o que é um objeto**: lista, janela, item repetido. Bloco de ler abre com um risco de 2px em tinta (`.yn-block`), sem caixa. Nunca caixa dentro de caixa | até 6 molduras à vista |
| 6 | **Três níveis de texto** em 14px: tinta 600 (nome, título), tinta 400 (dado), cinza 400 (apoio) | até 60% do texto em cinza |
| 7 | **Três vãos:** 12px dentro do assunto, 24px entre blocos, 48px entre seções | escala de 4px |
| 8 | **Uma linha de base por linha** e uma borda esquerda por coluna | diferença de até 1px |
| 9 | **Nada pula.** Salvar não empurra Cancelar, marcar uma linha não empurra a lista, esqueleto tem o tamanho do texto | 0px |
| 10 | **O mouse em cima responde em tudo que se clica:** luz no botão, fundo no menu e na linha, texto na aba, borda no cartão. Nada muda de lugar nem de tamanho | acende em 0 ms, apaga em 120 |
| 11 | **Número não quebra em duas linhas** e alinha à direita: `R$&nbsp;8.420,00`, `tabular-nums`, duas casas sempre | 1 linha |
| 12 | **Botão diz verbo e objeto, e o aviso repete o verbo:** "Salvar pedido", depois "Pedido salvo." | sem "Sucesso!" |
| 13 | **Carregar sem piscar:** a peça responde no aperto; "Salvando" só depois de 300 ms e o esqueleto, depois de 200 | já vem no CSS e no script |
| 14 | **Linha de leitura curta** | de 65 a 75 letras |
| 15 | **O que pede ação vem primeiro**, e o primeiro dado aparece antes da metade da tela | 1280×720 e 375×812 |

## A matéria das peças

Botão chapado é o que vem pronto nos modelos que as IAs usam (os sete estilos do shadcn são assim, e o v0 usa shadcn). É por isso que tanta tela parece a mesma. O motivo da mudança está em [decisoes/0020](../decisoes/0020-acabamento-das-pecas.md).

**O que se aperta tem relevo. O que se preenche tem rebaixo. O que só se lê é liso.** O relevo não enfeita: diz onde dá para clicar.

| Estado | O que acontece | Medida | Quem faz |
|---|---|---|---|
| Parada | Contorno um tom mais escuro que a peça, fio de luz no alto, sombra curta embaixo | fio de 0,5px; luz no corpo até 16%, que acaba antes da letra; sombra de 1 a 2px | Tailwind, Clerk, Cal.com, GitHub, Windows 11 |
| Mouse em cima | A luz acende e a sombra cresce 1px | entra em 0 ms, sai em 120 | Linear, Attio, Radix |
| Apertada | A luz apaga, a sombra entra, a peça escurece e desce | sombra de 2px por dentro, 1px para baixo, 0 ms | Shopify, Radix, Cal.com, Raycast |
| Ligada (`aria-pressed`) | Fica embaixo, com o contorno em tinta | | |
| Desligada | Chapada: sem fio, sem luz, sem sombra | | Shopify, Windows 11 |
| Foco do teclado | O contorno de sempre, com o vão pintado: aparece em cima de qualquer fundo | vão de 2px | Hermès, Notion |

- **Tem relevo:** botão, lista de opções (`<select>`), escolha com explicação (`.yn-choice`), cartão que abre (`.yn-card--action`), a placa da escolha de visão e a da página atual no menu.
- **Tem rebaixo:** campo, quantidade, caixa vazia, trilho da chave e da escolha de visão.
- **É liso, sempre:** cartão de ler, tabela, faixa de números, etiqueta, aviso, estado vazio e fundo. Relevo em tudo volta a não dizer nada. Hermès, Leica e Bang & Olufsen são lisas: ali o luxo é ajuste e silêncio.
- **Luz só neutra:** branco ou preto transparente, nunca colorida e nunca em bloco grande. É a única exceção do "sem degradê", e a regra 19 mede: passou de 20%, tem cor ou está numa peça de mais de 64px de altura, é degradê.
- **O botão principal sai inteiro da cor do cliente.** Preto vira `#1F1F1F` e branco vira `#F0F0F0`: é a folga de que o fio precisa para aparecer. Medido em 6.003 cores, nos dois temas: a letra fica em 4,5:1 ou mais parada, com o mouse e apertada.
- **Vermelho cheio é fundo, com letra branca, nos dois temas** (`--color-danger-fill`). O coral do tema escuro (`--color-danger`) é de texto: como fundo, parece lavado.
- **O lado do ícone tem 12px e o da palavra, 16:** o desenho do ícone já traz ar em volta, e assim os dois lados parecem iguais (Mercury, Attio e Porsche fazem a mesma conta). No botão que não é cheio, o ícone fica um tom abaixo da palavra.
- **Peça nova** usa os tokens, nunca luz ou sombra escrita na mão: `--plate`, `--plate-line` e `--relief-plate` parada; `--plate-line-hover` e `--relief-plate-hover` com o mouse; `--plate-press` e `--relief-in` apertada. Que se preenche: `--relief-well`.

## A tela mostra o que fazer

Acabamento bonito em cima de uma lista que não ajuda continua sendo uma lista que não ajuda. Estas seis são o que as ferramentas que a equipe já usa (Mercado Livre, iFood, Shopify) fazem, e que tela pronta não traz:

| # | Regra | Pedido | Atendimento | Loja |
|---|---|---|---|---|
| 1 | **Cor só no que atrasou, vence hoje ou deu errado,** uma por linha. "Para separar", no prazo, é cinza: o nome já diz o que falta. O que está andando ou acabou também (já vem no CSS da `.yn-table`) | "Atrasado 3 h" em vermelho, "Entregue" em cinza | "Espera há 42 min" em amarelo, "Respondida" em cinza | "Acabando, 3 em estoque" em amarelo, "Ativo" em cinza |
| 2 | **O status diz o que falta fazer,** e até quando: "Para" e o verbo. Nunca o verbo sozinho ("Embalar"), que parece botão. Acabou, é o que aconteceu | "Para embalar, hoje até 15:00", não "NF-e emitida" | "Para responder", não "Aberta" | "Para repor", não "Estoque baixo" |
| 3 | **A lista abre no trabalho de hoje,** com o que vence primeiro em cima. "Todos" é a última aba | "Para separar" já escolhida | Quem espera há mais tempo em cima | O que acaba primeiro em cima |
| 4 | **O botão cheio mora ao lado do que ele resolve** (`.yn-next--lead`), não no canto da barra: aí o de criar, na barra do topo, fica com contorno. A tela não abre com o que fazer? O cheio é o de criar. Até dois com contorno; o resto vai nos três pontos | "Imprimir a etiqueta e separar", com "Imprimir etiqueta" ao lado | "Pediu a segunda via", com "Enviar boleto" ao lado | "Anúncio parado sem foto", com "Adicionar foto" ao lado |
| 5 | **O número leva à lista** já filtrada, com a mesma contagem (`<a class="yn-kpi" href="/pedidos?status=atrasado">`), mesmo sendo dinheiro. Não tem lista por trás (ticket médio, margem)? Fica em `<div>` | "Atrasados 2" abre os 2 | "Sem resposta 7" abre as 7 | "Sem estoque 4" abre os 4 |
| 6 | **Um aviso por vez, na hora da decisão,** com o botão que resolve | "Este cliente deve R$ 4.280,00 há 26 dias", ao escolher o cliente | "O WhatsApp caiu às 09:12", com "Ler o QR de novo" | "A Shopee parou de sincronizar", com "Conectar de novo" |

**O recado da regra 6** é para quando o sistema sabe algo que muda a decisão: dívida, recado do comprador, última reclamação. Uma linha, logo abaixo do título. Não sabe? Não mostre nada. E cuidado com quem está vendo a tela: quem tem acesso ao financeiro lê "Este cliente deve R$ 4.280,00 há 26 dias"; quem não tem lê "Fale com o financeiro antes de fechar". Quem decide é o banco (papel e RLS), não a tela.

O caminho inteiro funcionando, da lista à ficha e ao próximo passo: [`ui/exemplos/pedidos.html`](../ui/exemplos/pedidos.html) e [`ui/exemplos/pedido.html`](../ui/exemplos/pedido.html).

## Os 19 sinais de tela gerada

Um sozinho não prova nada. Quatro juntos, e a pessoa sente que ninguém cuidou. A regra 19 da [aba Diagnóstico](07-diagnostico-e-conformidade.md#19-acabamento) conta os 16 primeiros sozinha; os 3 últimos são no olho.

| # | Sinal | No lugar | Acende com |
|---|---|---|---|
| 1 | Rótulo em maiúscula espaçada | Caixa normal, 12 ou 14px, cinza | 3 |
| 2 | Faixa colorida num lado só da caixa | Ícone e frase; no máximo um fundo suave | 1 |
| 3 | Cartões iguais em fila | Uma faixa (`.yn-kpis`) com um número que manda | 1 fila de 3 |
| 4 | Caixa dentro de caixa | Um risco ou só espaço | 1 |
| 5 | Pílula colorida em todo status | `.yn-badge`: sinal e palavra, sem fundo | 4 |
| 6 | Ícone dentro de quadradinho ou círculo | Ícone solto, da cor do texto. Só o ícone do número (`.yn-kpi__icon`) tem fundo, com a cor da situação | 2 |
| 7 | Numeração 01, 02, 03 e letra de máquina de enfeite | Nome da seção; letra de máquina só em código | 3 |
| 8 | "A · B · C", travessão e seta colada no texto | Frase, vírgula ou espaço (`.yn-meta`) | 4 |
| 9 | Texto quase todo cinza | Tinta no que se lê, cinza no que apoia | mais de 60% |
| 10 | Mais de um bloco cheio | Um botão principal; o resto com contorno ou véu | 2 botões principais ou 3 blocos cheios |
| 11 | Tudo dentro de caixa | Espaço e risco | 7 caixas |
| 12 | Texto que serve para qualquer sistema ("Bem-vindo de volta", "Gerencie seus...", "Tudo em um só lugar") | O que aconteceu ou o que fazer | 1 |
| 13 | Coisa se mexendo sozinha | Só o "carregando" se mexe | 1 |
| 14 | Degradê, brilho, emoji, itálico, canto de bolha, vidro em card ou tabela | Preto, branco, cinza e a cor do sistema; vidro [só no que flutua](extras/vidro.md). A luz neutra do acabamento não conta | 1 |
| 15 | Letra, tamanho ou cor fora do padrão | Manrope, tamanhos da escala, cor de status ou da marca | 1 |
| 16 | Título colado no que vem embaixo | 12px dentro do bloco, 24px entre blocos (`.yn-stack`) | 2 |
| 17 | Só o caminho feliz | Carregando, vazio, filtro sem resultado e erro | no olho |
| 18 | Número que não bate com o da linha de baixo | Total calculado da própria lista | no olho |
| 19 | Coisa 1 a 3px fora do lugar | Mesma altura, mesma margem, conferida em zoom | no olho |

- **0 ou 1 sinal: passa. 2 ou 3: atenção. 4 ou mais: reprova.**
- Exemplo do que não fazer, numa página de documentação, leva `data-sinal-ok="motivo"` no pai e fica de fora da conta.
- Na cartela e na roda de cor (extra) a cor é o dado, não enfeite: é o único lugar com mistura de cores, e a regra 19 não conta.
- Cor de série de gráfico é aceita quando está registrada em `--color-series-1` a `--color-series-8`, com a decisão escrita no sistema.

## Quatro telas, não uma

Toda lista tem quatro situações além da cheia e da carregando, e cada uma diz outra coisa. Sistema com papéis tem a quinta. Quantos sobraram depois do filtro, inclusive nenhum, é avisado ao leitor de tela por um `role="status"` que mora **fora** do que some quando a lista zera:

| Situação | O que diz | Botão |
|---|---|---|
| **Vazia de verdade** (`.yn-empty`) | Como o primeiro item entra ali: "Os pedidos do Mercado Livre e da Shopee entram aqui sozinhos." | O próximo passo: "Conectar uma loja" |
| **Filtro sem resultado** | O filtro que está ligado e quanto tem sem ele: "Nenhum pedido da Shopee com 'Marina'. Limpe os filtros para ver os 312 do mês." | "Limpar filtros" |
| **Erro** (`data-state="error"`) | O que houve e o que não se perdeu | "Tentar de novo" |
| **Tudo resolvido** | Boa notícia, em uma linha: "Nada esperando você hoje." | Nenhum |
| **Sem permissão** | O que a pessoa não vê e com quem falar: "Você não vê os pedidos da Loja Joinville." A RLS esconde as linhas sem dar erro: confira o papel antes de dizer que está vazio. Só diga o nome do que a pessoa já sabe que existe; chegou por um link, "Não encontramos esta página." | "Pedir acesso", se houver a quem |

Trocar de página, filtro ou ordem não apaga a lista: as linhas ficam na tela, mais claras (`aria-busy="true"` na tabela), até as novas chegarem.

## O teste do dado feio

Antes de aprovar, preencha a tela com o que a vida real traz:

- nome de 60 letras e cidade comprida;
- `R$ 1.284.930,20` no indicador e na tabela;
- 0, 1 e 300 itens;
- 15 abas ou 8 filtros;
- contador com mais de 99 (mostra "99+");
- campo sem valor (aparece "—", nunca buraco);
- letra do navegador aumentada para 130% e 200%: nada se sobrepõe, nenhum número é cortado;
- internet desligada.

## Bloco para colar no pedido à IA

> **Não parecer gerado.** Antes de entregar, confira:
> 1. Um botão cheio por tela. Menu, filtro e página atual nunca usam a cor cheia. Botão, campo e placa com o acabamento do padrão, nunca chapados.
> 2. Indicadores numa faixa (`.yn-kpis`) com um número que manda e o ícone na cor da situação. Nunca quatro cartões iguais, nem doze números sem título.
> 3. Status com sinal e palavra (`.yn-badge`), nunca pílula colorida. Na lista, no máximo uma cor por linha, só no que atrasou, vence hoje ou deu errado.
> 4. Nenhum rótulo em MAIÚSCULA espaçada, nenhuma linha pequena em cima do título.
> 5. Caixa só para lista, janela e item repetido, até 6 à vista. Nunca caixa dentro de caixa: bloco de ler abre com risco (`.yn-block`).
> 6. Ícone solto, na altura do texto. Quadradinho colorido só no número (`.yn-kpi__icon`), com a cor da situação.
> 7. Nenhuma faixa colorida num lado só. Sem "A · B · C", sem travessão nem seta no texto, sem "01", sem emoji.
> 8. Texto que explica a tela sai. Botão diz verbo e objeto; o aviso repete o verbo.
> 9. Nada anima ao abrir. O mouse em cima acende a peça, nunca muda o lugar nem o tamanho dela.
> 10. Vazio, filtro sem resultado, erro e carregando são quatro telas.
> 11. No máximo 60% do texto em cinza, e nenhum título colado no que vem embaixo.
> 12. A lista abre no trabalho de hoje, o que vence primeiro em cima; o número leva à lista filtrada; um aviso por vez, com o botão que resolve.
> 13. Teste com nome de 60 letras, R$ 1.284.930,20, 0 itens, 300 itens e sem internet.
> 14. Rode a aba Diagnóstico: a regra 19 passa com até 1 sinal.

## De onde veio

- **Levantamentos e listas de sinais:** [Adrian Krebs](https://adriankrebs.ch/blog/design-slop/) (1.590 páginas de divulgação medidas, com outra lista de sinais; a faixa de 4 ou mais segue a dele), [Impeccable](https://github.com/pbakaus/impeccable), [No Slop UI](https://github.com/LeoStehlik/no-slop-ui), [Anthropic](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md), [OpenAI](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4) e o estudo da [NN/g](https://www.nngroup.com/articles/ai-prototyping/).
- **Como fazem os sistemas de trabalho:** código do [Primer](https://github.com/primer/css) (GitHub), [Polaris](https://github.com/Shopify/polaris) (Shopify), [Carbon](https://github.com/carbon-design-system/carbon) (IBM), [Spectrum](https://github.com/adobe/spectrum-css) (Adobe) e [Radix Themes](https://github.com/radix-ui/themes), e os textos da [Linear](https://linear.app/now/behind-the-latest-design-refresh) e da [Vercel](https://github.com/vercel-labs/web-interface-guidelines).
- Sinal **não é prova de autoria**: muita tela feita por gente tem os mesmos traços. Ele diz "ninguém decidiu isto aqui".
