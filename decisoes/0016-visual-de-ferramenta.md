# 0016 — Visual de ferramenta: uma coisa manda, o resto apoia

- **Data:** 2026-12-22
- **Status:** aceita (vale a partir da v0.10.0)

## Contexto

O padrão fugia do óbvio (roxo, degradê, vidro, emoji), mas a tela ainda parecia montada de molde. Medindo a v0.9.0 no navegador:

- a tela Painel acendia 7 dos sinais de tela gerada que uma máquina consegue testar; a vitrine, 15. Quatro cartões iguais, pílula colorida em toda linha, rótulo em MAIÚSCULA ESPAÇADA, ícone em quadradinho, caixa dentro de caixa;
- cinco blocos na cor cheia na primeira tela: botão, menu, filtro, página atual e o quadrado da empresa. Ninguém mandava;
- cada pedido ocupava 223px no celular e nenhum aparecia ao abrir a tela; no monitor a linha tinha 65px;
- defeitos de verdade: no tema escuro, o item escolhido ficava mais escuro que o fundo (12 superfícies); o botão preto não reagia ao mouse (1,07:1) e o do cliente perdia contraste ao passar o mouse (31% das cores abaixo de 4,5:1); contorno de campo a 1,48:1, quando o mínimo é 3:1; o menu "…" da última linha não mostrava nenhuma opção; o aviso rápido cobria o botão Salvar;
- faltava o que toda ferramenta de trabalho tem: ordenar com estado, marcar várias linhas, desfazer, linha que abre.

Lemos o código e as medidas de Primer, Polaris, Carbon, Spectrum, Radix, Fluent, Atlassian, Geist e shadcn, as listas públicas de sinais de interface gerada e o uso real nos sistemas que já seguem o padrão.

## Decisão

1. **Um bloco cheio por tela:** o botão principal. Menu, filtro, aba e página atual marcam com véu de tinta (5, 8 e 12%), que aparece igual em qualquer fundo, tema e cor de cliente.
2. **Status é sinal com forma e palavra em tinta** (○ ◐ ● ✓ ×), sem pílula.
3. **Indicadores numa faixa** (`.yn-kpis`) com um número que manda, no lugar de cartões iguais.
4. **Bloco de ler abre com um risco de 2px em tinta, sem caixa** (`.yn-block`, `.yn-kpis`). Caixa (`.yn-card`) só para o que é um objeto; moldura (`.yn-data`) para a lista de trabalho. O dinheiro usa os dois pesos da assinatura CPDTech: número em Bold, "R$" e centavos em Regular. Cartão arredondado em volta de tudo é a marca mais comum de tela gerada; o risco vem do impresso e custa zero em leitura.
5. **O que fazer agora abre a tela**, em tamanho de título (`.yn-next--lead`), e não num cartão entre os outros.
6. **Rótulo em caixa normal.** A maiúscula espaçada fica só na assinatura "CPDTECH". Até aqui o `docs/02` mandava repetir a assinatura do logo em título de card e cabeçalho de tabela; a identidade da decisão [0003](0003-identidade-visual-manrope-e-tema-por-cliente.md) continua a mesma.
7. **Texto em `#141414`, não preto puro.** O preto fica na marca: botão e assinatura. No escuro, quatro degraus de cinza: quem está mais perto é mais claro.
8. **Altura por token:** botão e campo com 36px (28px no pequeno), linha de 40px, 44px no dedo. Densidade compacta e toque grande por atributo.
9. **Lista de trabalho pronta** (`.yn-data`): ordenar, marcar várias, ações em lote, filtro com valor, duas linhas de texto por item no celular. Quem rola é a página.
10. **Volta atrás, faz e oferece Desfazer; não volta, pergunta** com o nome do item.
11. **Regra 19 no Diagnóstico** e um conferidor para o CI de cada sistema (`templates/conferir-padrao.mjs`), para o molde não voltar.
12. **O CSS inteiro sai do `PADRAO-CPDTECH.md`.** Era 55% do documento e a IA não precisa dele para montar a tela.

O que continua igual: Manrope, preto, branco e cinza, quatro cores de status, cor do cliente num token só, tema claro e escuro, Lucide, teto de 400 ms.

## Alternativas consideradas

- **Mesa cinza com folhas brancas** (proposta desenhada e renderizada): boa em formulário, mas em lista cria mais uma moldura e escurece a tela inteira.
- **Menu lateral preto como assinatura:** forte na apresentação, mas é o maior bloco cheio da tela, briga com o botão principal e com a cor do cliente.
- **Impresso suíço, só riscos e nenhuma caixa:** o mais limpo no papel; em tela com menu, janela e lista ao mesmo tempo, os blocos se confundem. Ficou o risco para o que se lê, e a caixa para o que se abre.
- **Manter a pílula de status e só clarear a cor:** cinquenta fundos coloridos não destacam nenhum, claros ou escuros.
- **Botão de 32px, como Primer e Radix:** aperta demais para quem passa o dia entre mouse e celular; 36px é o que usam Geist, shadcn e Mantine.
- **Copiar o shadcn:** é justamente a cara que se quer evitar, e traz React para dentro de um padrão que é só CSS.

## Consequências

- **Versão 0.10.0 (MINOR):** nenhuma classe ou token foi renomeado ou removido. Quem troca os links recebe o visual novo sem mudar código: cor, altura, tema escuro, menus, tabela no celular.
- **A tela muda de cara.** Avise quem usa antes de subir a versão. Se o sistema tem altura escrita na mão (`88px` de topo, `40px` de campo) ou cor que contava com o fundo cheio, ajuste no mesmo PR.
- O ganho grande pede marcação nova: `.yn-kpis`, `.yn-block`, `.yn-data`, `data-cell`. É opcional e pode entrar tela por tela.
- Sistema com muito Tailwind próprio só muda de verdade quando trocar as classes dele pelas do padrão. O conferidor mostra quanto falta e não deixa aumentar.
- O `movimento.js` deixa de ser enfeite: menu com teclado, seleção em lote, pergunta e Desfazer dependem dele. Sem ele a tela abre e funciona no básico.
- Quem colava o CSS do Anexo passa a baixar os arquivos da tag (comando no fim do `PADRAO-CPDTECH.md`).
