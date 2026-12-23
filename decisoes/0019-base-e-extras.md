# 0019 — O que todo projeto tem, e o que só entra quando o projeto pede

- **Data:** 2026-12-23
- **Status:** aceita (vale a partir da v0.10.0). Muda o ponto de partida da [0017](0017-aparencia-e-vidro.md): vidro e cor por pessoa deixam de vir ligados

## Contexto

O dono do padrão abriu a vitrine da v0.10.0 antes de publicar e apontou três coisas:

1. As bolinhas de cor eram a primeira coisa da página, como se todo sistema tivesse aquilo. A maioria não tem: a cor é a do cliente.
2. O vidro da Apple é bonito, mas só faz sentido em alguns projetos. Quem analisa o que vale usar em cada um é a IA que recebe o padrão.
3. O início da vitrine repetia as telas que já estavam em "Telas completas".

O risco de um padrão que cresce é este: a IA lê uma lista de peças e põe todas. O sistema de estoque de uma loja pequena sai com cartela de cores, vidro, ranking e quadro, e quem usa só queria achar o pedido.

## Decisão

1. **Base e extras.** A base serve para qualquer projeto e vem ligada: login, menu, claro e escuro, uma cor, lista e ficha, formulário, janela e aviso, estados, resposta na hora, Visão geral, Diagnóstico e crédito. O resto é extra e vem desligado.
2. **Cada extra tem um sinal.** A tabela da seção 0 do `PADRAO-CPDTECH.md` diz o que no projeto pede aquele extra, quando ele fica de fora e como liga.
3. **A IA recomenda, o dono aprova.** Na fase 1 ela diz o que ligar e o que deixou de fora, com o motivo tirado daquele projeto. Sem sinal, fica de fora, sem comentário. O aprovado vai para a linha "Extras ligados" do `CLAUDE.md` do sistema.
4. **Extra que pesa mora em arquivo próprio** (`ui/cor.js`), e quem não usa não carrega.
5. **Os exemplos mostram a base.** Tela de `ui/exemplos/` que mostra um extra diz isso num comentário, ali mesmo: a IA copia o que vê.
6. **Desempenho não é extra.** Clique que responde na hora vale para todos (`docs/02`, "Resposta na hora").

## Alternativas consideradas

- **Tudo ligado, e quem não quer desliga:** era a primeira versão. Na prática ninguém desliga, e o sistema fica com cara de catálogo de efeitos.
- **Um padrão por tipo de sistema** (CRM, loja, representante): quatro padrões para manter, e o projeto que é meio CRM e meio loja não cabe em nenhum.
- **Perguntar cada extra ao dono, um por um:** dez perguntas antes de começar, e ele responde "sim" para todas porque não sabe o que perde.

## Consequências

- Quem atualiza para a v0.10.0 vê a base nova. Vidro e cor por pessoa só aparecem se alguém ligar.
- Peça nova no padrão nasce com uma pergunta: serve para todo projeto? Se não, é extra e entra na tabela com o sinal.
- A vitrine abre com as duas listas, base e extras, e os exemplos inteiros ficam só em "Telas completas".
- A tabela precisa de manutenção: extra que todo projeto pede vira base; extra que ninguém pede em um ano sai do padrão.
