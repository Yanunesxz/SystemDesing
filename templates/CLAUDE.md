# Instruções para IA — NOME-DO-SISTEMA

<!--
  Como usar em cada sistema novo:
  1. Copie PADRAO-CPDTECH.md (da raiz do SystemDesing) para a raiz deste sistema.
  2. Copie este arquivo como CLAUDE.md. A linha "@PADRAO-CPDTECH.md" faz o Claude Code ler o padrão inteiro.
  3. Outras IAs de código (Cursor, Copilot, Codex...) leem AGENTS.md: copie este arquivo também com esse nome.
  4. Copie também ESTADO.md e PROMPT-NOVO-CHAT.md de templates/.

  Este arquivo tem só as regras VIGENTES. Regra que mudou é substituída aqui, não empilhada.
  O histórico (o que foi decidido, quando, por quem e por quê) vai em docs/decisoes/, um arquivo por decisão.
-->

Este sistema segue o padrão CPDTech. Leia e siga:

@PADRAO-CPDTECH.md

Antes de começar qualquer tarefa, leia `ESTADO.md`. Para o estado do projeto, vale o código: confira `git status` e `git log`.

Siga o processo de criação da seção 0 do padrão: veja em `ESTADO.md` a fase atual e não pule o portão dela (nada de código antes de o problema, as telas e os dados estarem aprovados).

## Sobre este sistema

- **O que faz:** TODO
- **Número de sucesso (hoje → meta):** TODO
- **Fica fora da primeira versão:** TODO
- **Produto CPDTech ou cliente:** TODO
- **Se for de cliente, cor principal:** TODO (ex.: `#D7263D`)
- **Extras ligados:** TODO (só os que o dono aprovou, numa linha, separados por vírgula e com o motivo entre parênteses, ou "nenhum": o conferidor do CI lê esta linha; ver "Base e extras" na seção 0 do padrão). Não ligue outro sem o dono aprovar
- **Domínio:** TODO (representantes, CRM, atendimento, e-commerce ou outro; ver `docs/dominios/` do SystemDesing)
- **Menu no celular:** TODO (gaveta = escritório; abas embaixo = quem trabalha na rua)
- **Visão geral (o que o gestor vê no celular):** TODO (blocos de "Hoje" e do período, na ordem, e para onde cada um leva; aprovado pelo dono na fase 2)
- **Perfil do diagnóstico:** página pública TODO (sim/não) · vende online TODO · rastreamento TODO · dado pessoal TODO (decide quais das 19 regras de `docs/07` do SystemDesing valem)
- **Sistemas com que conversa:** TODO
- **Dono de cada dado (estoque, clientes, preços):** TODO
- **Papéis e o que cada um vê:** TODO
- **Como rodar:** TODO
- **Como testar:** TODO

## Regras vigentes deste sistema

- TODO (só o que vale hoje; cada regra aponta para a decisão em `docs/decisoes/`)

## Ao terminar uma tarefa

1. Build e testes sem erro.
2. Telas conferidas em 375px, 1280px e 1920px (monitor), claro e escuro. A Visão geral continua cabendo no celular, com os mesmos números do Painel.
3. A lista "Não parecer gerado" (seção 7 do padrão) passa, e `node scripts/conferir-padrao.mjs` não acusa nada novo.
4. `ESTADO.md` atualizado no mesmo PR.
