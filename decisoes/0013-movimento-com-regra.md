# 0013 — Movimento entra no padrão, com teto de 400 ms e sem animar o que se usa toda hora

- **Data:** 2026-12-14
- **Status:** aceita

## Contexto

O padrão tinha dois tokens de duração e quase nenhuma regra de movimento. Cada sistema resolvia do seu jeito: um não confirmava nada (a pessoa clicava em "Salvar" duas vezes para ter certeza), outro animava tudo (menu que desliza, lista que entra item por item) e ficava lento para quem usa o dia inteiro. A IA, sem regra, inventava duração e curva a cada tela.

Detalhes pequenos de movimento mudam a sensação de qualidade de um sistema: o botão que confirma, o card que vira o detalhe, o ícone que se transforma, o fundo que escurece. Mas só ajudam quando têm motivo e quando não atrasam ninguém.

## Decisão

- **Movimento só com motivo:** confirmar que deu certo, guiar o olho quando a tela muda e mostrar o que está na frente.
- **Três regras para todo sistema:**
  1. nada passa de 400 ms (limiar de Doherty), e o clique responde na hora;
  2. o que se usa toda hora (menu, busca com lista, abas, filtro) abre sem animação;
  3. o "reduzir movimento" do aparelho e `data-motion="off"` desligam tudo, menos o "carregando".
- **Duração e curva viram tokens** (`--duration-fast`, `--duration-normal`, `--duration-slow`, `--ease-out`, `--ease-spring`). Ninguém escreve valor na mão.
- **Dez detalhes entram prontos** em `ui/componentes.css` e num script novo, `ui/movimento.js`, sem dependência: quem usa as classes e os atributos `data-yn-*` já segue a regra.

## Alternativas consideradas

- **Só a regra "o que é frequente não anima", sem os outros detalhes:** era o caminho mais enxuto, mas deixava cada sistema inventando a confirmação, o card que abre e a troca de ícone. Pronto no padrão, sai igual em todos e já respeita o teto e o "reduzir movimento".
- **Biblioteca de animação (Framer Motion, GSAP):** não. Pesa, prende o padrão ao React e convida a animar o que não precisa. CSS e a transição de visão do navegador resolvem os dez casos.
- **Tudo só em CSS, sem script:** não dá. Card que cresce até o detalhe, copiar, lista elástica e imagem que espera carregar dependem de evento. O script é opcional para a tela funcionar: sem ele, nada quebra.
- **Elástico também no toque:** não. Celular já faz no próprio aparelho; refazer por cima briga com a rolagem nativa.

## Consequências

- Versão 0.7.0 (MINOR): nada foi renomeado ou removido. Quem sobe de versão troca os links (com os `integrity` novos) e, se quiser os detalhes que dependem de evento, acrescenta a linha do `movimento.js`.
- Janela, gaveta e folha passam a entrar com a curva nova e o fundo escurece com transição; todo `.yn-btn` encolhe um pouco ao ser apertado. Nenhum sistema precisa mudar código por isso.
- Mais um arquivo com `integrity` para manter: o workflow `conferir.yml` confere `ui/movimento.js` junto com os outros.
- O card que cresce usa a transição de visão do navegador. Onde ela não existe, o detalhe só abre: a tela funciona igual, sem o efeito.
- `YNMovimento.naHora` só vale para o que dá para desfazer. Pagamento, nota fiscal e mensagem enviada continuam esperando o servidor.
- Animação nova em sistema de cliente precisa caber nas três regras; se virar padrão, entra aqui com o exemplo funcionando na vitrine.

## Atualização (v0.10.0)

- O card que cresce **não usa mais** a transição de visão do navegador: ela fotografa a página inteira e segurava a tela de 0,05 a 0,4 s. Agora só a janela se mexe (`transform` e `opacity`), e funciona em todo navegador.
- Cartão que cresce e imagem que se revela viraram [extra](0019-base-e-extras.md): só entram no projeto que pede.
- **O número do clique é 200 ms, não 400.** Fomos ler o estudo de 1982 que dá nome ao "limiar de Doherty": ele fala em "abaixo de um segundo", e o 0,4 não está lá. O limite que vale é o do Google para a tela mudar depois do clique. Os 400 ms ficam só como teto de animação.
- **Toda peça que se clica reage no aperto.** Só 4 de 15 reagiam, e no celular isso parecia travado.
- **"Salvando" espera 300 ms,** e o trabalho só começa depois que a tela pintou.
- **Saíram o efeito elástico, o desfoque na troca de ícone e o anel verde do "Salvo".** O elástico o aparelho já faz sozinho. O desfoque, nenhuma das 6 ferramentas que olhamos usa. O anel e o fundo verde não apareceram em nenhuma das 14 empresas que publicam como confirmam. O pulo da confirmação virou opção, para o que é raro.
- **Entrou a ficha ao lado da lista,** como extra: é o que Notion, HubSpot, Jira e GitHub fazem onde o nosso cartão crescia.
