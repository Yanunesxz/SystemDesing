#!/usr/bin/env node
/*
 * Conferidor do Padrão CPDTech. Roda no CI de cada sistema e barra tela nova com cara de template.
 * Sem dependência: Node 18 ou mais novo.
 *
 *   node scripts/conferir-padrao.mjs            confere src/ contra a dívida registrada
 *   node scripts/conferir-padrao.mjs --lista    mostra cada linha fora do padrão
 *   node scripts/conferir-padrao.mjs --anotar   registra a dívida de hoje em padrao-divida.json
 *   node scripts/conferir-padrao.mjs apps/web/src packages/widget/src
 *
 * Como funciona: sistema antigo já tem coisa fora do padrão, e isso é a dívida. O CI só falha quando ela
 * AUMENTA. Quem melhora um arquivo roda --anotar e a dívida nova, menor, passa a ser o teto.
 * Exceção com motivo: comentário "padrao-ok: motivo" na mesma linha ou na linha de cima.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname, sep } from "node:path";

const PALETA = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PINTA = "bg|text|border(?:-[trblxyse])?|ring|ring-offset|fill|stroke|outline|divide|accent|caret|decoration|placeholder|shadow|from|via|to";
const ESCALA = [12, 14, 16, 18, 20, 24, 30, 36, 48];

/* Extras vêm desligados e só entram com o sim do dono, escrito na linha "Extras ligados" do CLAUDE.md do sistema: os nomes separados
   por vírgula, com o motivo entre parênteses. O motivo e o que o dono não quis não ligam nada */
const ficha = ["CLAUDE.md", "../CLAUDE.md", "../../CLAUDE.md"].find(f => existsSync(f));
const FORA = /\b(?:nao|sem(?! internet)|fora|(?:recus|neg|dispens|deslig)(?:ad[oa]s?|ou))\b/;
const LIGADOS = (/extras ligados[^:\n]*:\**([^\n]*)/i.exec(ficha ? readFileSync(ficha, "utf8") : "")?.[1] || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\([^)]*\)/g, " ").split(/\b(?:nenhum|de fora|nem|menos|exceto)\b/)[0].split(/[,;.]/).filter(p => !FORA.test(p)).map(p => p.split(/\s[\u2013\u2014-]\s/)[0]).join(",");
const EXTRAS = [
  [/\bdata-yn-(?:wheel|palette|tone)\b|\bdata-yn-pref=["'{\s]*cor["']|\bdata-accent=[^>]*\b(?:tinta|vermelho|laranja|amarelo|verde|turquesa|azul|anil|roxo|rosa|ameixa|terracota|oliva|petroleo|marinho|grafite)\b/, /\bcor(?:es)?\b/],
  [/\bdata-glass=(?!["'{\s]*off)|\byn-glass\b|\byn-btn--glass\b/, /vidro/],
  [/\bdata-density=[^>]*\b(?:compact|touch)\b|\bdata-yn-pref=["'{\s]*densidade/, /altura|densidade|toque grande|compacta/],
  [/\bdata-yn-peek=/, /ficha ao lado/],
  [/\bdata-yn-expand\b|\byn-reveal\b/, /movimento|cartao que cresce|foto que se revela/],
  [/\byn-kanban\b/, /quadro|kanban/],
  [/\byn-inbox\b/, /mensagens/],
  [/\byn-(?:catalog|grade|qty)\b/, /catalogo|grade|quantidade/],
  [/\byn-(?:ranking|meter)\b/, /ranking|meta/],
  [/\byn-shell--tabs\b/, /abas/],
  [/\bdata-yn-money\b/, /dinheiro/],
  [/\bdata-yn-pick=/, /escolher varios/],
  [/\byn-gallery\b|\bdata-yn-view\b/, /fotos|arquivos|miniaturas/],
  [/\byn-audio\b|\bdata-yn-record\b/, /audio/],
  [/\bdata-yn-period\b|(?<!-)\byn-lines\b/, /periodo|linha no tempo/],
  [/(?<!data-)\byn-copy\b/, /copiar|mandar/],
  [/\bYNSom\b|\bdata-yn-sound\b|\bdata-yn-pref=["'{\s]*som["']/, /\bsom\b|\bsons\b/],
  [/\byn-stream\b|\bYNMovimento\.receber\b/, /resposta de ia|\bia aos pedacos\b/],
];

const REGRAS = [
  { id: "extra", nome: "Extra ligado sem o sim do dono", certo: 'tire; ou peça ao dono e escreva na linha "Extras ligados" do CLAUDE.md (seção 0 do padrão)',
    linha: l => EXTRAS.filter(([usa, nome]) => usa.test(l) && !nome.test(LIGADOS)).length },
  { id: "cor", nome: "Cor fora dos tokens", certo: "bg-raised, text-muted, text-tone-danger, var(--color-...)",
    re: new RegExp(`(?<![\\w-])(?:${PINTA})-(?:(?:${PALETA})-\\d{2,3}|white|black)(?:\\/\\d+)?(?![\\w-])|-\\[#[0-9a-fA-F]{3,8}\\]|(?<=:\\s*|["'\`]|,\\s*)#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b(?=[\\s;"'\`,)])`, "g") },
  { id: "maiuscula", nome: "Rótulo em maiúscula espaçada", certo: "caixa normal, 12 ou 14px, peso 500",
    linha: l => /\buppercase\b/.test(l) && /\btracking-(?:wide|wider|widest|\[)|text-transform\s*:/.test(l) ? 1 : 0 },
  { id: "tamanho", nome: "Letra fora da escala", certo: "text-xs (12), text-sm (14), text-base, text-lg, text-xl, text-2xl, text-3xl",
    re: /(?:\btext-\[|(?<![\w-])font-size\s*:\s*)(\d+(?:\.\d+)?)(px|rem)\b/g, vale: m => !ESCALA.includes(m[2] === "rem" ? m[1] * 16 : +m[1]) },
  { id: "forma", nome: "Canto de bolha ou sombra pesada", certo: "rounded-md, rounded-lg; borda no lugar de sombra",
    re: /\brounded-(?:[trbl]{1,2}-)?(?:xl|2xl|3xl|\[(?:1[1-9]|[2-9]\d)px\])|\bshadow-(?:lg|xl|2xl)\b|(?<![\w-])border-radius\s*:\s*(?:1[1-9]|[2-9]\d)px/g },
  { id: "degrade", nome: "Degradê, vidro à mão ou brilho", certo: "cor cheia; barra que flutua usa .yn-glass",
    re: /\bbg-(?:gradient|linear|radial|conic)-|\bbackdrop-blur|\bdrop-shadow-(?:lg|xl|2xl)|\b(?:linear|radial|conic)-gradient\(|(?<![\w-])backdrop-filter\s*:/g },
  { id: "escuro", nome: "Tema escuro feito à mão", certo: "o token já muda sozinho: tire o dark:",
    re: /(?<![\w-])dark:[\w[]/g },
  { id: "italico", nome: "Itálico", certo: "destaque por peso", re: /(?<![\w-])italic(?![\w-])/g },
  { id: "largura", nome: "Tela de trabalho com largura travada", certo: ".yn-content (largura toda) ou .yn-content--narrow",
    re: /(?<![\w-])max-w-(?:5xl|6xl|7xl|screen-\w+)\b/g },
  { id: "movimento", nome: "Movimento longo ou que pisca", certo: "duration-120, 200 ou 400",
    re: /\bduration-(?:[5-9]\d{2}|\d{4,})\b|\banimate-(?:bounce|ping|pulse)\b/g },
  { id: "congela", nome: "Transição que congela a tela", certo: "showModal(), ou data-yn-expand no extra; página troca seca",
    re: /\bstartViewTransition\s*\(|<ViewTransition\b|\bviewTransition(?=[\s=:}>/])|@view-transition\b/g },
  { id: "janela", nome: "Janela do navegador", certo: "YNMovimento.perguntar (não volta) ou avisar com desfazer (volta)",
    re: /\bwindow\.(?:confirm|alert|prompt)\(|(?<![\w.$])(?<!function\s)(?:confirm|alert|prompt)\((?!\s*[){])/g },
  { id: "emoji", nome: "Emoji no lugar de ícone", certo: "ícone do Lucide",
    linha: l => (l.match(/>\s*(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)/gu) || []).length },
];

const args = process.argv.slice(2);
const opc = new Set(args.filter(a => a.startsWith("--")));
const pastas = args.filter(a => !a.startsWith("--"));
const ARQUIVO = "padrao-divida.json";
const PULA = /(?:^|[\\/])(?:node_modules|dist|build|coverage|\.next|\.git|padrao|fixtures?|__tests__|tests?)(?:[\\/]|$)|\.(?:test|spec|stories|d)\.[jt]sx?$|(?:^|[\\/])(?:(?:tokens|componentes)\.css|(?:movimento|cor|campos|midia|painel|som|diagnostico)\.js)$/;
const LE = new Set([".tsx", ".jsx", ".ts", ".js", ".css", ".html", ".vue", ".svelte"]);

function arquivos(dir) {
  const out = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (PULA.test(p)) continue;
    const s = statSync(p);
    if (s.isDirectory()) out.push(...arquivos(p));
    else if (LE.has(extname(n)) && s.size < 600_000) out.push(p);
  }
  return out;
}

const raizes = (pastas.length ? pastas : ["src"]).filter(p => existsSync(p));
if (!raizes.length) { console.error("Não achei a pasta. Passe o caminho: node scripts/conferir-padrao.mjs apps/web/src"); process.exit(2); }

/* Tira o comentário sem mexer na numeração das linhas */
function semComentario(texto) {
  return texto.replace(/(["'])(?:\\.|(?!\1)[^\\\n])*\1|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, c => /^["']/.test(c) ? c : c.replace(/[^\n]/g, " "))
    .replace(/(--[\w-]+["']?\s*:\s*["']?)#[0-9a-fA-F]{3,8}\b/g, "$1").replace(/(^|[\s;{}(),])\/\/(?!\/).*$/gm, "$1");
}

const hoje = {}, linhas = [];
for (const raiz of raizes) for (const arq of arquivos(raiz)) {
  const nome = relative(process.cwd(), arq).split(sep).join("/");
  const cru = readFileSync(arq, "utf8"), original = cru.split("\n"), texto = semComentario(cru).split("\n");
  texto.forEach((l, i) => {
    /* Linha que define token (--color-...: #hex) é onde a cor deve morar */
    if (l.length > 4000 || /^\s*--[\w-]+\s*:/.test(l) || /padrao-ok:/.test(original[i]) || (i && /padrao-ok:/.test(original[i - 1]))) return;
    for (const r of REGRAS) {
      const n = r.linha ? r.linha(l) : [...l.matchAll(r.re)].filter(m => !r.vale || r.vale(m)).length;
      if (!n) continue;
      (hoje[r.id] ??= {})[nome] = (hoje[r.id][nome] || 0) + n;
      linhas.push([r.id, `${nome}:${i + 1}`, l.trim().slice(0, 110)]);
    }
  });
}
const soma = o => Object.values(o || {}).reduce((a, b) => a + b, 0);

if (opc.has("--json")) { console.log(JSON.stringify(Object.fromEntries(REGRAS.map(r => [r.id, soma(hoje[r.id])])))); process.exit(0); }
if (opc.has("--anotar")) {
  writeFileSync(ARQUIVO, JSON.stringify(hoje, null, 1) + "\n");
  console.log(`Dívida registrada em ${ARQUIVO}: ${REGRAS.map(r => soma(hoje[r.id])).reduce((a, b) => a + b, 0)} ponto(s).`);
  process.exit(0);
}

const teto = existsSync(ARQUIVO) ? JSON.parse(readFileSync(ARQUIVO, "utf8")) : {};
const passaram = new Set(); let melhorou = 0;
console.log("Padrão CPDTech · acabamento\n");
for (const r of REGRAS) {
  const agora = soma(hoje[r.id]), antes = soma(teto[r.id]);
  /* Arquivo renomeado leva a dívida dele: o teto dos que sumiram cobre os que apareceram */
  const passou = Object.entries(hoje[r.id] || {}).filter(([a, n]) => n > (teto[r.id]?.[a] || 0));
  const sumiu = soma(Object.fromEntries(Object.entries(teto[r.id] || {}).filter(([a]) => !existsSync(a))));
  const novos = passou.reduce((s, [a, n]) => s + n - (teto[r.id]?.[a] || 0), 0) <= sumiu ? [] : passou;
  if (agora < antes) melhorou += antes - agora;
  if (!agora && !antes) continue;
  console.log(`${novos.length ? "FALHA" : "ok   "} ${r.nome}: ${agora}${antes ? ` (teto ${antes})` : ""}`);
  if (novos.length) {
    novos.forEach(([a]) => passaram.add(a));
    console.log(`      O certo: ${r.certo}`);
    for (const [a, n] of novos.slice(0, 8)) console.log(`      ${a}: ${n}, o teto é ${teto[r.id]?.[a] || 0}`);
    if (novos.length > 8) console.log(`      e mais ${novos.length - 8} arquivo(s)`);
  }
  if (opc.has("--lista")) for (const [id, onde, t] of linhas) if (id === r.id) console.log(`      ${onde}  ${t}`);
}
if (melhorou) console.log(`\nA dívida caiu ${melhorou} ponto(s). Rode com --anotar para o teto acompanhar.`);
/* exitCode, e não process.exit: quando a saída vai para outro programa, sair na hora corta o texto no meio */
if (passaram.size) {
  console.log(`\n${passaram.size} arquivo(s) passaram do teto. Troque pelo certo; exceção pede o comentário "padrao-ok: motivo".`);
  process.exitCode = 1;
} else console.log("\nNada novo fora do padrão.");
