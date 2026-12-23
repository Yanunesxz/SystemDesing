# Prompt para começar um projeto novo

<!--
  Cole na primeira mensagem de uma conversa nova (Claude, ChatGPT, Lovable, v0, Cursor),
  com o PADRAO-CPDTECH.md anexado como arquivo.
  Troque o que está em MAIÚSCULAS. O que você não souber, deixe "não sei": a IA pergunta.
  Para continuar um projeto que já existe, use o PROMPT-NOVO-CHAT.md.
  Nada de senha, token ou dado de cliente aqui.
-->

Vamos criar um projeto novo no **padrão CPDTech**. O padrão completo está no `PADRAO-CPDTECH.md` anexo (se não veio, leia https://raw.githubusercontent.com/Yanunesxz/SystemDesing/main/PADRAO-CPDTECH.md).

**Siga o processo de criação da seção 0, fase por fase, e não pule portão.** Seção 0 do padrão, detalhes em https://raw.githubusercontent.com/Yanunesxz/SystemDesing/main/docs/00-processo-de-criacao.md

## O que eu já sei

- **Problema:** PROBLEMA EM UMA FRASE (ex.: o representante perde 40 min por dia digitando pedido no WhatsApp)
- **Quem usa:** PAPÉIS, QUANTAS PESSOAS, ONDE TRABALHAM (escritório ou rua)
- **Produto CPDTech ou de cliente:** QUAL (se de cliente, a cor principal em #RRGGBB)
- **Extras que eu já sei que quero:** NENHUM / cada pessoa escolhe a cor / vidro nas barras / linha alta para tablet / quadro / caixa de mensagens / catálogo / ranking / OUTRO. O resto você analisa e me diz
- **Tipo de negócio:** REPRESENTANTES / CRM / ATENDIMENTO / LOJA / OUTRO
- **Perfil:**
  - tem página aberta ao público? SIM/NÃO
  - vende online? SIM/NÃO
  - usa rastreamento? SIM/NÃO
  - guarda dado pessoal? SIM/NÃO
- **Conversa com:** ERP, WhatsApp, MERCADO LIVRE, SHOPEE... OU NENHUM
- **O que eu quero ver no celular (Visão geral):** O QUE PRECISO SABER EM 10 SEGUNDOS E QUE DECISÃO TOMO LONGE DA MESA, OU "não sei"
- **Como vamos saber que deu certo:** NÚMERO HOJE E META (ex.: lançar pedido em 2 min, hoje leva 8)
- **Fica fora da primeira versão:** LISTA

## Como eu quero que você trabalhe

1. **Fase 1:**
   - pergunte só o que falta da lista acima;
   - **analise o projeto e recomende os extras** (seção 0, "Base e extras"): quais entram, com o motivo tirado do meu projeto, e quais eu poderia esperar e você deixou de fora. Nada entra por ser bonito;
   - me devolva o resumo do entendimento para eu aprovar (modelo 1 da comunicação, seção 8 do padrão).
2. **Fase 2:**
   - liste as tarefas principais e o caminho mais curto de cada uma;
   - desenhe as telas com todos os estados (carregando, vazio, erro, sem dados, sucesso);
   - proponha os blocos da tela **Visão geral** (o que eu vejo no celular): de 3 a 6 para "Hoje" e de 3 a 6 para o período, com o motivo de cada um, para onde leva e o que ficou de fora. Se eu não disse o que quero ver, pergunte e sugira o que você colocaria;
   - confira com as leis de UX e com a lista "Não parecer gerado" (seção 7);
   - entregue o **protótipo no modo demonstração**, com dados de exemplo e sem banco.
3. **Fase 3:** proponha as tabelas, os status, os papéis e a RLS antes de criar qualquer coisa no banco.
4. **Fase 4:**
   - construa só depois que eu aprovar as fases 2 e 3, em partes pequenas;
   - desde o começo: login no modelo do padrão, tema claro e escuro, só os extras que eu aprovei, clique que responde na hora, responsivo pelo espaço, Visão geral instalável no celular, aba Diagnóstico e crédito no rodapé.
5. **Fase 5:** rode o checklist de entrega (seção 12) e me diga o que falta, sem esconder nada.

Aponte erro e risco no meu pedido, mesmo que seja duro. Português do Brasil, direto.
