# 0024 — O padrão é fechado: entra o Claude do dono e quem ele liberar

- **Data:** 2026-12-26
- **Status:** aceita

## Contexto

O repositório era público, porque os sistemas carregavam o CSS dele pelo jsDelivr, que só entrega repositório público. Com isso qualquer pessoa lia o padrão inteiro: o documento, os exemplos, as decisões. A vitrine pedia uma senha só, a mesma para todos: quem recebesse a senha ou o link com ela entrava para sempre, e ninguém sabia quem era.

O dono decidiu: acesso só para o Claude dele e para quem ele liberar com a conta do Google.

## Decisão

1. **O repositório é privado.** A IA lê pelo acesso ao GitHub do dono (`gh api`), nunca por link público.
2. **Todo sistema serve a própria cópia** de `ui/min/`, em `public/padrao/vX.Y.Z/`, com o mesmo `integrity`. CDN do padrão não existe mais.
3. **A vitrine só abre com conta do Google que está na lista** (`VITRINE_EMAILS`), conferida a cada pedido. A senha única e o link com a senha saíram.

## Alternativas consideradas

- **Senha mais forte:** continua sendo de todo mundo. Não dá para tirar uma pessoa só, nem saber quem entrou.
- **Proteção da própria Vercel:** cobre a produção também no plano grátis, mas pede conta da Vercel, não do Google, e ali libera só uma pessoa de fora. Fica como trava de emergência (README, "Quem entra").
- **Repositório público só com o CSS e o resto fechado:** duas versões para manter iguais, e a cópia dentro de cada sistema já resolve.
- **Lista de liberados num banco:** mais uma peça para cuidar. São poucas pessoas; a variável resolve, ao preço de um Redeploy por mudança.

## Consequências

- Sistema que ainda carrega do jsDelivr perde o estilo quando o arquivo sair do cache do CDN. Antes de fechar, todos têm que servir a própria cópia.
- O `PADRAO-CPDTECH.md` já copiado nos sistemas tem os links antigos, que passam a responder 404. Troque o documento na próxima mudança de cada um.
- Repositório de sistema que seja público entrega a cópia do documento: ele também tem que ser privado.
- O CSS e os scripts vão para o navegador de quem abre um sistema: isso não se esconde. O que se fecha é o documento, o código e os exemplos.
- O que foi público antes desta data pode ter sido copiado, e o jsDelivr pode guardar as versões antigas.
