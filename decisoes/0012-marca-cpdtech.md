# 0012 — A marca do padrão passa a ser CPDTech

- **Data:** 2026-12-09
- **Status:** aceita

## Contexto

O padrão nasceu como "Padrão Yan Nunes" e todo sistema levava o nome Yan Nunes: assinatura no menu, crédito "Criado por Yan Nunes", cabeçalho dos arquivos de `ui/` e o documento `PADRAO-YAN-NUNES.md`. A empresa agora se apresenta como CPDTech (cpdtech.com.br).

## Decisão

Onde estava a marca Yan Nunes passa a estar CPDTech: "Padrão CPDTech", "CPDTECH — Sistemas & Consultoria", assinatura do menu `CPD<span class="yn-light">Tech</span>`, crédito "Criado por CPDTech" com link para https://cpdtech.com.br e produtos "CPD + nome" (CPD CRM, CPD Sales). O documento para as IAs passa a se chamar `PADRAO-CPDTECH.md`.

## Alternativas consideradas

- **Trocar também o prefixo `yn-` das classes:** não. Quebraria todo sistema que já usa o padrão, sem ganho para quem usa a tela.
- **Trocar só o crédito:** não. A IA que recebe o documento continuaria escrevendo "Yan Nunes" nos sistemas novos.

## Consequências

- Versão 0.6.0: os comentários de `ui/tokens.css` e `ui/componentes.css` e os textos de `ui/diagnostico.js` mudaram, então os `integrity` mudaram.
- Nome de conta não muda: o repositório continua em `Yanunesxz/SystemDesing` e os links do jsDelivr seguem esse caminho.
- Os links antigos para `PADRAO-YAN-NUNES.md` presos a uma tag (`/v0.5.2/...`) continuam valendo; na `main` o arquivo é `PADRAO-CPDTECH.md`.
