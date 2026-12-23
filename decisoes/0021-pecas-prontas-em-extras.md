# 0021 — Peças prontas que os sistemas refaziam à mão

- **Data:** 2026-12-23
- **Status:** aceita (vale a partir da v0.10.0). Segue a [0019](0019-base-e-extras.md): tudo aqui é extra e vem desligado

## Contexto

O dono do padrão pediu que ele trouxesse o que os próximos projetos vão usar. Uma leitura do código dos sistemas que já seguem o padrão mostrou as mesmas peças escritas de novo em cada um, cada uma com o seu erro:

- **Dinheiro digitado.** O jeito mais comum (apagar os pontos e trocar a vírgula por ponto) transforma "1250.50", colado da planilha, em R$ 125.050,00. Outro lia "50 mil" como R$ 50,00.
- **Escolher vários, miniaturas de foto, ouvir e gravar áudio, período de datas, linha de vendas e o botão de copiar** existiam em mais de um sistema, com desenho e comportamento diferentes.

## Decisão

1. **As peças entram no padrão prontas,** com desenho, teclado, leitor de tela, celular, tema escuro e exemplo em React.
2. **São três arquivos de script, um por assunto:** `ui/campos.js` (dinheiro, escolher vários), `ui/midia.js` (fotos, arquivos, áudio) e `ui/painel.js` (período, linha no tempo, copiar e mandar). O projeto carrega só o que usa.
3. **O desenho fica no `ui/componentes.css`,** com o resto. Um arquivo de estilo a mais por extra seria mais uma linha para esquecer, e as peças usam os mesmos tokens.
4. **Tudo pendura em `window.YNPecas` e liga sozinho** quando a peça aparece na página. As contas (`lerDinheiro`, `periodo`, `whatsapp`) não tocam na página: rodam também no servidor.
5. **A peça avisa, o sistema grava.** Tirar uma foto, aplicar um filtro e trocar o período saem como evento; quem fala com o banco é o sistema.

## Alternativas consideradas

- **Um arquivo só com tudo:** quem precisa do campo de dinheiro carregaria o gravador de áudio.
- **Componentes React:** três dos sistemas não usam a mesma versão, e o padrão também serve HTML puro. O exemplo em React de cada peça está no arquivo do extra, e é o que o teste compila.
- **Biblioteca pronta** (de gráfico, de datas, de foto): peso maior que o padrão inteiro, visual próprio e mais uma dependência para atualizar.

## Consequências

- O `componentes.css` leve cresce cerca de 7 KB, já comprimido. Os três scripts somam 36 KB, e só pesam onde são usados.
- Sistema que tem a sua versão pode trocar quando mexer na tela. O campo de dinheiro é a exceção: conta que erra valor se troca logo.
- Peça nova com script entra num desses três arquivos, ou num novo se o assunto for outro, e na lista do `ui/min/gerar.sh` e do `conferir.yml`.
