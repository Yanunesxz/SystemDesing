# 0017 — A pessoa escolhe a cor, e vidro só no que flutua

- **Data:** 2026-12-22
- **Status:** aceita (vale a partir da v0.10.0). Complementa a [0003](0003-identidade-visual-manrope-e-tema-por-cliente.md) (cor do cliente) e a [0006](0006-tema-claro-e-escuro-obrigatorio.md) (tema claro e escuro)

## Contexto

Dois pedidos do dono do padrão:

1. Deixar a pessoa escolher a cor do sistema, e a cor valer em todas as peças. Um sistema nosso já fazia isso por conta própria, com quatro cores escritas na mão. Funcionava, mas cada sistema que quisesse o mesmo teria de inventar a sua lista, e ninguém tinha medido se o texto do botão continuava legível.
2. Usar o efeito de vidro (o *Liquid Glass* do iPhone, que no React Native vem do `expo-glass-effect`) em barras, botões e coisas que flutuam. Até aqui o padrão proibia vidro em qualquer lugar, porque ele é um dos sinais de tela gerada.

O que pesou:

- A cor é um token só. Se menu, aba, caixa, chave, progresso, gráfico, balão e vidro lerem dele, trocar a cor é trocar um atributo.
- Cor livre quebra: amarelo faz o botão sumir, vermelho faz tudo parecer erro.
- A própria Apple pede vidro só na camada de navegação e controle, nunca no conteúdo, e pouco. Pesquisa de usabilidade do Nielsen Norman Group (outubro de 2025) aponta perda de leitura quando ele vai para o conteúdo.
- Navegadores têm defeitos com desfoque: o Safari 18 ignora variável nessa propriedade, e o do iOS 26 some com a barra presa quando o desfoque fica num filho dela.

## Decisão

**Cor**

1. **Lista fechada de seis cores** em `ui/tokens.css` (`data-accent`): tinta, marinho, petróleo, oliva, terracota e ameixa, mais "Padrão", que é a cor do sistema. Todas com texto acima de 7:1 no claro e no escuro, e nenhuma é cor de status.
2. **A cor quer dizer "faça isto" e "é aqui".** Status, anel de foco e linha escolhida não mudam com ela.
3. **O dono decide** na fase 1: deixa escolher, fixa uma para todos ou fica só com a do cliente.
4. **Uma tela só, Aparência**, com tema, cor, vidro e altura das linhas. O `ui/movimento.js` aplica, guarda no aparelho e acompanha as outras abas (`data-yn-pref`). Nenhum sistema escreve função de tema.

**Vidro**

5. **Só no que flutua:** barra do topo e abas embaixo no celular, ações presas no pé, menu aberto, busca com lista, aviso rápido, botão flutuante e botão em cima de foto. Nunca em card, tabela, formulário, menu lateral ou botão comum.
6. **Ou escurece, ou deixa ver.** Janela, folha e gaveta escurecem o fundo, então são cheias.
7. **Legível sem o desfoque.** O preenchimento garante o contraste com o pior fundo atrás; o desfoque é só acabamento.
8. **Desliga sozinho** em aparelho de entrada, para quem pediu mais contraste ou menos transparência (esta, hoje, só o Chrome e o Edge informam), e no navegador que não sabe desfocar.
9. **Em app nativo (Expo)**, `expo-glass-effect` com plano B cheio: ele só existe no iOS 26 ou mais novo.

## Alternativas consideradas

- **Seletor de cor livre:** mais liberdade, e a primeira cor ruim vira chamado de suporte.
- **Cor por equipe ou por loja, definida pelo gestor:** útil para saber onde se está, mas a pessoa confunde a cor com um aviso. Quem diz onde ela está é a faixa do topo e o seletor de contexto.
- **Vidro em botão comum e em card:** é onde ele mais aparece nas telas da moda e onde mais atrapalha: o texto fica em cima de outro texto.
- **Vidro também no menu lateral do computador:** não há nada passando por trás dele. Seria só um cinza mais caro de desenhar.
- **Biblioteca de "liquid glass" para web** (refração com SVG e canvas): pesada, só funciona direito no Chrome e trava aparelho simples.

## Consequências

- Quem troca os links recebe o vidro nas peças do padrão sem mudar nada. Quem não quer escreve `<html data-glass="off">`.
- A escolha de cor é opcional: sem o seletor na tela, nada muda.
- O script de uma linha do `<head>` cresceu: agora lê quatro chaves (`tema`, `cor`, `vidro`, `densidade`). O antigo continua funcionando para o tema.
- Sistema que já tinha paleta própria pode apagar o código dela e usar `data-accent`.
- As abas embaixo agora são uma barra solta. Conteúdo do pé da tela precisa do respiro que a `.yn-shell--tabs` já dá; quem escreveu altura na mão confere.
- Não foi testado em aparelho de verdade nem com quem usa o sistema: foi em Chromium, WebKit e Firefox, com o pior fundo e 5.832 cores de cliente. A primeira adoção confere num iPhone e num Android simples.
