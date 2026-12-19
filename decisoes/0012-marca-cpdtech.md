# 0012 — No código, a marca é CPDTech; o padrão continua "Padrão Yan Nunes"

- **Data:** 2026-12-09
- **Status:** aceita; o nome do padrão foi substituído pela [0015](0015-padrao-cpdtech.md)

## Contexto

O padrão nasceu como "Padrão Yan Nunes" e todo sistema levava o nome Yan Nunes: assinatura no menu, crédito "Criado por Yan Nunes", cabeçalho dos arquivos de `ui/` e o documento `PADRAO-YAN-NUNES.md`. A empresa agora se apresenta como CPDTech (cpdtech.com.br).

## Decisão

- **No código e na tela, a marca é sempre CPDTech:** "CPDTECH — Sistemas & Consultoria", assinatura do menu `CPD<span class="yn-light">Tech</span>`, crédito "Criado por CPDTech" e produtos "CPD + nome" (CPD CRM, CPD Sales).
- **O nome CPDTech é sempre um link para https://cpdtech.com.br**, no crédito do rodapé e na assinatura do menu (`<a href="https://cpdtech.com.br" rel="noopener" target="_blank">`).
- **O padrão continua se chamando "Padrão Yan Nunes"**, e o documento para as IAs continua `PADRAO-YAN-NUNES.md` (pedido do Yan: o padrão leva o nome dele; o que vai para o sistema leva CPDTech).

## Alternativas consideradas

- **Trocar também o prefixo `yn-` das classes:** não. Quebraria todo sistema que já usa o padrão, sem ganho para quem usa a tela.
- **Trocar só o crédito:** não. A IA que recebe o documento continuaria escrevendo "Yan Nunes" nos sistemas novos.

## Consequências

- Versão 0.6.0: os comentários de `ui/tokens.css` e `ui/componentes.css` e os textos de `ui/diagnostico.js` mudaram, então os `integrity` mudaram.
- Nome de conta não muda: o repositório continua em `Yanunesxz/SystemDesing` e os links do jsDelivr seguem esse caminho.
- O documento `PADRAO-YAN-NUNES.md` não muda de nome: os links antigos continuam valendo.
