# 0014 — Visão geral: todo sistema tem a tela do gestor no celular

- **Data:** 2026-12-14
- **Status:** aceita

## Contexto

O padrão já exigia que toda tela funcionasse no celular, mas isso só garante que nada quebra em 375px. Não garante que o dono ou o gestor consiga **acompanhar o negócio** longe da mesa: o painel de um CRM ou de um SAC é pensado para o monitor, com quadro, tabela e filtros, e no celular vira uma tela comprida em que o que importa fica escondido.

O app de quem trabalha na rua (representante) já nasce no celular. Faltava o equivalente para quem manda: abrir o sistema pelo ícone, na tela inicial do aparelho, e saber em segundos o que precisa de decisão e como o dia e o mês estão. E cada sistema resolvia isso de um jeito, ou não resolvia.

## Decisão

- **Todo sistema tem a tela "Visão geral"**, em `/visao-geral`: o recorte que o gestor vê no celular. Uma coluna, de 3 a 6 blocos por aba, primeiro o que pede decisão, e cada bloco leva à tela que trabalha o número ([docs/02](../docs/02-visual.md#visão-geral-a-tela-do-gestor-no-celular)).
- **Se o conteúdo for dividido, as abas são "Hoje" e o período** ("Mês" ou "Semana"), com "Hoje" primeiro.
- **É só para papel de gestão.** Os outros papéis abrem na tela de trabalho deles.
- **É uma tela separada do Painel do computador**, mas com as **mesmas consultas**: uma régua só.
- **Todo sistema é instalável no celular** (manifesto, ícones, convite para instalar), e o ícone leva o gestor para a Visão geral ([docs/05](../docs/05-stack-e-projeto.md#instalável-no-celular-todo-sistema)). Funcionar sem internet continua sendo só para quem trabalha na rua.
- **O conteúdo é combinado em cada sistema:** a IA pergunta ao dono na fase 1, propõe os blocos na fase 2 com o motivo de cada um e espera a aprovação ([docs/00](../docs/00-processo-de-criacao.md#a-visão-geral-de-cada-sistema)). Cada domínio traz uma sugestão de partida.
- O painel grande do computador passa a se chamar **"Painel"** nos exemplos, para o nome "Visão geral" significar uma coisa só.

## Alternativas consideradas

- **Chamar de "Resumo":** o padrão já usa "resumo" para o resumo do pedido e para o resumo do entendimento do projeto. Confunde.
- **Chamar a tela de "Hoje":** obriga tudo a ser do dia, e meta do mês não cabe no nome. "Hoje" ficou como a primeira aba.
- **Usar a tela inicial do sistema como Visão geral** (mesma rota, só responsiva): não cria tela a mais, mas o painel do computador puxa para quadro e tabela, e o celular fica com a sobra. Tela separada deixa o celular ser desenhado primeiro. O risco de duas telas com números diferentes é tratado com a regra da régua única.
- **Uma Visão geral por papel:** mais completa, mas multiplica telas na primeira versão. Quem trabalha na rua já tem o app no celular; os papéis de escritório usam o computador. Pode entrar depois, por sistema.
- **Blocos fixos por domínio, sem perguntar:** mais rápido, mas o que o dono olha muda de empresa para empresa. A sugestão do domínio é ponto de partida, não regra.
- **App nativo:** loja de aplicativos, duas bases de código e publicação demorada para mostrar meia dúzia de números. O app instalável pelo navegador resolve.

## Consequências

- Sistema novo já nasce com a Visão geral e instalável. A fase 1 ganha três perguntas e a fase 2 ganha a proposta dos blocos.
- Sistema existente adota ao atualizar para a v0.8: criar `/visao-geral`, o manifesto e os ícones, e renomear o painel inicial para "Painel" se ele se chamava "Visão geral". Não muda dado nem componente: por isso é MINOR.
- Não entrou componente novo: a tela usa os `yn-*` que já existem. Os arquivos de `ui/` não mudaram além do número da versão.
- O Diagnóstico **não** testa a Visão geral nem o manifesto nesta versão; fica no checklist de entrega. `TODO(definir)`: virar regra automática do Diagnóstico (existe `/visao-geral`? o manifesto tem nome e ícones?).
- No iPhone a instalação é manual (Compartilhar → Adicionar à Tela de Início). Os critérios de instalação mudam entre navegadores: conferir na documentação oficial.
