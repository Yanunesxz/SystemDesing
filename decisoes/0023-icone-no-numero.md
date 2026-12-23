# 0023 — O número ganha um ícone, e a cor dele diz a situação

- **Data:** 2026-12-23
- **Status:** aceita (vale a partir da v0.10.0). Muda um ponto da [0016](0016-visual-de-ferramenta.md) e completa a [0020](0020-acabamento-das-pecas.md)

## Contexto

A vitrine mostrava, lado a lado, o painel de template (quatro cartões com ícone colorido) e a faixa de números do padrão. O dono olhou os dois e pediu para juntar: do primeiro, o ícone com cor; do segundo, a faixa, o número grande e a comparação.

O ícone ajuda de verdade: numa faixa com quatro números, a pessoa acha "Atrasados" pelo relógio vermelho antes de ler. O que deixava o painel com cara de molde era o resto: quatro caixas do mesmo peso, rótulo em maiúscula espaçada e cor sorteada (ticket médio em âmbar parece aviso).

## Decisão

1. **Cada número da faixa leva um ícone** (`.yn-kpi__icon`), num quadrado de 40px (36px no celular; 28px, na linha do nome, quando a coluna aperta) com o fundo a 12% da cor.
2. **A cor diz a situação** (`data-tone`): verde entrou ou bateu, azul está andando, âmbar pede atenção, vermelho atrasou ou perdeu. Número sem situação (ticket médio, taxa, contagem) fica sem `data-tone`, em tinta. Não na cor do cliente nem na da pessoa: numa marca vermelha, "Ticket médio" parecia atrasado. O que era problema e zerou (0 atrasados) também: vermelho com zero assusta à toa.
3. **Continua uma faixa só,** aberta com o risco de 2px, com um número que manda. Quatro cartões iguais seguem fora.
4. **É o único ícone com fundo.** Em menu, título, aviso e lista, o ícone é solto. A regra 19 do Diagnóstico não conta o `.yn-kpi__icon` e segue contando os outros.

## Alternativas consideradas

- **Um cartão em volta da faixa:** no celular a comparação quebrava em duas linhas, e os números saíam da margem do resto da página.
- **Cor diferente em cada número, sem regra:** é bonito no print e engana no uso. Quem vê vermelho procura problema.
- **Ícone solto, sem fundo:** some ao lado de um número de 24px, em negrito.

## Consequências

- Sistema que usa `.yn-kpis` continua funcionando sem mudar nada; o ícone entra quando a tela for mexida.
- Quem escreve a tela decide a situação de cada número junto com quem usa. Na dúvida, sem `data-tone`.
