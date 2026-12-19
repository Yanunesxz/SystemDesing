# Changelog

Todas as mudanças relevantes do padrão ficam registradas aqui.
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e versões em [SemVer](https://semver.org/lang/pt-BR/).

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
