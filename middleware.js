/* Senha da vitrine (Vercel Routing Middleware).
 *
 * Todo pedido ao site passa por aqui antes de qualquer arquivo ser entregue.
 * Sem o cookie de acesso, a resposta é a tela de senha: nada do padrão sai.
 *
 * - A senha fica na variável de ambiente VITRINE_SENHA, na Vercel. Nunca neste arquivo.
 * - Sem a variável, o site fica fechado (melhor fora do ar que aberto por esquecimento).
 * - Link de acesso: https://SITE/?chave=SENHA entra direto e tira a senha do endereço.
 * - O cookie guarda um HMAC da senha, não a senha. Trocar a senha derruba todos os acessos.
 * - Não há limite de tentativas: use senha longa (16+ caracteres, gerada).
 *
 * Só usa APIs da Web (crypto.subtle, Request, Response): não precisa de package.json.
 */

const COOKIE = "vitrine_acesso";
const DIAS = 30;
const ROTA_ENTRAR = "/entrar";
/* Abertos de propósito: o robots.txt manda os buscadores embora e o og.png é a
   imagem que aparece quando o link é colado no WhatsApp. Nenhum dos dois mostra o padrão. */
const ABERTOS = ["/robots.txt", "/og.png", "/favicon.ico"];

const enc = new TextEncoder();

async function assinatura(senha) {
  const chave = await crypto.subtle.importKey("raw", enc.encode(senha), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", chave, enc.encode("vitrine-acesso-v1")));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/* Compara sem parar no primeiro caractere diferente. */
function igual(a, b) {
  if (a.length !== b.length) return false;
  let dif = 0;
  for (let i = 0; i < a.length; i++) dif |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return dif === 0;
}

function lerCookie(request, nome) {
  const todos = request.headers.get("cookie") || "";
  for (const parte of todos.split(";")) {
    const i = parte.indexOf("=");
    if (i > -1 && parte.slice(0, i).trim() === nome) return parte.slice(i + 1).trim();
  }
  return "";
}

/* Só caminho do próprio site: nunca redireciona para fora. */
function destinoSeguro(para) {
  if (typeof para !== "string" || !/^\/(?!\/)[^\\\x00-\x1f]*$/.test(para)) return "/"; /* tab e quebra de linha somem no navegador: "/<tab>/x.com" vira "//x.com" */
  if (para === ROTA_ENTRAR || para.startsWith(ROTA_ENTRAR + "?")) return "/";
  return para;
}

function esc(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function seguir() {
  return new Response(null, { headers: { "x-middleware-next": "1" } });
}

function entrar(destino, valor, status) {
  return new Response(null, {
    status,
    headers: {
      Location: destino,
      "Set-Cookie": `${COOKIE}=${valor}; Path=/; Max-Age=${DIAS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      "Cache-Control": "no-store",
    },
  });
}

function tela(status, { para = "/", erro = "", semSenha = false } = {}) {
  const corpo = semSenha
    ? `<h1>Acesso fechado</h1>
  <p>A senha deste site ainda não foi configurada. Fale com a CPDTech.</p>`
    : `<h1>Acesso restrito</h1>
  <p>Digite a senha para abrir o Padrão CPDTech.</p>
  <form method="post" action="${ROTA_ENTRAR}">
    <input type="hidden" name="para" value="${esc(para)}">
    <label for="senha">Senha</label>
    <input id="senha" name="senha" type="password" autocomplete="current-password" required autofocus${erro ? ' aria-invalid="true" aria-describedby="erro"' : ""}>
    ${erro ? `<p id="erro" class="erro" role="alert">${esc(erro)}</p>` : ""}
    <button type="submit">Entrar</button>
  </form>`;

  const html = `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Acesso restrito, Padrão CPDTech</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..700&display=swap">
<style>
  /* Cores e medidas do ui/tokens.css, escritas aqui porque esta tela abre sem carregar nada do padrão */
  :root { color-scheme: light dark; --fundo: #FFFFFF; --texto: #141414; --apoio: #5C5C5C; --campo: #8A8A8A; --erro: #B3121F; --botao: #000000; --no-botao: #FFFFFF; }
  @media (prefers-color-scheme: dark) { :root { --fundo: #0A0A0A; --texto: #EDEDED; --apoio: #A6A6A6; --campo: #747474; --erro: #FF7B72; --botao: #FFFFFF; --no-botao: #000000; } }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px 16px; background: var(--fundo); color: var(--texto); font-family: "Manrope", system-ui, sans-serif; font-size: 14px; line-height: 1.5; }
  main { width: 100%; max-width: 360px; }
  .marca { margin: 0 0 24px; color: var(--texto); font-size: 16px; letter-spacing: 0.12em; }
  .marca b { font-weight: 700; }
  h1 { margin: 0; padding-top: 16px; border-top: 2px solid var(--texto); font-size: 24px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; }
  p { margin: 4px 0 24px; color: var(--apoio); }
  label { display: block; margin-bottom: 6px; font-weight: 500; }
  input[type="password"] { width: 100%; height: 44px; padding: 0 12px; border: 1px solid var(--campo); border-radius: 6px; background: var(--fundo); color: var(--texto); font: inherit; font-size: 16px; }
  input[aria-invalid="true"] { border-color: var(--erro); }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--texto); outline-offset: 2px; }
  .erro { margin: 6px 0 0; color: var(--erro); }
  button { width: 100%; height: 44px; margin-top: 16px; border: 0; border-radius: 6px; background: var(--botao); color: var(--no-botao); font: inherit; font-weight: 500; cursor: pointer; }
</style>
<main>
  <p class="marca"><b>CPD</b>TECH</p>
  ${corpo}
</main>
</html>`;

  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (ABERTOS.includes(url.pathname)) return seguir();

  const senha = (process.env.VITRINE_SENHA || "").trim(); /* senha colada com espaço ou quebra de linha no fim não fecha o site para todos */
  if (!senha) return tela(503, { semSenha: true });

  const certa = await assinatura(senha);

  // Formulário da tela de senha.
  if (url.pathname === ROTA_ENTRAR) {
    if (request.method !== "POST") return new Response(null, { status: 303, headers: { Location: "/" } });
    let dados;
    try { dados = await request.formData(); } catch (e) { return tela(400, { erro: "Não deu para ler a senha. Tente de novo." }); }
    const para = destinoSeguro(dados.get("para"));
    const tentativa = String(dados.get("senha") || "").trim();
    if (tentativa && igual(await assinatura(tentativa), certa)) return entrar(para, certa, 303);
    return tela(401, { para, erro: "Senha incorreta." });
  }

  // Link de acesso: ?chave=SENHA entra e some com a senha do endereço.
  const chave = (url.searchParams.get("chave") || "").trim();
  if (url.searchParams.has("chave")) {
    url.searchParams.delete("chave");
    const limpo = url.pathname + url.search;
    if (chave && igual(await assinatura(chave), certa)) return entrar(destinoSeguro(limpo), certa, 302);
    return tela(401, { para: destinoSeguro(limpo), erro: "Este link não vale mais. Digite a senha." });
  }

  if (igual(lerCookie(request, COOKIE), certa)) return seguir();

  return tela(401, { para: destinoSeguro(url.pathname + url.search) });
}
