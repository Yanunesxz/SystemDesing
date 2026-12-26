/* Porta da vitrine (Vercel Routing Middleware): só entra a conta do Google que o dono liberou.
 *
 * Todo pedido ao site passa por aqui antes de qualquer arquivo ser entregue. Sem sessão válida,
 * a resposta é a tela de entrada: nada do padrão sai.
 *
 * Quatro variáveis de ambiente, na Vercel. Nunca neste arquivo. Faltou uma, o site fica fechado:
 * - GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET: o cliente OAuth do Google Cloud.
 * - VITRINE_EMAILS: quem entra, separado por vírgula. É a lista inteira: quem não está nela fica fora.
 * - VITRINE_SEGREDO: 32 ou mais caracteres aleatórios, que assinam a sessão. Trocar derruba todo mundo.
 *
 * Tirou alguém de VITRINE_EMAILS? A lista é conferida a cada pedido: a pessoa cai assim que a publicação
 * nova entrar no ar (na Vercel, variável só vale depois do Redeploy). Emergência sem Redeploy: README, "Quem entra".
 *
 * Só usa APIs da Web (crypto.subtle, fetch, Request, Response): não precisa de package.json.
 */

const SESSAO = "__Host-vitrine";
const IDA = "__Host-vitrine-ida"; /* o que precisa voltar igual do Google: estado, nonce e verificador */
const DIAS = 7;
const MINUTOS_DA_IDA = 10;
const ROTA_IDA = "/entrar/google";
const ROTA_VOLTA = "/entrar/google/volta";
const ROTA_SAIR = "/sair";
/* Abertos de propósito: o robots.txt manda os buscadores embora e o og.png é a
   imagem que aparece quando o link é colado no WhatsApp. Nenhum dos dois mostra o padrão. */
const ABERTOS = ["/robots.txt", "/og.png", "/favicon.ico"];

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function deB64(s) {
  return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
}
const sorteio = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const agora = () => Math.floor(Date.now() / 1000);

function configuracao() {
  const v = (n) => (process.env[n] || "").trim(); /* valor colado com espaço ou quebra de linha no fim não fecha o site */
  const c = {
    id: v("GOOGLE_CLIENT_ID"),
    segredoDoGoogle: v("GOOGLE_CLIENT_SECRET"),
    segredo: v("VITRINE_SEGREDO"),
    emails: v("VITRINE_EMAILS").toLowerCase().split(/[\s,;]+/).filter((e) => e.includes("@")),
  };
  return c.id && c.segredoDoGoogle && c.segredo.length >= 32 && c.emails.length ? c : null;
}

/* Assina e confere um texto. O `uso` entra na assinatura: o cookie da ida nunca vale como sessão. */
async function chave(segredo) {
  return crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function assinar(segredo, uso, dados) {
  const corpo = b64(enc.encode(JSON.stringify(dados)));
  return corpo + "." + b64(await crypto.subtle.sign("HMAC", await chave(segredo), enc.encode(uso + "." + corpo)));
}
async function abrir(segredo, uso, texto) {
  try {
    const [corpo, assinatura, sobra] = texto.split(".");
    if (!corpo || !assinatura || sobra !== undefined) return null;
    if (!(await crypto.subtle.verify("HMAC", await chave(segredo), deB64(assinatura), enc.encode(uso + "." + corpo)))) return null;
    const dados = JSON.parse(dec.decode(deB64(corpo)));
    return dados.ate > agora() ? dados : null;
  } catch (e) {
    return null;
  }
}

function lerCookie(request, nome) {
  for (const parte of (request.headers.get("cookie") || "").split(";")) {
    const i = parte.indexOf("=");
    if (i > -1 && parte.slice(0, i).trim() === nome) return parte.slice(i + 1).trim();
  }
  return "";
}
const cookie = (nome, valor, segundos) => `${nome}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Lax`;

/* Só caminho do próprio site: nunca redireciona para fora. Confere o texto que veio e, depois, o caminho
   já resolvido como o navegador resolve: "/./sair" vira "/sair", "/.//x.com" vira "//x.com" e "/€" vira ASCII. */
function destinoSeguro(para) {
  if (typeof para !== "string" || para.length > 500 || !/^\/(?!\/)[^\\\x00-\x1f]*$/.test(para)) return "/"; /* tab e quebra de linha somem no navegador: "/<tab>/x.com" vira "//x.com" */
  const u = new URL(para, "https://aqui.invalid");
  const certo = u.pathname + u.search + u.hash;
  if (u.origin !== "https://aqui.invalid" || certo.length > 500 || certo.startsWith("//") || /^\/(entrar|sair)([/?#]|$)/.test(certo)) return "/";
  return certo;
}

function esc(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function seguir() {
  return new Response(null, { headers: { "x-middleware-next": "1" } });
}

function ir(destino, ...cookies) {
  const headers = new Headers({ Location: destino, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
  for (const c of cookies) headers.append("Set-Cookie", c);
  return new Response(null, { status: 302, headers });
}

/* O "G" do Google vai nas cores dele: é a regra da marca para o botão de entrar. */
const G = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

function tela(status, titulo, texto, { para = "/", botao = "Entrar com o Google", limpar = [] } = {}) {
  const html = `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${titulo}, Padrão CPDTech</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..700&display=swap">
<style>
  /* Cores e medidas do ui/tokens.css, escritas aqui porque esta tela abre sem carregar nada do padrão */
  :root { color-scheme: light dark; --fundo: #FFFFFF; --texto: #141414; --apoio: #5C5C5C; --campo: #8A8A8A; }
  @media (prefers-color-scheme: dark) { :root { --fundo: #0A0A0A; --texto: #EDEDED; --apoio: #A6A6A6; --campo: #747474; } }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px 16px; background: var(--fundo); color: var(--texto); font-family: "Manrope", system-ui, sans-serif; font-size: 14px; line-height: 1.5; }
  main { width: 100%; max-width: 360px; }
  .marca { margin: 0 0 24px; color: var(--texto); font-size: 16px; letter-spacing: 0.12em; }
  .marca b { font-weight: 700; }
  h1 { margin: 0; padding-top: 16px; border-top: 2px solid var(--texto); font-size: 24px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; }
  p { margin: 4px 0 24px; color: var(--apoio); }
  p b { color: var(--texto); font-weight: 600; overflow-wrap: anywhere; }
  .botao { display: flex; align-items: center; justify-content: center; gap: 12px; height: 44px; border: 1px solid var(--campo); border-radius: 6px; color: var(--texto); font-weight: 500; text-decoration: none; }
  .botao:hover { border-color: var(--texto); }
  .botao:focus-visible { outline: 2px solid var(--texto); outline-offset: 2px; }
  .botao svg { width: 18px; height: 18px; flex: none; }
</style>
<main>
  <p class="marca"><b>CPD</b>TECH</p>
  <h1>${titulo}</h1>
  <p${status === 200 || status === 401 ? "" : ' role="alert"'}>${texto}</p>
  ${botao ? `<a class="botao" href="${ROTA_IDA}?para=${esc(encodeURIComponent(para))}">${G}${botao}</a>` : ""}
</main>
</html>`;
  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer",
  });
  for (const c of limpar) headers.append("Set-Cookie", c);
  return new Response(html, { status, headers });
}

/* Manda para o Google com estado, nonce e PKCE, guardados num cookie assinado de 10 minutos. */
async function ida(url, c) {
  const dados = { estado: sorteio(), nonce: sorteio(), verificador: sorteio(), para: destinoSeguro(url.searchParams.get("para")), ate: agora() + MINUTOS_DA_IDA * 60 };
  const desafio = b64(await crypto.subtle.digest("SHA-256", enc.encode(dados.verificador)));
  const q = new URLSearchParams({
    client_id: c.id, redirect_uri: url.origin + ROTA_VOLTA, response_type: "code", scope: "openid email",
    state: dados.estado, nonce: dados.nonce, code_challenge: desafio, code_challenge_method: "S256", prompt: "select_account",
  });
  return ir("https://accounts.google.com/o/oauth2/v2/auth?" + q, cookie(IDA, await assinar(c.segredo, "ida", dados), MINUTOS_DA_IDA * 60));
}

/* Quem é a pessoa. O id_token vem direto do Google, por HTTPS e com o segredo do cliente, então a
   origem dele já está provada (OpenID Connect Core, 3.1.3.7); o resto é conferido campo a campo. */
async function quemVoltou(url, c, guardado) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: url.searchParams.get("code") || "", client_id: c.id, client_secret: c.segredoDoGoogle,
      redirect_uri: url.origin + ROTA_VOLTA, grant_type: "authorization_code", code_verifier: guardado.verificador,
    }),
    redirect: "manual", /* 3xx cai no "não ok" abaixo; "error" não existe em todo runtime */
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) return null;
  const d = JSON.parse(dec.decode(deB64((await r.json()).id_token.split(".")[1])));
  const emissor = d.iss === "https://accounts.google.com" || d.iss === "accounts.google.com";
  if (!emissor || d.aud !== c.id || !(d.exp > agora()) || d.nonce !== guardado.nonce || typeof d.email !== "string") return null;
  const email = d.email.toLowerCase();
  /* O Google só responde pelo dono do e-mail quando é Gmail ou empresa no Workspace (hd). Conta Google feita
     com e-mail de outro provedor pode ter mudado de dono depois: fica fora, mesmo que esteja na lista. */
  const certo = d.email_verified === true && (/@(gmail|googlemail)\.com$/.test(email) || Boolean(d.hd));
  return { email, certo };
}

async function volta(request, url, c) {
  const guardado = await abrir(c.segredo, "ida", lerCookie(request, IDA));
  /* Duas abas entrando juntas: a que perdeu a vez não apaga o cookie da outra, que ainda vai voltar. */
  const deOutraAba = guardado && url.searchParams.get("state") !== guardado.estado;
  const limpar = deOutraAba ? [] : [cookie(IDA, "", 0)];
  const deNovo = (texto) => tela(400, "Não deu para entrar", texto, { para: guardado ? guardado.para : "/", botao: "Tentar de novo", limpar });
  if (!guardado || deOutraAba) return deNovo("A entrada demorou demais ou começou em outra aba. Tente de novo.");
  if (url.searchParams.has("error") || !url.searchParams.get("code")) return deNovo("A entrada pelo Google foi cancelada.");

  let pessoa = null;
  try { pessoa = await quemVoltou(url, c, guardado); } catch (e) { /* sem resposta ou resposta estranha do Google: cai na tela abaixo */ }
  if (!pessoa) return deNovo("O Google não confirmou a sua conta. Tente de novo.");
  if (!pessoa.certo || !c.emails.includes(pessoa.email)) {
    return tela(403, "Conta sem acesso", `A conta <b>${esc(pessoa.email)}</b> não está liberada. Peça o acesso ao dono ou entre com outra.`, { para: guardado.para, botao: "Entrar com outra conta", limpar });
  }
  const sessao = await assinar(c.segredo, "sessao", { email: pessoa.email, ate: agora() + DIAS * 86400 });
  return ir(guardado.para, cookie(SESSAO, sessao, DIAS * 86400), ...limpar);
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (ABERTOS.includes(url.pathname)) return seguir();

  const c = configuracao();
  if (!c) return tela(503, "Acesso fechado", "A entrada deste site ainda não foi configurada. Fale com a CPDTech.", { botao: "" });

  if (url.pathname === ROTA_IDA) return ida(url, c);
  if (url.pathname === ROTA_VOLTA) return volta(request, url, c);
  if (url.pathname === ROTA_SAIR) return ir("/", cookie(SESSAO, "", 0));

  const sessao = await abrir(c.segredo, "sessao", lerCookie(request, SESSAO));
  if (sessao && c.emails.includes(sessao.email)) return seguir();

  return tela(401, "Acesso restrito", "Só entra quem foi liberado. Use a sua conta do Google.", { para: destinoSeguro(url.pathname + url.search) });
}
