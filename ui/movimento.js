/*
 * SystemDesing — Movimento v0.8.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * Liga os detalhes de movimento do padrão que o CSS sozinho não faz (docs/02-visual.md, "Movimento").
 * Sem dependência. Requer ui/tokens.css e ui/componentes.css.
 *
 * Uso: carregue no <head> com defer:
 *   <script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.8.0/ui/movimento.js"
 *           integrity="(o hash da versão, na seção 5 do PADRAO-YAN-NUNES.md)" crossorigin="anonymous" defer></script>
 *
 * O que tem atributo ou classe funciona sozinho, também em conteúdo criado depois (React, lista paginada):
 *   <article class="yn-card yn-card--action" role="button" tabindex="0" data-yn-expand="detalhe">
 *                                              o card cresce até virar o <dialog id="detalhe">
 *   <button data-yn-collapse>Fechar</button>   dentro do dialog: ele encolhe de volta para o card (Esc também)
 *   <button data-yn-copy="BR123456789BR"><span class="yn-swap">...</span></button>
 *                                              copia o texto e troca o ícone com desfoque
 *   <ul class="yn-elastic">...</ul>            no fim da rolagem estica um pouco e volta
 *   <img class="yn-reveal" src="..." alt="">   revela como cortina quando termina de carregar
 *
 * O resto é chamada:
 *   YNMovimento.salvar(botao, () => api.salvar(dados))   "Salvando" na hora; deu certo, o botão pulsa "Salvo"
 *   YNMovimento.confirmar(botao, "Salvo")                só o pulso de confirmação
 *   YNMovimento.pulsar(elemento)                         pulso simples (contador, etiqueta)
 *   YNMovimento.trocar(elemento, true)                   liga ou desliga um .yn-swap
 *   YNMovimento.expandir(card, dialog) / .recolher(dialog)
 *   YNMovimento.naHora({ aplicar, enviar, desfazer })    mostra o resultado antes de o servidor confirmar
 *   YNMovimento.vigiar()                                 avisa no console a interação que passou de 400 ms
 *
 * Respeita "reduzir movimento" do aparelho e data-motion="off": nesses casos tudo acontece na hora.
 * Em React, o que é estado fica no estado (data-state, aria-pressed, data-on); as funções que mexem
 * no texto do botão (salvar, confirmar) são para tela sem framework.
 */
(function (global) {
  "use strict";

  var VERSAO = "0.8.0";
  var LIMITE = 400;          /* ms: acima disso a pessoa acha que travou */
  var CONFIRMA = 1600;       /* ms que a confirmação fica na tela */
  var NOME = "yn-expand";    /* view-transition-name do cartão que cresce */
  var doc = global.document;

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

  /* ---------- 1. Pulsar pra confirmar ---------- */
  function pulsar(el) {
    if (!el) return;
    el.classList.remove("yn-pop");
    void el.offsetWidth; /* reinicia a animação */
    el.classList.add("yn-pop");
  }

  function confirmar(botao, texto, ms, depois) {
    if (!botao) return;
    var no = noTexto(botao);
    if (botao._ynVolta) clearTimeout(botao._ynVolta);
    else botao._ynTexto = depois != null ? depois : (no ? no.nodeValue : null);
    if (depois != null) botao._ynTexto = depois;
    botao.removeAttribute("aria-busy");
    botao.disabled = false;
    botao.setAttribute("aria-live", "polite");
    if (no && texto) no.nodeValue = texto;
    botao.removeAttribute("data-state");
    void botao.offsetWidth;
    botao.setAttribute("data-state", "done");
    botao._ynVolta = setTimeout(function () {
      botao.removeAttribute("data-state");
      if (no && botao._ynTexto != null) no.nodeValue = botao._ynTexto;
      botao._ynVolta = null;
    }, ms || CONFIRMA);
  }

  /* Do clique à confirmação: "Salvando" aparece na hora, o botão trava contra clique duplo e,
     quando a tarefa termina, pulsa "Salvo". Se der erro, volta ao normal e devolve o erro. */
  function salvar(botao, tarefa, textos) {
    textos = textos || {};
    if (!botao) return Promise.resolve(typeof tarefa === "function" ? tarefa() : tarefa);
    var no = noTexto(botao);
    var antes = botao._ynVolta ? botao._ynTexto : (no ? no.nodeValue : null);
    if (botao._ynVolta) { clearTimeout(botao._ynVolta); botao._ynVolta = null; botao.removeAttribute("data-state"); }
    botao.setAttribute("aria-busy", "true");
    botao.disabled = true;
    if (no) no.nodeValue = textos.salvando || "Salvando";
    var p;
    try { p = Promise.resolve(typeof tarefa === "function" ? tarefa() : tarefa); } catch (e) { p = Promise.reject(e); }
    return p.then(function (r) {
      confirmar(botao, textos.salvo || "Salvo", textos.ms, antes);
      return r;
    }, function (erro) {
      botao.removeAttribute("aria-busy");
      botao.disabled = false;
      if (no && antes != null) no.nodeValue = antes;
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

  function expandir(origem, destino, abrir) {
    if (typeof destino === "string") destino = doc.getElementById(destino);
    if (!origem || !destino || destino.open) return;
    abrir = abrir || abrirPadrao(destino);
    destino._ynOrigem = origem;
    if (!doc.startViewTransition || parado(origem)) { abrir(); return; }
    destino.setAttribute("data-expanded", "");
    origem.style.viewTransitionName = NOME;
    var limpar = function () { origem.style.viewTransitionName = ""; destino.style.viewTransitionName = ""; };
    var t = doc.startViewTransition(function () {
      origem.style.viewTransitionName = "";
      destino.style.viewTransitionName = NOME;
      abrir();
    });
    t.finished.then(limpar, limpar);
  }

  function recolher(destino, fechar) {
    if (typeof destino === "string") destino = doc.getElementById(destino);
    if (!destino) return;
    fechar = fechar || fecharPadrao(destino);
    var origem = destino._ynOrigem;
    destino._ynOrigem = null;
    if (!origem || !origem.isConnected || !doc.startViewTransition || parado(destino)) {
      destino.removeAttribute("data-expanded");
      fechar();
      return;
    }
    destino.style.viewTransitionName = NOME;
    var limpar = function () {
      origem.style.viewTransitionName = "";
      destino.style.viewTransitionName = "";
      destino.removeAttribute("data-expanded");
    };
    var t = doc.startViewTransition(function () {
      destino.style.viewTransitionName = "";
      fechar();
      origem.style.viewTransitionName = NOME;
    });
    t.finished.then(limpar, limpar);
  }

  /* ---------- 3. Ícone com desfoque ---------- */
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
      doc.body.appendChild(a); a.select();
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

  /* ---------- 4. Efeito elástico ---------- */
  /* Só para roda do mouse e trackpad: na tela de toque o aparelho já estica sozinho.
     Cada giro empurra as linhas e uma mola traz de volta. */
  var PUXO_MAX = 56, MOLA = 0.00037, FREIO = 0.023, EMPURRAO = 0.01;

  function animarElastico(el) {
    var e = el._ynElastico;
    if (e.rodando) return;
    e.rodando = true;
    var antes = null;
    function passo(agora) {
      var dt = (antes == null ? 16 : Math.min(32, agora - antes)) / 4;
      antes = agora;
      for (var i = 0; i < 4; i++) { /* passos curtos: a mola não perde força em tela lenta */
        e.vel += (-MOLA * e.pos - FREIO * e.vel) * dt;
        e.pos += e.vel * dt;
      }
      if (Math.abs(e.pos) < 0.3 && Math.abs(e.vel) < 0.01) {
        e.pos = 0; e.vel = 0; e.rodando = false;
        el.style.removeProperty("--yn-pull");
        return;
      }
      el.style.setProperty("--yn-pull", e.pos.toFixed(1) + "px");
      global.requestAnimationFrame(passo);
    }
    global.requestAnimationFrame(passo);
  }

  function aoRolar(ev) {
    var el = ev.target && ev.target.closest && ev.target.closest(".yn-elastic");
    if (!el || ev.ctrlKey || !ev.deltaY || parado(el)) return;
    var max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    var topo = el.scrollTop;
    if (topo < 0 || topo > max + 1) return; /* o navegador já está esticando (Safari) */
    var noFim = (topo <= 0 && ev.deltaY < 0) || (topo >= max - 1 && ev.deltaY > 0);
    if (!noFim) return;
    var d = ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaMode === 2 ? ev.deltaY * el.clientHeight : ev.deltaY;
    var e = el._ynElastico || (el._ynElastico = { pos: 0, vel: 0, rodando: false });
    var folga = Math.max(0, 1 - Math.abs(e.pos) / PUXO_MAX); /* quanto mais esticado, menos cede */
    e.vel += -Math.max(-120, Math.min(120, d)) * EMPURRAO * folga;
    animarElastico(el);
  }

  /* ---------- 5. Revelar com máscara ---------- */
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
    var alvo = t.closest(".yn-reveal");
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
    try { p = Promise.resolve(o.enviar()); } catch (e) { p = Promise.reject(e); }
    return p.then(function () { return true; }, function (erro) { o.desfazer(erro); return false; });
  }

  /* Vigia: avisa a interação (clique, tecla, toque) que levou mais de 400 ms para mudar a tela.
     Para desenvolvimento e teste; em produção, passe uma função para registrar onde quiser. */
  function vigiar(aoDemorar) {
    if (!global.PerformanceObserver) return null;
    try {
      var po = new PerformanceObserver(function (lista) {
        lista.getEntries().forEach(function (e) {
          if (!e.interactionId || e.duration <= LIMITE) return;
          var info = { tipo: e.name, alvo: e.target || null, ms: Math.round(e.duration) };
          if (typeof aoDemorar === "function") aoDemorar(info);
          else if (global.console) console.warn("[YNMovimento] " + info.tipo + " levou " + info.ms + " ms para mudar a tela (limite: " + LIMITE + " ms).", info.alvo);
        });
      });
      po.observe({ type: "event", durationThreshold: LIMITE, buffered: true });
      return po;
    } catch (e) { return null; }
  }

  /* ---------- Liga sozinho pelo atributo ---------- */
  function aoClicar(ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var fecha = t.closest("[data-yn-collapse]");
    if (fecha) {
      var d = fecha.closest("dialog, [data-expanded]");
      if (d) { ev.preventDefault(); recolher(d); }
      return;
    }
    var copia = t.closest("[data-yn-copy], [data-yn-copy-from]");
    if (copia) {
      var de = copia.getAttribute("data-yn-copy-from");
      var fonte = de ? doc.getElementById(de) : null;
      var texto = fonte ? (fonte.value != null ? fonte.value : fonte.textContent) : copia.getAttribute("data-yn-copy");
      if (texto) copiar(copia, String(texto).trim()).catch(function () {});
      return;
    }
    var abre = t.closest("[data-yn-expand]");
    if (!abre) return;
    /* Botão ou link dentro do card faz a própria ação, não abre o detalhe */
    var interno = t.closest("a, button, input, select, textarea, label");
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
    if (!d || !d._ynOrigem || !d.hasAttribute || !d.hasAttribute("data-expanded")) return;
    ev.preventDefault();
    recolher(d);
  }

  function aoFechar(ev) {
    var d = ev.target;
    if (d && d.hasAttribute && d.hasAttribute("data-expanded") && !d.open) { d.removeAttribute("data-expanded"); d._ynOrigem = null; }
  }

  if (doc) {
    doc.documentElement.setAttribute("data-yn-movimento", "on");
    doc.addEventListener("click", aoClicar);
    doc.addEventListener("keydown", aoTeclar);
    doc.addEventListener("cancel", aoCancelar, true);
    doc.addEventListener("close", aoFechar, true);
    doc.addEventListener("wheel", aoRolar, { passive: true });
    doc.addEventListener("load", aoCarregar, true);
    doc.addEventListener("error", aoCarregar, true);
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { prontas(doc); });
    else prontas(doc);
  }

  global.YNMovimento = {
    versao: VERSAO, limite: LIMITE,
    salvar: salvar, confirmar: confirmar, pulsar: pulsar,
    expandir: expandir, recolher: recolher,
    trocar: trocar, copiar: copiar,
    revelar: revelar, iniciar: prontas,
    naHora: naHora, vigiar: vigiar
  };
})(window);
