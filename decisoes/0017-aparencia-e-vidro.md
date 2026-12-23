# 0017 — Como a pessoa escolhe a cor, e onde o vidro pode entrar

- **Data:** 2026-12-22
- **Status:** aceita (vale a partir da v0.10.0). Os dois são extras, desligados de fábrica: quando entram está na [0019](0019-base-e-extras.md). Complementa a [0003](0003-identidade-visual-manrope-e-tema-por-cliente.md) (cor do cliente) e a [0006](0006-tema-claro-e-escuro-obrigatorio.md) (tema claro e escuro)

## Contexto

Dois pedidos do dono do padrão:

1. Deixar a pessoa escolher a cor do sistema, e a cor valer em todas as peças. Um sistema nosso já fazia isso por conta própria, com quatro cores escritas na mão. Funcionava, mas cada sistema que quisesse o mesmo teria de inventar a sua lista, e ninguém tinha medido se o texto do botão continuava legível.
2. Usar o efeito de vidro (o *Liquid Glass* do iPhone, que no React Native vem do `expo-glass-effect`) em barras, botões e coisas que flutuam. Até aqui o padrão proibia vidro em qualquer lugar, porque ele é um dos sinais de tela gerada.

O que pesou:

- A cor é um token só. Se menu, aba, caixa, chave, progresso, gráfico, balão e vidro lerem dele, trocar a cor é trocar um atributo.
- O seletor de cor do navegador quebra: alguém escolhe amarelo-claro e o botão some. Mas uma lista curta é pouco: quem gosta de escolher quer arrastar e ver.
- A própria Apple pede vidro só na camada de navegação e controle, nunca no conteúdo, e pouco. Pesquisa de usabilidade do Nielsen Norman Group (outubro de 2025) aponta perda de leitura quando ele vai para o conteúdo.
- Navegadores têm defeitos com desfoque: o Safari 18 ignora variável nessa propriedade, e o do iOS 26 some com a barra presa quando o desfoque fica num filho dela.

## Decisão

**Cor**

1. **As prontas, uma cartela e uma roda com todas, e a cor é uma só.** Quinze cores em `ui/tokens.css` (`data-accent`), mais "Padrão", que é a cor do sistema. Embaixo, a cartela de clicar (`.yn-palette`: 19 cores em 9 tons), a roda de arrastar (`.yn-wheel`: o ângulo é a cor, a distância do meio é a força, com branco no centro), a régua que escurece até o preto (`.yn-tone`) e o código. Está tudo no `ui/cor.js` e mora em Configurações da conta, na aba Aparência.
   **A que a pessoa vê é a que sai no botão, no claro e no escuro**, com a letra branca ou preta, a que se lê melhor (4,5:1 ou mais nas 2.543 cores medidas). Nas marcas finas (linha da aba, caixa, chave) o tom se ajusta sozinho para não sumir no fundo. O mesmo vale para a cor do cliente.
2. **A cor quer dizer "faça isto" e "é aqui".** Status, anel de foco e linha escolhida não mudam com ela.
3. **O dono decide** na fase 1: deixa escolher, fixa uma para todos ou fica só com a do cliente.
4. **Uma tela só, Aparência**. Em todo sistema ela tem o tema; cor, vidro e altura das linhas aparecem no projeto que ligou o extra. O `ui/movimento.js` aplica, guarda no aparelho e acompanha as outras abas (`data-yn-pref`). Nenhum sistema escreve função de tema.

**Vidro**

5. **Liga com `data-glass="on"`,** no sistema todo ou só na área com foto ou mapa. **Só no que flutua:** barra do topo e abas embaixo no celular, ações presas no pé, menu aberto, busca com lista, aviso rápido, botão flutuante e botão em cima de foto. Nunca em card, tabela, formulário, menu lateral ou botão comum.
6. **Ou escurece, ou deixa ver.** Janela, folha e gaveta escurecem o fundo, então são cheias.
7. **Legível sem o desfoque.** O preenchimento garante o contraste com o pior fundo atrás; o desfoque é só acabamento.
8. **Desliga sozinho** em aparelho de entrada, para quem pediu mais contraste ou menos transparência (esta, hoje, só o Chrome e o Edge informam), e no navegador que não sabe desfocar.
9. **Em app nativo (Expo)**, `expo-glass-effect` com plano B cheio: ele só existe no iOS 26 ou mais novo.

## Alternativas consideradas

- **Seletor de cor livre do navegador** (`<input type="color">`): a primeira cor ruim vira chamado de suporte.
- **Só uma lista curta, sem roda:** foi a primeira versão desta decisão. O dono do padrão viu e pediu a roda com as principais do lado e, depois, a cartela pronta, para quem prefere clicar a arrastar.
- **Um tom para o claro e outro para o escuro, com a roda pintada só de cores que servem em cada tema:** foi a segunda versão. O contraste ficava ótimo e ninguém entendia: a roda tinha preto no meio no claro e branco no escuro, a cor escolhida saía diferente no botão e não dava para pedir mais escuro. O dono do padrão testou e chamou de confuso.
- **A tela trocar de cor a cada passo do arrasto:** trava. A bolinha anda na hora e a tela troca quando a mão para.
- **Cor por equipe ou por loja, definida pelo gestor:** útil para saber onde se está, mas a pessoa confunde a cor com um aviso. Quem diz onde ela está é a faixa do topo e o seletor de contexto. Virou extra na [0019](0019-base-e-extras.md), sempre com o nome escrito.
- **Vidro em botão comum e em card:** é onde ele mais aparece nas telas da moda e onde mais atrapalha: o texto fica em cima de outro texto.
- **Vidro também no menu lateral do computador:** não há nada passando por trás dele. Seria só um cinza mais caro de desenhar.
- **Biblioteca de "liquid glass" para web** (refração com SVG e canvas): pesada, só funciona direito no Chrome e trava aparelho simples.

## Consequências

- Quem troca os links não recebe vidro nem escolha de cor: os dois esperam o projeto pedir.
- O `ui/cor.js` é um arquivo à parte: quem não usa a cartela nem a roda não carrega nada.
- O script de uma linha do `<head>` cresceu: agora lê quatro chaves (`tema`, `cor`, `vidro`, `densidade`). O antigo continua funcionando para o tema.
- Sistema que já tinha paleta própria pode apagar o código dela e usar `data-accent`.
- Com vidro, as abas embaixo viram uma barra solta. Conteúdo do pé da tela precisa do respiro que a `.yn-shell--tabs` já dá; quem escreveu altura na mão confere.
- Não foi testado em aparelho de verdade nem com quem usa o sistema: foi em Chromium, WebKit e Firefox, com o pior fundo e 5.832 cores de cliente. A primeira adoção confere num iPhone e num Android simples.
