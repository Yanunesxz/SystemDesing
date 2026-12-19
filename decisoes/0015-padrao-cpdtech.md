# 0015 — O padrão passa a se chamar "Padrão CPDTech"

- **Data:** 2026-12-19
- **Status:** aceita

## Contexto

A [decisão 0012](0012-marca-cpdtech.md) trocou a marca na tela e no código para CPDTech, mas manteve o nome do padrão como "Padrão Yan Nunes" e o documento `PADRAO-YAN-NUNES.md`. Sobrou nome de pessoa em lugar que o cliente vê: título da aba das telas de exemplo, relatório copiado da aba Diagnóstico, comentário do tema gerado na vitrine e o nome do arquivo que vai anexado para as IAs.

## Decisão

- O padrão se chama **"Padrão CPDTech"** em todo texto, tela e documento.
- O documento para as IAs passa a ser **`PADRAO-CPDTECH.md`**.
- Onde o nome CPDTech aparece como apresentação da empresa (topo do README, topo do documento para as IAs, rodapé da vitrine), ele é link para https://cpdtech.com.br, como já era no crédito e na assinatura do menu.

## Alternativas consideradas

- **Trocar só os textos e manter o arquivo `PADRAO-YAN-NUNES.md`:** não. O arquivo é o que mais circula (vai anexado em toda conversa com IA) e continuaria com o nome antigo.
- **Deixar um `PADRAO-YAN-NUNES.md` apontando para o novo:** não. Mantém o nome antigo no repositório para sempre.
- **Trocar também o prefixo `yn-` das classes e o nome da conta do GitHub:** não. Quebraria todo sistema que já usa o padrão e todos os links do jsDelivr, sem ganho para quem usa a tela.

## Consequências

- Versão 0.9.0: comentários e textos de `ui/` mudaram (o relatório do Diagnóstico agora diz "Padrão CPDTech"), então os `integrity` mudaram. Nenhuma regra, token ou classe mudou.
- Link para `PADRAO-YAN-NUNES.md` na `main` deixa de funcionar: troque por `PADRAO-CPDTECH.md`. Links com tag antiga (`/v0.8.0/PADRAO-YAN-NUNES.md`) continuam valendo.
- Sistema que copiou o arquivo para a raiz renomeia a cópia e a linha `@PADRAO-YAN-NUNES.md` do `CLAUDE.md` quando subir para a 0.9.0.
- O histórico (`CHANGELOG.md` e decisões antigas) continua citando o nome antigo: registro não se reescreve.
