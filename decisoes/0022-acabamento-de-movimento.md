# 0022 — Acabamento de movimento: a tela muda e a pessoa não perde o fio

- **Data:** 2026-12-23
- **Status:** aceita (vale a partir da v0.10.0). Completa a [0013](0013-movimento-com-regra.md) e segue a [0019](0019-base-e-extras.md)

## Contexto

O dono do padrão mandou um vídeo com 13 termos de motion design (acelerar e frear, rastro, câmera que recua, camadas, forma que continua, palavra-janela, uma cena que empurra a outra, imagem que pica, palavra que surge de trás de uma linha, palavra por palavra, granulado, brilho e som) e pediu que o padrão ganhasse esse acabamento. "A animação com cara própria é a soma desses detalhes", diz o vídeo.

Vídeo é cinema; aqui se faz ferramenta, que alguém usa oito horas por dia. Cada termo foi procurado em documentação e código de empresa séria, e nos sistemas que seguem o padrão: onde a tela muda de repente e a pessoa se perde?

## Decisão

1. **A janela sai de onde a pessoa clicou** e fecha sem corte: some na hora, a tela já responde, e só a luz volta em 120 ms. A linha de onde ela saiu fica marcada por um instante.
2. **Voltar da ficha cai no mesmo lugar da lista,** com o filtro e a linha marcada (`data-yn-back`). O que acabou de ser criado, movido ou de chegar é mostrado (`YNMovimento.mostrar`).
3. **Um passo empurra o outro na direção certa** (`.yn-flow`), só em telas com ordem. No celular, a conversa entra por cima da lista.
4. **O fim de um fluxo fica na tela** (`.yn-done`), no lugar do formulário, com o que aconteceu, o número e o próximo passo.
5. **A assinatura se mexe, e só no que é raro:** o risco de 2px corre e o título sai de trás dele (`.yn-opening`), ao entrar no sistema, no fim de um fluxo e na primeira tela de uma proposta. Em tela de trabalho a classe não faz nada.
6. **A foto cresce da miniatura e volta para ela,** no extra de fotos.
7. **Dois extras novos, desligados:** resposta de IA que chega aos pedaços (`.yn-stream`) e som (`ui/som.js`).
8. **Duas curvas novas:** `--ease-move`, para o que anda de um ponto a outro, e `--ease-draw`, para o risco. Toda transição do padrão passa a usar uma curva dos tokens.
9. **Ficam de fora,** com o motivo escrito em [docs/02](../docs/02-visual.md#os-detalhes-e-quem-faz-assim): rastro, parallax, palavra-janela, imagem que pica, granulado e brilho.

## Alternativas consideradas

- **Animar a saída da janela no próprio `<dialog>`:** só o Chrome segura a janela que está fechando, e o React tira o elemento da página na hora. Ficaria bonito em um navegador e seco nos outros.
- **Transição de visão do navegador** (`startViewTransition`): fotografa a página inteira e trava o clique em tela grande. Continua proibida.
- **Guardar a posição da lista em cada sistema:** é o que acontecia, e quase nenhum fazia.
- **A abertura em todo título de bloco:** repetida dezenas de vezes por dia, vira espera.
- **Biblioteca de animação:** mais uma dependência para atualizar em cada sistema, e nenhuma resolve o que importa aqui: a linha marcada, o foco no passo novo e o clique duplo.

## Consequências

- Quem troca os links ganha a janela que sai do clique, a marca na linha, a gaveta e a conversa do celular sem mudar código. O caminho de volta pede um atributo no link da ficha; o fim de fluxo e os passos, a marcação nova.
- O `.yn-main` deixa de ser esticado pela grade e passa a ter a altura mínima da casca. O desenho é o mesmo, e em lista comprida o toque no celular ficou bem mais leve, porque o navegador não refaz mais a lista inteira. Tela com altura travada na casca (`h-dvh overflow-hidden`) continua rolando por dentro dele; faixa solta na casca, fora do `.yn-main`, ganha uma sobra de rolagem no celular: ponha dentro.
- O `sessionStorage` da aba guarda (`yn-lugar`) o endereço da lista com o filtro e a busca, a altura da linha e os endereços das duas últimas telas. O nome de cliente digitado na busca vai junto, porque a busca fica no endereço. O login do padrão zera essa memória; sistema com login próprio apaga no Sair, com `sessionStorage.removeItem("yn-lugar")`.
- A abertura no login não tem empresa grande que faça igual: é escolha de marca. Se cansar, sai tirando uma classe.
- O `movimento.js` leve vai de 15 para 20 KB, já comprimido, e o `som.js`, só para quem usa, pesa 2.
