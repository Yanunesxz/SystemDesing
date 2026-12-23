#!/bin/bash
# Gera a versão leve dos arquivos do padrão: o mesmo código sem comentário e sem espaço, com metade do peso.
# Mudou qualquer arquivo de ui/? Rode, na raiz do repositório:  bash ui/min/gerar.sh
# O conferir.yml gera de novo e barra se não estiver igual. A versão do esbuild é fixa porque outra versão escreve diferente.
set -e
cd "$(dirname "$0")/.."
ESBUILD="${ESBUILD:-npx --yes esbuild@0.25.12}"
V=$(grep -oE 'var VERSAO = "[0-9.]+"' movimento.js | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')
for f in tokens.css componentes.css movimento.js cor.js campos.js midia.js painel.js som.js diagnostico.js; do
  t="${f##*.}"
  $ESBUILD "$f" --minify --target=esnext --charset=utf8 --legal-comments=none --log-level=warning \
    --banner:$t="/* SystemDesing v$V, CPDTech. Com comentários: github.com/Yanunesxz/SystemDesing/blob/v$V/ui/$f */" --outfile="${SAIDA:-min}/$f" --allow-overwrite
done
