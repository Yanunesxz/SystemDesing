# Changelog

Todas as mudanças relevantes do padrão ficam registradas aqui.
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e versões em [SemVer](https://semver.org/lang/pt-BR/).

## Acesso - 2026-12-26

Nenhum arquivo de `ui/` mudou: a versão continua a 0.10.0, e sistema nenhum precisa subir.

### Mudado

- **O padrão é fechado** ([decisão 0024](decisoes/0024-padrao-fechado.md)). O repositório deixa de ser público e o jsDelivr deixa de ser caminho: cada sistema serve a própria cópia, em `public/padrao/v0.10.0/`. Os links da seção 5 do `PADRAO-CPDTECH.md` já vêm assim, e o Anexo traz o comando que copia com acesso ao repositório.
- **A vitrine só abre com a conta do Google de quem o dono liberou.** A senha única e o link com `?chave=` saíram. Como ligar e liberar: "Quem entra", no README.
- `templates/vercel.json`: a CSP não libera mais o jsDelivr do padrão, e a pasta `/padrao/` ganhou cache de um ano.

### Adicionado

- `conferir.yml` reprova link público do padrão nos documentos e testa a porta da vitrine com um Google de mentira.

## [0.10.0] - 2026-12-23

### Mudado

- **Visual de ferramenta** ([decisão 0016](decisoes/0016-visual-de-ferramenta.md)). Quem troca os links recebe a cara nova sem mudar código. **Avise quem usa antes de subir:** a tela muda.
  - Um bloco cheio por tela, o botão principal. Menu, filtro, aba, paginação e quadrado da empresa marcam com véu de tinta.
  - Status é sinal com forma (○ ◐ ● ✓ ×) e palavra em tinta. A pílula saiu.
  - Rótulo em caixa normal: `.yn-eyebrow`, cabeçalho de tabela e grupo do menu perderam a maiúscula espaçada.
  - Texto em `#141414`. Tema escuro em quatro degraus (página, menu, card, o que flutua): nenhuma peça fica mais escura que o fundo onde está.
  - **Acabamento das peças** ([decisão 0020](decisoes/0020-acabamento-das-pecas.md)): o que se aperta tem relevo (fio de luz, contorno e sombra curta), o que se preenche tem rebaixo e o que só se lê é liso. Com o mouse, a luz acende na hora; apertou, ela apaga e a peça afunda; desligou, fica chapada. O botão principal sai inteiro da cor do cliente (o preto vira `#1F1F1F`, o branco `#F0F0F0`), a página atual do menu vira placa, e o vermelho cheio do tema escuro deixa de ser coral. **Botão com ícone fica 4px mais largo.**
  - Alturas por token: botão e campo com 36px (eram 40), pequeno com 28px (eram 32), linha de tabela com 40px (chegava a 65), barra do topo com 56px (eram 89; no celular, 121). No dedo tudo continua com 44px.
  - Raio de card e janela: 8px (eram 10).
  - **Bloco de ler abre com um risco de 2px em tinta, sem caixa** (`.yn-block` e `.yn-kpis`). Caixa é para o que é um objeto (cliente, pedido, produto); moldura, para a lista de trabalho.
  - **Dinheiro em dois pesos**, como a assinatura CPDTech: o número em Bold, "R$" e centavos em Regular (`<small>` dentro de `.yn-kpi__value`).
  - **O que fazer agora abre a tela** em tamanho de título (`.yn-next--lead`), no Painel e na ficha.
  - Próximo passo, decisão, aviso e vazio sem laje, tarja lateral nem ícone em quadradinho.
  - No celular, a barra do topo fica presa, com o contexto (loja, código do pedido) embaixo do título.
- **Base e extras** ([decisão 0019](decisoes/0019-base-e-extras.md)): o que serve para todo projeto vem ligado; o resto (cor por pessoa, vidro, altura das linhas, abas embaixo, quadro, mensagens, catálogo, ranking...) vem desligado. A IA analisa o projeto, recomenda com o motivo e o dono aprova. A tabela está na seção 0 do `PADRAO-CPDTECH.md`.
- **No celular, as abas embaixo e as ações presas no pé vão de ponta a ponta,** encostadas na borda, com fundo cheio.
- **Toda peça que se clica reage no aperto,** no mouse e no dedo: menu, filtro, aba, escolha de visão, paginação, conversa, sanfona, linha de tabela. Antes, 4 de 15; no celular, o resto parecia travado.
- **`YNMovimento.salvar`:** o botão fica apertado e travado na hora, e "Salvando" só aparece depois de 300 ms. O trabalho começa depois que a tela pintou. O "Salvo" fica com ✓ e palavra, sem fundo verde nem anel; o pulo virou opção (`pulso: true`), para o que é raro. O resultado chega ao sistema na hora: só o rótulo espera para não piscar. **Antes de subir a versão, procure no sistema o `salvar` que copia, abre outra aba ou escolhe arquivo e ponha `direto: true`:** o navegador só deixa isso dentro do próprio clique.
- **Com o mouse, o menu abre no aperto** (no dedo, ao soltar, para não abrir quando a pessoa só quer rolar).
- **`YNMovimento.vigiar` avisa a partir de 200 ms** (eram 400): é o limite do Google para clique bom.
- **A troca de ícone (`.yn-swap`) perdeu o desfoque, e a `.yn-elastic` perdeu o efeito:** o aparelho já faz o elástico sozinho. A classe continua, para não quebrar quem usa.
- **Botão principal reage ao mouse** se afastando da cor do texto: o preto clareia, o da marca escurece. Em 5.832 cores, nenhuma fica com texto abaixo de 4,5:1 (antes, 31% ficavam).
- **`ui/movimento.js` também cuida das ações:** teclado nos menus, clique duplo, atalhos, seleção em lote, pergunta e aviso. Carregue em todo sistema.
- **O `PADRAO-CPDTECH.md` não traz mais o CSS inteiro** (era 55% do documento). Quem usava o Anexo baixa os arquivos da tag, com o comando que está no fim dele. O workflow `conferir.yml` acompanha.
- `ui/tailwind.css`: raio `lg` com 8px e classes novas (`bg-overlay`, `bg-backdrop`, `bg-veil*`, `border-line-field`, `text-disabled`, `bg-primary-pressed`, `bg-mark-*`, `fill-chart*`). Troque o bloco `@theme` inteiro.
  - **Param de funcionar, sem erro no build:** `shadow` sozinho, `shadow-xs` e de `shadow-lg` a `shadow-2xl`, `drop-shadow-*`, `blur-*`, `backdrop-blur-*`, `tracking-*` (menos `tracking-tight`) e de `text-6xl` para cima. É de propósito: são os enfeites que a tela gerada mais usa. Procure por elas antes de subir.
- Visão geral se abre em dois lados no monitor (`.yn-cols`), em vez de parar em 960px, e mostra embaixo do número do dia a lista que o explica (`.yn-links` com segunda linha e valor).
- **Toque mais leve no celular e no tablet:** em lista comprida, cada toque num botão fazia o navegador refazer a lista inteira. Numa página de teste com 40 pedidos, o trabalho de cada toque caiu de 66 para 7 ms com o processador 4 vezes mais lento. Para isso o `.yn-main` deixou de ser esticado pela grade. Tela com altura travada (`h-dvh overflow-hidden` na casca) continua rolando por dentro dele. Faixa sua vai dentro do `.yn-main`, não solta na casca.

### Adicionado

- **Ícone colorido no número** ([decisão 0023](decisoes/0023-icone-no-numero.md)): `.yn-kpi__icon` dentro de cada `.yn-kpi`, com a cor dizendo a situação (`data-tone`; sem ele, em tinta). Continua uma faixa só, com o número que manda e a comparação embaixo. A regra 19 não conta esse ícone.
- **Extra: cada pessoa escolhe a cor** ([decisão 0017](decisoes/0017-aparencia-e-vidro.md)): 15 cores prontas (`data-accent`), uma **cartela** com 19 cores em 9 tons, de clicar (`.yn-palette`), uma **roda** com todas, de arrastar (`.yn-wheel`), a **régua** que escurece até o preto (`.yn-tone`) e o **código**, para colar a cor da marca. Tudo no script [`ui/cor.js`](ui/cor.js), que só o projeto com este extra carrega. Mora em Configurações da conta e vai junto para o outro aparelho. A cor é uma só, igual no claro e no escuro, e a letra do botão se lê em todas. Muda botão, página atual, aba, caixa, chave, etapa, progresso, gráfico e balão de uma vez; status não muda.
- **A cor do cliente também é uma só nos dois temas.** O gerador da vitrine não cria mais um tom para o escuro: a cor escura ganha contorno e as marcas finas se ajustam sozinhas. Quem já tem dois tons no `tema-cliente.css` pode apagar o segundo; se deixar, continua funcionando.
- **Extra: vidro no que flutua** ([decisão 0017](decisoes/0017-aparencia-e-vidro.md)): com `data-glass="on"` no `<html>`, ou só na área com foto ou mapa, as barras do celular, os menus e os avisos deixam ver, desfocado, o que passa por trás. `.yn-glass` é a barra sua; `.yn-btn--glass`, o botão em cima de foto. Legível com qualquer fundo (medido em 5.832 cores) e cheio sozinho em aparelho fraco e para quem pediu menos transparência. Código para app nativo com `expo-glass-effect` em [`docs/extras/vidro.md`](docs/extras/vidro.md).
- **Aparência** sem código no sistema: `data-yn-pref` num botão, opção ou chave. O `ui/movimento.js` aplica, guarda no aparelho e acompanha as outras abas (`YNMovimento.preferir`). O botão de lua e sol é `data-yn-pref="tema" value="alternar"`. [`templates/tema.js`](templates/tema.js) traz o script do `<head>` pronto.
- **Configurações da conta:** a tela pronta em [`ui/exemplos/configuracoes.html`](ui/exemplos/configuracoes.html), com Perfil, Aparência, Avisos e Segurança ([docs/02](docs/02-visual.md#configurações-da-conta)).
- **Extra: ficha ao lado da lista** ([docs/extras](docs/extras/ficha-ao-lado.md)): `data-yn-peek` na tabela. No monitor, com 1.120px de área, a ficha abre à direita, a lista continua viva e a seta passa para o próximo. É como Notion, Airtable, Jira e GitHub fazem.
- **Extra: movimento de vitrine** ([docs/extras](docs/extras/movimento-de-vitrine.md)): cartão que cresce e foto que se revela saem do que todo projeto tem.
- **Resposta na hora** ([docs/02](docs/02-visual.md#resposta-na-hora-o-clique-não-trava)): os quatro prazos de um clique (na hora, 200 ms, 300 ms e no fim), de quem veio cada número e o que fazer em cada sistema.
- **Quem faz assim:** cada detalhe de acabamento e de movimento diz, na vitrine, que empresa usa, com o endereço. E a lista do que ficou de fora, com o motivo.
- **Loja aberta dentro do Instagram, do Facebook ou do TikTok** ([domínio e-commerce](docs/dominios/ecommerce.md#loja-aberta-dentro-do-instagram-do-facebook-ou-do-tiktok)): página troca seca, porque no Android a transição entre páginas pode travar ou deixar a loja branca.
- **[`ui/exemplos/`](ui/exemplos/)** e a vitrine mostram a base; os extras ficam numa seção só deles.
- **Lista de trabalho** (`.yn-data`): barra com filtros, ordenar com estado, marcar várias linhas (Shift marca o intervalo, Esc limpa), ações em lote sem empurrar a lista, linha que abre a ficha, rodapé com total. No celular, `--list` mostra cada item em duas linhas de texto (64px, eram 223). Tela pronta em [`ui/exemplos/pedidos.html`](ui/exemplos/pedidos.html).
- **Componentes:** `.yn-kpis` (faixa de indicadores, com `.yn-kpi--lead`; passou de 4 números, quebra em linhas alinhadas), `.yn-btn-group` (colado ou dividido), `.yn-btn--link`, `.yn-btn--danger-solid`, botão que liga e desliga (`aria-pressed`), `.yn-filter` (filtro com valor), `.yn-head`, `.yn-links`, `.yn-cols`, `.yn-meta`, `.yn-affix`, `.yn-choice`, `.yn-field--short`, `.yn-table--fixed`, `.yn-table-wrap--pin`, `.yn-empty--start`, `.yn-skip`, `.yn-swatches`, `.yn-block`, `.yn-next--lead`.
- **Vão sem inventar classe:** `.yn-stack` (24px entre blocos), `.yn-stack--sm` (12px dentro do assunto) e `.yn-row` (botões lado a lado).
- **Janela que não perde o que foi escrito:** `data-yn-guard` no `<dialog>` pergunta antes de descartar; `data-yn-close` no × e no Cancelar. Na lista, `data-yn-rest` marca o que falta da página, `data-yn-text` deixa copiar o número sem abrir a ficha, e o evento `yn-select-many` marca mil linhas em React de uma vez.
- **`YNMovimento.perguntar`** (no lugar do `confirm()`), **`YNMovimento.avisar`** com Desfazer ou Ver e **`YNMovimento.anunciar`** (leitor de tela).
- **Encerrar com o motivo** ([docs/03](docs/03-dados.md)): `YNMovimento.perguntar` com `motivos` pede o motivo de lista fechada antes de cancelar, recusar, perder ou inativar. Até 6 ficam à vista, mais que isso vira lista, "Outro" pede uma frase, e o banco recebe o código.
- **Versão leve dos arquivos** ([`ui/min/`](ui/min/)): os links do padrão passam a apontar para ela. Mesmo desenho, conferido em 36.900 peças, com metade do peso: 62 KB no lugar de 134, já comprimido. Os arquivos de `ui/` continuam, com os comentários.
- **Conversa que não puxa quem está lendo:** `data-yn-follow` no `.yn-thread__body`. Abre no fim, acompanha, e quem está lá em cima fica onde está e vê "2 novas". Quem manda mensagem, nota interna ou arquivo vai ao fim. Antes cada sistema rolava para o fim a cada mensagem. O campo de escrever cresce com o texto.
- **Clique duplo não pega o que apareceu no lugar:** a linha arquivada some e a de baixo sobe, a janela abre ou fecha, o passo avança. O segundo clique, em menos de 350 ms, não vale. Funciona sozinho.
- **Acabamento de movimento** ([decisão 0022](decisoes/0022-acabamento-de-movimento.md)): a tela muda e a pessoa não perde o fio.
  - **A janela sai de onde a pessoa clicou,** fecha sem corte e deixa marcada a linha em que ela estava. Vale para a pergunta, o painel e a folha, sem mudar código.
  - **Voltou da ficha, está no mesmo lugar da lista:** `data-yn-back` no link de volta. Mesma altura, mesmo filtro, linha marcada, com páginas separadas ou com roteador.
  - **`YNMovimento.mostrar("pedido-4821")`:** leva a lista até o que acabou de ser criado, movido ou de chegar, e devolve `false` quando o filtro esconde, para o sistema dizer no aviso.
  - **Passos numa janela** (`.yn-flow`): avançar vem da direita, voltar vem da esquerda, a altura não muda e o foco vai para o título. O login faz igual, e a conversa no celular entra por cima da lista.
  - **O fim de um fluxo fica na tela** (`.yn-done`): o que aconteceu, o número, o que vem depois e o próximo passo, no lugar do formulário. O risco que abre os blocos termina num ✓.
  - **A abertura** (`.yn-opening`): no login e na primeira tela de uma proposta, o risco corre e o título sai de trás dele, uma vez só.
  - A gaveta e as folhas do celular entram e saem com a luz junto, e o aviso rápido clareia em vez de sumir num corte. Tokens novos: `--ease-move` e `--ease-draw`.
- **Extra: som** ([docs/extras](docs/extras/som.md), `ui/som.js`): certo, erro, aviso e venda, para quem confere com leitor de código ou espera pedido sem olhar para a tela. Nasce desligado.
- **Extra: resposta de IA que chega aos pedaços** ([docs/extras](docs/extras/resposta-de-ia.md)): `.yn-stream` e `YNMovimento.receber`. Palavra por palavra, sem a linha pular, e nunca como HTML.
- **Extra: dinheiro digitado** ([docs/extras](docs/extras/campos.md), `ui/campos.js`): `data-yn-money` lê "50 mil", "1,5 mi", "R$ 1.250,5" e o que vem colado da planilha, diz na hora "Fica R$ 50.000,00" e guarda centavos. Na dúvida ("12,345") pergunta, e não apaga. As contas rodam no servidor também.
- **Extra: escolher vários** (`.yn-pick`, no mesmo arquivo): de 5 a 2.000 opções, com busca sem acento, Shift que marca a faixa e a conta no pé. Serve no formulário e dentro do menu de filtro.
- **Extra: fotos e arquivos** ([docs/extras](docs/extras/fotos-e-audio.md), `ui/midia.js`): miniaturas do mesmo tamanho, com o que está indo e o que não foi em cima da própria foto; ver grande na tela inteira, passando de uma para a outra; tirar com Desfazer.
- **Extra: áudio** (`.yn-audio`, no mesmo arquivo): ouvir igual em todo navegador, um por vez, em 1x, 1,5x e 2x; gravar, ouvir antes e só então mandar. O microfone é solto sempre.
- **Extra: período e linha no tempo** ([docs/extras](docs/extras/painel.md), `ui/painel.js`): "este mês" compara com os mesmos dias do mês passado, as setas andam um período do mesmo tamanho e o que foi escolhido fica no endereço, tudo no dia de São Paulo. A linha é desenhada a partir da tabela, para no último dia que já aconteceu e abre um buraco onde faltou medida.
- **Extra: copiar e mandar** (`.yn-copy`, no mesmo arquivo): link com prazo, senha provisória que sai da página em dois minutos e WhatsApp com o texto pronto.
- **Partes de um todo** (`.yn-parts`, só CSS): uma barra dividida, com o número ao lado do nome, no lugar da pizza.
- **`YNMovimento.sugerir`:** a busca com lista pronta (`.yn-combobox`). Setas, Enter e Esc, trecho achado em negrito com ou sem acento, resposta atrasada ignorada e botão de cadastrar quando não acha. Antes cada sistema escrevia a sua.
- **Login** ([decisão 0018](decisoes/0018-login.md)): a tela que faltava (`.yn-login`). À esquerda o que está acontecendo, à direita o que fazer; no celular, uma coluna com a assinatura no lugar da barra do topo. Oito momentos prontos em [`ui/exemplos/entrar.html`](ui/exemplos/entrar.html): entrar, senha errada, sessão vencida, primeiro acesso, esqueci a senha, link enviado, segundo fator e sem internet. No [docs/06](docs/06-seguranca-lgpd.md#login-e-sessão), a função que traduz a recusa do Supabase.
- **Senha com "mostrar"** (`.yn-password` com `data-yn-show-password`): não perde o cursor, esconde de novo ao enviar e avisa do Caps Lock. Antes, ou o sistema escrevia o seu, ou a pessoa digitava no escuro.
- **`data-yn-tabs`:** as abas trocam de painel sozinhas, com clique e teclado.
- **`.yn-only-wide` e `.yn-only-narrow`:** o que aparece só no computador ou só no celular. Serve para encurtar o nome da ação na barra do topo ("Abrir funil" no celular) e tirar dela a busca ou a escolha de visão. A regra 17 do Diagnóstico avisa quando a barra passa de uma linha no celular.
- **Densidade:** `data-density="compact"` (computador, linha de 32px) e `data-density="touch"` (tablet na produção, balcão: alvo de 52px).
- **Tokens:** `--color-surface-overlay`, `--color-scrim`, `--color-border-field`, `--color-text-disabled`, `--color-fill`, `--color-hover`, `--color-selected`, `--color-pressed`, `--color-brand-pressed`, `--color-brand-mark`, `--color-*-mark`, `--chart-*`, `--control-md`, `--control-sm`, `--row-height`, `--radius-float`, `--glass-*`, `--accent`, `--accent-on`, `--hairline`, `--plate*`, `--relief-*`, `--brand-*`, `--fill-line*`, `--focus-gap`, `--line-on`, `--float-line`, `--color-danger-fill*`, `--color-on-danger`, `--icon-check`.
- **A tela mostra o que fazer** ([docs/10](docs/10-acabamento.md#a-tela-mostra-o-que-fazer)): a lista abre no trabalho de hoje, com o que vence primeiro em cima; na lista, cor só no que espera alguém; o status diz o que falta ("Para separar"); o número leva à lista filtrada; um aviso por vez, com o botão que resolve.
- **Ficha do pedido completa:** [`ui/exemplos/pedido.html`](ui/exemplos/pedido.html), que abre ao clicar na lista. O que fazer agora em cima, com o botão do lado; fez, o próximo passo aparece no lugar.
- **[docs/10-acabamento.md](docs/10-acabamento.md):** 15 regras com medida, 19 sinais de tela gerada, as quatro telas de toda lista e o teste do dado feio.
- **Regra 19 do Diagnóstico (Acabamento):** conta 16 sinais sozinha; até 1 passa, 4 ou mais reprova. Um CRM interno passa a ter 11 regras, uma loja, 19.
- **[`templates/padrao.d.ts`](templates/padrao.d.ts)** (o que o TypeScript não conhece). A CSP do [`templates/vercel.json`](templates/vercel.json) libera áudio e vídeo do Supabase, que ela barrava em produção.
- **[`templates/conferir-padrao.mjs`](templates/conferir-padrao.mjs):** roda no CI do sistema e barra extra ligado sem o sim do dono, cor crua, maiúscula espaçada, canto de bolha, `confirm()`, transição que congela a tela e outros desvios novos. O que já existe fica anotado e só pode diminuir.
- **CNPJ com letras** ([docs/03](docs/03-dados.md#cpf-e-cnpj)): a Receita emite desde 31/07/2026. Regra, código testado e onde costuma quebrar.
- Qual botão usar em cada situação, teclado de cada campo e texto de cada tipo de vazio ([docs/02](docs/02-visual.md)).

### Corrigido

- **Clique travado.** Abrir o cartão que cresce segurava a tela de 0,05 a 0,4 s, porque o navegador fotografava a página inteira, e perdia o clique dado nesse meio; agora só a janela se mexe, e a tela aceita o próximo clique assim que ela fecha. O esqueleto de "carregando" gastava processador o tempo todo, até fora da tela, por ter duas animações na mesma propriedade.
- `YNMovimento.vigiar()` informava a primeira demora do gesto; num clique que travou 504 ms, dizia 264. Agora informa a maior, como o Google conta.
- Campo que o navegador preenche (senha salva, endereço) ficava azul no Chrome e amarelo no Firefox. Agora fica na cor do padrão.
- Item escolhido, aviso e conversa atual ficavam mais escuros que o fundo no tema escuro.
- Contorno de campo com 1,48:1 (o mínimo é 3:1).
- Menu "…" da última linha saía cortado pela tabela, não fechava no Esc nem ao clicar fora.
- **Menu que não cabia na tela** (celular deitado, janela baixa) passava do fim, e ninguém chegava nas últimas opções. Agora vai para o lado com mais espaço e rola por dentro.
- No celular, dois toques rápidos num menu ou filtro abriam a folha e já escolhiam o que apareceu embaixo do dedo.
- Janela com `data-yn-guard` perguntava "Descartar o que você escreveu?" mesmo depois de tirar o atributo.
- **A hora da mensagem ocupava uma linha só dela:** numa conversa comprida, cabiam 10 mensagens na tela. Agora ela fica no fim da última linha, como no WhatsApp, e cabem 14; só desce quando não há espaço.
- Achados ao montar sistemas de verdade com esta versão:
  - no dedo, o aviso com botão tinha 60px de altura; agora tem 48, com o botão a 32 à vista e 44 de área de toque;
  - o título do cartão voltava a ser rótulo pequeno e cinza quando tinha uma etiqueta ou um botão ao lado;
  - a tabela no pé do cartão ficava com linha dupla quando havia uma janela fechada depois dela;
  - etiqueta esticada por uma grade: o sinal descia para o meio e a palavra ficava em cima;
  - etapa com número no lugar do ícone: ele saía grande e fora do centro da bolinha;
  - no celular, o nome da lista ao lado da busca cortava ("Todos os proje…");
  - no iPhone, escolher um nome comprido numa lista (`<select>`) fazia a página inteira andar de lado;
  - na ficha do celular (`--stack`), o comentário ao lado do valor sumia na borda do cartão; agora desce para baixo do valor, e nenhum número parte no meio;
  - tabela dentro da sanfona: a caixa parava em 72 letras, e a última coluna sumia;
  - tabela que vira ficha no celular: apelido sem espaço, etiqueta ou prazo comprido alargava a ficha e o fim ficava cortado;
  - gráfico de barras no celular: nome comum ("Assistente de IA") cortava; agora vai para a segunda linha;
  - Tailwind: com o bloco `@theme` do padrão, `rounded` sem sufixo deixava de existir e o canto ficava quadrado, sem aviso;
  - botão com palavra nas ações da linha ficava em cinza claro demais até o mouse chegar; agora só o ícone clareia;
  - Diagnóstico, regra 10: media a cor de texto que só o leitor de tela lê;
  - `conferir-padrao.mjs`: contava o mesmo arquivo uma vez por regra. Ele e o `padrao.d.ts` reprovavam no ESLint recomendado.
- **No celular, fechar o menu jogava a página para o começo** (de 300 para 0px no Chrome, 50 a 60px no Safari): o foco voltava para o botão da barra presa, e o navegador rolava até onde ela mora. O menu "…" da barra do topo fazia o mesmo. Agora o foco volta com `preventScroll`.
- No celular, abrir e fechar a conversa jogava o foco no começo da página. Agora vai para o Voltar e, na volta, para a conversa que estava aberta.
- **Conversa com faixa de aviso, abas ou filtro em cima: o campo de escrever saía da tela** (até 117px). A `.yn-inbox` direta no `.yn-content` agora ocupa o que sobra, e o crédito cabe junto. Com pouca altura (teclado aberto, faixa comprida no iPhone) sobram pelo menos umas cinco linhas de mensagem, e a página rola: antes o topo da conversa encolhia e ficava por cima do aviso.
- Vazio alinhado à esquerda (`.yn-empty--start`) começava 16px depois da margem, fora da lista. No celular, a linha das abas parava 4px antes das bordas.
- Clique duplo em Arquivar no menu "…" abria o menu da linha de baixo.
- Conversa com o texto para leitor de tela em cada balão deixava mais de uma tela em branco no fim da página.
- Aviso rápido cobria o botão Salvar e ficava atrás da janela aberta.
- Campo ao lado de um com erro descia até 29px; "Cancelar" andava 46px ao clicar em "Salvar".
- Página inteira rolava de lado por causa de tabela dentro de card, dica na borda e texto só para leitor de tela.
- Anel de foco cortado em abas, escolha de visão, quantidade e conversas.
- Mesma peça com tamanhos diferentes com e sem o reset do Tailwind.
- Gaveta aberta deixava o Tab passear pela tela escondida.
- Cor de cliente clara demais (amarelo no branco) ou escura demais (marinho no preto) sumia no ícone da página atual, na caixa e na chave. Agora a claridade fica presa numa faixa com 3:1.
- Caixa e opção única são as mesmas no Windows, no Android e no iPhone, na cor do sistema.
- A imagem que aparece ao compartilhar a vitrine ainda trazia o nome antigo e a v0.1, e a tela de senha usava as cores antigas.
- Tela impressa por quem usa o tema escuro saía com letra clara no papel branco.
- No celular, o nome e a data do histórico ficavam cada um numa linha, separados da frase.
- **`YNMovimento.salvar` e `naHora` mostravam "Salvo" quando o Supabase recusava a gravação:** ele devolve `{ error }` em vez de falhar. Agora isso conta como erro, e `fetch` com `ok: false` também. A regra para o código do sistema está em [docs/03](docs/03-dados.md).
- **Diagnóstico acusava errado:** "raça" dentro de "coloração" e "profissão" dentro de "profissional" (regra 6), contraste medido no meio da transição (regra 10), linha com link dentro tratada como clicável sem teclado (regra 11).

### Para atualizar um sistema

**Vem de antes da 0.9.0?** Leia também o que mudou na 0.3.0 (a tela usa a largura toda; formulário e texto levam `.yn-content--narrow`), na 0.6.0 (assinatura e crédito CPDTech) e na 0.9.0 (o documento da raiz mudou de nome: apague o `PADRAO-YAN-NUNES.md` e troque a linha `@` do `CLAUDE.md`).

1. Troque os links (ou a cópia local) **e** o bloco `@theme` no mesmo PR: o bloco também mudou (raio de 8px, classes novas). Carregue o `movimento.js` e o `public/tema.js` novo. Troque junto a cópia do `PADRAO-CPDTECH.md` na raiz e a versão escrita no `CLAUDE.md` e no README: a IA segue o que está no repositório.
   - **Usa o CDN? A versão também está na CSP do `vercel.json`** (`script-src` e `style-src`). Troque lá no mesmo PR: no computador funciona, mas em produção o navegador barra o endereço novo e a tela abre sem estilo.
2. Procure o que contava com o visual antigo:

| Procure | Troque por |
|---|---|
| Altura escrita na mão (`40px`, `88px`, `calc(100dvh - 220px)`) | `var(--control-md)`, `var(--topbar-height)` |
| `text-on-primary` ou `bg-primary` em item de menu, filtro ou aba | Nada: a página atual não tem mais fundo cheio. O texto ali é `text-ink` |
| `text-primary` em cima de `bg-primary-subtle` | `text-ink` |
| `.yn-badge` sem tom que não é status ("Você", "Do sistema", "1") | `.yn-chip` ou `.yn-count`: sem tom, ele desenha o sinal ○ |
| Seta própria no `select` (`appearance-none` com ícone) | Só `.yn-input`: a seta já vem |
| Recuo próprio da barra do topo com `safe-area-inset-top` | Nada: a casca cobre a área do relógio |
| `text-align: right` ou `justify-items: end` próprio em célula da `.yn-table--stack` | Nada: no celular o valor fica à esquerda, logo depois do nome do campo |
| Cor forçada em status de lista | Nada: em `.yn-table`, "em andamento" e "concluído" saem em cinza de propósito. A cor sobra para o que espera alguém |
| Tabela virada em cartão por CSS próprio | `height: auto` nas células, ou o modo `--list` do padrão |
| Ação da barra do topo com nome comprido | O pedaço que não cabe no celular em `<span class="yn-only-wide">` |
| Busca, filtro ou "Ver como" dentro da barra do topo | `yn-only-wide` nele e outro `yn-only-narrow` no começo do conteúdo: a barra fica com uma linha e gruda |
| Grade de cartões `.yn-card.yn-kpi` | `.yn-kpis` com `.yn-kpi` dentro (sem `yn-card`), cada um com o `.yn-kpi__icon` na cor da situação. Mais de 4 números: uma faixa com título para cada assunto |
| Faixa do modo demonstração (`.yn-banner` sem `data-tone`) | `data-tone="info"` com o ícone `flask-conical`. Em tinta cheia fica só o ambiente de teste que parece o de verdade |
| Texto da mensagem num `<div>` dentro do balão | `<p>`, com o `.yn-bubble__meta` logo depois: em `<div>`, a hora continua numa linha só dela |
| Altura própria na `.yn-inbox` direta no `.yn-content` | Nada: ela ocupa o que sobra da tela, com faixa, abas ou filtro em cima |
| Paleta própria do sistema (papel bege, cinza quente) | Defina também `--color-border-field`, `--color-text-disabled` e `--color-*-mark` |
| Chave `cor` do `localStorage` usada para outra coisa | Outro nome: o `tema.js` lê `cor` como a cor escolhida pela pessoa (`data-accent`) |
| Ordenar pelo cabeçalho numa tabela que passou para `--list` | A ordem também nos Filtros: no celular a linha vira ficha, sem cabeçalho |
| Frase comprida ao lado do título, na barra do topo | Frase curta: ali ela corta com reticências. O resto vai para o começo do conteúdo |
| Função própria de trocar o tema | `data-yn-pref` |
| `sha256-…` do script do tema na CSP | Nada: o script saiu de dentro da página. Tire da CSP, e do teste que o exige |
| Lint e Prettier do sistema lendo a cópia do padrão | A pasta do padrão e o `public/tema.js` fora dos dois (`ignores` do ESLint e `.prettierignore`): são arquivos prontos, e formatar muda o `integrity` |
| `catch` que já mostra o erro do `YNMovimento.salvar` | Passe `{ falhou: false }`: agora o script avisa sozinho |
| Seletor próprio com `:has()` que mira botão, linha ou `*` | Ponha a variável no pai e leia no filho: esse seletor recalcula a página a cada clique |
| `theme-color` escuro `#000000` | `#0A0A0A` |
| `shadow-lg`, `backdrop-blur-*`, `tracking-wide`, `text-6xl` e as outras da lista acima | `shadow-md` ou nada; vidro só com `.yn-glass`; rótulo em `.yn-eyebrow` |
| Cartão `.yn-card` em volta de texto, gráfico ou atalhos | `.yn-block` |
| `data-yn-expand` em lista de pedidos, clientes ou casos | A ficha em página, ou a [ficha ao lado](docs/extras/ficha-ao-lado.md) se o dono aprovar. O cartão que cresce é só para vitrine com foto |
| Teste ou código que espera "Salvando" no mesmo instante do clique | O botão já está travado (`aria-busy="true"`); o texto muda depois de 300 ms |
| Teste que lê ou clica no menu "…" fechado | Abra o menu antes: fechado, ele não ocupa mais lugar na página |
| `.focus()` no botão do menu ou no primeiro item, na casca em React | `.focus({ preventScroll: true })`: sem isso a página pula para o começo ao fechar o menu no celular |
| Peça própria que se clica, com `:hover` e sem `:active` | `:active { background: var(--color-pressed) }`, e o `:hover` com `:not(:active)` |

3. Confira as telas em 375, 1280 e 1920px, claro e escuro, e rode o Diagnóstico. No iPhone com o app instalado, olhe o topo e o pé da tela.
4. Copie o `conferir-padrao.mjs` para `scripts/`, rode com `--anotar` e ponha no CI.
5. Tela por tela, troque os cartões iguais por `.yn-kpis`, a caixa em volta de bloco de leitura por `.yn-block` e as listas por `.yn-data`.
6. Escolha entre claro e escuro em Configurações, com `data-yn-pref`. Extra (cor por pessoa, vidro, altura das linhas) só se o dono aprovar.
7. Sistema com cópia local do CSS: baixe com o comando que está no fim do `PADRAO-CPDTECH.md`. Ele cria junto o `.gitattributes` da pasta; sem esse arquivo, a tela abre sem estilo para quem clona no Windows.

## [0.9.0] - 2026-12-19

### Mudado

- **O padrão passa a se chamar "Padrão CPDTech"** ([decisão 0015](decisoes/0015-padrao-cpdtech.md)), no lugar de "Padrão Yan Nunes": README, `docs/`, `templates/`, títulos das telas de exemplo, comentário do tema gerado na vitrine e textos de `ui/diagnostico.js` (o relatório copiado da aba Diagnóstico).
- **`PADRAO-YAN-NUNES.md` virou `PADRAO-CPDTECH.md`.** Quem aponta para o arquivo antigo na `main` troca o link; quem copiou o arquivo para a raiz do sistema renomeia a cópia e a linha `@PADRAO-YAN-NUNES.md` do `CLAUDE.md`. Links com tag antiga continuam valendo.
- O nome CPDTech virou link para https://cpdtech.com.br também no topo do README, no topo do `PADRAO-CPDTECH.md` e no rodapé da vitrine.
- Links do jsDelivr na v0.9.0, com os `integrity` novos (os arquivos de `ui/` só mudaram texto e número da versão; nenhuma regra, token ou classe mudou). Ao atualizar, troque a linha inteira.

## [0.8.0] - 2026-12-14

### Adicionado

- **Visão geral: a tela do gestor no celular, obrigatória em todo sistema** ([decisão 0014](decisoes/0014-visao-geral-no-celular.md)). Em [docs/02](docs/02-visual.md#visão-geral-a-tela-do-gestor-no-celular):
  - fica em `/visao-geral`, só para papel de gestão, primeiro item do menu;
  - uma coluna em 375px, de 3 a 6 blocos por aba, primeiro o que pede decisão;
  - se dividir, abas "Hoje" e o período ("Mês" ou "Semana");
  - cada bloco leva à tela que trabalha o número; só leitura e ação de um toque;
  - os números saem das mesmas consultas do Painel (uma régua só).
- **Todo sistema é instalável no celular** ([docs/05](docs/05-stack-e-projeto.md#instalável-no-celular-todo-sistema)): manifesto, ícones, convite para instalar (botão no Android, caminho no iPhone) e a rota `/` levando o gestor para a Visão geral. Funcionar sem internet continua só para quem trabalha na rua.
- **Processo:** a fase 1 pergunta ao dono o que ele precisa ver no celular (3 perguntas) e a fase 2 propõe os blocos da Visão geral, com motivo e destino, para aprovar ([docs/00](docs/00-processo-de-criacao.md#a-visão-geral-de-cada-sistema)).
- **Sugestão de blocos por domínio:** CRM, representantes, atendimento e loja/marketplaces ganharam a seção "Visão geral (o gestor no celular)".
- Tela de exemplo [`ui/exemplos/visao-geral.html`](ui/exemplos/visao-geral.html) e card 09 em "Telas completas" na vitrine.

### Mudado

- O painel grande do computador chama **"Painel"** nos exemplos e no desenho da estrutura (antes "Visão geral"), para o nome significar uma coisa só. `menu-gaveta.html` e `diagnostico.html` ganharam os dois itens no menu.
- `PADRAO-YAN-NUNES.md`: pergunta nova na seção 0 (o que o dono quer ver no celular), Visão geral e instalação na seção 5, linha na seção 10 e dois itens no checklist (seção 12).
- `templates/CLAUDE.md` (linha "Visão geral"), `templates/PROMPT-NOVO-PROJETO.md` e `checklists/novo-sistema.md`.
- Links do jsDelivr na v0.8.0, com os `integrity` novos (os arquivos de `ui/` só mudaram o número da versão). Ao atualizar, troque a linha inteira.

## [0.7.0] - 2026-12-14 [SEM TAG: use a v0.8.0]

> A 0.7.0 não teve tag publicada: a 0.8.0 entrou na `main` antes da release. **Não existe `@v0.7.0` no jsDelivr.** Tudo o que está abaixo vem na `v0.8.0`, com os `integrity` dela.

### Adicionado

- **Movimento com regra** ([decisão 0013](decisoes/0013-movimento-com-regra.md)). O [docs/02](docs/02-visual.md#movimento) ganha a seção Movimento, com três regras: nada passa de 400 ms; o que se usa toda hora (menu, busca, abas, filtro) abre sem animação; quem pede menos movimento é atendido ("reduzir movimento" do aparelho e `data-motion="off"`).
- **Tokens:** `--duration-slow` (400 ms, o teto), `--ease-out` (a curva padrão) e `--ease-spring` (pulso).
- **Dez detalhes prontos**, cada um funcionando na [vitrine](https://systemdesing.vercel.app/#movimento):
  1. pulsar pra confirmar: `.yn-btn[data-state="done"]` fica verde, ganha o ✓ e pulsa uma vez;
  2. expandir o cartão: `.yn-card--action` com `data-yn-expand` cresce até virar o detalhe e encolhe de volta (`data-yn-collapse`, Esc);
  3. ícone com desfoque: `.yn-swap` troca um ícone pelo outro; `data-yn-copy` copia e confirma;
  4. efeito elástico: `.yn-elastic` estica um pouco no fim da rolagem;
  5. revelar com máscara: `.yn-reveal` abre a imagem como cortina;
  6. escurecer o fundo: janela, gaveta e folha escurecem o resto com transição;
  7. uso frequente: menu, busca e abas abrem na hora;
  8. lei de Fitts: `.yn-btn--block`, o botão principal de largura toda em formulário curto;
  9. lei de Hick: menu de ações só com o mais usado, o resto em "Mais opções";
  10. limite de 400 ms: o botão afunda ao toque e a tela responde antes de o servidor confirmar.
- **`ui/movimento.js`** (`YNMovimento`), sem dependência: `salvar`, `confirmar`, `pulsar`, `trocar`, `expandir`, `recolher`, `naHora` (mostra o resultado, envia e desfaz se o servidor recusar) e `vigiar` (acusa a interação que passou de 400 ms). O que tem `data-yn-*`, `.yn-elastic` ou `.yn-reveal` funciona sozinho.
- **Ponte do Tailwind 4:** `ease-out` e `ease-spring` com as curvas do padrão e `transition` com 120 ms por padrão.
- Vitrine: seção "Movimento" (10 cards, cada um com o detalhe funcionando e o código para copiar) e card de fundamentos com os tokens e a chave "Desligar o movimento".
- `.github/workflows/conferir.yml` confere também o `integrity` e a versão de `ui/movimento.js`.

### Mudado

- Janela, painel lateral e folha de baixo entram com a curva `--ease-out`, e o fundo escurece em 200 ms em vez de aparecer de uma vez.
- O botão encolhe a 97% enquanto é apertado: resposta ao toque em todo `.yn-btn`.
- Leis de UX ([docs/08](docs/08-leis-de-ux.md)) 1, 2, 6, 7, 8 e 10 citam os componentes de movimento que as cumprem.
- Regras de interface: "Movimento com motivo" (regra 15 do docs/02, 17 do `PADRAO-YAN-NUNES.md`).
- `ui/tokens.css`, `ui/componentes.css` e `ui/diagnostico.js` mudaram: os `integrity` mudaram. Nenhuma classe ou token foi renomeado ou removido; quem sobe de versão só troca os links.

## [0.6.0] - 2026-12-09

### Mudado

- **No código, a marca passa a ser CPDTech** ([decisão 0012](decisoes/0012-marca-cpdtech.md)): "CPDTECH — Sistemas & Consultoria", assinatura do menu `CPD<span class="yn-light">Tech</span>`, crédito "Criado por CPDTech" e produtos "CPD + nome". O padrão continua se chamando "Padrão Yan Nunes", no arquivo `PADRAO-YAN-NUNES.md`.
- **O nome CPDTech é sempre um link para https://cpdtech.com.br**, no crédito e na assinatura do menu (`.yn-sidebar__brand a`, sem sublinhado até passar o mouse).
- Cabeçalho de `ui/tokens.css`, `ui/componentes.css` e textos de `ui/diagnostico.js` com o nome novo: os `integrity` mudaram. As classes `yn-*` continuam as mesmas.

## [0.5.2] - 2026-11-11

### Corrigido

- **A tag `v0.5.1` também foi publicada antes do merge** e serve o conteúdo da v0.4.1. A v0.5.2 é a primeira versão válida com o conteúdo da 0.5.0. **Não use `@v0.5.0` nem `@v0.5.1`.**

## [0.5.1] - 2026-11-11 [NÃO USAR: tag publicada com o conteúdo da 0.4.1]

### Corrigido

- **A tag `v0.5.0` foi publicada antes do merge** e aponta para o conteúdo da v0.4.1. Pela regra, tag publicada não é movida: a v0.5.1 traz o conteúdo da 0.5.0 descrito abaixo, com os `integrity` novos. **Não use `@v0.5.0`**: os `integrity` da 0.5.0 não batem com o que o jsDelivr serve nessa tag.
- README: a ordem para publicar (merge na `main` primeiro, release com target `main` depois).

## [0.5.0] - 2026-11-03 [NÃO USAR: tag publicada com o conteúdo da 0.4.1]

### Adicionado

- **Segurança** ([decisão 0011](decisoes/0011-seguranca-no-padrao.md)). O [docs/06](docs/06-seguranca-lgpd.md) ganha:
  - variável `VITE_` vai para o navegador: chave secreta só no servidor;
  - o que vem de fora é texto, nunca código (sem `dangerouslySetInnerHTML`/`innerHTML`, validação no servidor, filtro do Supabase sem juntar texto, redirecionamento só interno);
  - links públicos com token aleatório, nunca com o número do pedido;
  - CSP, dependências (lockfile, `npm audit`, Dependabot, pacote novo) e CDN com versão fixa + `integrity` + `crossorigin`;
  - envio de arquivo (tipo, tamanho, nome, SVG) e planilha exportada sem fórmula injetada;
  - pagamento: cartão só no gateway, "pago" confirmado pelo servidor no gateway;
  - IA: texto de cliente é dado, não ordem (*prompt injection*), e chave da IA só no servidor;
  - exportar e apagar em massa só gestor, registrado;
  - ambientes separados e roteiro de incidente (conter, guardar a prova, medir, avisar, corrigir).
- **Diagnóstico, regra 18 — Segurança no navegador** (vale para todo sistema):
  - **Falhou** com chave secreta no HTML ou nos scripts do próprio site (`service_role` e `sb_secret_` do Supabase, IA, Stripe, Mercado Livre/Mercado Pago, Meta, GitHub, AWS, chave privada), senha no `localStorage`, página sem HTTPS, formulário para `http://` ou arquivo de CDN sem versão fixa;
  - **Atenção** com arquivo de CDN sem `integrity` (ou sem `crossorigin`) e cabeçalhos de segurança faltando;
  - mostra só o tipo e o começo da chave achada, para o relatório poder ir para o chat.
- `templates/dependabot.yml`.
- `vercel.json` na raiz: a vitrine passa a ter os mesmos cabeçalhos de segurança que o padrão exige dos sistemas.
- `.github/workflows/conferir.yml` neste repositório: reprova o PR se um `integrity` não bater com o arquivo, se um link do jsDelivr apontar para outra versão ou se o Anexo e o `@theme` do `PADRAO-YAN-NUNES.md` estiverem diferentes dos arquivos de `ui/`.

### Mudado

- **Links do jsDelivr com `integrity` e `crossorigin="anonymous"`** no README, `docs/02`, `docs/07`, na vitrine e no `PADRAO-YAN-NUNES.md` (seções 5 e 11). Ao atualizar, troque a linha inteira, não só o número da versão.
- `templates/vercel.json`: `Content-Security-Policy` completa para a stack padrão (antes só `frame-ancestors`).
- **React: o script do tema sai do `index.html` e vai para `public/tema.js`**, chamado no `<head>` com `<script src="/tema.js"></script>`, para a CSP não precisar liberar script dentro da página.
- `templates/ci.yml`: `npm audit --omit=dev --audit-level=high`, gitleaks no histórico e trava contra chave secreta com prefixo `VITE_`.
- `templates/.env.example` separa o que vai para o navegador (`VITE_`) do que fica só no servidor; `templates/.gitignore` ignora certificado digital (`.pfx`, `.p12`), chaves e dumps.
- Telas de exemplo carregam o Lucide com `integrity`. A loja de exemplo ganhou dois erros de propósito para a regra 18 (Lucide sem `integrity` e formulário para `http://`).
- `PADRAO-YAN-NUNES.md`: seção 10 com as regras novas de segurança, seção 11 com a regra 18 e checklist (seção 12) com os itens de segurança. `checklists/novo-sistema.md` também.
- README: tag publicada nunca é apagada nem movida.

## [0.4.1] - 2026-10-29

### Corrigido

- **O padrão ainda travava o monitor:**
  - o desenho da estrutura (em `docs/02` e no documento das IAs) ainda dizia "o conteúdo da tela (até 1280px de largura)", e a IA que lia seguia;
  - agora diz "usa a largura toda".
- `templates/CLAUDE.md` e `templates/PROMPT-NOVO-CHAT.md` mandavam conferir só em 375px e 1280px, e em 1280px um limite de 1280px não aparece. Agora conferem também em 1920px.

### Mudado

- Regra explícita em `docs/02` e na seção 5 do documento das IAs: **nunca trave a largura da tela de trabalho**. Nada de `max-width` fixo, `var(--content-max)`, `container`, `mx-auto` ou `max-w-5xl`/`6xl`/`7xl`/`screen-xl` nela ou em volta dela.
- Diagnóstico, regra 17:
  - dá **Falhou** quando um elemento trava a largura da tela de trabalho com `max-width`, e diz qual é (com as classes do Tailwind, se tiver);
  - reconhece como tela de trabalho também o quadro ou a tabela feitos sem os componentes `yn-*`;
  - avisa quando um quadro rola de lado dentro de `.yn-content--narrow`.

### Removido

- Token `--content-max` (1280px), que ficava só por compatibilidade. Sistema que usava `max-width: var(--content-max)` destrava sozinho ao trocar para a v0.4.1: a variável deixa de existir e o navegador ignora o limite.

## [0.4.0] - 2026-10-26

### Adicionado

- **Processo de criação** para todo projeto novo ([decisão 0010](decisoes/0010-processo-de-criacao-e-comunicacao.md), [docs/00](docs/00-processo-de-criacao.md)):
  - 7 fases: entender, desenhar, modelar, construir, conferir, entregar e acompanhar;
  - cada fase com o que sai dela e o **portão** para seguir;
  - a IA segue o mesmo processo; em Lovable, v0 ou Bolt, a primeira entrega é o protótipo no modo demonstração.
- **Leis de UX** ([docs/08](docs/08-leis-de-ux.md)): as 20 leis, o que cada uma diz, a regra que vira no sistema, um exemplo e as 8 perguntas para conferir uma tela.
- **Comunicação** ([docs/09](docs/09-comunicacao.md)):
  - com o cliente: canal de cada assunto, 10 regras e 7 modelos de mensagem (entendimento, prévia, resumo da semana, pedido fora do combinado, entrega, resultado e problema no sistema);
  - dentro do sistema: onde cada aviso aparece, 8 regras de notificação, textos de aviso e o que fazer quando algo para;
  - com a IA: o contexto fica nos arquivos, não no chat.
- `templates/PROMPT-NOVO-PROJETO.md`: prompt de partida para criar um projeto do zero com a IA.
- Vitrine: card Leis de UX (40 grupos) e link para o processo de criação.

### Mudado

- `PADRAO-YAN-NUNES.md`:
  - seção 0 ganha o processo de criação;
  - seção 7 ganha as leis de UX;
  - seção 8 vira "Textos e comunicação", com avisos, notificações e os modelos de mensagem;
  - checklist de entrega (seção 12) confere os portões, as perguntas de UX e os avisos.
- `checklists/novo-sistema.md` organizado pelas fases, com os itens de telas, comunicação e acompanhamento.
- `templates/ESTADO.md` ganha a fase do processo e o número de sucesso; `templates/CLAUDE.md` e `templates/PROMPT-NOVO-CHAT.md` mandam seguir o processo.

### Observação

- A v0.3.0 foi publicada só com a tag `V3`, e o link `@v0.3.0` do jsDelivr não abre. Use a `v0.4.0`.

## [0.3.0] - 2026-10-21

### Adicionado

- **Aba Diagnóstico obrigatória em todo sistema** ([decisão 0008](decisoes/0008-aba-diagnostico-e-conformidade.md), [docs/07](docs/07-diagnostico-e-conformidade.md)):
  - testa 17 regras: política de privacidade, termos, aviso de cookies, reembolso, formulários na LGPD, só dados necessários, scripts de tracking, acessibilidade, alt nas imagens, contraste, teclado, promessas falsas, copyright das imagens, dados da empresa, conformidade LGPD, riscos jurídicos e responsivo ao espaço;
  - **cada sistema segue só o que faz sentido**: o perfil (página pública, vende, rastreamento, dado pessoal) decide, e o resto aparece como "Não se aplica" com o motivo.
- `ui/diagnostico.js`:
  - abre as páginas do sistema escondidas, em várias larguras e nos dois temas, e testa sozinho o que dá;
  - o resto vira lista para conferir;
  - gera relatório para copiar.
- Componentes: `.yn-audit` (aba Diagnóstico), `.yn-consent` (aviso de cookies com Recusar e Aceitar do mesmo peso), `.yn-legal` (rodapé com links legais e dados da empresa), `.yn-container` e `.yn-content--narrow`.
- Modelos de páginas legais em `templates/legal/`: privacidade, termos de uso, reembolso e cookies.
- Telas de exemplo: `ui/exemplos/diagnostico.html` e `ui/exemplos/loja-exemplo.html` (loja com erros de propósito).
- Vitrine: cards Responde ao espaço, Diagnóstico, Rodapé legal e aviso de cookies, e Aba Diagnóstico (39 grupos).

### Mudado

- **Responsivo pelo espaço disponível** ([decisão 0009](decisoes/0009-responsivo-pelo-espaco.md)):
  - `.yn-content` usa toda a largura que sobra ao lado do menu (sem o limite de 1280px); formulário e texto usam `.yn-content--narrow` (960px);
  - ficha 360, formulário longo, caixa de mensagens e tabela `--stack` mudam pela largura de onde estão (container queries), não só pelo aparelho.
- `templates/vercel.json`: `X-Frame-Options: SAMEORIGIN` + `frame-ancestors 'self'` (era `DENY`), para a aba Diagnóstico abrir as páginas do próprio sistema.
- Token novo `--content-narrow`; `--content-max` fica só por compatibilidade.

### Corrigido

- Vitrine: textos de 11px passam a 12px, como pede a regra de texto mínimo (achado pelo próprio Diagnóstico).

## [0.2.0] - 2026-10-01

### Adicionado

- **Tema claro e escuro obrigatório** em todo sistema: começa igual ao aparelho, botão de lua/sol no topo, escolha Aparelho · Claro · Escuro, guardada no navegador e aplicada sem piscar ([decisão 0006](decisoes/0006-tema-claro-e-escuro-obrigatorio.md)). Classes `.yn-only-light` / `.yn-only-dark` para o ícone do botão.
- **Estrutura de um sistema** explicada peça por peça (desenho, tabela e HTML comentado) e o script da casca (gaveta, menu recolhido e tema) em `docs/02-visual.md` e no documento das IAs.
- **Guia de responsivo:** larguras (768px e 960px), toque de 44px, o que cada componente vira no celular, regras (sem rolagem lateral, `100dvh`, área segura, zoom liberado) e como testar.
- **Menu no celular em dois modelos** ([decisão 0005](decisoes/0005-menu-no-celular-dois-modelos.md)): gaveta (`.yn-nav-toggle` + `.yn-scrim`) e abas embaixo (`.yn-shell--tabs` + `.yn-tabbar`). Menu lateral recolhível (`data-sidebar="collapsed"`), seletor de empresa/filial (`.yn-context`), usuário no fim do menu (`.yn-sidebar__user`), grupos (`.yn-nav__label`) e contadores.
- Telas completas para copiar em `ui/exemplos/` (gaveta e abas embaixo).
- Componentes novos: botão pequeno (`.yn-btn--sm`), contador (`.yn-count`), filtro rápido (`button.yn-chip[aria-pressed]` em `.yn-chips`), prazo (`.yn-deadline`), escolha de visão ou tema (`.yn-segmented`), busca com lista (`.yn-combobox` + `.yn-listbox`), faixa no topo (`.yn-banner`), folha de baixo (`.yn-sheet`), quadro kanban com mover pelas setas (`.yn-kanban`), histórico (`.yn-timeline`), caixa de mensagens (`.yn-inbox`, `.yn-thread`, `.yn-bubble`, `.yn-composer`), catálogo (`.yn-catalog`, `.yn-product`), quantidade (`.yn-qty`), grade tamanho × cor (`.yn-grade`), botão flutuante (`.yn-fab`), decisão com motivo (`.yn-decision`), ficha de dados (`.yn-dl`), falha ao carregar (`.yn-empty[data-state="error"]`), "Sem dados" no indicador, gráficos sem biblioteca (`.yn-bars`, `.yn-columns`, `.yn-as-table`), ranking (`.yn-ranking`), régua de meta (`.yn-meter`), ficha 360 (`.yn-split`), próximo passo (`.yn-next`), formulário longo (`.yn-form-section`, `.yn-form-grid`, `.yn-form-footer`), tabela que vira cards no celular (`.yn-table--stack`) e `.yn-sr-only`.
- Tokens: `--sidebar-collapsed-width`, `--tabbar-height` e `--touch-min`.
- Vitrine: seção **Telas completas**, 35 grupos, menu em gaveta no celular, seletor de tema e telas de exemplo dentro de um celular, seguindo o tema e a cor de cliente da página.
- Site público em https://systemdesing.vercel.app: a vitrine passa a ser o `index.html` da raiz, com descrição para o Google, prévia de compartilhamento (`og.png`), `robots.txt` e `sitemap.xml`. `ui/vitrine.html` redireciona para a página inicial.

- Ponte Tailwind 4 (`ui/tailwind.css`): apaga a paleta crua do Tailwind e cria as classes de cor do padrão (`bg-page`, `bg-raised`, `text-ink`, `bg-primary`...). Testada com Tailwind 4.3.
- Domínios novos, a partir da análise de três sistemas reais (de forma genérica): [representantes e pedidos B2B](docs/dominios/representantes.md), [CRM comercial](docs/dominios/crm.md) e [atendimento/SAC](docs/dominios/atendimento.md), incluindo produtos regulados.
- Dados: código humano por sequência, trava otimista, histórico e auditoria, status interno × status para o cliente, fato ≠ status, "nunca inventar dado", falha ≠ vazio ≠ sem dado, horário útil com fuso explícito, limite de 1.000 linhas do Supabase, duas fontes para o mesmo dado.
- Integrações: contrato com ERP por consulta incremental, segurança de webhook, adaptador por provedor, regras de WhatsApp (oficial × Evolution).
- Segurança: RLS obrigatória por papel e por dono, papel protegido, login e sessão, arquivos privados, dado sensível, IA e dados.
- Projeto: camadas, modo demonstração, PWA offline, aviso de versão nova, migrações, scripts em ensaio, CI, commits com escopo, contexto para IA.
- Templates: `PROMPT-NOVO-CHAT.md`, `ESTADO.md`, `vercel.json` (cabeçalhos de segurança) e `ci.yml`.

### Mudado

- **Crédito "Criado por" em uma linha pequena**, como marca d'água: sem linhas dos lados, sem maiúsculas e sem moldura ([decisão 0007](decisoes/0007-credito-em-uma-linha.md)). A marcação antiga continua funcionando.
- Menu lateral fica parado enquanto a página rola (`position: sticky`, altura da tela) e os ícones do menu têm 20px.
- Tela de toque (`pointer: coarse`): botões, campos, itens de menu e de lista com 44px; campos com letra de 16px (evita o zoom automático do iPhone).
- Barra do topo no celular: título menor e as ações descem para a linha de baixo quando não cabem.
- Atalho de teclado (`.yn-kbd`) com 12px, como pede a regra de texto mínimo.
- Stack padrão: React + Vite + TypeScript + Tailwind 4 + Supabase + Vercel ([decisão 0004](decisoes/0004-stack-web-typescript.md), substitui a 0002).
- Documento das IAs: stack, domínios, Tailwind 4, dados, segurança e checklist atualizados.
- Regras de interface: texto mínimo de 12px, um `h1` por tela, área de toque de 44px, tema escuro só por tokens, proibido cor crua do Tailwind.

### Corrigido

- Vitrine: barra de rolagem aparente no menu horizontal em telas estreitas.
- Sistemas sem botão de menu (marcação da v0.1) mantêm a barra horizontal no celular, para não quebrar.

## [0.1.0] - 2026-10-01

### Adicionado

- Estrutura inicial do repositório de padrões da Yan Nunes — Sistemas & Consultoria.
- Marca: posicionamento, atributos (rápido, excelente, certeiro), arquitetura de produtos, requisitos do símbolo, crédito "Criado por" e voz.
- Visual: Manrope com mapa de pesos, paleta preto/branco/cinza, cores de status, tema claro/escuro e tema por cliente (`ui/tokens.css`).
- Componentes de painel com prefixo `yn-` (`ui/componentes.css`): botões, card, indicador, tabela, etiqueta de status, formulário, layout com menu lateral e crédito.
- Vitrine do design system (`ui/vitrine.html`): 20 grupos em Fundamentos, Componentes básicos e Componentes de sistema, cada um funcionando, com "ver código", cópia de tokens, busca, filtros e gerador de tema do cliente com checagem de contraste.
- Ícones: Lucide, traço 1,75, tamanhos 16/20/24.
- Componentes: estados de botão (carregando, só ícone), campos com erro, área de texto, campo com ícone, caixa de seleção, opção única, chave liga/desliga, controle deslizante, avatares, etiquetas de categoria, trilha de navegação, abas, paginação, dica, menu de ações, sanfona, avisos, aviso rápido, janela, painel lateral, barra de progresso, carregamento, estado vazio, etapas, envio de arquivos e atalho de teclado.
- Dados: formatos obrigatórios, nomes de campos, regra de status e cliente (empresa ou pessoa).
- Domínio e-commerce: SKU, canais, entidades de loja, status de pedido unificado (Mercado Livre e Shopee), mensagens de atendimento, títulos de anúncio e fotos de produto.
- Integrações: dono de cada dado, webhooks, idempotência, retry, tokens OAuth, logs.
- Stack e estrutura de projeto, segurança e LGPD.
- Templates para novos sistemas (`CLAUDE.md`, `README.md`, `tema-cliente.css`, `.env.example`, `.gitignore`, `.editorconfig`).
- Registro de decisões (0001 a 0003) e checklist de novo sistema.
- `PADRAO-YAN-NUNES.md`: documento único e autocontido para anexar em qualquer IA ao criar um sistema (regras, cores em hexadecimal, HTML da estrutura, componentes, adaptação para shadcn/ui e apps, checklist de entrega e os CSS completos no anexo).
