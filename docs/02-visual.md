# 02 — Visual

Toda tela (sistema, CRM, painel, site, e-mail) usa os mesmos **design tokens** (variáveis com nome fixo para cor, fonte, espaçamento, borda e sombra) e os mesmos **componentes**.

Para ver tudo funcionando, abra **https://systemdesing.vercel.app** (ou o [`index.html`](../index.html) da raiz no navegador): é a vitrine do design system, com cada componente funcionando, o código para copiar e o gerador de tema do cliente.
O resumo destas regras para mandar a uma IA está em [`PADRAO-CPDTECH.md`](../PADRAO-CPDTECH.md). O que separa uma tela cuidada de uma tela gerada está em [10-acabamento.md](10-acabamento.md).

## A regra

**Nenhum sistema escreve cor ou tamanho "solto".** Nada de `color: #000` no código: sempre `color: var(--color-text)`.
Quem define os valores é [`ui/tokens.css`](../ui/tokens.css). Quem define os componentes é [`ui/componentes.css`](../ui/componentes.css).

## Três camadas: a base, a cor do cliente e a escolha da pessoa

| Camada | O que tem | Quem decide |
|---|---|---|
| **Base CPDTech** | Fonte Manrope, pesos, cinzas, cores de status, espaçamento, bordas, componentes, crédito no rodapé | CPDTech. Igual em todo sistema. |
| **Tema do cliente** | **Só** a cor principal (`--color-brand`) e a cor do texto em cima dela (`--color-brand-contrast`) | O cliente |
| **Aparência** | Claro ou escuro, em todo sistema. Cor por pessoa, vidro e altura das linhas são [extras](00-processo-de-criacao.md#base-e-extras): só entram no projeto que pede | Cada pessoa, no aparelho dela ([Aparência](#aparência-o-que-a-pessoa-escolhe)) |

Sem cliente (sistemas e produtos da própria CPDTech), vale o **tema CPDTech**: botão preto no tema claro e branco no tema escuro.

Por que só uma cor? Porque é o suficiente para o sistema "ser do cliente" e impede que cada projeto vire uma identidade diferente para manter. Trocar essa cor muda tudo de uma vez: ela é um token só, e as peças abaixo leem dele.

| A cor diz | Aparece em | Nunca aparece em |
|---|---|---|
| **Faça isto** | Botão principal (o único bloco cheio da tela) e botão flutuante | Texto corrido, título, número |
| **É aqui** | Ícone da página atual, linha embaixo da aba aberta, etapa de agora | Fundo de menu, filtro, aba ou linha escolhida (é placa ou véu de tinta) |
| **Escolhido** | Caixa marcada, opção única, cartão de opção, chave ligada | Status, prazo, saldo: esses têm a cor deles |
| **Quanto já foi** | Barra de progresso e a barra em destaque do gráfico ("você", o mês atual) | Anel de foco: sempre na cor do texto |
| **Um sopro** | Balão da equipe nas mensagens e trecho de texto selecionado | Crédito "Criado por" |

### Como criar o tema de um cliente

1. Abra https://systemdesing.vercel.app, vá em **A cor do cliente** e cole o código (ex.: `#D7263D`). O cliente não sabe o código? Comece por uma das prontas ou arraste a bolinha até ficar parecido, e mostre para ele.
2. A página confere o contraste e escolhe se a letra do botão é branca ou preta. A cor é uma só e vale igual no claro e no escuro: não crie um tom para cada tema.
3. Abra **Ver o código da cor**, clique em **Copiar CSS** e salve como `tema-cliente.css` no sistema do cliente (modelo em [`templates/tema-cliente.css`](../templates/tema-cliente.css)).

## Como carregar no sistema

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="color-scheme" content="light dark">
<script src="/tema.js"></script> <!-- cópia de templates/tema.js, na pasta pública, sem defer -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..700&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/tokens.css" integrity="sha384-BrKwCkR7EqQ/hh4M0nejbnaMgHGiOgxAqKlAgPN8aiGIpK/r6zRJd2G/LLAwCUF8" crossorigin="anonymous">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/componentes.css" integrity="sha384-qV9hzTzbyAbdwz6Yt2KjS+aQm99ga+24naZssi2z8Xd9ekg7ust1kn0C3zMqlLKz" crossorigin="anonymous">
<script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/movimento.js" integrity="sha384-RS/f7rBxDTDcl7Q07xm14n0yng8ZCDA0n65Sh5TtGwvCghWHEt65Ty0ZnELxGH9J" crossorigin="anonymous" defer></script>
<link rel="stylesheet" href="/tema-cliente.css"> <!-- só em sistema de cliente, na pasta pública -->
```

O [`tema.js`](../templates/tema.js) aplica o que a pessoa escolheu em [Aparência](#aparência-o-que-a-pessoa-escolhe) antes de a tela aparecer: sem ele, a tela pisca no tema errado. Fica num arquivo porque a CSP bloqueia script escrito dentro do HTML. O `interactive-widget` faz o rodapé do formulário subir com o teclado do celular (o Safari não conhece e avisa no console: pode ignorar). O [`movimento.js`](#o-script-uimovimentojs) liga o que o CSS sozinho não faz: teclado nos menus, seleção em lote, pergunta antes de excluir, aviso com Desfazer e botão que trava enquanto grava.

Os links apontam para a versão leve ([`ui/min/`](../ui/min/)): o mesmo código sem comentário, com metade do peso (62 KB no lugar de 134, já comprimido). Para ler, use os arquivos de [`ui/`](../ui/), que têm o HTML de cada peça no comentário.

**Prefere não depender do CDN?** Copie `tokens.css`, `componentes.css` e `movimento.js` de `ui/min/` da tag para uma pasta com o número da versão no próprio site (ex.: `public/padrao/v0.10.0/`) e aponte os links para lá, com o mesmo `integrity`. O comando pronto está no fim do [`PADRAO-CPDTECH.md`](../PADRAO-CPDTECH.md): ele cria junto o `.gitattributes` da pasta, sem o qual o Git do Windows troca o fim de linha da cópia e o navegador recusa os arquivos. Nunca edite a cópia. É o melhor caminho para sistema em produção: CDN fora do ar ou bloqueado na rede do cliente deixa a tela sem estilo.

### Tailwind 4 (stack padrão)

Copie o bloco `@theme` de [`ui/tailwind.css`](../ui/tailwind.css) para o CSS principal do projeto, logo depois de `@import "tailwindcss";`. Ele:

- **apaga a paleta do Tailwind**: `bg-blue-500`, `text-slate-900` e afins deixam de existir, então nenhuma cor fora do padrão entra no sistema, nem por engano da IA. Somem também, sem erro no build, as sombras grandes (`shadow-lg` para cima), `drop-shadow-*`, `blur-*`, todo `tracking-*` menos `tracking-tight` e `text-6xl` para cima;
- cria as classes de cor do padrão, que seguem tema claro, escuro e cor do cliente sozinhas;
- define Manrope e os raios do padrão;
- aponta `ease-out`, `ease-move` e `ease-spring` para as curvas do padrão (`ease-in` e `ease-in-out` deixam de existir) e faz `transition` sozinho durar 120 ms (ver [Movimento](#movimento)).

| Classe | Token | Uso |
|---|---|---|
| `bg-page`, `bg-panel`, `bg-raised`, `bg-overlay` | `--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-surface-overlay` | Página, menu lateral, card, o que flutua (menu aberto, janela) |
| `bg-backdrop` | `--color-scrim` | O escuro atrás da janela |
| `hover:bg-veil`, `bg-veil-selected`, `active:bg-veil-pressed` | `--color-hover`, `--color-selected`, `--color-pressed` | Mouse em cima, escolhido, apertado. Servem em qualquer fundo |
| `border-line` / `border-line-strong` / `border-line-field` | `--color-border` / `--color-border-strong` / `--color-border-field` | Divisão / contorno de botão / contorno de campo |
| `text-ink` / `text-muted` / `text-disabled` | `--color-text` / `--color-text-muted` / `--color-text-disabled` | Texto / apoio / desligado |
| `text-decor` | `--color-silver` | Linhas e ícones decorativos |
| `bg-primary` / `hover:bg-primary-hover` / `active:bg-primary-pressed` / `text-on-primary` | `--color-brand` e derivados | Botão principal (cor do cliente) |
| `bg-primary-subtle` | `--color-brand-subtle` | Marca bem clara, opaca |
| `text-tone-success` (e `info`, `warning`, `danger`) | Status | Texto de status; `bg-tone-success/10` para fundo suave |
| `bg-mark-success` (e `info`, `warning`, `danger`) | `--color-success-mark`... | Sinal, ponto e barra de status |
| `fill-chart`, `fill-chart-previous`, `fill-chart-open`, `fill-chart-track`, `fill-chart-highlight` (e `stroke-`, `bg-`) | `--chart-*` | Gráfico feito em SVG |
| `outline-ring` | `--color-focus` | Foco |
| `rounded-sm` (ou `rounded`) / `rounded-md` / `rounded-lg` / `rounded-float` | 4 / 6 / 8 / 12px | Contador e caixa / botão e campo / card e janela / só a barra que flutua. `rounded-xl` e maiores não existem |
| `shadow-sm` / `shadow-md` | as do padrão | Só no que flutua. `shadow-lg`, `drop-shadow-*`, `blur-*` e `backdrop-blur-*` com nome não existem |

O espaçamento do Tailwind já é de 4 em 4px (`p-4` = 16px), igual ao padrão. As classes `yn-*` de `componentes.css` continuam valendo e podem ser misturadas com as do Tailwind.

> **Cuidado com a ordem.** O CSS do padrão entra fora das camadas do Tailwind, então numa peça `yn-*` a classe do padrão ganha da utilidade (`px-*`, `hidden`, `mt-*`). Quem some ou ganha margem é um elemento em volta, ou o padrão é importado numa camada: `@import "./padrao/componentes.css" layer(components);`.

**shadcn/ui:** configure as variáveis dele com os tokens (tabela no documento das IAs, seção 5).

## Tema claro e escuro (obrigatório)

**Todo sistema tem modo claro e modo escuro.** Sem exceção: sistema interno, sistema de cliente, app de rua, painel de TV, site.

| Regra | Como fazer |
|---|---|
| Começa igual ao aparelho | Sem `data-theme` no `<html>`, o CSS segue o tema do celular ou do computador (`prefers-color-scheme`). |
| A pessoa pode trocar | Botão de lua/sol na barra do topo (troca na hora) e a escolha **Aparelho · Claro · Escuro** (`.yn-segmented`) em Configurações ou no menu da conta. |
| A escolha fica guardada | `localStorage`, chave `tema`, valor `light` ou `dark` (sem chave = igual ao aparelho). Com login, guarde também no perfil para valer em outro aparelho. |
| Não pisca ao abrir | O `/tema.js`, no `<head>` e sem `defer`, aplica a escolha guardada antes de a tela aparecer. |
| Só tokens | O escuro vem **só** dos tokens. Proibido `.dark .bg-white {…}`, remapear a paleta do framework ou escrever cor fixa. |
| Imagem e logo | Logo, gráfico em imagem e ilustração têm versão para fundo escuro (ou fundo próprio). Foto não muda. |
| Conferido nos dois | Toda tela é conferida no claro e no escuro antes de entregar. |

No `<head>`, antes dos CSS:

```html
<meta name="color-scheme" content="light dark">
<script src="/tema.js"></script> <!-- cópia de templates/tema.js, na pasta pública, sem defer -->
```

O botão do topo e a escolha em Configurações não precisam de código: o `movimento.js` troca, guarda e acompanha as outras abas abertas.

```html
<!-- Barra do topo: mostra a lua no claro e o sol no escuro -->
<button class="yn-btn yn-btn--ghost yn-btn--icon" type="button" data-yn-pref="tema" value="alternar" aria-label="Alternar tema claro e escuro">
  <i data-lucide="moon" class="yn-only-light"></i><i data-lucide="sun" class="yn-only-dark"></i>
</button>

<!-- No menu da conta. Em Configurações, dentro de um .yn-form-section, como na tela pronta -->
<div class="yn-segmented" role="group" aria-label="Tema">
  <button type="button" data-yn-pref="tema" value="" aria-pressed="true"><i data-lucide="monitor"></i>Aparelho</button>
  <button type="button" data-yn-pref="tema" value="light" aria-pressed="false"><i data-lucide="sun"></i>Claro</button>
  <button type="button" data-yn-pref="tema" value="dark" aria-pressed="false"><i data-lucide="moon"></i>Escuro</button>
</div>
```

**React:** a linha do `try` fica no arquivo `public/tema.js` (pronto em [`templates/tema.js`](../templates/tema.js)), chamado no `<head>` do `index.html` com `<script src="/tema.js"></script>` (sem `defer` e sem `type="module"`, senão pisca). Nunca num componente. Fora do HTML, a CSP do [`templates/vercel.json`](../templates/vercel.json) não precisa liberar script dentro da página ([06](06-seguranca-lgpd.md#navegador-e-hospedagem)). Os botões são os mesmos, com `data-yn-pref` no JSX. Sistema que já tem a própria função de trocar o tema pode ficar com ela, desde que use a mesma chave (`tema`) e o mesmo atributo (`data-theme`).

## Configurações da conta

Todo sistema com login tem esta tela. Ela abre no "⋮" ao lado do nome da pessoa, no fim do menu, e fala só dela: configuração da empresa é outra tela, para quem administra. Pronta em [`ui/exemplos/configuracoes.html`](../ui/exemplos/configuracoes.html).

| Aba (`?aba=` no endereço) | O que tem | Como grava |
|---|---|---|
| Perfil | Nome, foto, telefone, e-mail (só mostra) | Botão Salvar |
| Aparência | Tema; e a cor, o vidro e a altura das linhas, no projeto que ligou o extra | Na hora, sem Salvar |
| Avisos | O que a pessoa recebe e por onde ([09](09-comunicacao.md#regras-de-notificação)) | Na hora, uma chave por aviso |
| Segurança | Trocar a senha, segundo fator, sair dos outros aparelhos ([06](06-seguranca-lgpd.md#login-e-sessão)) | Cada ação no próprio botão |

- Aba sem nada para mostrar não aparece. Com duas ou três coisas ao todo, é uma página só, sem abas.
- **Nunca misture os dois jeitos na mesma aba:** ou tudo vale na hora, ou tudo espera o Salvar. Misturado, a pessoa sai sem saber se gravou.

## Aparência: o que a pessoa escolhe

Em Configurações da conta → Aparência. Vale na hora, sem botão Salvar, e fica no aparelho.

**Em todo sistema a pessoa escolhe só o tema.** As outras três são [extras](00-processo-de-criacao.md#base-e-extras): vêm desligadas, entram quando o projeto pede e cada uma tem o arquivo dela.

| Escolha | Opções | No `<html>` | No aparelho (`localStorage`) | Quando entra |
|---|---|---|---|---|
| Tema | Aparelho, Claro, Escuro | `data-theme="light"` ou `"dark"` | `tema` | Sempre |
| [Cor](extras/cor-por-pessoa.md) | 15 cores prontas, a cartela com 171 tons, a roda com todas e a régua que escurece | `data-accent="petroleo"` | `cor` | O dono quer que cada um deixe com a cara dele |
| [Altura das linhas](extras/altura-das-linhas.md) | Normal, Compacta, Toque grande | `data-density="compact"` ou `"touch"` | `densidade` | Tablet na produção; quem confere centenas de linhas por dia |
| [Vidro](extras/vidro.md) ("Barras e menus transparentes") | Ligado, desligado | `data-glass="off"` | `vidro` | O projeto tem o extra e a pessoa prefere sem |

**Quando a cor é da pessoa, ela vale igual no claro e no escuro,** e quem escolhe a letra em cima dela é o padrão: branca ou preta, com 4,5:1 ou mais (parado, com o mouse em cima e apertado). Por isso nunca o seletor de cor do navegador (`<input type="color">`), onde o texto do botão pode sumir.

Na tela basta o atributo `data-yn-pref` num botão, numa opção ou numa chave. O [`movimento.js`](#o-script-uimovimentojs) aplica, guarda, marca a opção certa ao abrir e acompanha as outras abas.

- **Com login,** guarde também no perfil, para valer no outro aparelho: ouça `yn-preference` no `document` (`ev.detail.nome` e `ev.detail.valor`) e, ao entrar, só o que o perfil tiver: `if (perfil.tema != null) YNMovimento.preferir("tema", perfil.tema)`. Sem valor, `preferir` apaga a escolha deste aparelho.
- **O que o dono fixou vale mais:** atributo escrito no `<html>` (`<html data-density="touch">`) não é trocado pelo que estava guardado. O vidro é o único que a pessoa pode desligar por cima.

## Tipografia: Manrope em tudo

A mesma família na marca, no site e dentro dos sistemas. É isso que faz a interface parecer CPDTech mesmo com a cor do cliente.

| Peso | Uso | Token |
|---|---|---|
| **Bold 700** | Logo ("CPD") e número que manda (KPI, preço) | `--weight-bold` |
| **SemiBold 600** | Título de tela e de bloco, nome do cliente na lista, página atual do menu | `--weight-semibold` |
| **Medium 500** | Menus, botões, rótulos, abas, cabeçalho de tabela | `--weight-medium` |
| **Regular 400** | Texto, descrições, dados de tabela, campos | `--weight-regular` |

**Que tamanho em cada lugar:**

| Lugar | Tamanho e peso |
|---|---|
| Número que manda na tela (`.yn-kpi--lead`) | 30px, 700 |
| Os outros indicadores | 24px, 700 (20px no celular) |
| Título da tela (`h1`, na barra do topo) | 18px, 600 |
| Título de bloco (`h2`) | 16px, 600 |
| Nome na lista, botão, menu, aba, rótulo de campo | 14px, 600 ou 500 |
| Dado de tabela, campo, texto | 14px, 400 (campo com 16px no celular) |
| Cabeçalho de tabela, ajuda, data, contador | 12px, 500 ou 400 |

**Regras:**

- **Sem itálico.** A Manrope não tem; o navegador só entorta a letra. Destaque é por peso.
- **Três níveis em 14px resolvem a tela:** tinta 600 (nome, título), tinta 400 (dado), cinza 400 (apoio). Tamanho só muda em título e em número que manda.
- **Rótulo em caixa normal.** Nada de MAIÚSCULA ESPAÇADA em título de card, cabeçalho de tabela ou menu: ela fica só na assinatura "CPDTECH". O `.yn-eyebrow` continua existindo e agora é caixa normal.
- **Números em tabela e indicador usam largura fixa** (`font-variant-numeric: tabular-nums`, já aplicado em `.yn-table`, `.yn-num` e `.yn-kpi__value`). Assim as colunas de valores ficam alinhadas.
- **"R$" nunca fica sozinho na linha:** no HTML escrito à mão, `R$&nbsp;8.420,00`. O `Intl.NumberFormat` já faz isso.
- Tamanhos só da escala: 12, 14, 16, 18, 20, 24 e 30px. Linha de leitura com 65 a 75 letras.

## Paleta

**Cores da marca:**

| Token | Valor | Uso |
|---|---|---|
| `--yn-black` | `#000000` | Botão principal no tema claro e assinatura |
| `--yn-white` | `#FFFFFF` | Fundo no tema claro, botão principal no tema escuro |
| `--yn-gray-900` | `#202020` | Cinza escuro da marca |
| `--yn-gray-500` | `#808080` | Linhas, ícones, crédito. **Nunca texto.** |

> **Atenção:** o cinza médio `#808080` tem contraste de só **3,95:1** no branco. O mínimo para texto é 4,5:1. Por isso o texto de apoio usa `#5C5C5C` no tema claro e `#A6A6A6` no escuro.

Os sistemas **não** usam `--yn-*` direto: usam os tokens de função abaixo, que já trocam sozinhos entre claro e escuro.

### Superfícies, linhas e texto

| Token de função | Para quê | Claro | Escuro |
|---|---|---|---|
| `--color-bg` | Página | `#FFFFFF` | `#0A0A0A` |
| `--color-surface` | Menu lateral, rodapé de lista | `#F5F5F5` | `#121212` |
| `--color-surface-raised` | Card, lista, campo | `#FFFFFF` | `#181818` |
| `--color-surface-overlay` | O que flutua: menu aberto, janela, folha | `#FFFFFF` | `#222222` |
| `--color-border` | Divisão entre linhas e blocos | `#E5E5E5` | `#2C2C2C` |
| `--color-border-strong` | Contorno de botão | `#CFCFCF` | `#454545` |
| `--color-border-field` | Contorno de campo e de caixa de marcar (3:1) | `#8A8A8A` | `#747474` |
| `--color-text` | Texto | `#141414` | `#EDEDED` |
| `--color-text-muted` | Apoio | `#5C5C5C` | `#A6A6A6` |
| `--color-text-disabled` | Botão e campo desligados | `#6A6A6A` | `#939393` |
| `--color-brand` | Ação principal | preto (ou cor do cliente) | branco (ou cor do cliente) |
| `--color-brand-mark` | A marca como sinal: ícone da página atual, caixa marcada, chave ligada, barra em destaque | a marca; se for clara demais, escurece até dar 3:1 | a marca; se for escura demais, clareia até dar 3:1 |

**No escuro, quem está mais perto é mais claro:** página, menu, card e o que flutua sobem um degrau cada. Nenhuma peça fica mais escura que o fundo onde está.

### Estados: véu de tinta

Mouse em cima, escolhido e apertado são a cor do texto com transparência. Por isso aparecem iguais na página, no menu, no card e na janela, no claro e no escuro, com qualquer cor de cliente.

| Token | Dose | Onde |
|---|---|---|
| `--color-hover` | 5% | Mouse em cima do que se clica |
| `--color-selected` | 8% | Linha marcada, filtro ligado, página da lista |
| `--color-pressed` | 12% | Enquanto aperta |
| `--color-fill` | 5% | Fundo de peça pequena: contador, categoria, campo travado |

- **Só existe um bloco cheio por tela:** o botão principal. Menu, filtro e página atual nunca usam a cor cheia.
- **O botão principal sai inteiro da cor do cliente:** contorno, luz, mouse em cima e aperto. O preto clareia com o mouse, o azul fica mais fundo, o amarelo mais vivo. Medido em 6.003 cores, nos dois temas, com a luz por cima: a letra nunca fica abaixo de 4,5:1, em nenhum estado.
- **Botão, campo e placa têm acabamento** (luz, contorno, sombra curta, aperto que afunda): as medidas e quem faz assim estão em [10](10-acabamento.md#a-matéria-das-peças).

### Status

As únicas cores fora do preto e branco, iguais em todo sistema. **O sinal muda de forma, não só de cor**, para quem não distingue cores e para impressão em preto e branco.

| Token | Sinal | Significa | Exemplos | Texto (claro / escuro) | Sinal (claro / escuro) |
|---|---|---|---|---|---|
| nenhum | ○ | Parado ou neutro | Rascunho, inativo, arquivado | `#5C5C5C` / `#A6A6A6` | igual |
| `--color-info` | ◐ | Em andamento | Pago, faturado, enviado, em produção | `#0550AE` / `#58A6FF` | `#1B6FE0` / `#58A6FF` |
| `--color-warning` | ● | Pede atenção | Vence hoje, estoque acabando, esperando resposta há 40 min | `#7A5200` / `#D29922` | `#B87100` / `#D29922` |
| `--color-success` | ✓ | Concluído, deu certo | Entregue, meta batida | `#116329` / `#3FB950` | `#1A8A3E` / `#3FB950` |
| `--color-danger` | × | Erro, perda, parado | Cancelado, devolvido, erro de integração | `#B3121F` / `#FF7B72` | `#D4232F` / `#FF7B72` |

- **A cor do cliente ou da pessoa nunca mexe no status.** Ela pode ser um verde ou um vermelho igual ao dele, e é por isso que status é sempre sinal e palavra. Excluir nunca fica cheio na cor da pessoa. E cor de status não separa categoria: categoria é etiqueta cinza (`.yn-chip`).
- **Na lista, cor só no que atrasou, vence hoje ou deu errado,** uma por linha. "Pago", "Enviado", "Entregue", "Cancelado" e "Aguardando pagamento" (quem espera é o comprador) saem com o mesmo sinal, em cinza: já vem no CSS da `.yn-table`. A cor sobra para "Vence hoje" e "Atrasado".
- Na tela, use `.yn-badge` com `data-status` (status de pedido) ou `data-tone="success|info|warning|danger"` (qualquer outro): o CSS desenha o sinal e a palavra fica em tinta. **Sem pílula e sem fundo:** cinquenta fundos coloridos não destacam nenhum.
- A cor de texto (`--color-*`) tem contraste de 4,5:1. A cor do sinal (`--color-*-mark`) é mais viva, só para sinal, ponto, barra e ícone do número.
- **Etapa de funil não é status,** é posição: na lista, texto simples; no quadro, a coluna já diz.
- Prazo é `.yn-deadline`: aqui o texto ganha a cor, porque é ele que pede ação ("Atrasado 1 dia").

### Gráfico

- Uma série só fica em tinta (`--chart-base`). Período anterior em cinza (`--chart-previous`); o que ainda não fechou, em cinza claro (`--chart-open`) com o rótulo ao lado.
- Destaque ("você", o mês atual): `aria-current="true"` na barra. Ela vai para a cor do cliente e as outras para o cinza.
- Mais de uma série com cor própria (canal, marca): registre `--color-series-1` a `--color-series-8` no sistema, com a decisão escrita. A regra 19 do Diagnóstico aceita essas cores.
- Todo gráfico tem "Ver como tabela" (`.yn-as-table`).
- **Comparar nomes:** barras (`.yn-bars`, `.yn-columns`). **Subindo ou caindo:** linha no tempo (`.yn-lines`). **De que é feito o total:** partes (`.yn-parts`), nunca pizza. **Um número só:** indicador.
- O período de antes é cinza e fino; o de agora, na cor da marca. Sem comparação, a linha fica em tinta.
- O mês que ainda corre compara com os mesmos dias do mês passado: 23 dias contra 30 sempre parecem queda.
- O dia que não chegou não é zero: a linha para. O dia sem medida também não: a linha abre um buraco.

## Componentes

Todos em [`ui/componentes.css`](../ui/componentes.css), com prefixo `yn-`. Cada um tem exemplo funcionando e código para copiar na [vitrine](https://systemdesing.vercel.app).

| Grupo | Componente | Classe |
|---|---|---|
| Básicos | Botões | `.yn-btn` + `--primary` (um por tela), `--secondary`, `--ghost`, `--link`, `--danger`, `--danger-solid` (só na janela que confirma), `--icon`, `--sm`, `--block`; `--glass` (em cima de foto ou mapa); `.yn-btn-group` (colados, ou dividido com menu); ver [Qual botão usar](#qual-botão-usar) |
| | Campos | `.yn-field` (a ajuda e o erro se ligam ao campo sozinhos; escreva `aria-describedby` quando puder) (`--short` para CEP e número, `--full` para a linha toda), `.yn-label`, `.yn-input` (também em `textarea` e `select`), `.yn-hint`, `.yn-error` + `aria-invalid="true"`, `.yn-input-wrap` (ícone dentro), `.yn-affix` (unidade: R$, %, kg). `textarea` cresce com o texto; com `rows="10"` abre com 10 linhas |
| | Dinheiro digitado (extra) | `data-yn-money` no `.yn-input` dentro do `.yn-affix`. A linha `.yn-money__note` ("Fica R$ 50.000,00") é do `ui/campos.js`. Ver [campos](extras/campos.md) |
| | Busca com lista | `.yn-combobox` > `input[role="combobox"]` + `.yn-listbox[role="listbox"]` com `[role="option"]`, `.yn-listbox__meta`, `.yn-listbox__empty` |
| | Seleção | `.yn-check` (caixa e opção única), `.yn-choice` (opção com explicação), `.yn-fieldset`, `.yn-switch` (vale na hora), `.yn-range`, `.yn-segmented` (2 a 4 opções: tema, lista ou quadro), `.yn-color` > `.yn-swatches`, `.yn-palette`, `.yn-wheel`, `.yn-tone` e `.yn-color__now` (extra: [cor por pessoa](extras/cor-por-pessoa.md); `--dots` só com as bolinhas) |
| | Escolher vários (extra) | `.yn-pick[data-yn-pick]` > `.yn-pick__head` (busca e "Marcar todas"), `.yn-pick__list` com `.yn-pick__group` e `.yn-check` (o que fica à direita é `.yn-pick__meta`), `.yn-pick__foot` (a conta em `[role="status"]`, Limpar e, no filtro, Aplicar). No menu: `.yn-menu__list.yn-pick`. Ver [campos](extras/campos.md) |
| | Pessoas e etiquetas | `.yn-avatar`, `.yn-avatar-group`, `.yn-chip` (categoria), `.yn-badge[data-status]` ou `[data-tone]` (status), `.yn-count` (contador), `.yn-meta` (fatos curtos lado a lado) |
| | Prazo | `.yn-deadline[data-state="soon/late/done/paused"]` |
| | Navegação | `.yn-breadcrumb`, `.yn-tabs` + `.yn-tab` (`data-yn-tabs` liga clique e setas), `.yn-pagination`, `.yn-skip` (ir direto para o conteúdo) |
| | Contexto | `.yn-tooltip[data-tooltip]`, `.yn-menu` (com `<details>`; `.yn-menu__label`, `<hr>`, `--block`, `__list--up`), `.yn-accordion` |
| | Avisos e janelas | `.yn-alert[data-tone]`, `.yn-banner[data-tone]` (faixa no topo), `YNMovimento.avisar` (aviso rápido com Desfazer), `YNMovimento.perguntar` (antes de excluir), `.yn-modal`, `.yn-drawer` e `.yn-sheet` (com `<dialog>`; `data-yn-guard` pergunta antes de descartar, `data-yn-close` fecha), `.yn-progress`, `.yn-spinner`, `.yn-skeleton` |
| Sistema | Layout de painel | `.yn-shell` (`--tabs`, `data-nav`, `data-sidebar`) > `.yn-sidebar` + `.yn-scrim` + `.yn-main` > `.yn-topbar` + `.yn-content`; `.yn-nav-toggle`, `.yn-tabbar` |
| | Menu lateral | `.yn-sidebar__head`, `.yn-sidebar__brand` + `.yn-sidebar__product`, `.yn-sidebar__toggle`, `.yn-context`, `.yn-nav__label`, `.yn-sidebar__user` |
| | Bloco | `.yn-block` (de ler: abre com risco de 2px, sem caixa), `.yn-card` (um objeto), `.yn-card--action` (card que se abre), `.yn-head` (título e ação na mesma linha), `.yn-links` (pendências: a linha inteira é o link), `.yn-cols` + `__side` (principal e apoio lado a lado), `.yn-stack` (blocos com 24px; `--sm`, 12px), `.yn-row` (botões lado a lado); ver [Bloco, caixa ou moldura](#bloco-caixa-ou-moldura) |
| | Indicadores | `.yn-kpis` (a faixa, que abre com o risco de 2px) > `.yn-kpi` (`--lead` é o número que manda), `.yn-kpi__icon` (o ícone, na cor da situação por `data-tone`; sem ele, em tinta), `.yn-kpi__value` (o "R$" e os centavos no `<small>`: dois pesos, como a assinatura CPD\|TECH; `--empty` para "Sem dados"), `.yn-kpi__delta--up/--down` |
| | Lista de trabalho | `.yn-data` > `.yn-toolbar` + `.yn-filters` + `.yn-table-wrap` + `.yn-bulk` + `.yn-data__foot`; `.yn-filter[data-applied]`; ver [Lista de trabalho](#lista-de-trabalho) |
| | Tabela | `.yn-table` com `--list` (duas linhas por item no celular), `--stack` (ficha no celular), `--fixed` (larguras decididas) e `.yn-table-wrap--pin` (tabela larga com a primeira coluna parada); `.yn-table__main`, `__sub`, `__sort`, `__check`, `__actions`, `__group`; números com `.yn-num` |
| | Ficha de dados | `.yn-dl` (`--rows` um por linha); `dd` vazio mostra "—" |
| | Etapas e histórico | `.yn-steps` > `.yn-step[data-state]`; `.yn-timeline` > `.yn-timeline__item[data-tone]` |
| | Quadro | `.yn-kanban` > `.yn-kanban__col` (`data-lane="won/lost"`) > `.yn-kanban__card`, mover com `.yn-kanban__actions` |
| | Mensagens | `.yn-inbox` > `.yn-inbox__list` + `.yn-thread` > `.yn-thread__body[data-yn-follow]` > `.yn-bubble[data-from="them/me/note/system"]` + `.yn-composer` |
| | Catálogo e pedido | `.yn-catalog` > `.yn-product`, `.yn-qty`, `.yn-grade`, `.yn-fab` |
| | Decisão | `.yn-decision` (fatos + aprovar/reprovar; reprovar pede motivo) |
| | Gráficos | `.yn-bars`, `.yn-columns` (com `--value` de 0 a 100 e, em `.yn-columns__col`, `data-value="22"` para o número em cima; `aria-current="true"` destaca uma), `.yn-as-table` (ver como tabela) |
| | Período (extra) | `.yn-period[data-yn-period]`, vazio no HTML; desenhado por `ui/painel.js`. Ver [painel](extras/painel.md) |
| | Linha no tempo (extra) | `.yn-lines` > `.yn-lines__plot` (vazio) + `.yn-as-table` com a tabela, que é a fonte. Ver [painel](extras/painel.md) |
| | Partes de um todo | `.yn-parts` > `.yn-parts__bar` (`--value` em cada parte) + `.yn-parts__legend` + `.yn-as-table` |
| | Copiar e mandar (extra) | `.yn-copy` > `.yn-copy__line` (campo ou `.yn-copy__code`, e o botão), `.yn-copy__after`, `--inline` dentro da ficha. Ver [painel](extras/painel.md) |
| | Metas | `.yn-ranking`, `.yn-meter` (`--value`, `--expected`, `data-state`) |
| | Ficha 360 e próximo passo | `.yn-split` > `.yn-split__aside`; `.yn-next--lead` (abre a tela em tamanho de título, um por tela), `.yn-next` (no meio dela), `data-state="late"` |
| | Formulário longo | `.yn-form-section`, `.yn-form-grid`, `.yn-field--full`, `.yn-form-footer` |
| | Arquivos | `.yn-dropzone`, `.yn-file` (`data-state="error"` no erro) |
| | Miniaturas (extra) | `.yn-gallery` > `li` > `.yn-gallery__item` (`--file` para PDF e planilha, com `.yn-gallery__name` e `.yn-gallery__meta`), `.yn-gallery__badge` (tempo do vídeo), `.yn-gallery__remove`, `.yn-gallery__state`; `data-state="sending"` e `"error"` no `li`; `data-limit`. Ver [fotos e áudio](extras/fotos-e-audio.md) |
| | Ver grande (extra) | `data-yn-view` no link; a janela `.yn-viewer` é do `ui/midia.js`. Ver [fotos e áudio](extras/fotos-e-audio.md) |
| | Ouvir e gravar (extra) | `.yn-audio` com um `<audio>` dentro, ou vazia com `data-yn-record`. Ver [fotos e áudio](extras/fotos-e-audio.md) |
| | Vazio e erro | `.yn-empty` (`--start` encosta à esquerda, dentro de bloco); `.yn-empty[data-state="error"]` + `.yn-empty__code`; as quatro situações em [10](10-acabamento.md#quatro-telas-não-uma) |
| | Diagnóstico | `.yn-audit` (desenhado por [`ui/diagnostico.js`](../ui/diagnostico.js); ver [07](07-diagnostico-e-conformidade.md)) |
| | Página pública | `.yn-legal` (rodapé com links legais e dados da empresa), `.yn-consent` (aviso de cookies) |
| | Vidro (extra) | `.yn-glass` (barra sua que flutua), dentro de `data-glass="on"`; ver [Vidro](extras/vidro.md) |
| | Áreas | `.yn-content` (largura toda), `.yn-content--narrow` (formulário e texto), `.yn-container` (área que responde ao próprio espaço) |
| | Mostrar em parte | `.yn-only-wide` (só no computador), `.yn-only-narrow` (só no celular), `.yn-only-light` e `.yn-only-dark` (só num tema), `.yn-sr-only` (só para o leitor de tela) |
| | Fim de um fluxo | `.yn-done` > `.yn-done__head` (`.yn-done__title` e `.yn-done__value`), `.yn-done__text`, `.yn-dl`, `.yn-done__actions`; `data-state="partial"` quando ficou coisa para trás. Ver [O fim de um fluxo](#o-fim-de-um-fluxo) |
| | Passos | `.yn-flow` > um `<section>` por passo (ou `<div>`, `<form>`, `<fieldset>`), os outros com `hidden` |
| | Resposta de IA (extra) | `.yn-stream` (`--yn-lines`, `data-placeholder`). Ver [resposta de IA](extras/resposta-de-ia.md) |
| | Movimento | `.yn-opening` (a abertura), `.yn-pop` (extra: pulso no que é raro), `.yn-swap` (troca de ícone), `.yn-reveal` (extra: imagem que se revela), `.yn-peek` (extra: ficha ao lado), `data-yn-expand` / `data-yn-collapse` (card que cresce até o detalhe), `data-yn-copy` (copiar), `data-motion="off"` (desliga); ver [Movimento](#movimento) |
| | Crédito | `.yn-credit` |

## Qual botão usar

O peso do botão diz a importância da ação.

| Botão | Quando | Exemplo |
|---|---|---|
| **Principal** `--primary` | A ação que a pessoa veio fazer. **Um por tela**; com janela aberta, um por janela | "Novo pedido", "Salvar pedido" |
| **Secundário** `--secondary` | O que também dá para fazer aqui | "Exportar", "Filtros" |
| **Discreto** `--ghost` | Cancelar, voltar e o que se repete em cada linha | "Cancelar", o "…" da linha |
| **Link** `--link` | Ação miúda no meio do texto ou no fim de uma lista | "Limpar filtros", "Ver todos" |
| **Dividido** `.yn-btn-group` | Uma ação de sempre e, na seta, os outros jeitos de fazer a mesma coisa | "Novo pedido ▾": repetir o último, importar planilha |
| **Grupo** `.yn-btn-group` | Ações irmãs, do mesmo peso | Excel, PDF, imprimir |
| **Liga e desliga** `aria-pressed` | Fica marcado até a pessoa tirar. O texto não muda | "Só os meus", "Nota interna" |
| **Em cima de foto** `--glass` | Foto, vídeo ou mapa ocupando a área toda | Favoritar, compartilhar, "Minha posição" |
| **Perigo** `--danger` | Excluir e cancelar, na tela: só o texto em vermelho | "Excluir" |
| **Perigo cheio** `--danger-solid` | Só dentro da janela que confirma, dizendo o que vai sumir | "Excluir 3 pedidos" |

Regras:

1. **Volta atrás? Faça na hora e ofereça Desfazer** (`YNMovimento.avisar`). Não pergunte: arquivar, mover card, separar pedido. Com o aviso na tela, `Ctrl+Z` também desfaz.
2. **Não volta? Pergunte** (`YNMovimento.perguntar`), com o nome do item no título e o verbo no botão: "Excluir o pedido 4821?" e "Excluir pedido". Nunca "Sim" e "OK", e nunca o `confirm()` do navegador. Vai cancelar, recusar, perder ou inativar? Peça o motivo ali mesmo (`motivos`), de lista fechada: é ele que diz depois por que a venda se perde.
3. **Ações de uma linha da lista:** a que fica à vista é a própria linha, que abre a ficha; as outras vão no "…". Excluir é sempre a última, depois do risco (`<hr>`).
4. **Botão desligado diz o motivo:** `aria-disabled="true"` com `data-tooltip="Falta o CNPJ"`. Ele recebe foco, o clique não passa e, no celular, o motivo vira aviso. Sem motivo para dizer, esconda.
5. **Demora:** até 1 s, girando no próprio botão; de 2 a 10 s, em lote, "Enviando 3 de 12"; mais que isso, faixa ou aviso que deixa a pessoa sair da tela.
6. **A mesma altura na mesma linha:** botão, campo, filtro e escolha de visão têm 36px com mouse (28px no `--sm`) e 44px no dedo (48px na escolha de visão). Ninguém escreve altura na mão.
7. **Exportar ou apagar em massa:** só gestor, e fica registrado ([06](06-seguranca-lgpd.md)).

## Bloco, caixa ou moldura

Contorno cinza de canto arredondado em tudo é a cara de painel pronto. Aqui há três jeitos de juntar coisas, cada um com um motivo:

| Jeito | Como é | Para quê |
|---|---|---|
| **Bloco** `.yn-block` | Abre com um risco de 2px em tinta, o mesmo da aba escolhida. Sem caixa: o texto começa na margem da tela | Ler: pendências, ranking, meta, resumo. Os indicadores (`.yn-kpis`) já abrem assim |
| **Caixa** `.yn-card` | Contorno fino, canto de 8px, 16px de recuo | Um objeto: um cliente, um pedido, um produto, uma pergunta |
| **Moldura** `.yn-data` | Filtros, tabela e rodapé num contorno só | A lista de trabalho |

- **O que fazer agora abre a tela** em tamanho de título (`.yn-next--lead`), sem caixa: é a primeira coisa que se lê no Painel e na ficha. Um por tela.
- **Dinheiro em dois pesos**, como a assinatura CPDTech: o número em Bold, o "R$" e os centavos em Regular. O olho vai ao que importa e as duas casas deixam de pesar: `<p class="yn-kpi__value"><small>R$&nbsp;</small>62.940<small>,00</small></p>`.
- **Todo título de bloco fica em `.yn-head`**, com ação ou sem. 12px dentro do bloco, 24px entre blocos: `.yn-block`, `.yn-stack` e `.yn-cols` já dão esse vão.

## Lista de trabalho

A tela que mais se usa: pedidos, clientes, casos, anúncios. Filtros, tabela e rodapé numa moldura só (`.yn-data`), e **quem rola é a página**, não uma caixa: cabem mais linhas e o Voltar cai no mesmo lugar. Tela completa para copiar: [`ui/exemplos/pedidos.html`](../ui/exemplos/pedidos.html).

```html
<section class="yn-data" aria-label="Pedidos" data-yn-select="1 pedido selecionado|{n} pedidos selecionados">
  <div class="yn-toolbar">busca, botão Filtros, <form class="yn-filters" popover="auto">…</form>, <div class="yn-toolbar__end">ações da lista</div></div>
  <div class="yn-table-wrap">
    <div class="yn-bulk" role="group" aria-label="Ações dos pedidos selecionados" hidden>…</div>
    <table class="yn-table yn-table--list yn-table--fixed">
      <colgroup>uma <col> com largura para cada coluna</colgroup>
      <thead><tr>
        <th class="yn-table__check"><label><input type="checkbox" data-yn-all aria-label="Selecionar todos"></label></th>
        <th scope="col">Cliente</th><th scope="col">Pedido</th><th scope="col">Status</th>
        <th scope="col" class="yn-num" aria-sort="descending"><button class="yn-table__sort" type="button">Total</button></th>
        <th class="yn-table__actions"><span class="yn-sr-only">Ações</span></th>
      </tr></thead>
      <tbody><tr id="pedido-4817">   <!-- o id é o que o YNMovimento.mostrar procura -->
        <td class="yn-table__check"><label><input type="checkbox" data-yn-row aria-label="Selecionar pedido 4817"></label></td>
        <td class="yn-table__main" data-cell="title"><a href="/pedidos/4817">Mercado São Jorge</a></td>
        <td data-cell="meta">4817</td>
        <td data-cell="status"><span class="yn-badge">Para separar</span></td>
        <td class="yn-num" data-cell="value">R$&nbsp;3.480,00</td>
        <td class="yn-table__actions"><details class="yn-menu">…</details></td>
      </tr></tbody>
    </table>
  </div>
  <footer class="yn-data__foot"><p>1–50 de 312</p><p>Total do filtro <strong>R$&nbsp;84.930,20</strong></p><nav class="yn-pagination">…</nav></footer>
</section>
```

| Peça | Regra |
|---|---|
| Linha | 40px com mouse, 32px na densidade compacta, 48px no toque. A linha inteira abre a ficha (`.yn-table__main a`); Ctrl abre em outra aba |
| Colunas | Largura decidida no `<colgroup>`: nada dança ao ordenar ou trocar de página. **Some antes de entregar:** as que ficam sempre, até 766px; com as `support`, até 958px; com as `extra`, até 1.198px. Passou, a lista rola de lado e esconde o valor. Monitor grande ganha coluna, não coluna larga: `data-col="support"` aparece com 960px de área e `data-col="extra"` com 1.200px |
| Ordenar | `aria-sort` no `<th>` e `.yn-table__sort` dentro. A seta só aparece na coluna ordenada e onde o mouse está |
| Visões prontas | Abas em cima da lista, com contador: "Para separar 5", "Atrasados 2" |
| Filtros | Escritos uma vez: abertos na barra no computador, folha de baixo no celular. Até cinco; o que passar vira aba ou sai. O campo ligado fica marcado, com "Limpar" ao lado: não repita em etiqueta. `.yn-filter` (tracejado é disponível, cheio é aplicado, com × para tirar) é para tela sem barra de filtros |
| Marcar várias | Caixa na linha, Shift marca o intervalo, Esc limpa. A barra de ações cobre o cabeçalho, na mesma altura: nada pula. No celular é uma barra no pé da tela. `data-yn-rest` num botão dela ("Marcar todos") marca o que falta da página; linha marcada que o filtro escondeu continua contando, e a barra diz: "3 selecionados (1 fora do filtro)" |
| Sem dado | `<td data-label="Enviar até"></td>` vazia mostra "—" sozinha: nem zero, nem em branco |
| Copiar um número | `data-yn-text` na célula do pedido ou do rastreio: dois cliques selecionam o texto, sem abrir a ficha |
| Lista grande em React | Com mais de 100 linhas, ouça `yn-select-many` na área, chame `ev.preventDefault()` e marque ou desmarque as `ev.detail.caixas` com um `setState` só: `ev.detail.marcar` diz qual (`true` marca, `false` desmarca; o Desmarcar todos e o Esc também passam por aqui): marcar mil linhas cai de 7 segundos para 40 ms. Lista virtualizada (só parte das linhas no HTML) não usa `data-yn-select`: conte no estado e desenhe a `.yn-bulk` por ele. Em React, esconda a linha filtrada com `hidden={!bate(p)}` em vez de tirá-la com `.filter()`, senão ela some da conta e continua no estado. E, para a barra acompanhar o que muda sem clique (limpou depois de arquivar, o sistema marcou), chame `useEffect(() => { YNMovimento.contarSelecao(area.current); }, [selecionados, filtro])`. |
| Rodapé | Quantos de quantos, o total do filtro (calculado no banco) e a paginação. Fica preso embaixo enquanto a lista é maior que a tela. Com menos de 768px de área aparecem só o primeiro e o último item: se o total decide, ele vai no primeiro ("312 pedidos, R$ 84.930,20") |
| "Mostrar mais" ou páginas | Lista de que se lê o começo (conversas, histórico, resultado de busca): botão "Mostrar mais 50" (`.yn-btn--secondary`) no rodapé, ao lado de "50 de 312", e as que já estão na tela ficam. Lista que a pessoa percorre até o fim ou onde volta ao mesmo ponto: `.yn-pagination`. Nunca carregar sozinho ao rolar: o rodapé foge e ninguém sabe quanto falta |
| Ações da seleção | Até três, com verbo curto; a quarta vai para o "…". A primeira é a principal |
| Carregar | Primeira vez: linhas vazias com a forma da tabela, com o `data-cell` nas células que aparecem no celular. Depois: as linhas antigas ficam, mais claras (`aria-busy="true"` na `<table>`) |
| Endereço | Aba, filtro, ordem e página na URL, para o link funcionar |

**No celular, qual tabela?**

| Classe | Vira | Quando |
|---|---|---|
| `--list` | Duas linhas de texto por item (64 a 70px): nome e valor em cima, apoio e status embaixo | Lista de trabalho, comprida. Marque os quatro cantos com `data-cell="title"`, `"value"`, `"meta"` e `"status"`; o que não tem `data-cell` some no celular. Prazo e status na mesma lista: em cada linha, `"status"` vai na célula que pede atenção |
| `--stack` | Uma ficha por item, com rótulo (`data-label`). O comentário ao lado do valor desce para baixo dele quando não cabe | Poucas linhas, em que todo campo importa |
| `.yn-table-wrap--pin` | Rola de lado com a primeira coluna parada | Comparar colunas: mês a mês, loja a loja |

## Estrutura de um sistema

Todo sistema tem a mesma casca. Quem já usou um sistema da CPDTech acha tudo no mesmo lugar no próximo.

```
┌───────────────┬───────────────────────────────────────────────┐
│ .yn-sidebar   │ .yn-banner   (só quando há aviso da tela toda)  │
│               ├───────────────────────────────────────────────┤
│ marca     [⇤] │ .yn-topbar   [☰]  título            ação  [☾]  │
│ [empresa ▾]   ├───────────────────────────────────────────────┤
│               │ .yn-content                                   │
│ .yn-nav       │   o conteúdo da tela (usa a largura toda)     │
│  Painel       │                                               │
│  Pedidos  (3) │                                               │
│  Cadastros    │                                               │
│  Clientes     │                                               │
│               ├───────────────────────────────────────────────┤
│ [JR] Juliana  │ .yn-credit   Criado por CPDTech             │
└───────────────┴───────────────────────────────────────────────┘
```

| Peça | Classe | Para que serve | Quando usar |
|---|---|---|---|
| Casca | `.yn-shell` | Menu à esquerda, conteúdo à direita | Sempre |
| Menu lateral | `.yn-sidebar` | Fica parado enquanto a página rola; rola sozinho se for comprido | Sempre (some no modelo abas, no celular) |
| Linha de cima do menu | `.yn-sidebar__head` > `.yn-sidebar__brand` + `.yn-sidebar__toggle` | Assinatura do produto ou nome do cliente; botão de recolher | Sempre |
| Contexto | `.yn-menu.yn-menu--block` > `.yn-context` | Trocar de empresa, filial, loja ou equipe | Só se a pessoa trabalha em mais de uma |
| Navegação | `.yn-nav` | Páginas do sistema. Atual com `aria-current="page"`, grupos com `.yn-nav__label`, pendências com `.yn-count` | Sempre; até 8 itens por grupo |
| Usuário | `.yn-sidebar__user` | Avatar, nome, papel e menu (perfil, tema, sair) | Sistema com login |
| Fundo da gaveta | `.yn-scrim` | Escurece a tela atrás do menu aberto no celular | Modelo gaveta |
| Coluna principal | `.yn-main` | Tudo o que fica à direita do menu | Sempre |
| Faixa no topo | `.yn-banner` | Modo demonstração, sem internet, versão nova, integração parada | Só quando acontece |
| Barra do topo | `.yn-topbar` | Uma linha de 56px: botão do menu (`.yn-nav-toggle`, só no celular), o `h1` com um contexto curto em cinza ao lado (`.yn-eyebrow`: a loja, a hora da atualização), a ação principal e o botão de tema. No celular ela fica presa: o contexto desce para baixo do título e a ação com ícone `plus` vira só o ícone. As outras mostram o nome: o pedaço que não cabe vai em `<span class="yn-only-wide">` ("Abrir funil" no celular, "Abrir funil no CRM" no computador) | Sempre |
| Conteúdo | `.yn-content` | A tela em si, em grade com 24px entre blocos. Usa toda a largura que sobra ao lado do menu; tela de formulário ou de leitura usa `.yn-content--narrow` (960px) | Sempre |
| Crédito | `.yn-credit` | "Criado por CPDTech", uma linha pequena | Sistema de cliente |
| Abas embaixo | `.yn-tabbar` | Menu do celular no modelo abas | Modelo abas |

### Menu no celular: dois modelos

| Modelo | Para quem | Como monta |
|---|---|---|
| **Gaveta** (padrão) | Quem trabalha no escritório: CRM, SAC, financeiro, produção | `.yn-shell` + botão `.yn-nav-toggle` na barra do topo + `.yn-scrim`. Aberta = `data-nav="open"` no `.yn-shell`. Fecha ao tocar fora, no Esc e ao escolher um item. Ao abrir, o foco vai para o primeiro item; ao fechar, volta para o botão, os dois com `focus({ preventScroll: true })`: sem isso, fechar o menu joga a página para o começo. |
| **Abas embaixo** | Quem trabalha na rua: representante, entregador, vistoria | `.yn-shell.yn-shell--tabs` + `<nav class="yn-tabbar">` com **3 a 5** destinos (ícone + nome curto). O resto vai em "Mais", que abre uma folha de baixo (`.yn-sheet`). A barra encosta no pé da tela, de ponta a ponta. Botão flutuante (`.yn-fab`) e avisos sobem acima das abas sozinhos. |

No computador os dois são iguais: menu lateral fixo, que recolhe para só ícones com `data-sidebar="collapsed"` no `.yn-shell` (guarde a escolha no navegador; cada link leva `title` com o nome).

Telas completas para copiar: [`ui/exemplos/pedidos.html`](../ui/exemplos/pedidos.html) (lista), [`ui/exemplos/pedido.html`](../ui/exemplos/pedido.html) (ficha), [`ui/exemplos/menu-gaveta.html`](../ui/exemplos/menu-gaveta.html), [`ui/exemplos/menu-abas.html`](../ui/exemplos/menu-abas.html) e [`ui/exemplos/proposta.html`](../ui/exemplos/proposta.html) (página de apresentação, sem a casca) (abertas também na vitrine, seção **Telas completas**).

## Responsivo

**Mobile primeiro:** desenhe para 375px e depois aproveite o espaço maior. Representante, entregador e dono de loja usam o sistema no celular.

### Larguras

| Faixa | Largura | O que acontece |
|---|---|---|
| Celular | até 768px | Menu vira gaveta ou abas embaixo; uma coluna; 16px de margem lateral; barra do topo com uma linha só |
| Tablet e notebook pequeno | 769px a 1.247px | Menu lateral fixo (recolha se apertar); principal e apoio ainda empilhados; grades se ajustam sozinhas |
| Computador | a partir de 1.248px, com o menu aberto | Tudo lado a lado. A tela de trabalho usa toda a largura do monitor; formulário e texto param em 960px (`.yn-content--narrow`) |
| Tela de toque | qualquer largura com dedo (`pointer: coarse`) | Tudo que se aperta tem 44px; campos com letra de 16px (abaixo disso o iPhone dá zoom sozinho) |

O menu muda pelo tamanho do **aparelho** (corte de 768px). O resto muda pelo **espaço de onde está**. A página, o `.yn-content` e o `.yn-container` são áreas que respondem ao espaço (`container-type`):

| Peça | Muda quando a área tem menos de |
|---|---|
| Principal e apoio lado a lado (`.yn-cols`) | 960px |
| Ficha 360 (`.yn-split`) | 896px |
| Faixa de indicadores (`.yn-kpis`) | 1.136px, com quatro números: o ícone diminui e vai para a linha do nome; 896px: dois por linha; 544px: lista |
| Tabela `--list` | 768px |
| Formulário longo e caixa de mensagens | 720px |
| Tabela `--stack` | 640px |

Os cortes estão em `rem`: quem usa a letra do navegador maior recebe a versão estreita mais cedo, em vez de texto cortado. A mesma ficha num painel lateral estreito empilha como no celular, mesmo num monitor grande.

### Usar o espaço do monitor

- **Tela de trabalho** (lista, quadro, tabela, painel, caixa de mensagens) usa toda a largura que sobra ao lado do menu. Nada de quadro rolando de lado com metade do monitor vazia.
- **Nunca trave a largura da tela de trabalho.** Nada de `max-width` fixo nela nem em nada em volta dela:
  - nem `max-width: 1280px` (ou `var(--content-max)`, que saiu na v0.4.1);
  - nem `container`, `mx-auto` e as classes `max-w-5xl`, `max-w-6xl`, `max-w-7xl` e `max-w-screen-xl` do Tailwind.

  O quadro (`.yn-kanban`) abre as colunas que couberem e só rola de lado quando não cabem.
- **Monitor grande ganha coisa, não esticão:** mais coluna na lista (`data-col="extra"`), apoio ao lado do principal (`.yn-cols`). Uma linha de três palavras esticada em 1.600px é difícil de ler.
- **Tela de formulário ou de leitura** usa `.yn-content--narrow` (960px): linha comprida demais cansa.
- **Componente que mora num espaço menor que a tela** (painel lateral, metade da tela, card largo) fica dentro de `.yn-container`, para se ajustar à largura dele.

### O que cada peça vira no celular

| Peça | Computador | Celular |
|---|---|---|
| Menu | Lateral fixo, recolhível | Gaveta (botão ☰) ou abas embaixo |
| Barra do topo | Título, contexto e ações na mesma linha, 56px | Presa, com 56px; contexto embaixo do título; a ação de criar (`plus`) fica só com o ícone. Com busca ou escolha de visão dentro, ela não gruda |
| Indicadores (`.yn-kpis`) | Uma faixa com até 4 | O que manda em cima; os outros em lista, nome à esquerda e número à direita |
| Lista de trabalho (`--list`) | Tabela | Duas linhas de texto por item |
| Filtros da lista (`.yn-filters`) | Abertos na barra | Botão "Filtros" que abre folha de baixo, com "Ver 38 pedidos" |
| Ações em lote (`.yn-bulk`) | No lugar do cabeçalho da tabela | Barra no pé da tela, no alcance do polegar |
| Menu de ações (`.yn-menu`) | Ao lado do botão | Sobe de baixo, com o nome do item no topo |
| Filtros rápidos (`.yn-chips`) | Quebram linha | Uma linha que rola de lado |
| Quadro (kanban) | Colunas lado a lado | Rola de lado, uma coluna por vez |
| Caixa de mensagens | Lista e conversa juntas | Lista **ou** conversa (`data-view="thread"`), com botão de voltar |
| Ficha 360 | Resumo fixo à esquerda | Resumo em cima, abas embaixo |
| Formulário longo | Título da seção à esquerda | Seções empilhadas; Cancelar e Salvar numa barra no pé, que sobe com o teclado |
| Folha de baixo (`.yn-sheet`) | Janela no meio | Sobe de baixo, com título e botões parados |
| Botão flutuante (`.yn-fab`) | Evite | Carrinho ou "novo pedido" no canto de baixo |
| Grade de produtos | Quantos couberem | 2 por linha |

### Regras

1. **Nunca rolagem lateral na página.** Só rola de lado o que foi feito para isso: tabela larga, quadro, grade de tamanho e cor, filtros rápidos e abas. E só quando não há espaço sobrando na tela.
2. **Grade sem corte fixo:** `grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr))`. O `min(100%, …)` impede que a coluna estoure no celular.
3. **Altura de tela:** `100dvh`, não `100vh` (no celular a barra do navegador come parte do `100vh`).
4. **Coisa presa embaixo** (abas, botão flutuante, rodapé de formulário) soma `env(safe-area-inset-bottom)` para não ficar atrás da barra do iPhone. Os componentes já fazem isso; em página nova, use a linha de `viewport` de [Como carregar no sistema](#como-carregar-no-sistema).
5. **Nunca bloqueie o zoom** (`user-scalable=no` é proibido). A tela tem que funcionar com zoom de 200%.
6. **Imagem** com `max-width: 100%`, lugar reservado (`aspect-ratio`) e fundo neutro enquanto carrega. Ela aparece seca, sem clarear aos poucos.
7. **Texto longo quebra:** nome de cliente, e-mail e endereço usam `overflow-wrap: anywhere` ou cortam com reticências e mostram tudo no detalhe.
8. **Uma ação principal visível** no celular: no topo, no rodapé fixo do formulário ou no botão flutuante. Nunca escondida dentro de um menu.
9. **O teclado certo para cada campo** (tabela abaixo). Quem está na rua digita com um dedo.
10. **Nenhum gesto escondido:** deslizar a linha, segurar o botão ou puxar para revelar não substituem um botão à vista.

### O teclado de cada campo

| Campo | HTML |
|---|---|
| CNPJ | `inputmode="text" autocapitalize="characters" autocomplete="off"` (tem letras: [03](03-dados.md#cpf-e-cnpj)) |
| CPF, CEP, quantidade, código só de número | `inputmode="numeric"` (CEP com `autocomplete="postal-code"`) |
| Dinheiro, peso | `inputmode="decimal"` dentro de `.yn-affix`. O `data-yn-money` já põe sozinho; onde a ajuda fala em "50 mil", `inputmode="text"` |
| Telefone | `type="tel" autocomplete="tel"` |
| E-mail | `type="email" autocomplete="email" autocapitalize="none"` |
| Busca | `type="search" enterkeyhint="search"` |
| Código recebido por SMS | `inputmode="numeric" autocomplete="one-time-code"` |
| Senha | `type="password" autocomplete="current-password"` (ou `new-password`), com botão de mostrar |

Nunca bloqueie colar em campo nenhum, nem em senha.

- **Valor escrito nunca é apagado nem adivinhado.** O sistema diz o que entendeu ("Fica R$ 50.000,00") ou pergunta como escrever.
- **Escolher vários diz o que acontece com nenhuma marcada:** "ninguém recebe" ou "mostra todos". São opostos, e a caixa vazia sozinha não conta qual é.
- **"Marcar todas" vale para o que está à vista,** e com a busca escrita diz quantas são: "Marcar as 3 achadas".

### Como testar

No Chrome, F12 → ícone de celular (modo dispositivo). Confira cada tela que mudou em:

| Largura | Representa |
|---|---|
| 375px | Celular pequeno (iPhone SE, Android básico) |
| 390–430px | Celular comum |
| 768px | Tablet em pé (o corte) |
| 1280px | Notebook |
| 1440px ou mais | Monitor |

Em cada uma: **claro e escuro**, sem rolagem lateral, menu abrindo e fechando, nenhum texto cortado sem reticências, botões com 44px no celular. Preencha com o [dado feio](10-acabamento.md#o-teste-do-dado-feio): nome de 60 letras, R$ 1.284.930,20, 0 e 300 itens.


## Login: a primeira tela

É o que todo mundo vê primeiro, e a única tela fora da casca ([decisão 0018](../decisoes/0018-login.md)). Antes cada sistema inventava a sua, sempre um cartão no meio da tela. Tela completa para copiar, com os oito momentos funcionando: [`ui/exemplos/entrar.html`](../ui/exemplos/entrar.html).

**À esquerda o que está acontecendo, à direita o que fazer.** A tela abre com o risco de 2px dos blocos, sem caixa. No celular vira uma coluna, com a assinatura na altura da barra do topo: ao entrar, ela não sai do lugar. A altura do começo é fixa, então um aviso de erro não empurra a tela.

| Peça | Classe | O que vai nela |
|---|---|---|
| Moldura | `.yn-login` > `.yn-login__box` | A tela inteira; o `<main>` é a `__box` |
| Assinatura | `.yn-login__head` | A mesma do menu (`.yn-sidebar__brand`) ou o logotipo do cliente, até 32px de altura, e o botão de tema |
| Esquerda | `.yn-login__intro` | Um `h1` e uma frase: por que a pessoa está aqui. Aviso (`.yn-alert`) entra embaixo |
| Direita | `.yn-login__form` | Campos, o botão principal (`.yn-btn--block`) e um link |
| Ajuda | `.yn-login__help` | Quem dá acesso. Fica no pé da esquerda; no celular, depois do formulário |
| Crédito | `.yn-credit` | No pé da tela |

| Momento | Título | À esquerda | À direita |
|---|---|---|---|
| Entrar | Entrar | O que se faz no sistema, em uma frase | E-mail ou usuário, senha, "Esqueci a senha" |
| Recusado | Entrar | O mesmo | Na senha: "E-mail ou senha não conferem." Nunca diga qual dos dois. O e-mail fica, e o foco volta para a senha já selecionada |
| Sessão vencida | Entre de novo | "Sua sessão venceu. Depois de entrar, você volta para o pedido 48213." | E-mail preenchido, foco na senha |
| Primeiro acesso | Crie a sua senha | "A senha é só sua: ninguém da equipe consegue ver." | Um campo só, com mostrar, dizendo quantos caracteres faltam |
| Esqueci a senha | Crie uma senha nova | "Diga o e-mail que você usa para entrar. Mandamos um link para criar outra." | E-mail já preenchido e "Mandar o link" |
| Link enviado | Veja o seu e-mail | "Se juliana@... estiver cadastrado, o link chega em alguns minutos. Olhe também o spam." | "Mandar de novo em 60 s" |
| Segundo fator | Confirme que é você | De onde vem o código | Um campo só (`inputmode="numeric" autocomplete="one-time-code"`), que aceita colar com espaço |
| Sem internet | Entrar | `.yn-alert` que some quando a conexão volta | O botão continua ligado; ao tentar, o motivo |

Regras:

1. **A recusa não diz qual dos dois está errado**, não apaga o e-mail e devolve o foco para a senha, já selecionada.
2. **"Esqueci a senha" vem depois do botão.** Entre o e-mail e a senha, o Tab passaria por ele toda vez.
3. **Um campo de senha, com "mostrar"**, no lugar de pedir para repetir. A senha à mostra some ao enviar: o navegador só oferece guardar campo de senha, e ninguém lê por cima do ombro enquanto carrega.
4. **Colar e gerenciador de senhas sempre funcionam:** `autocomplete` certo em cada campo, nada de bloquear `paste`. Bloquear reprova na WCAG 2.2 (3.3.8).
5. **Campo preenchido pelo navegador fica na cor do padrão.** O Chrome pinta de azul e o Firefox de amarelo; o `componentes.css` já cuida.
6. **O foco começa no primeiro campo vazio** só onde há teclado de verdade. No celular o teclado cobriria a tela antes de a pessoa ler.
7. **Não entra:** foto ou ilustração ao lado, fundo cinza com cartão, "Bem-vindo de volta", ícone dentro do campo, "Lembrar de mim" que não faz nada, "Ambiente seguro" com cadeado, ano de copyright.
8. **Campo a mais** (filial, loja, empresa) entra depois da senha, como um `select` que lembra a última escolha.
9. **Senha aceita, o botão continua "Entrando"** até a tela nova aparecer. Voltar para "Entrar" enquanto ela carrega parece que falhou, e o segundo clique manda tudo de novo.
10. **O erro sai quando a pessoa começa a corrigir,** e o "Sem internet", quando a conexão volta. Vermelho embaixo de campo já preenchido confunde.
11. **Recarregar fica no mesmo momento, com o mesmo e-mail, e o Voltar do navegador volta um momento.** O e-mail vai no `history.state`, nunca no endereço.

O que o servidor precisa fazer está em [06](06-seguranca-lgpd.md#login-e-sessão).

## Visão geral: a tela do gestor no celular

**Todo sistema tem uma tela chamada "Visão geral".** É o que o dono ou o gestor abre no celular, longe da mesa, para responder em 10 segundos: **o que precisa de mim agora** e **como o negócio está**. Não é o sistema inteiro encolhido: é um recorte ([decisão 0014](../decisoes/0014-visao-geral-no-celular.md)).

O conteúdo muda em cada sistema; a estrutura é sempre a mesma. Tela de exemplo: [`ui/exemplos/visao-geral.html`](../ui/exemplos/visao-geral.html).

| Parte | Como é |
|---|---|
| Nome e rota | "Visão geral", em `/visao-geral`. Primeiro item do menu do gestor. O painel grande do computador chama "Painel", nunca "Visão geral" |
| Quem vê | Só papel de gestão (dono, gerente, administrador). Os outros papéis abrem na tela de trabalho deles |
| Topo | "Visão geral" com "Atualizado às 14:32" ao lado, em cinza (`.yn-eyebrow`), e botão de atualizar |
| Abas | Se dividir, `.yn-segmented` com **Hoje** primeiro e depois o período (**Mês** ou **Semana**). No máximo 3 |
| Blocos | De 3 a 6 por aba, cada um num `.yn-block`: pendências em `.yn-links` (a linha inteira é o link) e, só no projeto com o extra [ranking e régua de meta](00-processo-de-criacao.md#base-e-extras), meta em `.yn-meter` e equipe em `.yn-ranking`; números em `.yn-kpis`, com a lista que explica o número logo embaixo (`.yn-links`), e aprovação em `.yn-decision`. Uma coluna no celular; no monitor, `.yn-cols` põe o trabalho (pendências, números e a lista) de um lado e a equipe do outro |
| Instalar | Card "Deixe a Visão geral na tela do celular", que some depois de instalado ou dispensado ([05](05-stack-e-projeto.md#instalável-no-celular-todo-sistema)) |

Regras:

1. **Feita para 375px.** Uma coluna, sem tabela, sem quadro, sem rolagem lateral. No computador a mesma rota se abre em dois lados (`.yn-cols`); lá quem manda é o Painel.
2. **Primeiro o que pede decisão** (aprovação parada, prazo vencido, integração com erro), depois o número do dia e, se houver meta combinada, a meta.
3. **Cada bloco é um número ou uma lista curta** (até 5 linhas), com comparação ("vs. ontem", "62% da meta") e **um toque que leva à tela que trabalha aquele número, já filtrada**. Número que não leva a lugar nenhum sai.
4. **Só leitura e ação de um toque** (Aprovar ou Recusar, com `.yn-decision`). Nada de formulário aqui.
5. **De 3 a 6 blocos por aba.** O sétimo vai para o Painel. Tudo o que importa cabe em duas telas de rolagem.
6. **Uma régua só.** Os números saem das mesmas consultas do Painel (`data/queries.ts`). Nunca refazer a conta nesta tela: o gestor não pode ver um total no celular e outro no computador.
7. **Todos os estados:** carregando, erro, sem dados e vazio. Vazio aqui é boa notícia: "Nada esperando você hoje."
8. **A segurança é a mesma.** O ícone instalado pede login como qualquer acesso, e os números obedecem à RLS do papel.

**O que entra é combinado, não adivinhado.** Na fase 1 a IA pergunta ao dono; na fase 2 ela propõe os blocos, com o motivo de cada um e o que deixou de fora, e espera a aprovação ([00](00-processo-de-criacao.md#a-visão-geral-de-cada-sistema)). Cada domínio traz uma sugestão de partida em [dominios/](dominios/).


## Resposta na hora: o clique não trava

Vale em todo sistema, com ou sem extra. Quase sempre a culpa não é do servidor: ou a peça não dá sinal, ou a tela refaz conta que não precisava.

**Os quatro prazos de um clique:**

| Prazo | O que a pessoa vê | De onde veio o número |
|---|---|---|
| **Na hora** (0 ms) | A peça muda no aperto: escurece ou afunda 1px. Toda peça que se clica: botão, filtro, aba, menu, linha, conversa, sanfona | Apple: sem estado apertado, o botão parece que não respondeu. Google: vale para todo componente que se toca |
| **Até 200 ms** | A tela muda: o resultado aparece ou a janela abre | Google (INP): até 200 é bom, acima de 500 é ruim |
| **Só depois de 300 ms** | "Salvando". Terminou antes? Vai direto para "Salvo". Apareceu? Fica pelo menos 300 ms, para não piscar. É só o rótulo que espera: o resultado chega ao sistema na hora | Vercel: espere de 150 a 300 ms. Adobe espera 1 segundo no botão. GitHub, Stripe e Microsoft mostram na hora |
| **No fim** | ✓ e a palavra no passado, no próprio botão: "Salvo", "Enviado", "Copiado". Se o resultado já aparece na tela (o pedido entrou na lista, a página mudou), não precisa de outro aviso: só o leitor de tela é avisado (`YNMovimento.anunciar`) | Google e Microsoft trocam o rótulo do botão; a IBM mostra no lugar dele; o GitHub põe um ✓ ao lado, ao copiar |

O padrão já faz os quatro: o primeiro no `componentes.css`, os outros no `YNMovimento.salvar`. O que depende de cada sistema:

| Regra | O que acontece sem ela | Como fazer |
|---|---|---|
| **A tela muda antes de o trabalho começar** | Uma conta de meio segundo congela a tela e nem o "Salvando" aparece | `YNMovimento.salvar(botao, tarefa)` já espera a tela pintar. Fora dele: `await new Promise(r => setTimeout(r))` e só então calcule |
| **Peça sua também reage no aperto** | No celular não há mouse em cima: sem estado apertado, a pessoa toca de novo | `:active` com `var(--color-pressed)`, e a regra do mouse em cima leva `:not(:active)`, senão ela ganha. Item de lista no iPhone é o aparelho que acende (`-webkit-tap-highlight-color`): ali o `:active` acende até quando a pessoa só rola |
| **Menu abre no aperto; ação, no soltar** | Menu que espera soltar parece lento. Ação que não espera tira a chance de desistir arrastando para fora | O `.yn-menu` já abre assim, e apertar, arrastar e soltar em cima do item também vale, como no Mac e no Windows. Botão que grava continua no `click` |
| **Anime só `transform` e `opacity`** | Largura, altura e margem refazem a página a cada quadro; sombra e filtro redesenham a peça | As do padrão já são assim. As exceções são pequenas e tocam uma vez: a cor e a sombra curta do botão, do card que abre e da chave (120 ms, só na volta), a marca da linha que clareia (400 ms) e o recorte da foto (extra) |
| **Uma animação por propriedade** | Duas na mesma propriedade saem da placa de vídeo e gastam o processador enquanto a tela está aberta | Precisa de atraso antes de aparecer? Use `visibility`, não `opacity` |
| **Fechou? Some primeiro, anima depois** | Quem fecha já está indo para o próximo clique | Janela e menu fecham na hora; quem anima é a abertura |
| **Escureceu, travou** | Fundo escuro em algo que não trava faz a pessoa clicar fora sem precisar | `showModal()` só quando ela não pode mexer no resto. Ficha ao lado, menu e aviso não escurecem. Precisa olhar a lista para preencher? Não é gaveta: é a página, ou a ficha ao lado se o projeto tem esse extra |
| **Nada gira escondido** | O navegador continua desenhando sem ninguém ver: 16 esqueletos fora da tela gastavam de 25% a 50% do processador | Tire do HTML quando o dado chega. Em React, renderize um ou outro |
| **Janela, ficha e troca de página sem transição do navegador** (`startViewTransition`, `<ViewTransition>` do React, `viewTransition` no link) | O navegador fotografa a página inteira e segura a tela: medimos de 0,05 a 0,4 s, e o clique dado nesse meio se perde | `showModal()`, ou `data-yn-expand` no projeto que tem o extra. Página troca seca |
| **Página comprida desenha só o que está à vista** | Trocar o tema ou abrir uma janela recalcula milhares de peças | `content-visibility: auto; contain-intrinsic-size: auto 400px` em cada card, dia ou coluna, a partir de umas mil peças na tela; antes disso não muda nada. Em linha de tabela só ajuda onde ela vira ficha (`.yn-table--list` no celular, com `contain-intrinsic-size: auto 2.5rem`: 4.000 linhas caíram de 16,7 para 1,1 s), e corta o menu que abre dentro da linha. O certo é paginar de 50 em 50. No React, `useDeferredValue` na lista filtrada |
| **Leia tudo, depois escreva** | Medir e mudar peça por peça, num laço, refaz a conta a cada volta | Um laço que lê, outro que escreve |
| **Arrastar mexe só na peça** | Arrastar, digitar e escolher cor ficam pesados | A tela inteira muda quando a mão para (80 a 150 ms) ou solta |
| **Peça que se arrasta com o dedo barra o `touchmove`** | O Chrome do celular engole o toque dado até um segundo depois de um arrasto rápido: a pessoa troca de foto, toca em Fechar e nada acontece | `touchmove` com `passive: false` e `preventDefault()` enquanto o gesto é da peça, além do `touch-action`. As do padrão já são assim |
| **Nada de espera de propósito** | A tela parada um segundo e meio "para dar tempo de ver que salvou", ou um "digitando" de mentira, custa o mesmo que lentidão de verdade | Vá para a próxima tela na hora: o `avisar` continua aparecendo nela |

**Como conferir:** no Chrome, aba Performance com a CPU 4 vezes mais lenta. Clique nas cinco ações que a equipe mais usa. Passou de 200 ms do clique até a tela mudar, conserte. `YNMovimento.vigiar()` avisa no console o que passou disso. A régua do Chrome para tela pesada: um clique não gasta mais de 40 ms refazendo mais de 100 peças no layout ou 300 no estilo.

Medido nas telas de exemplo, com o processador 4 vezes mais lento: 92 cliques, metade em até 32 ms, 98% em até 104 ms, nenhum acima de 200. Abrir o cartão, que parava a tela por 433 ms, hoje para cerca de 70 com esse freio e 20 sem ele.

## Movimento

O movimento serve para três coisas: **confirmar** que deu certo, **guiar o olho** quando a tela muda e **mostrar o que está na frente**. Fora isso, ele não existe. O motivo está em [decisoes/0013](../decisoes/0013-movimento-com-regra.md); o acabamento (de onde a janela sai, voltar para a lista, passos, fim de um fluxo), em [decisoes/0022](../decisoes/0022-acabamento-de-movimento.md).

**A pergunta que decide:** *se eu tirar esta animação, a pessoa perde alguma informação?* Se não perde, tire.

### As três regras

1. **Quanto mais se usa, menos se mexe.** Dezenas de vezes por dia (menu, busca, aba, filtro, tema, salvar): sem animação, ou até 120 ms. Algumas vezes por hora (janela, aviso, passo): até 200 ms para entrar e 120 para sair. Raro (abertura do login, fim de um fluxo, meta batida): até 400 ms, que é teto, não meta. Tela usada o dia inteiro (quadro de produção, fila do SAC) desliga o resto com `data-motion="off"` na área.
2. **A animação nunca segura o clique.** A tela responde primeiro; o movimento acompanha. É a [regra da Apple](https://developer.apple.com/design/human-interface-guidelines/motion): ninguém espera uma animação acabar para poder fazer alguma coisa.
3. **Quem pede menos movimento é atendido.** O padrão segue o "reduzir movimento" do aparelho e aceita `<html data-motion="off">` como preferência guardada da pessoa. Nos dois casos tudo abre na hora; só o "carregando" continua girando.

### Tokens

| Token | Valor | Uso |
|---|---|---|
| `--duration-fast` | 120 ms | Cor, borda, toque do botão, ficha ao lado |
| `--duration-normal` | 200 ms | Janela, aviso, passo, foto e cartão que crescem, troca de ícone |
| `--duration-slow` | 400 ms | O teto: a abertura, o fim de um fluxo, a marca da linha que clareia, a foto que se revela e o pulso do que é raro |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | A curva padrão: sai rápido e pousa devagar |
| `--ease-move` | `cubic-bezier(0.2, 0, 0, 1)` | O que já está na tela e anda de um ponto a outro: a foto que cresce |
| `--ease-draw` | `cubic-bezier(0.5, 0.5, 0.2, 1)` | O risco que corre. Só da abertura (`.yn-opening`) e do fim (`.yn-done`) |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Passa um pouco do ponto e volta: só o pulso |

Nunca escreva duração ou curva na mão. No Tailwind: `duration-120`, `duration-200`, `duration-400`, `ease-out`, `ease-move` e `ease-spring`.

### Os detalhes, e quem faz assim

Cada um está funcionando na [vitrine](https://systemdesing.vercel.app/#movimento), com o código para copiar. Os endereços de cada fonte estão lá, no próprio card.

**Em todo projeto:**

| Detalhe | Por quê | Como | Quem faz |
|---|---|---|---|
| Confirmar no próprio botão | A pessoa vê que deu certo onde ela já está olhando | `YNMovimento.salvar(botao, tarefa)`: aperta, "Salvando" se demorar, ✓ e "Salvo". À mão: `data-state="done"` | Google e Microsoft no próprio botão; IBM e GitHub ao lado dele |
| Ícone que troca | Copiou, ligou, marcou: o ícone diz o estado | `.yn-swap` com dois ícones; liga com `data-on`, `aria-pressed="true"` ou `data-state="done"` no botão. `data-yn-copy="texto"` copia e troca | Vercel e Linear. GitHub, Radix e shadcn trocam sem animar, e também serve |
| Escurecer só quando trava | Fundo escuro quer dizer "resolva isto antes" | `.yn-modal`, `.yn-drawer` e `.yn-sheet` abertos com `showModal()` | Apple, Stripe, Atlassian |
| O que se usa toda hora não anima | Animação repetida trinta vezes por hora vira espera | `.yn-menu`, `.yn-combobox` e `.yn-tabs` abrem secos: não acrescente animação neles | Apple, Material, Atlassian |
| Botão grande e perto (lei de Fitts) | Alvo longe ou pequeno erra e cansa | `.yn-btn--block` logo abaixo do último campo, em formulário curto (login, pagamento); 44px no dedo | Apple |
| Poucas opções (lei de Hick) | Quanto mais opção, mais a pessoa demora | No menu ficam as ações mais usadas, com ícone; o resto vai para "Mais opções" ou sai | Apple |
| Resposta em até 200 ms | Passou disso, parece que travou | [Resposta na hora](#resposta-na-hora-o-clique-não-trava); `YNMovimento.naHora(...)` mostra o resultado antes de o servidor confirmar | Google |
| A janela sai de onde a pessoa clicou | O olho já está ali. Ao fechar, a linha em que ela estava fica marcada por um instante | Nada a fazer: vale em `.yn-modal`, `.yn-drawer`, `.yn-sheet` e `YNMovimento.perguntar` | Ant Design, Apple, Atlassian |
| [Voltou, está no mesmo lugar](#voltar-para-a-lista) | Ninguém procura de novo onde parou | `<a href="/pedidos" data-yn-back>` na ficha. Na lista, nada a fazer | Apple, em toda lista do iPhone. O Baymard testou o contrário e a pessoa se perde |
| Mostrar o que acabou de ser criado | "Cadê o pedido que eu fiz?" | `YNMovimento.mostrar("pedido-4821")` | Atlassian |
| [Um passo empurra o outro](#passos-numa-janela) | A pessoa sente se foi ou se voltou | `.yn-flow` | Google, Shopify, Microsoft |
| A conversa entra por cima da lista, no celular | Diz qual está na frente e para onde o Voltar leva | Nada a fazer: `data-view="thread"` na `.yn-inbox` | O iPhone, e quem o imita (Flutter, Ionic) |
| [O fim fica na tela](#o-fim-de-um-fluxo) | O que levou minutos para fazer não termina num aviso que some em 4 segundos | `.yn-done` | Governo britânico, Ant Design, Stripe, Shopify |
| A abertura | A assinatura do padrão em movimento: o risco corre e o título sai de trás dele | `.yn-opening` no `.yn-login` e no primeiro `.yn-block` de uma proposta. Uma vez só; dentro da casca não faz nada | Apple (página do iPhone) e Deutsche Bahn (a linha da marca). Login de empresa grande costuma ficar parado: é escolha de marca, e sai tirando a classe |

**Extra, só no projeto que pede** ([base e extras](00-processo-de-criacao.md#base-e-extras)):

| Detalhe | O projeto pede quando | Como | Quem faz |
|---|---|---|---|
| [Ficha ao lado da lista](extras/ficha-ao-lado.md) | Alguém confere um registro atrás do outro, no computador | `data-yn-peek` na tabela | Notion, Attio, HubSpot, Airtable, Jira, GitHub |
| [Cartão que cresce](extras/movimento-de-vitrine.md) | Poucos cartões grandes, com foto; abre um, olha e volta | `data-yn-expand` no card | App de consumo e loja. Nenhuma das 13 ferramentas de trabalho que lemos fala dele na própria ajuda |
| [Foto que se revela](extras/movimento-de-vitrine.md) | Foto de produto em página de venda | `.yn-reveal` no `<img>` | Site de propaganda |
| Pulso na confirmação | O que acontece no máximo uma vez por dia: venda ganha, meta batida, mês fechado | `{ pulso: true }` no `salvar` ou `data-pulse` no botão | Atlassian (só no que é raro) |
| [Resposta de IA que chega aos pedaços](extras/resposta-de-ia.md) | A tela mostra a IA escrevendo | `.yn-stream` + `YNMovimento.receber(p)` | Vercel (Streamdown e AI SDK) |
| [Som](extras/som.md) | Os olhos estão em outro lugar: conferência com leitor de código, balcão esperando pedido | `ui/som.js` | Honeywell, Uber Eats, Goomer, Shopify |
| [Foto que cresce da miniatura](extras/fotos-e-audio.md#ver-grande) | Já vem no extra de fotos. Visor seu: `YNMovimento.crescer` | `data-yn-view` | Apple, Microsoft, Ant Design |

**Ficou de fora, e por quê:**

| Efeito | Por que não |
|---|---|
| Lista que estica no fim (elástico) | O iPhone, o Android e o Mac já fazem sozinhos; no Windows a lista só para, como em todo programa. Refazer por cima briga com a rolagem. A classe `.yn-elastic` continua existindo, sem efeito, para não quebrar quem usa |
| Desfoque na troca de ícone | Existe em galeria de efeito e em aplicativo nativo de iPhone. Das 6 ferramentas de trabalho que olhamos, nenhuma usa, e é receita pronta de pacote de instruções para IA |
| Anel e fundo verde no "Salvo" | Não achamos em nenhuma das 14 empresas que lemos. O botão branco virava um segundo bloco cheio, e o anel dobrava o trabalho do navegador |
| Ondinha no toque (Android) | É a assinatura do Google. Dura 450 ms e não diz nada que escurecer na hora já não diga. O próprio Google já a marca como aposentada |
| Bloco que sobe ao aparecer na tela; cartão que se mexe com o mouse em cima | É o que mais parece feito por IA, e não diz nada a quem usa. Está no guia da própria Anthropic |
| Botão em pílula e canto de 20px | Moda de 2026: não muda leitura nem velocidade |
| Rastro no que corre (motion blur) | O nosso movimento dura de 120 a 200 ms: o olho já junta sozinho. Nenhuma ferramenta de trabalho que abrimos mostra rastro |
| Camadas em velocidades diferentes (parallax) | Depende de rolar a página, enjoa parte das pessoas e não diz nada sobre o pedido. Ficou só o que o iPhone faz na conversa do celular: a tela de trás anda menos |
| Palavra com outra cena ou brilho correndo por dentro (track matte) | Repete sem parar e gasta o aparelho o tempo todo. Aqui a página parada gasta zero |
| Imagem que pica (glitch) | Num sistema parece erro de verdade, e a pessoa liga para o suporte. Tela que pisca ainda põe em risco quem tem epilepsia ([WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)) |
| Granulado de filme (grain) | Atrás de letra de 14px, disputa com o número que a pessoa precisa ler. A Microsoft, que usa, deixa só no menu que abre e fecha |
| Brilho em volta (glow) | Quem usa a sério usa como sinal de que a IA está escrevendo, não como enfeite. Em botão e fundo é o que mais parece feito por IA |
| Título que surge de trás do risco em tela de trabalho | A tela abre dezenas de vezes por dia: vira espera. Só no que é raro, pela `.yn-opening` |

### Voltar para a lista

A pessoa abre o pedido, olha e volta. A linha aparece na mesma altura da tela, marcada, com o filtro de antes. Vale com páginas separadas e com roteador, mesmo que os pedidos cheguem depois da tela. Se ela rolar, tocar ou digitar antes, o script desiste: quem manda é ela.

```html
<!-- Na ficha -->
<nav class="yn-breadcrumb" aria-label="Você está em"><ol><li><a href="/pedidos" data-yn-back>Pedidos</a></li><li aria-current="page">4821</li></ol></nav>
```

- **A lista não muda nada** se é uma `.yn-table` com `.yn-table__main` ou um `.yn-kanban`. Em outra lista de links, ponha `data-yn-return` na caixa dela.
- **React:** `<Link to={YNMovimento.voltarPara("/pedidos")} data-yn-back>`. O endereço já vem com o filtro, desde que ele esteja no endereço, como o padrão pede ([Lista de trabalho](#lista-de-trabalho)).
- **Roteador que sobe a página para o topo** depois de trocar a tela não atrapalha: por 200 ms a linha volta para a altura dela.
- O que fica guardado é o endereço da lista, com o filtro e a busca, e a altura da linha: só naquela aba, até fechar. O login do padrão (`.yn-login`) zera. **Login próprio? Apague no Sair,** com `sessionStorage.removeItem("yn-lugar")`: sem isso, quem entrar depois na mesma aba volta para a lista com o filtro da pessoa anterior.

**Criou, moveu ou chegou?** `YNMovimento.mostrar("pedido-4821")` leva a lista até a linha (o `id` do `<tr>` ou do cartão) e marca por 1,6 s. **Avise que criou na hora,** sem esperar por ela: a resposta pode levar 3 s, e com a tela muda a pessoa cria de novo. É promessa: `await` devolve `false` se a linha não apareceu, quase sempre porque o filtro esconde; aí diga num segundo aviso. Com a lista já de volta, `{ espera: 300 }` responde antes. O que chega sozinho leva `{ rolar: false }`: marca sem tirar a pessoa de onde ela está.

### Passos numa janela

```html
<div class="yn-flow">
  <section><h2>Escolha a planilha</h2>...</section>
  <section hidden><h2>Confira as colunas</h2>...</section>
  <section hidden><h2>Tudo pronto</h2>...</section>
</div>
```

Mostre um e esconda os outros com `hidden` (em React, `hidden={passo !== 2}`). Avançar vem da direita, voltar vem da esquerda, e o foco vai para o título do passo novo. Na janela, a altura é a do passo maior: os botões não fogem do mouse. Isso pede todos os passos na página, com `hidden`. Passo que o React põe e tira diz o número, `<section key={passo} data-step={passo}>`, e a altura vira a de cada um: deixe para fora da janela. Os momentos do login (`.yn-login__box`) fazem igual: `data-momento="esqueci"` no `.yn-login__intro` e no `.yn-login__form` de cada um, os outros com `hidden`. Em React, `<Fragment key={n}>` em volta dos dois, com `data-step={n}` em cada um. Só para telas em ordem: aba, menu e troca de página continuam secos.

**Cadastro que a mesma pessoa faz vinte vezes por dia?** Ponha `data-motion="off"` no `.yn-flow`: o passo troca na hora, e a altura e o foco continuam. É a regra de sempre: quanto mais se usa, menos se mexe.

### O fim de um fluxo

Pedido enviado, mês fechado, planilha importada, cliente cadastrado: o fim toma o lugar do formulário e fica. Diz o que aconteceu, o número, o que vem depois e o próximo passo.

```html
<section class="yn-done" aria-labelledby="fim-t">
  <header class="yn-done__head"><h2 class="yn-done__title" id="fim-t">Pedido enviado</h2><p class="yn-done__value">R$ 3.455,20</p></header>
  <p class="yn-done__text">A loja confere o estoque e confirma por WhatsApp ainda hoje.</p>
  <dl class="yn-dl yn-dl--rows"><div><dt>Pedido</dt><dd>48214</dd></div></dl>
  <div class="yn-done__actions"><button class="yn-btn yn-btn--primary">Novo pedido</button><button class="yn-btn yn-btn--secondary">Mandar o comprovante</button></div>
</section>
```

- **Tire o formulário da tela** (`hidden`, ou no React `{enviado ? <Fim /> : <Formulario />}`): o foco vai sozinho para o título, e o leitor de tela diz que deu certo.
- **Ficou coisa para trás?** `data-state="partial"`: o risco fica reto, sem o ✓, e o botão principal resolve o que faltou ("Pôr preço nos 12").
- **Não deu certo não é fim.** A pessoa continua no formulário, com o motivo no `.yn-alert`.
- **Não é para salvar um campo** nem para o que se faz vinte vezes por dia: ali é o "Salvo" no botão.
- Serve na tela, numa coluna e dentro da janela. O título é `h2`: o `h1` já está na barra do topo. Em página sem a casca (proposta, página pública), `h1`. O ✓ passa 12px acima do bloco: não ponha `overflow: hidden` colado nele.

### O script `ui/movimento.js`

O CSS dá a cara. O que depende de clique, teclado, rolagem ou carga de imagem vem de [`ui/movimento.js`](../ui/movimento.js), sem dependência, carregado no `<head>` com `defer` (linha em [Como carregar no sistema](#como-carregar-no-sistema)).

**Funciona sozinho**, também em conteúdo criado depois (React, lista paginada):

| Na tela | O que acontece |
|---|---|
| `<details class="yn-menu">` | Com o mouse, abre no aperto; setas, Home, End e Esc; um menu por vez; fecha ao clicar fora; abre por cima de tudo (a tabela não corta) e, no celular, sobe de baixo |
| `aria-busy` ou `aria-disabled` num `.yn-btn` | O clique não passa, mas o foco fica. No dedo, o `data-tooltip` do botão desligado vira aviso com o motivo |
| Janela, painel e folha abertos com `showModal()` | Saem do lado do clique. Ao fechar, somem na hora, a tela já responde, e só a luz volta em 120 ms. A linha de onde a janela saiu fica marcada |
| `data-yn-back`, `.yn-flow`, `.yn-done` e `.yn-opening` | [Voltar para a lista](#voltar-para-a-lista), [passos](#passos-numa-janela), [fim de um fluxo](#o-fim-de-um-fluxo) e a abertura, que acontece uma vez só |
| Clique duplo | O segundo clique, no mesmo ponto e em menos de 350 ms, não vale quando o primeiro mudou a tela: a linha arquivada saiu e a de baixo subiu, a janela abriu ou fechou, o passo avançou, o formulário virou o fim. Ninguém leu nada nesse tempo. O [governo britânico](https://design-system.service.gov.uk/components/button/) segura o segundo clique do botão por 1 segundo |
| `data-yn-follow` no `.yn-thread__body` | A conversa abre no fim e acompanha. Quem está lendo lá em cima fica onde está e vê "2 novas", que leva à primeira que não viu; mensagem antiga que entra em cima não tira a leitura do lugar; mandou pela caixa de escrever (mensagem, nota interna, arquivo que demora a subir), vai para o fim. É como WhatsApp e [Stream](https://getstream.io/chat/docs/sdk/react-native/ui-components/scroll-to-bottom-button/) fazem. Não escreva `scrollIntoView` a cada mensagem |
| `aria-keyshortcuts="n"` ou `"/"` | O atalho escrito no botão ou no campo funciona, menos enquanto se digita. `<html data-shortcuts="off">` desliga |
| `data-yn-select` numa lista, com `data-yn-row`, `data-yn-all` e `data-yn-clear` nas caixas | Marca várias linhas: Shift marca o intervalo, Esc limpa e a barra `.yn-bulk` aparece com a contagem |
| `<td class="yn-table__main"><a href>` | A linha inteira abre a ficha; Ctrl ou o botão do meio abre em outra aba |
| Gaveta aberta (`data-nav="open"`) | O resto da tela sai do Tab; ao fechar, o foco volta para o botão do menu |
| `data-yn-rest` na barra de seleção | Marca o que falta da página |
| `data-yn-text` numa célula | Dois cliques selecionam o texto, sem abrir a ficha |
| `<dialog data-yn-guard="Descartar...?">` | Esc ou `data-yn-close` com algo escrito pergunta antes de jogar fora. Em React, mude o estado no `onClose`, que sai em todo jeito de fechar, não só no `onCancel` |
| `data-yn-pref="tema"`, `"cor"`, `"vidro"` ou `"densidade"` | [Aparência](#aparência-o-que-a-pessoa-escolhe): aplica, guarda e acompanha as outras abas |
| `data-yn-tabs` na fila de abas | Clique e setas trocam a aba e mostram o painel do `aria-controls`. Para guardar a aba no endereço, ouça `yn-tab` (`ev.detail.aba`), não o `click`. Em React a aba é estado: deixe sem o `data-yn-tabs` e sem o `tabindex`, para o Tab passar por todas |
| `.yn-qty` e `.yn-grade` | Entrar no campo já seleciona o número: digitar 12 não vira 212 |
| `data-yn-show-password` no botão de dentro do `.yn-password` | Mostra e esconde a senha sem perder o cursor; esconde de novo ao enviar. O revisor de texto do navegador fica desligado: ele manda o que está escrito para um servidor |
| `data-yn-caps` num `.yn-hint` com `hidden`, no mesmo `.yn-field` | Aparece enquanto o Caps Lock está ligado |
| `data-yn-peek="id"` na tabela (extra) | Com 1.120px de área, a ficha abre ao lado e a lista continua viva; menor que isso, abre a página |
| `data-yn-expand="id"` num card ou botão (extra) | O card cresce até virar o `<dialog id="id">`; `data-yn-collapse` (e Esc) encolhe de volta |
| `data-yn-copy="texto"` ou `data-yn-copy-from="id"` | Copia, troca o ícone do `.yn-swap` e diz "Copiado" por um instante |
| `.yn-reveal` (extra) | A imagem abre de um lado para o outro quando termina de carregar |

**O resto é chamada:**

| Função | Para quê |
|---|---|
| `YNMovimento.salvar(botao, tarefa, { salvando, salvo, falhou, direto, pulso })` | O botão fica apertado e travado contra clique duplo na hora; passou de 300 ms, diz "Salvando"; terminou, ✓ e "Salvo". Largura e foco não mudam. A tarefa recebe `diz("Enviando 3 de 12")`, para contar o andamento no próprio botão. `direto: true` quando ela copia, abre outra aba ou escolhe arquivo (o navegador exige o próprio clique). `pulso: true` só no que é raro. Se der erro, o botão volta, o motivo sai num aviso e o erro segue para quem chamou; `falhou: false` cala o aviso, para a tela que já mostra o erro. `{ error }` do Supabase e `ok: false` do `fetch` contam como erro (em `perguntar` e `naHora` também), e o motivo sai em português: a mensagem que você escreveu no `raise exception` (com inicial maiúscula), sem permissão, registro repetido ou a frase com o código |
| `await YNMovimento.perguntar({ titulo, texto, acao, perigo, motivos, executar, fazendo, feito, cancelar })` | Com `motivos`, pede o motivo de lista fechada antes de encerrar ("Outro" pede uma frase). No lugar do `confirm()`: janela do sistema, foco no botão de voltar quando é perigoso, botão que diz `fazendo` ("Excluindo"), aviso `feito` no fim e erro do servidor escrito na própria janela. Se a ação já é cancelar, o outro botão vira "Voltar" |
| `YNMovimento.avisar(texto, { desfazer })` ou `{ acao, executar }` | Aviso rápido. Com `desfazer`, fica 10 s, para de contar com o mouse ou o foco em cima, aceita `Ctrl+Z` e, se a volta falhar, diz e oferece "Tentar de novo". `{ acao: "Ver", executar: () => abrir(4822) }` leva ao que acabou de chegar ou de ser criado, sem atalho |
| `await YNMovimento.mostrar("pedido-4821", { rolar, espera })` | Depois de criar, mover ou receber: traz a linha (o `id`, ou a própria) para a vista e marca por um instante. Ela pode nascer depois: espera até 3 s, ou o `espera` que você disser, em ms. Devolve `false` se não apareceu. `{ rolar: false }` para o que chega sozinho |
| `YNMovimento.voltarPara("/pedidos")` | O endereço da lista como a pessoa deixou, para o `<Link>` do React |
| `YNMovimento.crescer(miniatura, foto)` e `.encolher(foto, miniatura)` | A mesma foto, da pequena à grande e de volta. Só para visor seu: o do extra de fotos já faz. Chame `crescer` depois de abrir e `encolher` antes de fechar. A grande leva `width` e `height`: sem tamanho, só abre. Em internet lenta, a pequena fica no lugar até ela chegar |
| `YNMovimento.preferir("cor", "petroleo")` | O mesmo que `data-yn-pref`, pelo código; `""` volta ao padrão |
| `YNMovimento.receber(p)` | Extra: [resposta de IA que chega aos pedaços](extras/resposta-de-ia.md) |
| `YNMovimento.sugerir(campo, { procurar, escolher, vazio })` | Busca com lista (`.yn-combobox`): espera parar de digitar, ignora resposta atrasada, marca o trecho achado e diz quantos achou. Devolve a função que desliga (o retorno do `useEffect`). Em React, a escolha fica no estado: `escolher: c => setPedido(p => ({ ...p, cliente: c }))`, e digitar de novo limpa a escolha |
| `YNMovimento.anunciar(texto)` | Fala com o leitor de tela sem mexer na tela: "12 pedidos encontrados" |
| `YNMovimento.confirmar(botao, "Salvo")` | Só o ✓ e a palavra |
| `YNMovimento.pulsar(elemento)` | Pulso. É extra: só no que acontece no máximo uma vez por dia, como a meta batida |
| `YNMovimento.trocar(elemento, true)` | Liga ou desliga um `.yn-swap` |
| `YNMovimento.expandir(card, dialog)` e `.recolher(dialog)` | O mesmo do atributo, quando quem abre é o código |
| `YNMovimento.naHora({ aplicar, enviar, desfazer })` | Mostra o resultado na tela, envia e desfaz se o servidor recusar |
| `YNMovimento.vigiar()` | Avisa no console a interação que levou mais de 200 ms para mudar a tela |

```js
// Salvar: resposta na hora e confirmação no fim
salvar.addEventListener("click", () => YNMovimento.salvar(salvar, () => api.salvarPedido(pedido)));

// Volta atrás? Faz e oferece Desfazer
await api.arquivar(ids);
YNMovimento.avisar(ids.length + " pedidos arquivados.", { desfazer: () => api.desarquivar(ids) });

// Não volta? Pergunta, com o nome do item e o verbo no botão
const sim = await YNMovimento.perguntar({
  titulo: "Excluir o pedido 4821?",
  texto: "Os itens e o histórico somem para todos. Isso não pode ser desfeito.",
  acao: "Excluir pedido",
  perigo: true,
  fazendo: "Excluindo",
  feito: "Pedido 4821 excluído.",
  executar: () => api.excluirPedido(4821)   // a janela só fecha quando termina; se falhar, ela diz por quê
});

// Carrinho: o contador sobe antes de o servidor responder
YNMovimento.naHora({
  aplicar: () => { total.textContent = ++itens; },
  enviar: () => api.adicionarAoCarrinho(produto),
  desfazer: () => { total.textContent = --itens; }   // o aviso sai sozinho; falhou: "..." troca o texto
});
```

- **Sem o script**, a tela abre e funciona: o menu é um `<details>`, a tabela é uma tabela, a imagem aparece. Teclado nos menus, seleção em lote, atalho, pergunta e aviso dependem dele.
- **React:** o que é estado fica no estado (`data-state={salvo ? "done" : undefined}`, `aria-pressed`, `data-on`, `hidden`). Os atributos e as classes acima funcionam sem mais nada, menos `data-yn-tabs`, e `perguntar` e `avisar` podem ser chamadas de qualquer lugar. `salvar` troca o texto do botão por fora do React, então só serve em botão de rótulo fixo: `onClick={ev => { YNMovimento.salvar(ev.currentTarget, () => api.salvar(dados)).catch(() => {}); }}`. Rótulo com número ou que muda (`Separar {n} pedidos`) sai errado: ali, `aria-busy` e `data-state` vêm do estado. `stopPropagation()` num `onClick` do React desliga os `data-yn-*` que estão dentro, porque o script escuta no documento: tire-o ao migrar.
- **Menu próprio do sistema** (Radix, Headless UI) não usa `<details class="yn-menu">`: os dois não brigam.
- **CSP:** o `script-src` de [`templates/vercel.json`](../templates/vercel.json) já libera o endereço do padrão, **só nesta versão**. Trocou o link, troque a versão na CSP: com a antiga, a tela publicada abre sem estilo, e no computador isso não aparece.

### O que não fazer

- Animação que se repete sozinha para chamar atenção (piscar, pular, balançar).
- Animar a entrada de cada linha de tabela ou de cada item de lista.
- Segurar o clique para a animação aparecer: a animação nunca atrasa a tela.
- Transição de página inteira.
- `.yn-flow` em aba, menu ou telas sem ordem, e `.yn-done` no lugar do "Salvo" do botão.
- `naHora` em pagamento, emissão de nota, envio de mensagem ou qualquer coisa que não dá para desfazer: nesses, o botão trava e espera o servidor.
- Segurar para confirmar, deslizar para revelar, digitar o nome para liberar o botão: gesto escondido, que ninguém descobre sem alguém ensinar.
- Card que sobe ou cresce no mouse. O mouse em cima acende a peça, nunca muda o lugar nem o tamanho dela.
- Bloco que sobe ou clareia ao aparecer na tela enquanto a pessoa rola.
- Botão que se enche sozinho como barra de progresso sem saber quanto falta.

## Ícones: Lucide

- Biblioteca única: **[Lucide](https://lucide.dev)** (gratuita, mesmo traço em todos os ícones). Nunca emoji, Font Awesome ou ícone de outra família.
- **Traço 1,75.** Tamanhos: **16px** em botões e campos, **18px** no menu (20px recolhido e nas abas embaixo), **20px** no ícone do número (`.yn-kpi__icon`), **24px** em destaque.
- Web: `<script src="https://cdn.jsdelivr.net/npm/lucide@1.49.0/dist/umd/lucide.min.js" integrity="sha384-7mWwAGEOOlxvEBR+Mpy0eVhGL+9abGHkZtVoTs+dvrWkI5g00lyMaAxRIK+rqXGt" crossorigin="anonymous" defer></script>`, `<i data-lucide="search"></i>` e `lucide.createIcons()` no fim da página. O `componentes.css` já força o traço e o tamanho.
- React (Lovable, v0): pacote `lucide-react` com `strokeWidth={1.75}` e `size={16}`.
- Botão só com ícone sempre tem `aria-label`.

## Crédito "Criado por"

Obrigatório no fim de todo sistema entregue a cliente (regras de marca em [01-marca.md](01-marca.md#crédito-criado-por)):

```html
<footer class="yn-credit">Criado por <a href="https://cpdtech.com.br" rel="noopener" target="_blank">CPDTech</a></footer>
```

Uma linha só, como marca d'água: texto de 12px, cinza, sem moldura, sem linhas dos lados e sem maiúsculas. O nome fica sublinhado ao passar o mouse. Quando o símbolo em vetor existir, ele entra antes do nome: `<img class="yn-credit__mark" src="/simbolo-yn.svg" alt="">`.

Em produto CPDTech, a assinatura do menu também leva ao site (sem sublinhado até passar o mouse, `.yn-sidebar__brand a`):

```html
<div class="yn-sidebar__brand"><a href="https://cpdtech.com.br" rel="noopener" target="_blank">CPD<span class="yn-light">Tech</span></a><span class="yn-sidebar__product">CRM</span></div>
```

## Regras de interface

1. **Um botão principal por tela e um por janela aberta**, e ele é o único bloco cheio. Tela só de ler não precisa de nenhum. O resto é secundário ou discreto; menu, filtro e página atual nunca usam a cor cheia.
2. **Contraste mínimo 4,5:1** entre texto e fundo, e 3:1 no contorno de campo, no sinal de status e no foco. A vitrine confere isso para a cor do cliente.
3. **Mobile primeiro.** Representante de vendas usa o sistema no celular, na rua. Funciona em 375px sem rolagem lateral (ver [Responsivo](#responsivo)).
4. **Espaçamento só na escala** (`--space-1` a `--space-16`, múltiplos de 4px): 12px dentro do assunto, 24px entre blocos, 48px entre seções.
5. **Bordas pouco arredondadas** (4, 6 e 8px; 12px só na barra que flutua). Visual sóbrio, nada de "bolha".
6. **Sem efeitos:** sem degradê, brilho ou sombra pesada. A única luz é a do [acabamento](10-acabamento.md#a-matéria-das-peças): neutra, fraca e só no que se aperta. Sombra grande só no que flutua; vidro, só no projeto que pede ([Vidro](extras/vidro.md)). A versão 3D do logo nunca entra em sistema.
7. **Tema claro e escuro em todo sistema, sem exceção.** Começa igual ao aparelho, a pessoa troca pelo botão do topo e a escolha fica guardada (ver [Tema claro e escuro](#tema-claro-e-escuro-obrigatório)). O tema escuro vem **só dos tokens**: proibido remapear a paleta do framework ou sobrescrever classe por classe (`.dark .bg-white {…}`).
8. **Foco do teclado sempre visível** (contorno na cor do texto). Proibido `outline: none` sem substituto.
9. **Nada de cor crua:** nem `#2563eb` no código, nem `bg-blue-600` do Tailwind. Só tokens e as classes da ponte.
10. **Texto mínimo de 12px.** Nada de 10 ou 11px, nem em selo ou metadado.
11. **Um `h1` por tela.** O título da página; o resto é `h2`/`h3`. Nenhuma linha pequena em cima dele: o contexto vai ao lado.
12. **Botão só com ícone tem `aria-label`** (o `title` sozinho não basta).
13. **Área de toque de 44px** no celular (`pointer: coarse`) para botão, campo e item de lista. O `componentes.css` já aumenta sozinho.
14. **Sem itálico** em lugar nenhum (nem para "mensagem apagada"): use o texto secundário.
15. **Movimento com motivo:** a peça reage no aperto, a tela muda em até 200 ms, o que se usa toda hora abre sem animação e nada pisca sozinho (ver [Movimento](#movimento)).
16. **Status é sinal e palavra** (`.yn-badge`), sem pílula. Cor sozinha nunca é a informação.
17. **Caixa só para o que é um objeto** (lista, janela, item repetido). Bloco de leitura abre com risco. Nunca caixa dentro de caixa (ver [Bloco, caixa ou moldura](#bloco-caixa-ou-moldura)).
18. **Rótulo em caixa normal.** Maiúscula espaçada só na assinatura "CPDTECH".
19. **Volta atrás, faz e oferece Desfazer; não volta, pergunta** com o nome do item. Nunca o `confirm()`, o `alert()` ou o `prompt()` do navegador.

As outras medidas de acabamento e os 19 sinais de tela gerada estão em [10-acabamento.md](10-acabamento.md).
