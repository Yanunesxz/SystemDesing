/*
 * SystemDesing — Movimento e ações v0.10.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * Liga o que o CSS sozinho não faz: os detalhes de movimento (docs/02-visual.md, "Movimento") e as ações do dia a dia
 * (menu, salvar, perguntar, desfazer, marcar várias linhas, atalhos).
 * Sem dependência. Requer ui/tokens.css e ui/componentes.css.
 *
 * Uso: carregue no <head> com defer:
 *   <script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/movimento.js"
 *           integrity="(o hash da versão, na seção 5 do PADRAO-CPDTECH.md)" crossorigin="anonymous" defer></script>
 *
 * O que tem atributo ou classe funciona sozinho, também em conteúdo criado depois (React, lista paginada):
 *
 *   Movimento
 *   <article class="yn-card yn-card--action" role="button" tabindex="0" data-yn-expand="detalhe">
 *                                              o card cresce até virar o <dialog id="detalhe">
 *   <button data-yn-collapse>Fechar</button>   dentro do dialog: ele encolhe de volta para o card (Esc também)
 *   <button data-yn-copy="BR123456789BR"><span class="yn-swap">...</span></button>
 *                                              copia o texto e troca o ícone: copiou, virou ✓
 *   <img class="yn-reveal" src="..." alt="">   revela como cortina quando termina de carregar
 *
 *   Ações
 *   <details class="yn-menu">                  menu com setas, Home, End e Esc; fecha ao clicar fora, abre por cima
 *                                              de tudo (a tabela não corta) e, no celular, sobe de baixo. Tocar no
 *                                              fundo escuro só fecha: não aciona o que está atrás
 *   aria-busy / aria-disabled num .yn-btn      o clique não passa, mas o foco fica; no dedo, o data-tooltip vira aviso
 *   aria-keyshortcuts="n" ou "/"               o atalho escrito no botão ou no campo funciona
 *   <section data-yn-select>                   marcar várias linhas: Shift marca o intervalo, Esc limpa, .yn-bulk aparece;
 *                                              data-yn-rest nela marca o que falta da página
 *   <td class="yn-table__main"><a href="...">  a linha inteira abre a ficha (Ctrl ou botão do meio: em outra aba);
 *                                              data-yn-text na célula do número: dois cliques selecionam, sem abrir
 *   <table class="yn-table" data-yn-peek="ficha">   extra: com 1.120px de área, a ficha abre ao lado e a lista continua viva
 *   .yn-table-wrap                             ganha data-fits quando a tabela cabe: cabeçalho preso ao rolar
 *   <div class="yn-tabs" role="tablist" data-yn-tabs>   clique e setas trocam a aba e mostram o painel do aria-controls
 *                                              (em React a aba é estado: sem o atributo)
 *   .yn-qty e .yn-grade                        entrar no campo já seleciona o número: digitar 12 não vira 212
 *   .yn-field                                  liga a ajuda e o erro ao campo (aria-describedby) quando falta
 *   <button data-yn-show-password>             dentro de .yn-password: mostra e esconde a senha, e esconde de novo ao enviar;
 *                                              [data-yn-caps] no mesmo .yn-field aparece com o Caps Lock ligado
 *   <dialog data-yn-guard>                     Esc ou data-yn-close com algo escrito pergunta antes de descartar
 *   <div class="yn-thread__body" data-yn-follow>   a conversa abre no fim e acompanha; quem está lendo lá em cima fica onde está
 *                                              e vê "2 novas"
 *   clique duplo                               a linha arquivada some e a de baixo sobe: o segundo clique não vale para ela
 *   data-yn-pref="tema|cor|vidro|densidade"    num botão, opção ou chave: aplica, guarda no aparelho e acompanha as outras abas.
 *                                              data-yn-pref="tema" value="alternar" é o botão de lua e sol
 *
 * O resto é chamada:
 *   YNMovimento.salvar(botao, () => api.salvar(dados))   o botão fica apertado na hora; passou de 300 ms, diz "Salvando";
 *                                                        deu certo, "Salvo". A largura e o foco não mudam
 *   YNMovimento.confirmar(botao, "Salvo")                só a confirmação
 *   await YNMovimento.perguntar({ titulo, texto, acao, perigo, motivos, executar })   no lugar do confirm() do navegador
 *   YNMovimento.avisar("3 pedidos arquivados.", { desfazer: () => api.desarquivar(ids) })
 *   YNMovimento.sugerir(campo, { procurar: t => api.clientes(t), escolher: c => {} })   busca com lista (.yn-combobox):
 *                                                        setas, Enter e Esc; ignora resposta atrasada; devolve a função que desliga
 *   YNMovimento.anunciar("12 pedidos encontrados")       fala com o leitor de tela sem mexer na tela
 *   YNMovimento.preferir("cor", "petroleo")              o mesmo que data-yn-pref, por código ("" volta ao padrão)
 *   YNMovimento.pulsar(elemento)                         pulso simples (contador, etiqueta)
 *   YNMovimento.trocar(elemento, true)                   liga ou desliga um .yn-swap
 *   YNMovimento.expandir(card, dialog) / .recolher(dialog)
 *   YNMovimento.naHora({ aplicar, enviar, desfazer })    mostra o resultado antes de o servidor confirmar
 *   YNMovimento.vigiar()                                 avisa no console o clique que levou mais de 200 ms para mudar a tela
 *
 * Respeita "reduzir movimento" do aparelho e data-motion="off": nesses casos tudo acontece na hora.
 * <html data-shortcuts="off"> desliga os atalhos de uma letra (WCAG 2.1.4).
 * Em React, o que é estado fica no estado (data-state, aria-pressed, data-on, hidden, a aba aberta). salvar serve
 * se o texto do botão não muda por estado. Marcar muitas linhas de uma vez: ouça "yn-select-many" na área, chame
 * ev.preventDefault() e marque (ev.detail.marcar) ou desmarque ev.detail.caixas com um setState só.
 */
(function (global) {
  "use strict";
  if (global.YNMovimento && global.YNMovimento.avisar) return; /* já está na página: duas cópias fariam tudo em dobro */

  var VERSAO = "0.10.0";
  var LIMITE = 400;          /* ms: o teto de qualquer animação */
  var LENTO = 200;           /* ms: do clique até a tela mudar. Acima disso o Google já conta como lento (INP) */
  var ESPERA = 300;          /* ms até dizer "Salvando": o que termina antes vai direto para "Salvo" */
  var MINIMO = 300;          /* ms que "Salvando" fica depois que apareceu: não pisca */
  var CONFIRMA = 1600;       /* ms que a confirmação fica na tela */
  var doc = global.document;
  var serie = 0;

  function parado(el) {
    if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    return !!(el && el.closest && el.closest('[data-motion="off"]'));
  }

  /* Último pedaço de texto do elemento: o rótulo de um botão com ícone */
  function noTexto(el) {
    for (var n = el.lastChild; n; n = n.previousSibling) {
      if (n.nodeType === 3 && n.nodeValue.trim()) return n;
    }
    return null;
  }

  /* Atributo sem valor vira "true" no JSX: vale como vazio */
  function valor(el, atributo) { var v = el.getAttribute(atributo); return v === "true" ? "" : v; }

  function perto(alvo, seletor) { return alvo && alvo.closest ? alvo.closest(seletor) : null; }

  /* A janela de cima é a última que abriu, não a última do HTML */
  var pilha = [];
  function janelaDeCima() {
    pilha = pilha.filter(function (d) { return d.open && d.isConnected; });
    [].forEach.call(doc.querySelectorAll("dialog[open]"), function (d) { if (pilha.indexOf(d) < 0) pilha.push(d); });
    return perto(doc.activeElement, "dialog[open]") || pilha[pilha.length - 1] || null;
  }

  /* O Supabase não rejeita a promessa quando o servidor recusa: devolve { error }. E o fetch devolve ok: false. É falha também */
  function conferir(r) {
    /* Num Promise.all, uma recusa já é falha. Linha de tabela com coluna error ou ok não é resposta: ela tem id */
    var x = Array.isArray(r) ? r.find(function (i) { return i && (i.error || i.ok === false) && (!("id" in i) || (i.error && i.error.message)); }) : r;
    if (x && (x.error || x.ok === false)) throw typeof x.error === "string" ? new Error(x.error) : x.error || new Error("");
    return r;
  }

  /* O que dizer quando o servidor recusa. Queda de rede e erro do Supabase chegam em inglês técnico: quem usa lê a frase
     e, no que não é comum, o código para passar ao suporte. O que o sistema escreveu (raise exception, com qualquer errcode)
     aparece como veio: o que é do próprio Postgres começa com minúscula */
  var RECUSA = { "42501": "Você não tem permissão para fazer isso.", "23505": "Já existe um registro igual a este.", invalid_credentials: "E-mail ou senha não conferem." };
  function motivo(erro, padrao) {
    var m = String((erro && erro.message) || ""), nome = String((erro && erro.name) || ""), codigo = /row-level security/i.test(m) ? "42501" : String((erro && erro.code) || "");
    if (/failed to fetch|network ?error|(network|internet) connection|load failed|failed to send a request|(Abort|Timeout)Error/i.test(nome + m)) return "Sem resposta do servidor. Confira a internet e tente de novo.";
    var tecnico = !m || /^\s*[<{]/.test(m) || /^(Type|Reference|Range|Syntax|(Auth|Storage|Functions)\w*)Error$/.test(nome) || /^PGRST/.test(codigo) || (/^(?!P0001)[0-9A-Z]{5}$/.test(codigo) && /^[a-z]/.test(m));
    return !tecnico ? m : RECUSA[codigo] || (codigo ? padrao + " Código " + codigo + "." : padrao);
  }

  /* Fala com o leitor de tela sem mexer na tela. Com janela aberta, fala de dentro dela: o resto está mudo. */
  function anunciar(texto, de) {
    var casa = perto(de, "dialog[open]") || janelaDeCima() || doc.body, voz = casa.querySelector(":scope > [data-yn-voice]");
    if (!voz) {
      voz = doc.createElement("div");
      voz.className = "yn-sr-only";
      voz.setAttribute("role", "status");
      voz.setAttribute("data-yn-voice", "");
      casa.appendChild(voz);
    }
    voz.textContent = "";
    setTimeout(function () { voz.textContent = texto; }, 60);
  }

  /* ---------- 1. Pulsar pra confirmar ---------- */
  function pulsar(el) {
    if (!el) return;
    el.classList.remove("yn-pop");
    void el.offsetWidth; /* reinicia a animação */
    el.classList.add("yn-pop");
  }

  /* Texto novo no botão sem mudar a largura dele: o que não couber vira só o sinal (girando ou ✓) */
  function rotulo(botao, no, texto) {
    if (no && texto) no.nodeValue = texto;
    botao.removeAttribute("data-tight");
    var travada = botao.style.width;
    botao.style.width = "max-content";
    var precisa = botao.getBoundingClientRect().width;
    botao.style.width = travada;
    if (precisa > parseFloat(travada) + 1) botao.setAttribute("data-tight", "");
  }

  function travar(botao) { /* guarda como o botão estava, uma vez só, e segura a largura */
    if (botao._ynVoltar) { clearTimeout(botao._ynVolta); botao.removeAttribute("data-state"); return; }
    var no = noTexto(botao), texto = no && no.nodeValue, largura = botao.style.width;
    botao.style.width = botao.getBoundingClientRect().width + "px";
    botao._ynVoltar = function () {
      clearTimeout(botao._ynVolta);
      botao._ynVoltar = null;
      ["aria-busy", "aria-disabled", "data-state", "data-tight", "data-wait", "data-pulse"].forEach(function (a) { botao.removeAttribute(a); });
      if (no) no.nodeValue = texto;
      botao.style.width = largura;
    };
  }

  function confirmar(botao, texto, ms, pulso) {
    if (!botao) return;
    travar(botao);
    botao.removeAttribute("aria-busy");
    botao.removeAttribute("aria-disabled");
    void botao.offsetWidth;
    botao.removeAttribute("data-wait");
    botao.toggleAttribute("data-pulse", !!pulso);
    botao.setAttribute("data-state", "done");
    rotulo(botao, noTexto(botao), texto);
    anunciar(texto || "Feito", botao);
    botao._ynVolta = setTimeout(botao._ynVoltar, ms || CONFIRMA);
  }

  /* Primeiro a tela mostra que o clique valeu, depois o trabalho começa. Aba escondida não pinta: aí não espera */
  function depoisDePintar(f) {
    return new Promise(function (ok, falha) {
      var foi = false;
      function vai() { if (foi) return; foi = true; try { ok(f()); } catch (e) { falha(e); } }
      global.requestAnimationFrame(function () { setTimeout(vai, 0); });
      setTimeout(vai, 100);
    });
  }

  /* Do clique à confirmação: o botão fica apertado na hora e o clique duplo não passa. Se passar de 300 ms, diz
     "Salvando"; quando a tarefa termina, diz "Salvo". Se der erro, volta ao normal, avisa o motivo e devolve o erro
     (falhou: false cala o aviso, quando a tela já mostra o erro no campo). O botão não muda de tamanho nem perde o foco.
     A tarefa recebe diz("Enviando 3 de 12"), para contar o andamento no próprio botão.
     direto: true começa a tarefa no próprio clique: use quando ela copia, abre outra aba ou escolhe arquivo (o navegador exige).
     pulso: true dá o pulo da confirmação: só no que é raro (venda ganha, mês fechado). */
  function salvar(botao, tarefa, textos) {
    textos = textos || {};
    var no = botao && noTexto(botao), dito = "", mostrou = 0;
    var diz = function (texto) { dito = texto; if (botao && mostrou) rotulo(botao, no, texto); };
    var rodar = function () { return typeof tarefa === "function" ? tarefa(diz) : tarefa; };
    if (!botao) return Promise.resolve().then(rodar).then(conferir);
    if (botao._ynTarefa) return botao._ynTarefa; /* clique duplo: vale para qualquer botão, com ou sem .yn-btn */
    travar(botao);
    botao.setAttribute("aria-busy", "true");
    botao.setAttribute("aria-disabled", "true");
    botao.setAttribute("data-wait", "");
    var relogio = setTimeout(function () {
      mostrou = Date.now();
      botao.removeAttribute("data-wait");
      rotulo(botao, no, dito || textos.salvando || "Salvando");
      anunciar(textos.salvando || "Salvando", botao);
    }, textos.espera == null ? ESPERA : textos.espera);
    /* "Salvando" fica 300 ms na tela para não piscar, mas só o rótulo espera: quem chamou recebe o resultado na hora */
    function acabou(f) {
      clearTimeout(relogio);
      botao._ynTarefa = null;
      var falta = mostrou ? MINIMO - (Date.now() - mostrou) : 0;
      if (falta > 0) botao._ynVolta = setTimeout(f, falta); else f(); /* até lá o aria-busy continua barrando o clique */
    }
    var p;
    if (textos.direto) { try { p = Promise.resolve(rodar()); } catch (e) { p = Promise.reject(e); } } else p = depoisDePintar(rodar);
    return botao._ynTarefa = p.then(conferir).then(function (r) {
      acabou(function () { if (botao.isConnected) confirmar(botao, textos.salvo || "Salvo", textos.ms, textos.pulso); else if (botao._ynVoltar) botao._ynVoltar(); });
      return r;
    }, function (erro) { /* deu errado: volta e avisa sem esperar */
      clearTimeout(relogio);
      botao._ynTarefa = null;
      if (botao._ynVoltar) botao._ynVoltar();
      if (textos.falhou !== false) avisar(textos.falhou || motivo(erro, "Não deu para salvar. Tente de novo."), { ms: 10000 });
      throw erro;
    });
  }

  /* ---------- 2. Expandir o cartão ---------- */
  function abrirPadrao(destino) {
    return function () { if (destino.showModal) destino.showModal(); else destino.hidden = false; };
  }
  function fecharPadrao(destino) {
    return function () { if (destino.close) destino.close(); else destino.hidden = true; };
  }

  /* Do card até a janela: quanto anda e quanto encolhe */
  function medir(el, de, para) {
    var c = de.getBoundingClientRect(), j = para.getBoundingClientRect();
    if (!c.width || !j.width || c.bottom < 0 || c.top > global.innerHeight) return false; /* o card saiu da tela: só abre ou fecha */
    [["x", c.left - j.left + "px"], ["y", c.top - j.top + "px"], ["w", c.width / j.width], ["h", c.height / j.height]].forEach(function (m) { el.style.setProperty("--yn-from-" + m[0], m[1]); });
    return true;
  }
  function esquecer(el) { ["x", "y", "w", "h"].forEach(function (m) { el.style.removeProperty("--yn-from-" + m); }); }

  /* Só a janela se mexe, e na placa de vídeo (transform e opacity). A transição de visão do navegador fotografava a página
     inteira duas vezes: numa tela grande o clique ficava de 0,1 a 0,5 s sem resposta. */
  function expandir(origem, destino, abrir) {
    if (typeof destino === "string") destino = doc.getElementById(destino);
    if (!origem || !destino || destino.open) return;
    abrir = abrir || abrirPadrao(destino);
    destino._ynOrigem = origem;
    if (parado(origem)) { abrir(); return; }
    destino.setAttribute("data-expanded", "");
    abrir();
    if (medir(destino, origem, destino)) return;
    if (destino.open || destino.getBoundingClientRect().width) { destino.removeAttribute("data-expanded"); return; }
    global.requestAnimationFrame(function () { medir(destino, origem, destino); }); /* React: a janela abre um instante depois */
  }

  /* Fecha na hora, e a tela já aceita o próximo clique. O que encolhe até o card é uma folha vazia, por cima, que não se clica. */
  function recolher(destino, fechar) {
    if (typeof destino === "string") destino = doc.getElementById(destino);
    if (!destino) return;
    fechar = fechar || fecharPadrao(destino);
    var origem = destino._ynOrigem, folha;
    destino._ynOrigem = null;
    if (origem && origem.isConnected && doc.body.showPopover && !parado(destino)) {
      var j = destino.getBoundingClientRect();
      folha = doc.createElement("div");
      folha.setAttribute("popover", "manual");
      folha.setAttribute("aria-hidden", "true");
      folha.setAttribute("data-yn-sheet", "");
      ["left", "top", "width", "height"].forEach(function (m) { folha.style[m] = j[m] + "px"; });
    }
    destino.removeAttribute("data-expanded");
    esquecer(destino);
    fechar();
    if (!folha) return;
    doc.body.appendChild(folha);
    folha.showPopover();
    var tirar = function () { folha.remove(); };
    if (!medir(folha, origem, folha)) { tirar(); return; }
    folha.addEventListener("animationend", tirar);
    setTimeout(tirar, LIMITE);
  }

  /* ---------- 3. Troca de ícone ---------- */
  function trocar(el, ligado, ms) {
    if (!el) return;
    var sw = el.classList && el.classList.contains("yn-swap") ? el : el.querySelector(".yn-swap");
    if (!sw) return;
    clearTimeout(sw._ynVolta);
    if (ligado === false) sw.removeAttribute("data-on"); else sw.setAttribute("data-on", "");
    if (ms) sw._ynVolta = setTimeout(function () { sw.removeAttribute("data-on"); }, ms);
  }

  function escrever(texto) {
    if (global.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto);
    }
    return new Promise(function (ok, falha) {
      var a = doc.createElement("textarea");
      a.value = texto; a.setAttribute("readonly", ""); a.style.position = "fixed"; a.style.opacity = "0";
      (janelaDeCima() || doc.body).appendChild(a); a.select(); /* com janela aberta, o resto da página não recebe foco */
      try { if (doc.execCommand("copy")) ok(); else falha(new Error("copiar")); } catch (e) { falha(e); }
      a.remove();
    });
  }

  /* Copia e confirma no próprio botão: o ícone vira ✓ e o nome vira "Copiado" por um instante */
  function copiar(botao, texto) {
    return escrever(texto).then(function () {
      var no = noTexto(botao), dito = botao.getAttribute("data-yn-copied") || "Copiado";
      var rotulo = botao.getAttribute("aria-label");
      if (!botao._ynCopia) botao._ynCopia = { texto: no ? no.nodeValue : null, rotulo: rotulo };
      clearTimeout(botao._ynCopiaVolta);
      botao.setAttribute("aria-live", "polite");
      if (no) no.nodeValue = dito;
      if (rotulo != null) botao.setAttribute("aria-label", dito);
      trocar(botao, true);
      botao._ynCopiaVolta = setTimeout(function () {
        var c = botao._ynCopia; botao._ynCopia = null;
        if (no && c.texto != null) no.nodeValue = c.texto;
        if (c.rotulo != null) botao.setAttribute("aria-label", c.rotulo);
        trocar(botao, false);
      }, CONFIRMA);
    });
  }

  /* ---------- 4. Revelar com máscara (extra) ---------- */
  function imagemDe(el) { return el.tagName === "IMG" ? el : el.querySelector("img"); }

  function revelar(el) {
    if (!el) return;
    var alvo = el.closest ? el.closest(".yn-reveal") : null;
    if (!alvo) return;
    var img = imagemDe(alvo);
    alvo.removeAttribute("data-reveal");
    if (!img || (img.complete && img.naturalWidth)) alvo.setAttribute("data-reveal", parado(alvo) ? "done" : "in");
  }

  function aoCarregar(ev) {
    var t = ev.target;
    if (!t || t.tagName !== "IMG" || !t.closest) return;
    var alvo = t.closest(".yn-reveal"), conversa = t.closest("[data-yn-follow]");
    if (conversa && conversa._ynLendo && conversa._ynLendo.fim) irAoFim(conversa); /* a foto abriu espaço: o fim desceu */
    if (!alvo || alvo.getAttribute("data-reveal")) return;
    alvo.setAttribute("data-reveal", ev.type === "error" || parado(alvo) ? "done" : "in");
  }

  /* Imagem que já estava na tela quando o script chegou não anima: só aparece */
  function prontas(raiz) {
    (raiz || doc).querySelectorAll(".yn-reveal:not([data-reveal])").forEach(function (alvo) {
      var img = imagemDe(alvo);
      if (!img || img.complete) alvo.setAttribute("data-reveal", "done");
    });
  }

  /* ---------- 10. Resposta em menos de 400 ms ---------- */
  /* Resultado na hora: aplica na tela, envia e, se o servidor recusar, desfaz e avisa.
     Use só quando desfazer é seguro (favoritar, mover card, marcar como lido). Nunca em pagamento. */
  function naHora(o) {
    if (!o || typeof o.aplicar !== "function" || typeof o.enviar !== "function" || typeof o.desfazer !== "function") {
      throw new Error("YNMovimento.naHora precisa de aplicar, enviar e desfazer.");
    }
    o.aplicar();
    var p;
    try { p = Promise.resolve(o.enviar()).then(conferir); } catch (e) { p = Promise.reject(e); }
    return p.then(function () { return true; }, function (erro) {
      o.desfazer(erro);
      if (o.falhou !== false) avisar(o.falhou || motivo(erro, "Não deu para salvar.").replace(/[.!?]?\s*$/, ". Voltou como estava."), { ms: 10000 });
      return false;
    });
  }

  /* Vigia: avisa a interação (clique, tecla, toque) que levou mais de 200 ms para mudar a tela.
     Para desenvolvimento e teste; em produção, passe uma função para registrar onde quiser. */
  function vigiar(aoDemorar) {
    if (!global.PerformanceObserver) return null;
    try {
      var gestos = {}, po = new PerformanceObserver(function (lista) {
        lista.getEntries().forEach(function (e) {
          var id = e.interactionId, g = gestos[id];
          if (!id || e.duration <= LENTO) return;
          if (g) { if (e.duration > g.duration) gestos[id] = e; return; }
          gestos[id] = e;
          setTimeout(function () { /* apertar, soltar e clicar são o mesmo gesto: um aviso só, com a maior demora, como o Google conta */
            var m = gestos[id], info = { tipo: m.name, alvo: m.target || null, ms: Math.round(m.duration) };
            delete gestos[id];
            if (typeof aoDemorar === "function") aoDemorar(info);
            else if (global.console) console.warn("[YNMovimento] " + info.tipo + " levou " + info.ms + " ms para mudar a tela (limite: " + LENTO + " ms).", info.alvo);
          }, 1000);
        });
      });
      po.observe({ type: "event", durationThreshold: LENTO, buffered: true });
      return po;
    } catch (e) { return null; }
  }

  /* ---------- 11. Ações: botão ocupado ou indisponível ---------- */
  /* Não recebe clique, mas continua com o foco */
  function barrar(ev) {
    var b = perto(ev.target, 'button[aria-busy="true"], .yn-btn[aria-busy="true"], .yn-btn[aria-disabled="true"]');
    if (!b) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    /* No dedo não existe passar o mouse: tocar no botão indisponível diz o porquê */
    var motivo = b.getAttribute("aria-busy") !== "true" && b.getAttribute("data-tooltip");
    if (motivo && !global.matchMedia("(hover: hover)").matches) avisar(motivo);
  }

  /* Clique duplo: a pessoa arquiva o pedido, a linha some e a de baixo sobe para o mesmo lugar. O segundo clique, no mesmo ponto e
     em menos de 350 ms, cairia no pedido errado (ou num botão da ficha que acabou de abrir): ninguém leu nada nesse tempo */
  var SOME = "tbody > tr, .yn-kanban__card, .yn-decision, .yn-inbox__item, a[href]", DUPLO = 350, primeiro = null;
  function quemE(el) { return (el.querySelector(".yn-table__main, .yn-kanban__card-title, .yn-decision__title") || el).textContent; }
  function cliqueDuplo(ev) {
    var u = primeiro, el = perto(ev.target, SOME);
    if (!ev.isTrusted || !ev.detail) return; /* veio do teclado ou do próprio sistema */
    primeiro = el && { el: el, quem: quemE(el), x: ev.clientX, y: ev.clientY, em: ev.timeStamp };
    if (!u || ev.timeStamp - u.em > DUPLO || Math.abs(ev.clientX - u.x) + Math.abs(ev.clientY - u.y) > 8) return;
    if (u.el.isConnected && u.el.getClientRects().length) return; /* continua na tela: dois cliques de verdade */
    if (el && quemE(el) === u.quem) return; /* é a mesma linha, desenhada de novo */
    primeiro = null;
    ev.preventDefault();
    ev.stopImmediatePropagation();
  }

  /* ---------- 12. Menu de ações ---------- */
  var MENU = "details.yn-menu";
  function lista(menu) { return menu.querySelector(":scope > .yn-menu__list"); }
  function gatilho(menu) { return menu.querySelector(":scope > summary"); }
  function itens(menu) {
    return [].filter.call(lista(menu).querySelectorAll("button, a[href]"), function (i) { return i.getClientRects().length; });
  }

  function posicionar(menu) {
    var l = lista(menu), b = gatilho(menu).getBoundingClientRect(), raiz = doc.documentElement;
    if (!l.matches(":popover-open")) return;
    l.style.setProperty("--yn-menu-width", menu.classList.contains("yn-menu--block") ? b.width + "px" : "0px");
    var m = l.getBoundingClientRect(), folga = 4, borda = 8;
    var x = b.right - m.width;                       /* alinhado pela direita do botão... */
    if (x < borda) x = b.left;                       /* ...ou pela esquerda, se não couber */
    x = Math.max(borda, Math.min(x, raiz.clientWidth - m.width - borda));
    var emCima = b.top - folga - m.height, embaixo = b.bottom + folga;
    var cabeEmCima = emCima >= borda, cabeEmbaixo = embaixo + m.height <= raiz.clientHeight - borda;
    var sobe = l.classList.contains("yn-menu__list--up") ? cabeEmCima || !cabeEmbaixo : !cabeEmbaixo && cabeEmCima;
    l.style.setProperty("--yn-menu-left", Math.round(x) + "px");
    l.style.setProperty("--yn-menu-top", Math.round(Math.max(borda, sobe ? emCima : embaixo)) + "px");
  }

  function abrirMenu(menu, foco) {
    var l = lista(menu);
    menu._ynAberto = true;
    menu.open = true;
    if (l && l.showPopover) {
      if (!l.hasAttribute("popover")) l.setAttribute("popover", "auto"); /* fecha no Esc, no clique fora e no Voltar do Android */
      if (!l.matches(":popover-open")) l.showPopover();
      posicionar(menu);
    }
    var i = itens(menu);
    if (foco === "fim") i[i.length - 1].focus(); else if (foco && i[0]) i[0].focus();
  }

  function fecharMenu(menu, devolverFoco) {
    var l = lista(menu);
    menu._ynAberto = false;
    if (l && l.hidePopover && l.matches(":popover-open")) l.hidePopover();
    menu.open = false;
    if (devolverFoco) gatilho(menu).focus();
  }

  function cliqueNoMenu(ev) { /* captura: roda antes do clique do item */
    var item = perto(ev.target, ".yn-menu__list button, .yn-menu__list a[href]");
    if (item && !item.hasAttribute("data-yn-keep-open")) {
      var m = perto(item, MENU);
      if (m) fecharMenu(m, true); /* o foco já está no botão quando o item abre uma janela: ao fechar, volta para ele */
      return;
    }
    var s = perto(ev.target, MENU + " > summary");
    if (!s) return;
    ev.preventDefault();
    /* ev.detail 0 = veio do teclado: foco no primeiro item. No clique, vale como estava ao apertar:
       o navegador fecha o menu sozinho entre o apertar e o soltar, e ele abriria de novo. */
    var menu = s.parentNode, estavaAberto = ev.detail ? apertado === menu : menu.open;
    if (ev.detail && abriuAoApertar === menu) { abriuAoApertar = null; abrirMenu(menu, false); return; } /* o navegador fecha ao soltar: reabre no mesmo quadro, sem piscar */
    if (estavaAberto) fecharMenu(menu, false); else abrirMenu(menu, ev.detail === 0);
  }

  var apertouEm = null, apertado = null, soFecha = false, fechouAgora = false, abriuAoApertar = null, abriuEm = 0;

  /* O menu ou a folha que está por cima. iPhone com iOS 16 não conhece popover, e o seletor quebraria o script */
  function flutuando() {
    try { return doc.querySelector(':popover-open:not([popover="manual" i])'); } catch (e) { return doc.querySelector(MENU + "[open] > .yn-menu__list"); }
  }

  function escurece(f) {
    var cor = global.getComputedStyle(f, "::backdrop").backgroundColor;
    return !!cor && cor !== "transparent" && !/[,/]\s*0\)$/.test(cor);
  }

  /* Apertou fora: fecha já aqui, porque o iPhone até o iOS 18.2 não fecha sozinho */
  function apertou(ev) {
    var s = perto(ev.target, MENU + " > summary"), f = flutuando();
    apertouEm = ev.target;
    apertado = s && s.parentNode.open ? s.parentNode : null;
    soFecha = fechouAgora = false;
    abriuAoApertar = null;
    /* Mouse: o menu abre ao apertar, como no Windows e no Mac. Dedo: ao soltar, senão abriria ao rolar */
    if (s && !s.parentNode.open && !s.matches('[aria-disabled="true"], [aria-busy="true"]') && ev.pointerType === "mouse" && ev.button === 0 && !ev.ctrlKey && lista(s.parentNode) && lista(s.parentNode).showPopover) {
      if (f && !f.contains(s)) { if (perto(f, MENU)) fecharMenu(perto(f, MENU), false); else f.hidePopover(); }
      abriuAoApertar = s.parentNode; abriuEm = ev.timeStamp;
      abrirMenu(abriuAoApertar, false);
      return;
    }
    if (!f || f.contains(ev.target) || (apertado && lista(apertado) === f)) return;
    soFecha = !!f.hidePopover && f.hasAttribute("popover") && escurece(f);
    fechouAgora = true;
    if (!soFecha && perto(ev.target, "[popovertarget]")) return; /* o próprio botão que abriu: quem fecha é o navegador */
    if (perto(f, MENU)) fecharMenu(perto(f, MENU), false); else f.hidePopover();
  }

  /* Apertou no menu, arrastou até o item e soltou em cima: vale como clique, igual ao Mac e ao Windows.
     Menos de 200 ms depois de abrir não vale: o item pode ter nascido embaixo do mouse */
  function soltou(ev) {
    var menu = abriuAoApertar, item = menu && perto(ev.target, ".yn-menu__list button, .yn-menu__list a[href]");
    if (item && lista(menu).contains(item) && ev.timeStamp - abriuEm > 200) { abriuAoApertar = null; setTimeout(function () { item.click(); }, 0); } /* depois de o navegador fechar o que estava aberto: senão a folha que o item abre fecha junto */
  }

  /* Com o fundo escuro à mostra, o toque fora só fecha: sem isto, ele abriria o pedido que está atrás */
  function engolir(ev) {
    if (ev.type === "mousedown") { if (soFecha) ev.preventDefault(); return; } /* nem leva o foco para lá */
    if (!ev.detail) { soFecha = fechouAgora = false; return; } /* veio do teclado */
    if (!soFecha) return;
    soFecha = false;
    ev.preventDefault();
    ev.stopImmediatePropagation();
  }

  function teclaNoMenu(ev) {
    var menu = perto(ev.target, MENU);
    if (!menu || !lista(menu)) return;
    var noGatilho = perto(ev.target, "summary") === gatilho(menu), k = ev.key;
    if (noGatilho && !menu.open && (k === "ArrowDown" || k === "ArrowUp")) {
      ev.preventDefault();
      abrirMenu(menu, k === "ArrowUp" ? "fim" : true);
      return;
    }
    if (!menu.open) return;
    if (k === "Escape") { ev.preventDefault(); ev.stopPropagation(); fecharMenu(menu, true); return; }
    var i = itens(menu), n = i.indexOf(doc.activeElement), para = null;
    if (k === "ArrowDown") para = i[(n + 1) % i.length];
    else if (k === "ArrowUp") para = i[n <= 0 ? i.length - 1 : n - 1];
    else if (k === "Home") para = i[0];
    else if (k === "End") para = i[i.length - 1];
    if (para) { ev.preventDefault(); para.focus(); }
  }

  function menuMudou(ev) {
    var t = ev.target;
    if (!t.matches) return;
    if (t.matches(".yn-menu__list[popover]")) { /* o navegador fechou sozinho (Esc, clique fora, Voltar do Android) */
      if (ev.newState === "closed" && !t.matches(":popover-open")) fecharMenu(t.parentNode, false);
    } else if (t.matches(MENU) && t.open && !t._ynAberto && lista(t)) abrirMenu(t, false); /* aberto por código (React) */
    else if (t.matches(MENU) && !t.open && t._ynAberto) fecharMenu(t, false); /* fechado por código: a lista não fica aberta por baixo */
  }

  function focoSaiu(ev) { /* Tab depois do último item: fecha */
    var menu = perto(ev.target, MENU + "[open]");
    if (menu && ev.relatedTarget && !menu.contains(ev.relatedTarget)) fecharMenu(menu, false);
  }

  function reposicionar(ev) {
    desviar(ev);
    var a = flutuando();
    if (a && a.showPopover && perto(a, MENU)) posicionar(a.parentNode);
  }

  /* ---------- 13. Pergunta antes do que não volta (no lugar do confirm do navegador) ---------- */
  /* "Excluir pedido" vira "Excluindo" */
  function fazendo(acao) { var v = /^(\S+[aeio])r(?=\s|$)/i.exec(acao || ""); return v ? v[1] + "ndo" : "Enviando"; }

  /* Encerrar pede motivo de lista fechada (docs/03). Até 6 ficam à vista; mais que isso, viram uma lista. "Outro" pede uma frase.
     motivos: ["Sem estoque", "Outro"], ou { sem_estoque: "Sem estoque", outro: "Outro" } para o banco guardar o código */
  function camposDoMotivo(motivos, id) {
    var pares = Array.isArray(motivos) ? motivos.map(function (r) { return [r, r]; }) : Object.keys(motivos).map(function (k) { return [k, motivos[k]]; });
    var soltos = pares.length <= 6, cx = doc.createElement("div"), campo, nota, erroM, erroN;
    cx.className = "yn-ask__why";
    cx.innerHTML = (soltos ? '<fieldset class="yn-fieldset"><legend>Motivo</legend></fieldset>' : '<div class="yn-field"><label class="yn-label">Motivo</label><select class="yn-input"><option value="">Escolha o motivo</option></select></div>') +
      '<div class="yn-field" hidden><label class="yn-label">O que houve?</label><textarea class="yn-input" rows="2"></textarea></div>';
    campo = cx.firstChild; nota = cx.lastChild.querySelector("textarea");
    pares.forEach(function (par, i) {
      var e = doc.createElement(soltos ? "label" : "option");
      if (soltos) { e.className = "yn-check"; e.innerHTML = '<input type="radio" name="' + id + '-m" value="' + i + '"> '; e.append(par[1]); campo.append(e); } else { e.value = i; e.textContent = par[1]; campo.lastChild.append(e); }
    });
    function erro(depois, dono, n) { var e = doc.createElement("span"); e.className = "yn-error"; e.id = id + n; e.hidden = true; depois.append(e); dono.setAttribute("aria-describedby", e.id); return e; }
    if (!soltos) { campo.firstChild.htmlFor = campo.lastChild.id = id + "-m"; }
    nota.previousSibling.htmlFor = nota.id = id + "-n";
    erroM = erro(campo, soltos ? campo : campo.querySelector("select"), "-em"); erroN = erro(cx.lastChild, nota, "-en");
    function qual() { var v = soltos ? (campo.querySelector("input:checked") || {}).value : campo.querySelector("select").value; return v ? pares[v] : null; }
    function outro(par) { return !!par && /^(outr[oa]s?|other)\b/i.test(par[0] + "") || !!par && /^outr[oa]s?\b/i.test(par[1]); }
    function acusar(e, alvo, texto) { e.textContent = texto; e.hidden = !texto; alvo.toggleAttribute("aria-invalid", false); if (texto) { alvo.setAttribute("aria-invalid", "true"); alvo.focus(); } }
    cx.addEventListener("change", function (ev) {
      if (ev.target === nota) return;
      var pede = outro(qual()), abriu = pede && cx.lastChild.hidden;
      acusar(erroM, primeiro(), ""); cx.lastChild.hidden = !pede;
      if (abriu && !soltos) nota.focus(); /* na lista a escolha acabou; nas opções a seta ainda pode estar andando */
    });
    nota.addEventListener("input", function () { if (nota.value.trim()) acusar(erroN, nota, ""); });
    function primeiro() { return campo.querySelector("input, select"); }
    return { cx: cx, primeiro: primeiro, ler: function () {
      var par = qual(), texto = nota.value.trim();
      if (!par) return acusar(erroM, primeiro(), "Escolha o motivo.");
      if (outro(par) && !texto) return acusar(erroN, nota, "Conte em uma frase o que houve.");
      return { motivo: par[0], rotulo: par[1], nota: outro(par) ? texto : "" };
    } };
  }

  function perguntar(o) {
    return new Promise(function (responder) {
      var id = "yn-pergunta-" + (++serie), d = doc.createElement("dialog"), feito = false;
      d.className = "yn-modal yn-ask";
      d.setAttribute("role", "alertdialog");
      d.setAttribute("aria-labelledby", id + "-t");
      d.setAttribute("aria-describedby", id + "-d");
      d.innerHTML = '<h2 class="yn-ask__title"></h2><p class="yn-ask__text"></p><p class="yn-error" role="alert" hidden></p>' +
        '<div class="yn-dialog__footer"><button type="button" class="yn-btn yn-btn--secondary"></button><button type="button" class="yn-btn"></button></div>';
      var t = d.children[0], x = d.children[1], erro = d.children[2], nao = d.querySelector(".yn-btn--secondary"), sim = nao.nextElementSibling;
      t.id = id + "-t"; x.id = id + "-d";
      t.textContent = o.titulo; x.textContent = o.texto || ""; x.hidden = !o.texto;
      nao.textContent = o.cancelar || (/^cancelar\b/i.test(o.acao) ? "Voltar" : "Cancelar"); sim.textContent = o.acao || "Confirmar"; /* "Cancelar" e "Cancelar pedido" lado a lado confundem */
      sim.classList.add(o.perigo ? "yn-btn--danger-solid" : "yn-btn--primary");
      var porque = o.motivos && camposDoMotivo(o.motivos, id);
      if (porque) d.insertBefore(porque.cx, erro);
      function enviando() { return sim.getAttribute("aria-busy") === "true"; }
      function fechar(r) { if (feito) return; feito = true; d.close(); casaDosAvisos(); d.remove(); responder(r); }
      nao.addEventListener("click", function () { fechar(false); });
      d.addEventListener("cancel", function (ev) { ev.preventDefault(); if (!enviando()) fechar(false); });
      /* O Chrome não deixa segurar o Esc repetido: se ainda está enviando, a janela volta */
      d.addEventListener("close", function () { if (!feito) { if (enviando()) d.showModal(); else fechar(false); } });
      sim.addEventListener("click", function () {
        if (enviando()) return;
        var r = porque ? porque.ler() : true;
        if (!r) return;
        if (!o.executar) return fechar(r);
        erro.hidden = true;
        nao.setAttribute("aria-disabled", "true");
        if (porque) porque.cx.inert = true;
        salvar(sim, porque ? function (diz) { return o.executar(r, diz); } : o.executar, { salvando: o.fazendo || fazendo(o.acao), falhou: false }).then(function () { fechar(r); if (o.feito) avisar(o.feito); }, function (e) {
          nao.removeAttribute("aria-disabled");
          if (porque) porque.cx.inert = false;
          erro.textContent = motivo(e, "Não deu certo. Tente de novo.");
          erro.hidden = false;
        });
      });
      doc.body.appendChild(d);
      d.showModal();
      (porque ? porque.primeiro() : o.perigo ? nao : sim).focus(); /* no perigoso, Enter sem querer cancela */
    });
  }

  /* Janela com campo: Esc, Voltar do Android ou data-yn-close perguntam antes de jogar fora o que foi escrito.
     <dialog class="yn-modal" data-yn-guard="Descartar o motivo?"> */
  function escreveu(ev) { var d = perto(ev.target, "dialog[data-yn-guard]"); if (d) d._ynMexeu = true; }
  function fecharJanela(d) {
    if (!d._ynMexeu) return d.close();
    perguntar({ titulo: valor(d, "data-yn-guard") || "Descartar o que você escreveu?", acao: "Descartar", cancelar: "Continuar", perigo: true })
      .then(function (sim) { if (sim) { d._ynMexeu = false; if (d.hasAttribute("data-expanded")) recolher(d); else d.close(); } });
  }
  function guardar(ev) {
    var d = ev.target;
    if (!d._ynMexeu || ev.defaultPrevented) return;
    ev.stopImmediatePropagation(); /* o onCancel do sistema fecharia a janela por baixo da pergunta */
    if (!ev.cancelable) { d._ynReabre = true; return; } /* Esc segurado: o Chrome fecha sem perguntar. Reabre no close */
    ev.preventDefault();
    fecharJanela(d);
  }

  /* ---------- 14. Aviso rápido com Desfazer ---------- */
  /* Um lugar só, já na página (o leitor de tela só ouve região que existia antes). Com janela aberta ele vai para dentro
     dela: fora, ficaria atrás do fundo escuro e sem receber clique. Fechou a janela, volta para a página. */
  var avisos = null;
  function casaDosAvisos() {
    if (!avisos) {
      avisos = doc.createElement("div");
      avisos.className = "yn-toast-region";
      avisos.setAttribute("aria-live", "polite");
    }
    var pai = janelaDeCima() || doc.body;
    if (avisos.parentNode !== pai) pai.appendChild(avisos);
    return avisos;
  }

  /* O Salvar (no fim da página, no painel, na folha), o Enviar da conversa e as páginas da lista não ficam embaixo do
     aviso: ele sobe o que faltar. Vale também para o aviso que o sistema desenha numa .yn-toast-region dele.
     Ao rolar e ao girar a tela confere de novo, sem procurar tudo outra vez. */
  var regioes = [], rodapes = [];
  function desviar(ev) {
    if (!ev) { regioes = doc.querySelectorAll(".yn-toast-region"); rodapes = doc.querySelectorAll(".yn-form-footer, .yn-dialog__footer, .yn-composer, .yn-data__foot"); }
    [].forEach.call(regioes, function (g) {
      if (!g.firstElementChild) return;
      g.style.marginBottom = "";
      var c = g.getBoundingClientRect(), janela = perto(g, "dialog"), sobe = 0;
      [].forEach.call(rodapes, function (f) {
        var r = f.getBoundingClientRect();
        if (r.height && perto(f, "dialog") === janela && r.top < c.bottom && r.bottom > c.top && r.left < c.right && r.right > c.left) sobe = Math.max(sobe, c.bottom - r.top + 8);
      });
      if (sobe) g.style.marginBottom = sobe + "px";
    });
  }

  function botaoDoAviso(classe, nome) {
    var b = doc.createElement("button");
    b.type = "button";
    b.className = "yn-btn yn-btn--ghost yn-btn--sm" + classe;
    if (nome) b.setAttribute("aria-label", nome);
    return b;
  }

  function avisar(texto, o) {
    o = o || {};
    var casa = casaDosAvisos(), a = doc.createElement("div"), p = doc.createElement("p");
    var resta = o.ms || (o.desfazer ? 10000 : 4000), desde, relogio = null, voltar = doc.activeElement;
    a.className = "yn-toast";
    p.textContent = texto;
    a.appendChild(p);
    function parar() { if (!relogio) return; clearTimeout(relogio); relogio = null; resta = Math.max(3000, resta - (Date.now() - desde)); }
    function correr() { /* não some com o mouse em cima, com o foco dentro nem enquanto desfaz */
      parar();
      if (a.matches(":hover") || a.contains(doc.activeElement) || a.querySelector("[aria-busy]")) return;
      desde = Date.now(); relogio = setTimeout(sair, resta);
    }
    function sair() {
      clearTimeout(relogio);
      var tinhaFoco = a.contains(doc.activeElement);
      a.remove();
      if (tinhaFoco && voltar && voltar.isConnected) voltar.focus({ preventScroll: true });
    }
    if (o.desfazer) {
      var b = botaoDoAviso(""), nome = doc.createTextNode(o.acao || "Desfazer"), tecla = doc.createElement("kbd");
      /* O aviso fica no fim da página, a dezenas de Tabs: Ctrl+Z alcança de qualquer lugar */
      b.setAttribute("aria-keyshortcuts", "Control+z");
      tecla.className = "yn-kbd"; tecla.setAttribute("aria-hidden", "true");
      tecla.textContent = /Mac|iPhone|iPad/.test(global.navigator.platform) ? "\u2318 Z" : "Ctrl Z";
      b.appendChild(nome); b.appendChild(tecla);
      /* Desfazer também falha: o aviso só sai quando o servidor confirma, e diz se não deu */
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-busy")) return;
        var r;
        parar();
        try { r = o.desfazer(); } catch (e) { r = Promise.reject(e); }
        if (!r || typeof r.then !== "function") return sair();
        b.setAttribute("aria-busy", "true");
        nome.nodeValue = "Desfazendo"; tecla.hidden = true;
        r.then(conferir).then(sair, function (e) {
          b.removeAttribute("aria-busy");
          p.textContent = o.falha || "Não deu para desfazer.";
          nome.nodeValue = "Tentar de novo";
          resta = 10000; correr();
          if (global.console) console.error(e);
        });
      });
      a.appendChild(b);
    }
    if (resta > 4000) {
      var x = botaoDoAviso(" yn-btn--icon", "Fechar aviso");
      x.innerHTML = '<svg class="lucide" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      x.addEventListener("click", sair);
      a.appendChild(x);
    }
    a.addEventListener("mouseenter", parar); a.addEventListener("mouseleave", correr);
    a.addEventListener("focusin", parar); a.addEventListener("focusout", function () { setTimeout(correr, 0); });
    /* Aviso igual troca de lugar e, no máximo, 3 na tela. O que tem Desfazer nunca é trocado nem expulso. */
    var ultimo = casa.lastElementChild;
    if (!o.desfazer && ultimo && !ultimo.querySelector("[aria-keyshortcuts]") && ultimo.firstElementChild.textContent === texto) ultimo.remove();
    while (casa.children.length > 2) {
      var sai = [].find.call(casa.children, function (t) { return !t.querySelector("[aria-keyshortcuts]"); });
      if (!sai) break;
      sai.remove();
    }
    casa.appendChild(a);
    correr();
    return sair;
  }

  /* ---------- 15. Marcar várias linhas ---------- */
  /* <section data-yn-select="1 pedido selecionado|{n} pedidos selecionados">
       <div class="yn-bulk" hidden><label><input type="checkbox" checked data-yn-clear aria-label="Desmarcar todos"></label>
         <span class="yn-bulk__count"></span><div class="yn-bulk__actions">...</div></div>
       <input type="checkbox" data-yn-all> no cabeçalho · <input type="checkbox" data-yn-row> em cada linha
     A linha marcada ganha aria-selected="true". Marca com click(): o React também fica sabendo. */
  var ultima = null, emLote = false, comShift = false;
  function escondida(c) { var l = perto(c, "tr, li"); return !!(l && l.hidden); }
  function linhas(area) {
    return [].filter.call(area.querySelectorAll("input[data-yn-row]:not(:disabled)"), function (c) { return !escondida(c); });
  }
  /* Uma passada só, que serve à conta e à conferência: com mil linhas, cada varredura a mais se sente.
     A linha que o filtro escondeu também muda a conta. */
  function apurar(area, cada) {
    var n = 0, fora = 0, total = 0, todas = area.querySelectorAll("input[data-yn-row]");
    [].forEach.call(todas, function (c) {
      var linha = perto(c, "tr, li"), some = !!(linha && linha.hidden);
      if (c.checked) { n++; if (some) fora++; }
      if (!some && !c.disabled) total++;
      if (cada && linha) cada(linha, c.checked);
    });
    return { n: n, fora: fora, total: total, conta: n + "/" + total + "/" + todas.length };
  }
  function assinatura(area) { return apurar(area).conta; }

  function contar(area) {
    var antes = area._ynTotal, v = apurar(area, function (linha, sim) {
      if (linha.hasAttribute("aria-selected") === sim) return; /* só escreve no que mudou */
      if (sim) linha.setAttribute("aria-selected", "true"); else linha.removeAttribute("aria-selected");
    });
    var n = v.n, fora = v.fora, total = v.total;
    area._ynTotal = n;
    area._ynConta = v.conta;
    var todas = area.querySelector("input[data-yn-all]"), barra = area.querySelector(".yn-bulk"), cheia = n > 0 && n - fora === total;
    if (todas) { todas.checked = cheia; todas.indeterminate = n > 0 && !cheia; }
    if (barra) {
      /* A linha marcada que o filtro escondeu continua valendo, e a barra diz quantas são */
      var frases = (valor(area, "data-yn-select") || "1 selecionado|{n} selecionados").split("|"), txt = (frases[n === 1 ? 0 : 1] || frases[0]).replace("{n}", n) + (fora ? " (" + fora + " fora do filtro)" : "");
      var limpa = barra.querySelector("input[data-yn-clear]"), resto = barra.querySelector("[data-yn-rest]"), apareceu = barra.hidden && n > 0;
      if (!n && todas && barra.contains(doc.activeElement)) todas.focus({ preventScroll: true }); /* a barra some com o foco dentro: ele fica na lista */
      if (barra.hidden !== !n) barra.hidden = !n;
      if (n) barra.querySelector(".yn-bulk__count").textContent = txt;
      if (limpa) { limpa.checked = n > 0; limpa.indeterminate = n > 0 && !cheia; }
      if (resto) resto.hidden = cheia;
      /* No computador a barra cobre o cabeçalho: o Tab não para no que está embaixo dela */
      var cobre = n > 0 && global.getComputedStyle(barra).order !== "1";
      [].forEach.call(area.querySelectorAll("thead :is(button, input, a[href])"), function (e) { if (cobre === (e.getAttribute("tabindex") === "-1")) return; if (cobre) e.setAttribute("tabindex", "-1"); else e.removeAttribute("tabindex"); });
      if (apareceu && cobre && doc.activeElement === todas && limpa) limpa.focus({ preventScroll: true });
      if (n !== antes && (n || antes)) anunciar(n ? txt : "Nada selecionado", area);
    }
    area.dispatchEvent(new CustomEvent("yn-select", { bubbles: true, detail: { total: n } }));
    return n;
  }

  /* Linha arquivada, filtrada ou trocada pelo sistema: a barra acompanha sem esperar um clique */
  function recontar() {
    [].forEach.call(doc.querySelectorAll("[data-yn-select]"), function (a) { if (a._ynConta != null && a._ynConta !== assinatura(a)) contar(a); });
  }

  /* Marca com click(), para o React ficar sabendo. Muitas de uma vez: oferece ao sistema marcar com um desenho só */
  function marcar(area, caixas, sim) {
    caixas = caixas.filter(function (c) { return c.checked !== sim; });
    if (caixas.length > 1 && !area.dispatchEvent(new CustomEvent("yn-select-many", { bubbles: true, cancelable: true, detail: { marcar: sim, caixas: caixas } }))) {
      /* O sistema pode demorar a desenhar (startTransition, lista grande) */
      [60, 250, 800, 2000].forEach(function (ms) { setTimeout(function () { if (area._ynConta !== assinatura(area)) contar(area); }, ms); });
      return;
    }
    emLote = true;
    caixas.forEach(function (c) { c.click(); });
    emLote = false;
    contar(area);
  }

  function limparSelecao(area) {
    marcar(area, [].slice.call(area.querySelectorAll("input[data-yn-row]:checked")), false); /* a que o filtro escondeu também */
    var volta = ultima && ultima.isConnected && ultima.getClientRects().length ? ultima : area.querySelector("input[data-yn-all]");
    if (volta) volta.focus({ preventScroll: true }); /* a página fica onde estava */
  }

  /* Shift vale na célula inteira, não só em cima da caixinha (o rótulo do Firefox ignora clique com tecla) */
  function shiftNaCelula(ev) {
    var r = perto(ev.target, "[data-yn-select] .yn-table__check > label");
    if (!r || !ev.shiftKey) return;
    if (ev.type === "mousedown") { ev.preventDefault(); return; } /* não pinta o texto da tabela */
    if (!r.control || ev.target === r.control) return;
    ev.preventDefault();
    comShift = true;
    r.control.click();
    comShift = false;
  }

  function cliqueNaSelecao(ev) {
    var area = perto(ev.target, "[data-yn-select]");
    if (!area || emLote) return;
    if (perto(ev.target, "[data-yn-clear]")) { limparSelecao(area); return; }
    if (perto(ev.target, "[data-yn-rest]")) {
      marcar(area, linhas(area), true);
      var volta = area.querySelector(".yn-bulk [data-yn-clear]");
      if (volta) volta.focus({ preventScroll: true }); /* o botão "Marcar todos" some */
      return;
    }
    var c = ev.target;
    if (!c.matches) return;
    if (c.matches("input[data-yn-all]")) marcar(area, linhas(area), c.checked);
    else if (c.matches("input[data-yn-row]")) {
      if ((ev.shiftKey || comShift) && ultima && area.contains(ultima)) {
        var l = linhas(area), a = l.indexOf(ultima), b = l.indexOf(c);
        if (a >= 0) marcar(area, l.slice(Math.min(a, b), Math.max(a, b) + 1).filter(function (o) { return o !== c; }), c.checked);
      }
      ultima = c;
      contar(area);
    }
  }

  /* Janela que o sistema já tinha, feita com <div> */
  function janelaPropria() { return [].filter.call(doc.querySelectorAll('[aria-modal="true"]'), function (j) { return j.getClientRects().length; }).pop() || null; }
  function escNaSelecao(ev) {
    if (ev.key !== "Escape" || ev.defaultPrevented || porCima) return;
    if (perto(ev.target, "input:not([type=checkbox], [type=radio]), textarea, select")) return; /* ali o Esc é do campo */
    var area = perto(ev.target, "[data-yn-select]") || doc.querySelector("[data-yn-select]:has(.yn-bulk:not([hidden]))");
    if (area && area.querySelector(".yn-bulk:not([hidden])")) { ev.preventDefault(); limparSelecao(area); } /* um Esc, uma coisa: a ficha ao lado continua aberta */
  }

  /* ---------- 16. Atalho escrito no botão funciona ---------- */
  /* <button class="yn-btn yn-btn--primary" aria-keyshortcuts="n">Novo pedido<kbd class="yn-kbd" aria-hidden="true">N</kbd></button>
     <input class="yn-input" type="search" aria-keyshortcuts="/">      "Control+Enter" funciona dentro do campo de texto.
     Letra solta não dispara enquanto a pessoa digita, e <html data-shortcuts="off"> desliga (WCAG 2.1.4).
     Ctrl+Z aperta o Desfazer do aviso mais novo; dentro de um campo, continua sendo do texto. */
  function atalho(ev) {
    var altGr = !!ev.getModifierState && ev.getModifierState("AltGraph"); /* em muito notebook ABNT2 a barra é AltGr+Q */
    if (!ev.key || ev.defaultPrevented || ev.repeat || ev.isComposing || (ev.altKey && !altGr)) return;
    var mod = (ev.ctrlKey || ev.metaKey) && !altGr, combo = (mod ? "control+" : "") + ev.key.toLowerCase();
    var digita = perto(ev.composedPath()[0], "input:not([type=checkbox], [type=radio]), textarea, select, [contenteditable]"); /* também dentro de um widget com shadow DOM */
    if (mod ? ev.shiftKey || (digita && combo === "control+z") : digita || perto(ev.target, '[data-shortcuts="off"], [role="listbox"], [role="menu"], [role="textbox"], [role="combobox"]')) return; /* ali a letra procura o item */
    if (doc.querySelector(".yn-menu[open]")) return;
    var janela = janelaDeCima() || janelaPropria();
    if (janela && !mod) return;
    var alvo = [].filter.call(doc.querySelectorAll("[aria-keyshortcuts]"), function (e) {
      return e.getAttribute("aria-keyshortcuts").toLowerCase().split(" ").indexOf(combo) >= 0 && e.getClientRects().length && !e.disabled && (!janela || janela.contains(e));
    });
    alvo = alvo[combo === "control+z" ? alvo.length - 1 : 0];
    if (!alvo) return;
    ev.preventDefault();
    if (alvo.matches("input, textarea")) alvo.focus(); else alvo.click();
  }

  /* ---------- 17. A tabela cabe? ---------- */
  /* Cabe: o cabeçalho gruda no topo quando a página rola. Não cabe: ela rola de lado na própria moldura. */
  var olho = null, varredura = null;
  function medirTabela(caixa) {
    var t = caixa.querySelector(":scope > .yn-table");
    if (t) caixa.toggleAttribute("data-fits", t.offsetWidth <= caixa.clientWidth + 1);
  }

  function tabelas() {
    if (!olho) return;
    [].forEach.call(doc.querySelectorAll(".yn-table-wrap:not(.yn-table-wrap--pin)"), function (caixa) {
      var t = caixa.querySelector(":scope > .yn-table");
      if (caixa._ynTabela === t) return; /* o esqueleto virou a tabela de verdade? Passa a olhar a nova */
      if (caixa._ynTabela) olho.unobserve(caixa._ynTabela);
      caixa._ynTabela = t;
      olho.observe(caixa);
      if (t) olho.observe(t);
      medirTabela(caixa);
    });
  }

  /* Ajuda e erro do campo lidos junto com ele, sem mudar a marcação de ninguém */
  function ligarAjudas() {
    [].forEach.call(doc.querySelectorAll(".yn-field"), function (f) {
      var campo = f.querySelector("input, select, textarea"), textos = [].filter.call(f.querySelectorAll(".yn-hint, .yn-error"), function (t) { return global.getComputedStyle(t).display !== "none"; }); /* erro escondido também seria lido */
      if (!campo || (campo.hasAttribute("aria-describedby") && !campo._ynAjuda)) return;
      var ids = textos.map(function (t) { return t.id || (t.id = "yn-ajuda-" + (++serie)); }).join(" ");
      if (ids === (campo._ynAjuda || "")) return;
      campo._ynAjuda = ids;
      if (ids) campo.setAttribute("aria-describedby", ids); else campo.removeAttribute("aria-describedby");
    });
  }

  /* Conteúdo novo na página (React, lista paginada): confere tudo no máximo a cada 200 ms */
  function varrer() {
    varredura = null;
    tabelas(); prontas(doc); recontar(); ligarAjudas(); refletir(); mostrarAbas();
    /* Campo de arquivo com hidden não recebe o Tab: aparece para o teclado, e o CSS o mantém invisível */
    [].forEach.call(doc.querySelectorAll('.yn-dropzone > input[type="file"][hidden]'), function (i) { i.hidden = false; });
    if (avisos && !avisos.isConnected) casaDosAvisos();
  }

  function vigiarPagina() {
    if (global.ResizeObserver) olho = new ResizeObserver(function (mudou) {
      var vistas = [];
      mudou.forEach(function (m) {
        var caixa = perto(m.target, ".yn-table-wrap");
        if (caixa && vistas.indexOf(caixa) < 0) { vistas.push(caixa); medirTabela(caixa); }
      });
    });
    varrer();
    conferirConversas([], true);
    if (global.MutationObserver) new MutationObserver(function (m) {
      /* Estes dois não esperam a varredura: o aviso que chegou desvia do rodapé, e a tela Aparência já nasce com a opção certa marcada */
      function chegou(s) { return m.some(function (x) { return [].some.call(x.addedNodes, function (n) { return n.matches && (n.matches(s) || n.querySelector(s)); }); }); }
      if (chegou(".yn-toast")) desviar();
      if (chegou("[data-yn-pref], [data-yn-palette], [data-yn-wheel]")) refletir();
      conferirConversas(m, chegou("[data-yn-follow]"));
      if (!varredura) varredura = setTimeout(varrer, 200);
    })
      .observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  /* ---------- 18. A linha inteira abre a ficha ---------- */
  /* <td class="yn-table__main"><a href="/pedidos/4817">...</a></td>. Botão, caixa, menu, janela e texto selecionado não
     abrem; Ctrl, Cmd e o botão do meio abrem em outra aba. Linha com onClick próprio: chame ev.preventDefault() nele. */
  var CLICA = "a, button, input, label, select, textarea, summary, .yn-menu, dialog, [popover], [contenteditable], [data-yn-text]";
  var endereco = "";
  function anotarEndereco() { endereco = global.location.href; }
  function cliqueNaLinha(ev) {
    if (fechouAgora || global.location.href !== endereco) return; /* o clique foi para fechar o menu, ou o sistema já navegou */
    var tr = !ev.defaultPrevented && perto(ev.target, ".yn-table tbody > tr"), a = tr && tr.querySelector(".yn-table__main a[href]");
    if (!a || perto(ev.target, CLICA) || (ev.detail && perto(apertouEm, CLICA))) return; /* apertou no botão e soltou na linha: desistiu */
    if (String(global.getSelection()) && !((ev.ctrlKey || ev.metaKey) && perto(ev.target, "td"))) return; /* no Firefox, Ctrl (Cmd no Mac) e clique seleciona a célula sozinho */
    if (ev.type === "auxclick" ? ev.button === 1 : ev.ctrlKey || ev.metaKey) global.open(a.href, "_blank", "noopener");
    else if (ev.type === "click") a.click();
  }

  /* Ficha ao lado (extra). <table class="yn-table" data-yn-peek="ficha"> e <aside class="yn-cols__side yn-peek" id="ficha" hidden> na
     mesma .yn-cols. Só com 1.120px de área (menos que isso, a tabela vira a lista do celular e a linha clicada foge do mouse): aí, e
     com Ctrl, o clique abre a página. O sistema ouve "yn-peek" na linha e preenche a ficha: ev.detail = { href, linha, lado, posicao,
     total }. Dentro dela, data-yn-peek-go="-1" e "1" andam e data-yn-peek-close fecha. O foco fica na lista, para as setas andarem;
     Enter na linha que já está aberta entra na ficha. */
  function listaDaFicha(l) { return doc.querySelector('[data-yn-peek="' + l.id + '"]'); }
  function linhasDaFicha(t) { return [].filter.call(t.querySelectorAll("tbody > tr"), function (r) { return !r.hidden && r.querySelector(".yn-table__main a[href]"); }); }
  function linkDa(r) { return r.querySelector(".yn-table__main a[href]"); }
  function enderecoDa(r) { var a = linkDa(r); return a ? a.href : ""; }
  /* A linha d casas adiante da aberta. A aberta saiu da lista (liberou, aprovou, filtrou) ou a tabela foi desenhada de novo? Conta a
     partir da vizinha mais perto que ficou. Não ficou nenhuma? É outra página: a primeira */
  function aoLado(l, t, ls, d) {
    var k = ls.indexOf(t.querySelector('tbody > tr[aria-current="true"]')), fila = l._ynFila || [], de = fila.indexOf(l._ynAberta), n, aqui;
    if (k >= 0) return ls[k + d];
    aqui = ls.map(enderecoDa);
    for (n = de; fila[n]; n -= d) if ((k = aqui.indexOf(enderecoDa(fila[n]))) >= 0) return ls[k + d];
    for (n = de; fila[n]; n += d) if ((k = aqui.indexOf(enderecoDa(fila[n]))) >= 0) return ls[k];
    return d > 0 ? ls[0] : null;
  }
  function espiar(t, tr, teclado, fica) {
    var l = doc.getElementById(t.getAttribute("data-yn-peek")), antes = t.querySelector('tbody > tr[aria-current="true"]'), a = linkDa(tr), ls = linhasDaFicha(t);
    if (antes) antes.removeAttribute("aria-current");
    tr.setAttribute("aria-current", "true");
    l._ynFila = ls; l._ynAberta = tr;
    tr.dispatchEvent(new CustomEvent("yn-peek", { bubbles: true, detail: { href: a.href, linha: tr, lado: l, posicao: ls.indexOf(tr) + 1, total: ls.length } }));
    l.hidden = false;
    if (!fica) a.focus(teclado ? { preventScroll: true } : { preventScroll: true, focusVisible: false });
    if (teclado) tr.scrollIntoView({ block: "nearest" });
    anunciar("Ao lado: " + a.textContent.trim());
  }
  function fecharFicha(l) {
    var t = listaDaFicha(l), ls = t ? linhasDaFicha(t) : [], tr = t && t.querySelector('tbody > tr[aria-current="true"]');
    var volta = ls.indexOf(tr) >= 0 ? tr : t && (aoLado(l, t, ls, 1) || aoLado(l, t, ls, -1)); /* saiu da lista: a que ficou no lugar dela */
    l.hidden = true;
    if (tr) tr.removeAttribute("aria-current");
    if (volta) linkDa(volta).focus({ preventScroll: true });
    l._ynFila = l._ynAberta = null;
    (tr || t || l).dispatchEvent(new CustomEvent("yn-peek-close", { bubbles: true }));
  }
  function andarNaFicha(l, d, fica) {
    var t = listaDaFicha(l), n = t && aoLado(l, t, linhasDaFicha(t), d);
    if (n) espiar(t, n, true, fica);
  }
  function cliqueNaFicha(ev) {
    var b = perto(ev.target, "[data-yn-peek-go], [data-yn-peek-close]"), l = b && perto(b, ".yn-peek");
    if (l) { if (b.hasAttribute("data-yn-peek-close")) fecharFicha(l); else andarNaFicha(l, +b.getAttribute("data-yn-peek-go"), true); return; } /* o foco fica no botão: Enter de novo anda de novo */
    var a = perto(ev.target, "[data-yn-peek] .yn-table__main a[href]"), t = a && perto(a, "[data-yn-peek]"), area = t && perto(t, ".yn-cols");
    if (!area || ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || area.clientWidth < 70 * parseFloat(global.getComputedStyle(doc.documentElement).fontSize)) return;
    ev.preventDefault();
    var tr = perto(a, "tr"), lado = doc.getElementById(t.getAttribute("data-yn-peek"));
    var teclado = ev.isTrusted && (ev.pointerType === undefined ? !ev.detail : !ev.pointerType); /* no Firefox o Enter num link vem com detail 1 */
    var dentro = teclado && !lado.hidden && tr.getAttribute("aria-current") === "true" && lado.querySelector("button, a[href], input, select, textarea");
    if (dentro) dentro.focus(); else espiar(t, tr, teclado); /* pelo Tab, chegar na ficha custaria três paradas por linha */
  }
  function teclaNaFicha(ev) {
    var l = ev.defaultPrevented || !/^(Escape|ArrowUp|ArrowDown)$/.test(ev.key) ? null : doc.querySelector(".yn-peek:not([hidden])"), t = l && listaDaFicha(l);
    if (!l || !l.getClientRects().length || perto(ev.target, "input:not([type=checkbox], [type=radio]), textarea, select, [contenteditable]") || flutuando() || janelaDeCima()) return; /* janela estreita esconde a ficha: as setas voltam a ser da página */
    if (ev.key === "Escape") { ev.preventDefault(); fecharFicha(l); }
    else if (ev.target.type !== "radio" && ((t && t.contains(ev.target)) || l.contains(ev.target))) { ev.preventDefault(); andarNaFicha(l, ev.key === "ArrowDown" ? 1 : -1); }
  }

  /* Quantidade: entrar no campo seleciona o número */
  function selecionarNumero(ev) {
    var i = ev.target;
    if (i.matches && i.matches(".yn-qty input, .yn-grade input")) global.requestAnimationFrame(function () { if (doc.activeElement === i) i.select(); });
  }

  /* Senha à mostra. O revisor de texto fica desligado: o do navegador manda o que está escrito para um servidor. Ao enviar ela volta
     a se esconder: o navegador só oferece guardar campo de senha, e ninguém lê por cima do ombro enquanto carrega */
  function mostrarSenha(b, sim) {
    var caixa = perto(b, ".yn-password"), i = caixa && caixa.querySelector("input");
    if (!i) return;
    var de = i.selectionStart, ate = i.selectionEnd;
    i.spellcheck = false; i.setAttribute("autocapitalize", "none");
    i.type = sim ? "text" : "password";
    b.setAttribute("aria-pressed", String(sim));
    if (doc.activeElement === i && de !== null) i.setSelectionRange(de, ate);
  }

  function cliqueNaSenha(ev) {
    var b = perto(ev.target, "[data-yn-show-password]");
    if (!b) return;
    if (ev.type === "mousedown") ev.preventDefault(); /* o foco fica no campo e o teclado do celular não desce */
    else mostrarSenha(b, b.getAttribute("aria-pressed") !== "true");
  }

  function esconderSenhas(ev) {
    [].forEach.call(ev.target.querySelectorAll('[data-yn-show-password][aria-pressed="true"]'), function (b) { mostrarSenha(b, false); });
  }

  function capsLock(ev) {
    var campo = ev.target.matches && ev.target.matches(".yn-password > input") && perto(ev.target, ".yn-field"), aviso = campo && campo.querySelector("[data-yn-caps]");
    if (!aviso || (ev.type !== "focusout" && !ev.getModifierState)) return;
    var ligado = ev.type !== "focusout" && ev.getModifierState("CapsLock");
    if (aviso.hidden === ligado) aviso.hidden = !ligado;
  }

  /* Aba escolhida à vista, mesmo com quinze; busca com lista inteira à vista, mesmo no pé da tela */
  function mostrarEscolhida(ev) {
    var aba = perto(ev.target, ".yn-tab, .yn-segmented button, .yn-chips > button");
    if (aba && ev.type === "click") aba.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (ev.type === "focusin" && ev.target.matches && ev.target.matches('.yn-combobox [role="combobox"]')) setTimeout(function () {
      var l = perto(ev.target, ".yn-combobox").querySelector(".yn-listbox");
      if (l && l.getClientRects().length) l.scrollIntoView({ block: "nearest" });
    }, 60);
  }

  /* Dica: Esc esconde (WCAG 1.4.13); sair e voltar mostra de novo */
  var porCima = false;
  function dica(ev) {
    var t;
    if (ev.type === "keydown") {
      if (ev.key !== "Escape") return;
      porCima = !!(flutuando() || doc.querySelector("dialog[open], .yn-menu[open]") || janelaPropria()); /* o Esc é dela, e ela já terá fechado quando ele chegar à seleção */
      t = doc.querySelector(".yn-tooltip:hover, .yn-tooltip:focus-visible");
      if (t) t.setAttribute("data-tip", "off");
    } else if ((t = perto(ev.target, '.yn-tooltip[data-tip="off"]')) && !t.contains(ev.relatedTarget)) t.removeAttribute("data-tip");
  }

  /* ---------- 19. Teclado do celular e gaveta ---------- */
  function vigiarTela() {
    /* iPhone só mostra o "apertado" (:active) em página que escuta o toque */
    doc.addEventListener("touchstart", function () {}, { passive: true });
    /* iPhone: o teclado não encolhe a página. Janela e folha passam a contar só a parte livre. */
    var vv = global.visualViewport, raiz = doc.documentElement;
    if (vv) vv.addEventListener("resize", function () {
      var teclado = Math.max(0, Math.round(global.innerHeight - vv.height * vv.scale));
      raiz.style.setProperty("--yn-keyboard", (teclado > 80 ? teclado : 0) + "px");
    });
    /* Gaveta aberta: o resto da tela fica fora do Tab. Só vale enquanto o menu está por cima (fixed): quem gira o aparelho
       e passa para o menu lateral volta a usar a tela */
    function gaveta() {
      [].forEach.call(doc.querySelectorAll(".yn-shell > .yn-main"), function (m) {
        var casca = m.parentNode, menu = casca.querySelector(":scope > .yn-sidebar"), botao = m.querySelector(".yn-nav-toggle");
        var aberta = casca.getAttribute("data-nav") === "open" && !!menu && global.getComputedStyle(menu).position === "fixed";
        var fechou = m.inert && !aberta;
        if (m.inert !== aberta) m.inert = aberta;
        /* O sistema devolve o foco ao botão do menu na hora em que fecha, mas ali o botão ainda estava fora do Tab: devolve agora */
        if (fechou && botao && (doc.activeElement === doc.body || perto(doc.activeElement, ".yn-sidebar"))) botao.focus();
      });
    }
    if (global.MutationObserver) new MutationObserver(function (m) {
      if (m.some(function (x) { return x.attributeName === "data-nav"; })) gaveta();
      if (m.some(function (x) { return x.target.tagName === "DIALOG"; })) { janelaDeCima(); if (avisos && avisos.firstChild) casaDosAvisos(); } /* janela abriu ou fechou */
    }).observe(raiz, { subtree: true, attributes: true, attributeFilter: ["data-nav", "open"] });
    global.addEventListener("resize", gaveta);
  }

  /* ---------- 20. Tema, cor, vidro e densidade: a escolha da pessoa ---------- */
  /* Fica no aparelho e vale em todas as abas. O script de uma linha do <head> aplica antes de a tela aparecer.
     <button data-yn-pref="tema" value="dark">Escuro</button>         value="alternar" troca entre claro e escuro
     <input type="radio" name="cor" data-yn-pref="cor" value="petroleo">      value="" volta ao padrão do sistema
     <input type="checkbox" role="switch" data-yn-pref="vidro">               só no projeto com vidro: a pessoa desliga e liga */
  var PREF = { tema: "data-theme", cor: "data-accent", vidro: "data-glass", densidade: "data-density" };
  var VALE = { tema: /^(light|dark)$/, cor: /^(tinta|vermelho|laranja|amarelo|verde|turquesa|azul|anil|roxo|rosa|ameixa|terracota|oliva|petroleo|marinho|grafite|#[0-9a-f]{6} #[0-9a-f]{6})$/i, vidro: /^(on|off)$/, densidade: /^(compact|touch)$/ };
  function guardada(nome) { try { return global.localStorage.getItem(nome) || ""; } catch (e) { return ""; } }

  function aplicar(nome, valor) {
    var raiz = doc.documentElement;
    if (!VALE[nome].test(valor)) valor = ""; /* valor que o padrão não conhece vale como nenhum */
    if (nome === "vidro" && !valor && raiz.hasAttribute("data-glass")) valor = "on"; /* o projeto tem vidro: sem escolha, vale o dele */
    if (nome === "cor") ["--accent", "--accent-on"].forEach(function (p, i) { /* a cor livre e a letra em cima dela */
      var c = valor.charAt(0) === "#" && valor.split(" ")[i];
      if (c) raiz.style.setProperty(p, c); else raiz.style.removeProperty(p);
    });
    if (valor) raiz.setAttribute(PREF[nome], valor); else raiz.removeAttribute(PREF[nome]);
    pintarTopo();
    refletir();
    doc.dispatchEvent(new CustomEvent("yn-preference", { detail: { nome: nome, valor: valor } }));
  }

  /* App instalado: a barra do relógio acompanha a tela, também ao abrir e quando o aparelho troca de tema. Lê a cor só
     depois de a tela ter mudado: ler antes segura o clique. */
  var pintando = false;
  function pintarTopo() {
    if (pintando || !doc.querySelector('meta[name="theme-color"]')) return;
    pintando = true;
    global.requestAnimationFrame(function () { setTimeout(function () {
      pintando = false;
      var cor = doc.body && global.getComputedStyle(doc.body).backgroundColor;
      if (cor) [].forEach.call(doc.querySelectorAll('meta[name="theme-color"]'), function (m) { m.content = cor; });
    }, 0); });
  }

  function preferir(nome, valor) {
    if (!PREF[nome]) return;
    valor = valor || "";
    try { if (valor) global.localStorage.setItem(nome, valor); else global.localStorage.removeItem(nome); } catch (e) {}
    aplicar(nome, valor);
  }

  /* Botão, opção e chave mostram o que está valendo */
  function refletir() {
    if (global.YNCor) global.YNCor.refletir(); /* a cartela e a roda de cores, no projeto que usa o ui/cor.js */
    [].forEach.call(doc.querySelectorAll("[data-yn-pref]"), function (c) {
      var atual = doc.documentElement.getAttribute(PREF[c.getAttribute("data-yn-pref")]) || "";
      if (c.value === "alternar") return;
      if (c.type === "checkbox") c.checked = atual === "on";
      else if (c.type === "radio") c.checked = c.value === atual;
      else if (c.tagName === "SELECT") c.value = atual;
      else if (c.getAttribute("aria-pressed") !== String(c.value === atual)) c.setAttribute("aria-pressed", String(c.value === atual));
    });
  }

  function escuro() {
    var t = doc.documentElement.getAttribute("data-theme");
    return t ? t === "dark" : global.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function escolheu(ev) {
    var c = perto(ev.target, "[data-yn-pref]");
    if (!c || (ev.type === "change") !== (c.tagName === "SELECT") || !/^(BUTTON|INPUT|SELECT)$/.test(c.tagName)) return;
    var nome = c.getAttribute("data-yn-pref"), v = c.type === "checkbox" ? (c.checked ? "on" : "off") : c.value;
    if (c.tagName === "INPUT") { setTimeout(function () { preferir(nome, v); }, 0); return; } /* lê na captura: o React com checked desmarca de volta logo depois */
    preferir(nome, v === "alternar" ? (escuro() ? "light" : "dark") : v);
  }

  function prepararPreferencias() {
    var raiz = doc.documentElement;
    Object.keys(PREF).forEach(function (n) { var v = raiz.getAttribute(PREF[n]); if (v && !VALE[n].test(v)) raiz.removeAttribute(PREF[n]); });
    /* Projeto com vidro, aparelho de entrada (até 3 GB de memória): barra cheia, a menos que a pessoa ligue */
    if (raiz.getAttribute("data-glass") === "on" && global.navigator.deviceMemory <= 2 && guardada("vidro") !== "on") raiz.setAttribute("data-glass", "off");
    var cor = raiz.getAttribute("data-accent") || "";
    if (cor.charAt(0) === "#" && !raiz.style.getPropertyValue("--accent")) aplicar("cor", cor); /* <head> antigo: só pôs o atributo */
    pintarTopo();
    global.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", pintarTopo);
    global.addEventListener("storage", function (ev) { if (PREF[ev.key]) aplicar(ev.key, ev.newValue || ""); });
    /* Tema trocado pelo próprio sistema: o seletor acompanha */
    if (global.MutationObserver) new MutationObserver(function () { pintarTopo(); refletir(); }).observe(raiz, { attributes: true, attributeFilter: ["data-theme", "data-accent", "data-glass", "data-density"] });
  }

  /* Ao abrir a tela, a aba escolhida já aparece, mesmo sendo a décima no celular */
  function mostrarAbas() {
    [].forEach.call(doc.querySelectorAll('.yn-tabs > [aria-selected="true"], .yn-tabs > [aria-current="page"], .yn-chips > [aria-pressed="true"]'), function (a) {
      var fila = a.parentNode;
      if (fila._ynVista) return;
      fila._ynVista = true;
      if (fila.scrollWidth > fila.clientWidth) fila.scrollLeft = a.offsetLeft - (fila.clientWidth - a.offsetWidth) / 2;
    });
  }

  /* ---------- 21. Abas que trocam de painel ---------- */
  /* <div class="yn-tabs" role="tablist" data-yn-tabs><button class="yn-tab" role="tab" aria-selected="true" aria-controls="resumo">...</div>
     O sistema ouve "yn-tab" (ev.detail.aba) para guardar a aba no endereço. */
  var ABA = '[data-yn-tabs] [role="tab"]:not(:disabled, [aria-disabled="true"])';
  function abrirAba(aba) {
    var fila = perto(aba, "[data-yn-tabs]"), alvo = aba.getAttribute("aria-controls");
    [].forEach.call(fila.querySelectorAll('[role="tab"]'), function (a) {
      var id = a.getAttribute("aria-controls"), painel = id && doc.getElementById(id);
      a.setAttribute("aria-selected", String(a === aba));
      a.tabIndex = a === aba ? 0 : -1;
      if (painel) painel.hidden = id !== alvo;
    });
    fila.dispatchEvent(new CustomEvent("yn-tab", { bubbles: true, detail: { aba: aba } }));
  }

  function cliqueNaAba(ev) {
    var aba = perto(ev.target, ABA);
    if (aba && aba.getAttribute("aria-selected") !== "true") abrirAba(aba);
  }

  function teclaNaAba(ev) {
    var aba = perto(ev.target, ABA), k = ev.key;
    if (!aba || ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || !/^(ArrowLeft|ArrowRight|Home|End)$/.test(k)) return; /* Alt+seta é o Voltar do navegador */
    var l = [].slice.call(perto(aba, "[data-yn-tabs]").querySelectorAll('[role="tab"]:not(:disabled, [aria-disabled="true"])')), i = l.indexOf(aba);
    var para = k === "Home" ? l[0] : k === "End" ? l[l.length - 1] : l[(i + (k === "ArrowRight" ? 1 : -1) + l.length) % l.length];
    ev.preventDefault();
    para.focus();
    abrirAba(para);
  }

  /* ---------- 22. Busca com lista ---------- */
  /* <div class="yn-combobox"><input class="yn-input" role="combobox" aria-expanded="false" aria-controls="lista">
       <ul class="yn-listbox" role="listbox" id="lista"></ul></div>
     YNMovimento.sugerir(campo, {
       procurar: texto => [{ nome, apoio }],   lista, promessa ou consulta do Supabase; texto vazio: devolva os mais usados
       escolher: item => {},
       vazio: { texto: "Nenhum cliente com esse nome.", acao: "Cadastrar cliente", executar: texto => {} }
     })
     Devolve a função que desliga: em React, é o retorno do useEffect. Nome de cliente entra como texto, nunca como HTML. */
  function semAcento(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

  function sugerir(campo, o) {
    var caixa = perto(campo, ".yn-combobox"), lista = campo && doc.getElementById(campo.getAttribute("aria-controls") || "");
    if (!caixa || !lista || !o || typeof o.procurar !== "function") throw new Error("YNMovimento.sugerir precisa do campo dentro de .yn-combobox, do aria-controls com o id da lista e de procurar.");
    var itens = [], atual = -1, vez = 0, relogio = null, escolhendo = false, esperando = false;

    function aberta() { return campo.getAttribute("aria-expanded") === "true"; }
    function abrir() { campo.setAttribute("aria-expanded", "true"); }
    function fechar() {
      vez++; atual = -1; esperando = false; clearTimeout(relogio); /* resposta que chegar depois não abre a lista de novo */
      campo.setAttribute("aria-expanded", "false"); campo.removeAttribute("aria-activedescendant");
    }

    function marcarItem(i) {
      atual = i;
      campo.removeAttribute("aria-activedescendant");
      [].forEach.call(lista.querySelectorAll('[role="option"]'), function (li, n) {
        li.toggleAttribute("data-active", n === i);
        if (n !== i) return;
        campo.setAttribute("aria-activedescendant", li.id);
        var topo = li.offsetTop, pe = topo + li.offsetHeight; /* rola a lista, nunca a página */
        if (topo < lista.scrollTop) lista.scrollTop = topo - 4; else if (pe > lista.scrollTop + lista.clientHeight) lista.scrollTop = pe - lista.clientHeight + 4;
        if (perto(lista, "dialog")) li.scrollIntoView({ block: "nearest" }); /* a janela corta a lista: ela rola junto */
      });
    }

    function nomeDo(item, busca) { /* o trecho achado em negrito, com ou sem acento */
      var s = doc.createElement("span"), t = String(item.nome).normalize("NFC"), plano = semAcento(t), n = busca && plano.length === t.length ? plano.indexOf(busca) : -1;
      if (n < 0) { s.textContent = t; return s; }
      var m = doc.createElement("mark");
      m.textContent = t.slice(n, n + busca.length);
      s.append(t.slice(0, n), m, t.slice(n + busca.length));
      return s;
    }

    function recado(texto, acao, executar) {
      var li = doc.createElement("li"), b;
      itens = []; li.className = "yn-listbox__empty"; li.textContent = texto;
      if (acao) {
        b = doc.createElement("button"); b.type = "button"; b.className = "yn-btn yn-btn--secondary yn-btn--sm"; b.textContent = acao;
        b.addEventListener("click", function () { var t = campo.value.trim(); campo.focus(); fechar(); if (executar) executar(t); });
        li.appendChild(b);
      }
      lista.replaceChildren(li); marcarItem(-1); abrir();
    }

    function mostrar(achados, texto) {
      if (!achados.length) {
        var v = typeof o.vazio === "string" ? { texto: o.vazio } : o.vazio || {};
        recado(v.texto || (texto ? "Nada encontrado com \"" + texto + "\"." : "Nada para mostrar ainda."), v.acao, v.executar);
        anunciar("Nenhum resultado", campo);
        return;
      }
      itens = achados;
      lista.replaceChildren.apply(lista, achados.map(function (x, i) {
        var li = doc.createElement("li"), a;
        li.id = lista.id + "-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(!!texto && x.nome === campo.value));
        li.appendChild(nomeDo(x, semAcento(texto)));
        if (x.apoio) { a = doc.createElement("span"); a.className = "yn-listbox__meta"; a.textContent = x.apoio; li.appendChild(a); }
        return li;
      }));
      abrir(); lista.scrollTop = 0;
      marcarItem(texto && !esperando ? 0 : -1); /* digitou: Enter já pega o primeiro */
      anunciar(achados.length === 1 ? "1 resultado" : achados.length + " resultados", campo);
    }

    function buscar() {
      clearTimeout(relogio);
      var minha = ++vez, texto = campo.value.trim();
      esperando = true;
      var demora = setTimeout(function () { if (minha === vez && !aberta()) recado("Buscando..."); }, 300);
      new Promise(function (ok) { ok(o.procurar(texto)); }).then(conferir).then(function (r) {
        clearTimeout(demora); if (minha !== vez) return;
        esperando = texto !== campo.value.trim(); /* digitou mais enquanto ela vinha: a lista aparece, sem item marcado */
        mostrar([].concat((r && typeof r === "object" && "data" in r ? r.data : r) || []), texto); /* data: null é "não achou" */
      }).catch(function (e) {
        clearTimeout(demora); if (minha !== vez) return;
        var t = motivo(e, "Não deu para buscar. Tente de novo.");
        esperando = false; recado(t); anunciar(t, campo);
      });
    }

    function escolher(i) {
      var x = itens[i];
      if (!x) return;
      escolhendo = true; /* escreve pelo caminho do navegador, para o React também ficar sabendo */
      Object.getOwnPropertyDescriptor(global.HTMLInputElement.prototype, "value").set.call(campo, x.nome);
      campo.dispatchEvent(new Event("input", { bubbles: true }));
      escolhendo = false;
      fechar();
      if (o.escolher) o.escolher(x);
    }

    var ouve = [
      [campo, "input", function () {
        if (escolhendo) return;
        marcarItem(-1); esperando = true; /* a lista na tela é da busca anterior: Enter não pega mais o primeiro dela */
        clearTimeout(relogio); relogio = setTimeout(buscar, o.espera == null ? 150 : o.espera);
      }],
      [campo, "click", function () { if (!aberta()) buscar(); }],
      [campo, "keydown", function (ev) {
        var k = ev.key, n = itens.length;
        if (ev.isComposing) return;
        if (k === "Tab" && n) { fechar(); return; } /* lista que rola recebe foco no Chrome e no Firefox: o Tab iria para ela, não para o próximo campo */
        if (k === "ArrowDown" || k === "ArrowUp") {
          ev.preventDefault();
          if (!aberta()) buscar(); else if (n) marcarItem((atual + (k === "ArrowDown" ? 1 : atual < 0 ? 0 : -1) + n) % n);
        } else if (k === "Enter" && (aberta() || esperando)) { ev.preventDefault(); if (atual >= 0) escolher(atual); else if (!esperando) fechar(); } /* no meio da busca não envia o formulário */
        else if (k === "Escape" && aberta()) { ev.preventDefault(); ev.stopPropagation(); fechar(); } /* só a lista: a janela em volta fica */
      }],
      [lista, "mousedown", function (ev) { if (perto(ev.target, '[role="option"], button')) ev.preventDefault(); }], /* o foco fica no campo: no Safari o botão não recebe foco, e a lista fecharia antes do clique */
      [lista, "click", function (ev) { var li = perto(ev.target, '[role="option"]'); if (li) escolher([].indexOf.call(lista.querySelectorAll('[role="option"]'), li)); }],
      [caixa, "focusout", function (ev) { if (!caixa.contains(ev.relatedTarget)) fechar(); }]
    ];
    ouve.forEach(function (x) { x[0].addEventListener(x[1], x[2]); });
    if (!campo.hasAttribute("autocomplete")) campo.setAttribute("autocomplete", "off");
    campo.setAttribute("aria-autocomplete", "list");
    if (!lista.hasAttribute("aria-label") && !lista.hasAttribute("aria-labelledby") && campo.labels && campo.labels[0]) lista.setAttribute("aria-label", campo.labels[0].textContent.trim());
    fechar();
    return function () { fechar(); ouve.forEach(function (x) { x[0].removeEventListener(x[1], x[2]); }); };
  }

  /* ---------- 23. A conversa não puxa quem está lendo ---------- */
  /* <div class="yn-thread__body" role="log" tabindex="0" data-yn-follow>. Abre no fim. Chegou mensagem e a pessoa está no fim: acompanha.
     Está lendo lá em cima: fica onde está, e "2 novas" leva à primeira que ela não viu. Mensagem antiga que entra em cima não tira a
     leitura do lugar. Mandou pela caixa de escrever: vai para o fim. */
  var conversas = [];
  function noFim(c) { return c.scrollHeight - c.scrollTop - c.clientHeight < 48; }
  function irAoFim(c) { c.scrollTop = c.scrollHeight; }
  function semNovas(v) { v.novas = []; if (v.casa) v.casa.remove(); v.casa = null; }
  function leu(c) {
    var v = c._ynLendo;
    v.topo = c.scrollTop; v.altura = c.scrollHeight; v.fim = noFim(c);
    if (v.fim) semNovas(v);
  }
  function contarNovas(c, v) {
    var n = v.novas.length, b = v.casa && v.casa.firstChild;
    if (!b) {
      v.casa = doc.createElement("div");
      v.casa.className = "yn-thread__new";
      v.casa.innerHTML = '<button class="yn-btn yn-btn--secondary yn-btn--sm" type="button"><svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg><span></span></button>';
      b = v.casa.firstChild;
      b.addEventListener("click", function () {
        var p = v.novas[0];
        if (p && p.isConnected) c.scrollTop += p.getBoundingClientRect().top - c.getBoundingClientRect().top - 16; else irAoFim(c);
        semNovas(v);
        if (c.tabIndex >= 0) c.focus({ preventScroll: true });
      });
      c.after(v.casa);
    }
    b.lastChild.textContent = n + (n > 1 ? " novas" : " nova");
    b.setAttribute("aria-label", n + (n > 1 ? " novas mensagens" : " nova mensagem") + ". Ir para ela" + (n > 1 ? "s" : ""));
  }
  function acompanhar(c) {
    var b = [].slice.call(c.querySelectorAll(".yn-bubble")), v = c._ynLendo, i, novas, ultima = b[b.length - 1];
    if (!v) {
      v = c._ynLendo = { fim: true, novas: [], baloes: [] };
      conversas.push(c);
      c.addEventListener("scroll", function () { leu(c); }, { passive: true });
      if (global.ResizeObserver) new ResizeObserver(function () { if (v.fim) irAoFim(c); }).observe(c); /* a caixa de escrever cresceu, o teclado subiu */
    }
    for (i = v.baloes.length - 1; i >= 0 && !c.contains(v.baloes[i]); i--); /* a última que continua aqui */
    if (i < 0) { v.fim = true; semNovas(v); } /* abriu, ou é outra conversa */
    else {
      novas = b.slice(b.indexOf(v.baloes[i]) + 1).filter(function (m) { return v.baloes.indexOf(m) < 0; });
      if (novas.length && ultima.getAttribute("data-from") === "me" && (perto(apertouEm, ".yn-composer") || perto(doc.activeElement, ".yn-composer"))) { v.fim = true; semNovas(v); }
      if (!v.fim && b[0] !== v.baloes[0] && c.contains(v.baloes[0])) c.scrollTop = v.topo + c.scrollHeight - v.altura; /* entraram antigas em cima */
      if (!v.fim && novas.length) { v.novas = v.novas.concat(novas); contarNovas(c, v); }
    }
    if (v.fim) irAoFim(c);
    v.baloes = b; v.topo = c.scrollTop; v.altura = c.scrollHeight;
  }
  function conferirConversas(m, todas) {
    conversas = conversas.filter(function (c) { if (c.isConnected) return true; semNovas(c._ynLendo); return false; });
    var vistas = todas ? [].slice.call(doc.querySelectorAll("[data-yn-follow]")) : [];
    if (conversas.length) m.forEach(function (x) { var c = perto(x.target, "[data-yn-follow]"); if (c && vistas.indexOf(c) < 0) vistas.push(c); });
    vistas.forEach(acompanhar);
  }

  /* ---------- Liga sozinho pelo atributo ---------- */
  function aoClicar(ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var x = t.closest("[data-yn-close]");
    if (x && x.closest("dialog")) { ev.preventDefault(); fecharJanela(x.closest("dialog")); return; }
    var fecha = t.closest("[data-yn-collapse]");
    if (fecha) {
      var d = fecha.closest("dialog, [data-expanded]");
      if (d) { ev.preventDefault(); if (d._ynMexeu) fecharJanela(d); else recolher(d); }
      return;
    }
    var copia = t.closest("[data-yn-copy], [data-yn-copy-from]");
    if (copia) {
      var de = copia.getAttribute("data-yn-copy-from");
      var fonte = de ? doc.getElementById(de) : null;
      var texto = fonte ? (fonte.value != null ? fonte.value : fonte.textContent) : copia.getAttribute("data-yn-copy");
      if (texto) copiar(copia, String(texto).trim()).then(function () {
        if (copia.closest(".yn-menu__list")) avisar(copia.getAttribute("data-yn-copied") || "Copiado."); /* o menu já fechou: quem confirma é o aviso */
      }, function () { avisar("Não deu para copiar. Selecione o texto e use Ctrl+C."); });
      return;
    }
    var abre = t.closest("[data-yn-expand]");
    if (!abre) return;
    /* Botão ou link dentro do card faz a própria ação, não abre o detalhe */
    var interno = t.closest("a, button, input, select, textarea, label, summary, .yn-menu");
    if (!interno || interno === abre || !abre.contains(interno)) expandir(abre, abre.getAttribute("data-yn-expand"));
  }

  function aoTeclar(ev) {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    var t = ev.target;
    if (!t || !t.matches || !t.matches("[data-yn-expand]") || t.matches("button, a, input, select, textarea")) return;
    ev.preventDefault();
    expandir(t, t.getAttribute("data-yn-expand"));
  }

  /* Esc num detalhe que veio de um card: encolhe de volta em vez de sumir */
  function aoCancelar(ev) {
    var d = ev.target;
    if (!d || d._ynMexeu || !d._ynOrigem || !d.hasAttribute || !d.hasAttribute("data-expanded")) return; /* com algo escrito, quem cuida é guardar() */
    ev.preventDefault();
    recolher(d);
  }

  function aoFechar(ev) {
    var d = ev.target;
    if (d && d._ynReabre) { d._ynReabre = false; ev.stopImmediatePropagation(); d.showModal(); return; }
    if (d) d._ynMexeu = false;
    if (d && d.hasAttribute && d.hasAttribute("data-expanded") && !d.open) { d.removeAttribute("data-expanded"); esquecer(d); d._ynOrigem = null; }
  }

  if (doc) {
    doc.documentElement.setAttribute("data-yn-movimento", "on");
    doc.addEventListener("click", aoClicar);
    doc.addEventListener("keydown", aoTeclar);
    doc.addEventListener("cancel", aoCancelar, true);
    doc.addEventListener("cancel", guardar, true);
    doc.addEventListener("input", escreveu);
    doc.addEventListener("close", aoFechar, true);
    doc.addEventListener("load", aoCarregar, true);
    doc.addEventListener("error", aoCarregar, true);
    global.addEventListener("click", engolir, true); /* na janela: antes de qualquer outro */
    global.addEventListener("mousedown", engolir, true);
    global.addEventListener("click", cliqueDuplo, true);
    doc.addEventListener("click", barrar, true);
    doc.addEventListener("pointerdown", apertou, true);
    doc.addEventListener("pointerup", soltou, true);
    doc.addEventListener("click", anotarEndereco, true);
    doc.addEventListener("auxclick", anotarEndereco, true);
    doc.addEventListener("click", shiftNaCelula, true);
    doc.addEventListener("mousedown", shiftNaCelula, true);
    doc.addEventListener("click", cliqueNoMenu, true);
    doc.addEventListener("keydown", teclaNoMenu);
    doc.addEventListener("toggle", menuMudou, true);
    doc.addEventListener("focusout", focoSaiu);
    doc.addEventListener("click", cliqueNaAba);
    doc.addEventListener("keydown", teclaNaAba);
    doc.addEventListener("click", cliqueNaSelecao);
    doc.addEventListener("keydown", escNaSelecao);
    doc.addEventListener("keydown", atalho);
    doc.addEventListener("click", cliqueNaFicha);
    doc.addEventListener("keydown", teclaNaFicha);
    doc.addEventListener("click", cliqueNaLinha);
    doc.addEventListener("auxclick", cliqueNaLinha);
    doc.addEventListener("focusin", selecionarNumero);
    doc.addEventListener("mousedown", cliqueNaSenha);
    doc.addEventListener("click", cliqueNaSenha);
    doc.addEventListener("submit", esconderSenhas, true);
    ["keydown", "keyup", "click", "focusout"].forEach(function (t) { doc.addEventListener(t, capsLock); });
    doc.addEventListener("focusin", mostrarEscolhida);
    doc.addEventListener("click", mostrarEscolhida);
    doc.addEventListener("keydown", dica, true);
    doc.addEventListener("mouseout", dica);
    doc.addEventListener("focusout", dica);
    doc.addEventListener("click", escolheu, true);
    doc.addEventListener("change", escolheu);
    global.addEventListener("scroll", reposicionar, { capture: true, passive: true });
    global.addEventListener("resize", reposicionar);
    var aoAbrir = function () { prepararPreferencias(); vigiarPagina(); vigiarTela(); casaDosAvisos(); mostrarAbas(); };
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", aoAbrir);
    else aoAbrir();
  }

  global.YNMovimento = {
    versao: VERSAO, limite: LIMITE,
    salvar: salvar, confirmar: confirmar, pulsar: pulsar,
    expandir: expandir, recolher: recolher,
    trocar: trocar, copiar: copiar,
    revelar: revelar, iniciar: prontas,
    naHora: naHora, vigiar: vigiar,
    perguntar: perguntar, avisar: avisar, anunciar: anunciar, sugerir: sugerir,
    fecharJanela: fecharJanela, preferir: preferir, preferencia: guardada,
    contarSelecao: contar, limparSelecao: limparSelecao
  };
})(window);
