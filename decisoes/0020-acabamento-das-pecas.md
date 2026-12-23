# 0020 — Acabamento: a matéria das peças

- **Data:** 2026-12-23
- **Status:** aceita (vale a partir da v0.10.0). Muda um ponto da [0016](0016-visual-de-ferramenta.md): "sem degradê e sem sombra" ganha uma exceção medida

## Contexto

O dono do padrão abriu a v0.10.0 antes de publicar e disse que faltava acabamento nos botões, e que queria a experiência com cara de luxo. A 0016 tinha tirado tudo que era enfeite, e o botão ficou chapado: um retângulo de cor com uma palavra.

Dois levantamentos responderam por quê:

1. **O botão chapado é o que vem pronto.** Os sete estilos do shadcn, que as IAs usam por padrão, são assim. A tela segue todas as regras e continua parecida com as outras.
2. **As ferramentas que parecem caras têm matéria, e pouca.** Fio de luz em cima, sombra de 1 a 3px embaixo, aperto que entra. Tailwind, Clerk, Cal.com, GitHub, Shopify, Radix, Raycast e o Windows 11 fazem variações disso, lidas no código que eles publicam.

Uma contagem no código dos sistemas que usam o padrão mostrou onde vale gastar: o botão é a peça mais usada, seguido do campo.

## Decisão

1. **O que se aperta tem relevo, o que se preenche tem rebaixo e o que só se lê é liso.** O relevo passa a dizer o que cada peça faz.
2. **A luz é neutra, fraca e vem de cima.** Branco ou preto transparente, até 16% no corpo da peça, e acaba antes da letra. Nunca colorida, nunca em bloco grande.
3. **Apertar afunda:** a luz apaga, a sombra entra 2px e a peça desce 1px, em 0 ms. Desligada, a peça fica chapada.
4. **Tudo sai da cor do cliente,** com a letra em 4,5:1 ou mais nos três estados.
5. **As medidas são tokens e as peças ficam num lugar só,** no fim do `ui/componentes.css`.

## Alternativas consideradas

Três versões foram montadas em todas as peças, nos dois temas e com cinco cores, e o dono viu as três lado a lado:

- **Precisão** (fio de luz e sombra curta): a escolhida. É a que o mercado mais usa.
- **Matéria** (mais corpo, aperto mais fundo): dela veio só o aperto. No resto, o volume cansava numa tela com dez botões.
- **Joalheria** (fio desenhado por dentro do botão): a mais marcante e a única que nenhuma das ferramentas lidas usa. Marca de luxo, na internet, usa botão liso.
- **Continuar chapado:** é seguro e igual a todo mundo.

## Consequências

- Quem troca os links recebe o acabamento sem mudar código. O preto do botão principal vira `#1F1F1F` e o branco, `#F0F0F0`.
- Botão com ícone fica 4px mais largo: o lado da palavra passa a ter 16px.
- No tema escuro, o vermelho cheio deixa de ser coral e passa a ser fundo, com letra branca (`--color-danger-fill`).
- A regra 19 e a regra 10 do Diagnóstico entendem a luz neutra: a 19 não acusa, e a 10 mede o contraste contando com ela.
- Relevo em peça de leitura é erro, e em peça nova se faz com os tokens.
