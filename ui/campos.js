/*
 * SystemDesing — Campos que dão trabalho v0.10.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * Dinheiro digitado do jeito que vier ("50 mil", "R$ 1.250,50") e escolher vários itens de uma lista comprida.
 *
 *   data-yn-money="goal_cents"    lê "50 mil", "1,5 mi", "R$ 1.250,5"; diz "Fica R$ 50.000,00" e guarda centavos. Evento yn-money
 *   YNPecas.lerDinheiro(texto)    centavos ou null; YNPecas.mostrarDinheiro(centavos) faz a volta. As duas rodam no servidor também
 *   .yn-pick[data-yn-pick]        escolher vários, até 2.000: busca sem acento, "Marcar as 3 achadas", Shift marca a faixa.
 *                                 Eventos yn-pick, yn-pick-many (muitas de uma vez) e yn-pick-apply (no filtro)
 *   YNPecas.recontar(peca)        marcou por código, sem clique: conta de novo
 *
 * Carregue só no sistema que usa, depois do ui/movimento.js. O desenho está no ui/componentes.css.
 *
 *   <script src=".../ui/movimento.js" defer></script>
 *   <script src=".../ui/campos.js" defer></script>
 *
 * Funciona em HTML puro e em React: cada peça liga sozinha quando aparece na página, e o valor que ela muda chega ao onChange.
 */
(function (global) {
  "use strict";
  var doc = global.document, P = global.YNPecas = global.YNPecas || {};
  if (P.campos) return;
  P.campos = { versao: "0.10.0" };

  function perto(e, s) { return e && e.closest ? e.closest(s) : null; }
  function cada(s, f) { if (doc) [].forEach.call(doc.querySelectorAll(s), f); }

  /* Liga cada peça uma vez: as que já estão na página e as que aparecerem depois (React, busca, janela) */
  var nascem = [], atributos = [], ligado = false;
  function aoSurgir(s, f) {
    nascem.push([s, f, "_yncampos" + nascem.length]);
    s.replace(/\[(data-[a-z-]+)/g, function (tudo, a) { atributos.push(a); }); /* o atributo pode chegar depois do elemento: limite={celular ? 4 : undefined} */
    if (ligado) olhar();
  }
  function olhar() {
    nascem.forEach(function (n) { cada(n[0], function (e) {
      if (e[n[2]]) return;
      e[n[2]] = true;
      try { n[1](e); } catch (erro) { setTimeout(function () { throw erro; }, 0); } /* uma peça com defeito não desliga as outras. O erro continua no console */
    }); });
  }

  /* ========== Dinheiro digitado ========== */
  /* As três contas não usam a página nem número quebrado: o texto vira dígitos, e os dígitos viram centavos. Rodam igual no
     navegador, no React e no servidor. São funções declaradas de propósito: o esqueleto pendura as duas públicas em P antes do
     "if (!doc) return", e o Node também as tem. */

  /* O que dá para entender do texto:
     { vazio }   { c: centavos, menos }   { ou: [a, b] } serve para dois valores   { corte: c } passou de duas casas   { grande }   {} */
  function decifrarDinheiro(texto) {
    if (typeof texto === "number") texto = String(Number(texto.toPrecision(15))).replace(".", ","); /* número da planilha ou do banco: o ponto dele é a nossa vírgula. Sem isto, 12.345 seria doze mil. Célula com conta vem 1234.5600000000002: 15 algarismos é o que o Excel mostra */
    var t = String(texto == null ? "" : texto).toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "") /* acento e marca invisível que vem na cópia */
      .replace(/[\u2010-\u2015\u2212]/g, "-") /* o menos comprido da planilha */
      .replace(/[*_~"\u201c\u201d]+(?!\d)|(^|\D)[*_~"\u201c\u201d]+/g, "$1 ") /* negrito do WhatsApp e aspas. Entre dois números fica: 2*500 não é 2.500 */
      .replace(/\s+/g, " ").trim();
    var sinais = "", casas = 2, k = false, m, mil;
    if (!t) return { vazio: true };
    if (t.length > 40) return {};
    if ((m = /^\((.+)\)$/.exec(t))) { sinais = "-"; t = m[1].trim(); } /* (200,00) na planilha é negativo */
    m = /^([-+]?) ?(?:r\$|rs|brl)? ?([-+]?) ?(.*?) ?(?:reais|real|r\$|rs|brl)? ?(-?)$/.exec(t);
    sinais += m[1] + m[2] + m[4];
    if (sinais.length > 1) return {};
    t = m[3].replace(/(,\d\d)[.,;]$/, "$1"); /* o ponto final da frase veio junto */
    m = /^(.*?) ?(k|mil|mi|milhao|milhoes|bi|bilhao|bilhoes)$/.exec(t);
    if (m) {
      k = m[2] === "k";
      casas = k || m[2] === "mil" ? 5 : m[2].charAt(0) === "m" ? 8 : 11;
      t = m[1] || (m[2] === "mil" ? "1" : "");
    }
    if (/^[1-9]\d{0,2}(?: \d{3})+(?:[.,]\d*)?$/.test(t)) t = t.replace(/ /g, ""); /* 1 250,50 */

    function valor(inteiro, resto) {
      var d = (inteiro + (resto + "00000000000").slice(0, casas)).replace(/^0+(?=\d)/, "");
      return d.length > 14 ? null : Number(d);
    }
    /* Um separador só e três números depois: milhar ou casa decimal? Com ponto e sem "mil", é o milhar daqui. Com vírgula
       e "mil" ou "milhão", é a casa decimal daqui. O resto serve para os dois lados */
    if (/^[1-9]\d{0,2}[.,]\d{3}$/.test(t) && (t.indexOf(".") > 0 ? casas > 2 : casas === 2 || k)) {
      t = t.replace(/[.,]/, "");
      return { ou: [valor(t, ""), valor(t.slice(0, -3), t.slice(-3))] };
    }
    mil = /^([1-9]\d{0,2}(?:\.\d{3})+)(?:,(\d*))?$/.exec(t) || /^([1-9]\d{0,2}(?:,\d{3})+)\.(\d+)$/.exec(t) || /^([1-9]\d{0,2}(?:,\d{3}){2,})$/.exec(t);
    m = mil || /^(\d*)[.,]?(\d*)$/.exec(t);
    if (!m || !/\d/.test(t)) return {};
    var resto = m[2] || "", c = valor(m[1].replace(/[.,]/g, ""), resto);
    if (c === null) return { grande: true };
    if (resto.length > casas) return { corte: c };
    return { c: c, menos: sinais === "-" };
  }

  /* "50 mil", "R$ 1.250,5", "50000,00" viram centavos inteiros. Vazio, dúvida ("12,345") e negativo sem { negativo: true } dão null */
  function lerDinheiro(texto, opcoes) {
    var d = decifrarDinheiro(texto);
    if (d.c == null || (d.menos && d.c && !(opcoes && opcoes.negativo))) return null;
    return d.menos && d.c ? -d.c : d.c;
  }

  /* 5000000 vira "R$ 50.000,00". Sem o símbolo: mostrarDinheiro(c, false). Sem valor, texto vazio: vazio não é zero */
  function mostrarDinheiro(centavos, simbolo) {
    var n = centavos == null || centavos === "" ? NaN : Math.round(Number(centavos)), d = String(Math.abs(n));
    if (!(Math.abs(n) <= 9007199254740991)) return "";
    while (d.length < 3) d = "0" + d;
    return (n < 0 ? "-" : "") + (simbolo === false ? "" : "R$\u00a0") + d.slice(0, -2).replace(/\B(?=(\d{3})+$)/g, ".") + "," + d.slice(-2);
  }

  P.lerDinheiro = lerDinheiro;
  P.mostrarDinheiro = mostrarDinheiro;
  if (!doc) return; /* daqui para baixo mexe na página */

  (function () {
    /* Atributo sem valor vira "true" no JSX: vale como vazio. E data-negative={false} vira "false": vale como desligado */
    function atributo(e, nome) { var v = e.getAttribute(nome); return v == null || v === "true" ? "" : v; }
    function ligado(e, nome) { var v = e.getAttribute(nome); return v != null && v !== "false"; }
    function falar(texto, de) { if (global.YNMovimento && global.YNMovimento.anunciar) global.YNMovimento.anunciar(texto, de); }

    /* O valor entra pelo caminho do navegador e avisa: o onChange do React fica sabendo */
    function escrever(campo, v) {
      Object.getOwnPropertyDescriptor(global.HTMLInputElement.prototype, "value").set.call(campo, v);
      campo.dispatchEvent(new Event("input", { bubbles: true }));
    }

    /* HTML que veio do servidor: o React compara a página com o desenho dele antes de assumir, e uma letra a mais vira erro de
       hidratação. O que já estava na página espera ele terminar (a raiz dele avisa, em isDehydrated); sem React, espera 60 ms.
       Um <Suspense> acorda depois da raiz, quando o código dele chega: até lá o que está dentro não tem a marca do React e fica entre
       <!--$--> e <!--/$-->. O que aparece depois liga na hora */
    var espera = doc.readyState === "complete" ? null : [];
    function doReact(e, nome) { var k = Object.keys(e).filter(function (n) { return n.indexOf(nome) === 0; })[0]; return k && e[k]; }
    function dormindo(e) {
      for (var n = e.previousSibling, fechados = 0; n; n = n.previousSibling) if (n.nodeType === 8) { if (/^\/[$&]/.test(n.data)) fechados++; else if (/^[$&]/.test(n.data) && !fechados--) return true; }
      return false;
    }
    function reactVem(e) {
      for (var r, dele = false, dorme = false; e; e = e.parentNode) {
        dele = dele || !!doReact(e, "__reactFiber$");
        if (!dele && dormindo(e)) dorme = true;
        r = doReact(e, "__reactContainer$");
        r = r && r.stateNode;
        if (r) return dorme || !!(r.current && r.current.memoizedState && r.current.memoizedState.isDehydrated);
      }
      return false;
    }
    function quandoAssentar(e, f) { if (espera) espera.push([e, f]); else f(); }
    function liberar(fila, vez) {
      var resto = fila.filter(function (x) {
        if (vez < 100 && reactVem(x[0])) return true;
        try { x[1](); } catch (erro) { setTimeout(function () { throw erro; }, 0); } /* uma peça com defeito não leva as outras da tela junto */
        return false;
      });
      if (resto.length) setTimeout(function () { liberar(resto, vez + 1); }, 60);
    }
    function assentar(ms) { setTimeout(function () { var fila = espera || []; espera = null; liberar(fila, 0); }, ms); }
    if (espera) {
      doc.addEventListener("DOMContentLoaded", function () { assentar(doc.querySelector("script[async]") ? 3000 : 60); }); /* no Next o React chega por script async, depois da página: aí quem libera é o load */
      global.addEventListener("load", function () { assentar(60); });
    }

    /* ---------- O campo de dinheiro ---------- */
    var DINHEIRO = "[data-yn-money]", arrumando = false, olhoDeFora = null, mandou = false;
    function mandar() { mandou = true; setTimeout(function () { mandou = false; }, 0); } /* a pessoa apertou um botão ou Enter: vale só durante este toque */
    var SINAL = '<svg class="lucide" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>';

    function limite(c, nome) { var v = atributo(c, nome); return v === "" || isNaN(v) ? null : Number(v); }

    function porque(t, d) {
      t = t.trim();
      if (t.length > 24) t = t.slice(0, 24) + "\u2026";
      if (d.ou && d.ou[0] != null) return "\u201c" + t + "\u201d pode ser dois valores. Escreva " + mostrarDinheiro(d.ou[0], false) + " ou " + mostrarDinheiro(d.ou[1], false) + ".";
      if (d.corte != null) return "Centavos têm duas casas. Escreva " + mostrarDinheiro(d.corte, false) + ".";
      if (d.grande || d.ou) return "Esse valor é grande demais.";
      return "Não entendi \u201c" + t + "\u201d. Escreva como 1.250,00 ou 50 mil.";
    }

    function avaliar(c) {
      var t = c.value, d = decifrarDinheiro(t), n, min = limite(c, "data-min"), max = limite(c, "data-max");
      if (d.vazio) return { cents: null, erro: "" };
      if (d.c == null) return { cents: null, erro: porque(t, d) };
      if (d.menos && d.c && !ligado(c, "data-negative")) return { cents: null, erro: "Aqui o valor não pode ser negativo." };
      n = d.menos && d.c ? -d.c : d.c;
      return { cents: n, erro: min != null && n < min ? "O mínimo é " + mostrarDinheiro(min) + "." : max != null && n > max ? "O máximo é " + mostrarDinheiro(max) + "." : "" };
    }

    /* O escondido é do formulário do campo, e dito pelo atributo form: assim o Chrome e o Safari não o contam na hora de reconhecer
       o formulário. Contando, para eles é outro, e quem volta para a página perde o que escreveu em todos os campos */
    var formularios = 0;
    function doFormulario(e, c) {
      var f = c.form;
      if (!e._ynMeu) return e;
      if (f && !(e.form === f && e.hasAttribute("form"))) {
        if (!f.getAttribute("id")) f.setAttribute("id", "yn-form-" + ++formularios);
        e.setAttribute("form", f.getAttribute("id"));
      }
      if (e.form !== f) e.removeAttribute("form"); /* id repetido na página: vale o lugar em que ele está */
      return e;
    }

    /* Os centavos vão num campo escondido com o nome do atributo. Se o sistema já pôs um ao lado, é ele */
    function escondido(c) {
      var nome = atributo(c, "data-yn-money"), e = c._ynEscondido;
      if (!nome || !c.parentNode) return null; /* o React já trocou este campo por outro */
      if (c.name === nome) c.removeAttribute("name"); /* os dois com o mesmo nome: o formulário entregaria "50.000,00" no lugar dos centavos. O React 19 põe o name de volta a cada desenho */
      if (e && e.isConnected && (e.name === nome || e._ynMeu)) { e.name = nome; return doFormulario(e, c); }
      e = [].find.call((perto(c, ".yn-field") || c.parentNode).querySelectorAll('input[type="hidden"]'), function (h) { return h.name === nome && !(h._ynDono && h._ynDono.isConnected); });
      if (!e) {
        e = doc.createElement("input");
        e.type = "hidden";
        e.name = nome;
        e._ynMeu = true;
        c.parentNode.insertBefore(e, c.nextSibling);
        doFormulario(e, c);
      }
      e._ynDono = c;
      return (c._ynEscondido = e);
    }

    /* O React tirou o campo e deixou a casa: o escondido iria sozinho no formulário, e o recado ficaria falando de um campo que não existe */
    function largar(c) {
      if (c._ynEscondido && c._ynEscondido._ynMeu) c._ynEscondido.remove();
      if (c._ynNota) c._ynNota.remove();
      if (c._ynMarca !== undefined) c.setCustomValidity("");
      if (c._ynAcusado) c.removeAttribute("aria-invalid");
      c._ynEscondido = c._ynNota = null; c._ynAcusado = false; c._ynMarca = undefined;
    }

    /* A linha embaixo do campo: "Fica R$ 50.000,00" enquanto digita, ou o que está errado. É uma só, do script, posta antes da
       ajuda: o CSS troca uma pela outra, e ninguém mexe no que é do React. Sem nada a dizer ela fica vazia, não some: o Salvar
       subiria no meio do clique, e o clique se perderia */
    function nota(c, texto, erro) {
      var n = c._ynNota, casa = perto(c, ".yn-field"), caixa = c, tipo = !texto ? "nada" : erro ? "erro" : "fica";
      if (!casa) { /* campo solto na tabela: o recado vai na dica, e a dica que era do sistema volta depois */
        if (erro) { falar(texto, c); if (c._ynDica === undefined) c._ynDica = c.getAttribute("title"); c.title = texto; }
        else if (c._ynDica !== undefined) { if (c._ynDica === null) c.removeAttribute("title"); else c.title = c._ynDica; c._ynDica = undefined; }
        return;
      }
      if (!n || !casa.contains(n)) {
        if (!texto) return;
        n = c._ynNota = doc.createElement("span");
        while (caixa.parentNode !== casa) caixa = caixa.parentNode;
        casa.insertBefore(n, caixa.nextSibling);
      }
      if (n._ynTipo !== tipo) {
        n._ynTipo = tipo;
        n.className = "yn-money__note " + (tipo === "erro" ? "yn-error" : "yn-hint");
        n.toggleAttribute("data-on", !!texto);
        if (tipo === "erro") n.setAttribute("role", "alert"); else n.removeAttribute("role");
        n.innerHTML = tipo === "erro" ? SINAL + "<span> </span>" : tipo === "fica" ? "Fica <b> </b>" : "&nbsp;";
      }
      if (texto) n.lastChild.firstChild.nodeValue = texto;
    }

    function acusar(c, erro) {
      if (erro) { c._ynAcusado = true; c.setAttribute("aria-invalid", "true"); nota(c, erro, true); }
      else if (c._ynAcusado) { c._ynAcusado = false; c.removeAttribute("aria-invalid"); nota(c, ""); }
    }

    /* Lê o que está escrito e guarda. O erro só aparece ao sair do campo, e some na hora em que fica certo */
    function atualizar(c) {
      var a = avaliar(c), v = a.cents == null ? "" : String(a.cents), e = escondido(c), marca = v + (a.erro ? "!" : ""), antes = c._ynMarca;
      if (e && e.value !== v) e.value = v;
      if (e && e.disabled !== c.disabled) e.disabled = c.disabled;
      c.setCustomValidity(a.erro); /* texto que não dá para ler nunca é enviado como vazio */
      if (!a.erro) acusar(c, "");
      c._ynMarca = marca;
      if (antes !== undefined && antes !== marca) c.dispatchEvent(new CustomEvent("yn-money", { bubbles: true, detail: { cents: a.cents, ok: !a.erro } }));
      return a;
    }

    /* O erro que nasce no meio de um clique espera o mouse soltar: a linha a mais empurraria o Salvar, e o clique se perderia */
    var apertado = false, aoSoltar = [];
    function soltou() { apertado = false; setTimeout(function () { aoSoltar.splice(0).forEach(function (f) { f(); }); }, 0); }
    function acusarDepois(c) {
      aoSoltar.push(function () { var a = avaliar(c); if (a.erro && c !== doc.activeElement) acusar(c, a.erro); });
      setTimeout(soltou, 1000); /* soltou fora da janela, ou abriu o menu do botão direito: o navegador não conta */
    }

    /* Saiu do campo: 50 mil vira 50.000,00. O que não deu para ler fica como a pessoa escreveu */
    function fechar(c) {
      clearTimeout(c._ynEspera);
      clearTimeout(c._ynFala);
      if (c._ynDeFora) { c._ynDeFora = false; deFora(c); }
      var a = atualizar(c), certo = mostrarDinheiro(a.cents, false);
      if (certo && !c.readOnly) {
        if (certo !== c.value) { arrumando = true; escrever(c, certo); arrumando = false; }
        c._ynPronto = true;
      }
      if (!a.erro) nota(c, ""); else if (apertado && !c._ynAcusado) acusarDepois(c); else acusar(c, a.erro);
      return a;
    }

    /* Mexeu no número já arrumado (50.0000,00): a vírgula continua dizendo onde estão os centavos, e o ponto volta para o lugar
       na hora, com o cursor no mesmo algarismo */
    function reagrupar(c, paraFrente) {
      var t = c.value, m = /^(-?)([\d.]+)(,\d{0,2})$/.exec(t), pos = c.selectionStart, direita, novo;
      if (!c._ynPronto || !m || pos == null) return;
      novo = m[1] + (m[2].replace(/\./g, "").replace(/^0+(?=\d)/, "") || "0").replace(/\B(?=(\d{3})+$)/g, ".") + m[3];
      if (novo === t) return;
      direita = t.slice(pos).replace(/\./g, "").length;
      arrumando = true;
      escrever(c, novo);
      arrumando = false;
      for (pos = novo.length; pos > 0 && direita > 0; ) if (novo.charAt(--pos) !== ".") direita--;
      if (!paraFrente && novo.charAt(pos - 1) === ".") pos--; /* do lado de cá do ponto: senão a tecla de apagar ficaria presa nele */
      c.setSelectionRange(pos, pos);
    }

    function digitou(ev) {
      var c = ev.target, a;
      if (arrumando || !c.matches || !c.matches(DINHEIRO)) return;
      if (ev.inputType === "insertFromPaste" || c.value.indexOf(",") < 0) c._ynPronto = false; /* é outro número, não o arrumado */
      if (doc.activeElement !== c) { fechar(c); return; } /* escrito por código */
      c._ynDeFora = false; /* o que veio de fora antes desta letra não passa por cima dela */
      if (!ev.isComposing) reagrupar(c, ev.inputType === "deleteContentForward"); /* o teclado do Android ainda segura o que foi escrito: mexer agora faz ele escrever de novo, e 12 vira 112 */
      a = atualizar(c);
      clearTimeout(c._ynEspera);
      clearTimeout(c._ynFala);
      function mostrar() { if (!c._ynAcusado) nota(c, mostrarDinheiro(a.cents)); }
      /* "50 mi" pode ser o caminho de "50 mil": espera um pouco, para o milhão não piscar na tela */
      if (/mi$/i.test(c.value.trim())) c._ynEspera = setTimeout(mostrar, 400); else mostrar();
      if (a.cents != null) c._ynFala = setTimeout(function () { falar("Fica " + mostrarDinheiro(a.cents), c); }, 900);
    }

    /* data-cents: o sistema diz o valor em centavos, no começo ou depois (React). Enquanto a pessoa escreve, ninguém mexe. era: o
       data-cents de antes. Se ele já não batia com o que está escrito, o sistema ainda não sabe do que a pessoa escreveu: vale o dela */
    function deFora(c, era) {
      var v = atributo(c, "data-cents"), a = avaliar(c);
      if (a.cents === (v === "" ? null : Number(v))) { c._ynDeFora = false; return; }
      if (doc.activeElement === c && !c._ynSaindo) { c._ynDeFora = era === undefined || a.cents === (era === null || era === "" || era === "true" ? null : Number(era)); return; }
      c.value = mostrarDinheiro(v, false);
      c._ynPronto = true;
      acusar(c, "");
      nota(c, "");
      atualizar(c);
    }

    function dinheiros(form) { return [].filter.call(form.elements || [], function (c) { return c.matches(DINHEIRO); }); }

    /* A lista de valores já escritos cobriria o "Fica R$ ...". Só enquanto a pessoa está no campo: com o atributo sempre ali, o
       navegador não devolve o valor a quem volta para a página */
    function semLista(c, sim) { if (c._ynSemLista) { if (sim) c.setAttribute("autocomplete", "off"); else c.removeAttribute("autocomplete"); } }

    var dinheiroLigado = false;
    function ligarDinheiro() {
      if (dinheiroLigado) return;
      dinheiroLigado = true;
      doc.addEventListener("input", digitou);
      doc.addEventListener("compositionend", function (ev) { var c = ev.target; if (c.matches && c.matches(DINHEIRO) && c === doc.activeElement) { reagrupar(c); atualizar(c); } });
      doc.addEventListener("click", function (ev) { if (perto(ev.target, 'button, a[href], [role="button"], [type="submit"], [type="button"], [type="image"]')) mandar(); }, true); /* o Enter no formulário também chega como clique no Salvar */
      doc.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey || ev.target.tagName !== "TEXTAREA")) mandar(); }, true);
      doc.addEventListener("pointerdown", function (ev) { apertado = ev.pointerType === "mouse"; }, true); /* no dedo o clique vem inteiro, de uma vez */
      ["pointerup", "pointercancel"].forEach(function (t) { doc.addEventListener(t, function () { if (apertado) soltou(); }, true); });
      doc.addEventListener("focusin", function (ev) { semLista(ev.target, true); });
      doc.addEventListener("focusout", function (ev) { var c = ev.target; semLista(c, false); if (c.matches && c.matches(DINHEIRO)) { c._ynSaindo = true; fechar(c); c._ynSaindo = false; } });
      /* O navegador recusou o envio: o recado é o nosso, na linha do campo, e o foco vai para o primeiro que está errado */
      doc.addEventListener("invalid", function (ev) {
        var c = ev.target, primeiro;
        if (!c.matches || !c.matches(DINHEIRO) || !c.validity.customError) return;
        ev.preventDefault();
        fechar(c);
        primeiro = c.form ? [].find.call(c.form.elements, function (e) { return e.willValidate && !e.validity.valid; }) : c;
        if (primeiro === c && mandou) setTimeout(function () { c.focus(); }, 0); /* só quando a pessoa mandou: checkValidity() a cada letra não pode levar o cursor embora */
      }, true);
      /* Formulário com novalidate não passa pelo navegador: aqui o que não dá para ler também não vai */
      doc.addEventListener("submit", function (ev) {
        cada('input[type="hidden"]', function (h) { if (h._ynMeu && !h._ynDono.isConnected) h.remove(); }); /* o React tirou o campo da tela: o escondido dele não vai sozinho */
        var errado = dinheiros(ev.target).filter(function (c) {
          if (!c.disabled) return fechar(c).erro;
          var e = escondido(c);
          if (e) e.disabled = true; /* desligado depois de preenchido: o navegador não envia, e o escondido também não */
        })[0];
        if (!errado || (ev.submitter && ev.submitter.formNoValidate)) return;
        ev.preventDefault();
        ev.stopImmediatePropagation();
        errado.focus();
      }, true);
      doc.addEventListener("reset", function (ev) {
        var f = ev.target;
        setTimeout(function () { dinheiros(f).forEach(function (c) {
          c._ynPronto = c._ynDeFora = false;
          if (!c.value) c.value = mostrarDinheiro(atributo(c, "data-cents"), false); /* o navegador só conhece o value do HTML. O <form action> do React 19 faz isto depois de salvar: o campo ficaria vazio, e o próximo Salvar apagaria o valor */
          acusar(c, ""); fechar(c); acusar(c, "");
        }); }, 0);
      }, true);
      global.addEventListener("pageshow", function () { cada(DINHEIRO, function (c) { if (c._ynMarca !== undefined && c !== doc.activeElement) fechar(c); }); }); /* voltou a esta página: o navegador devolve o texto, não os centavos */
      if (global.MutationObserver) olhoDeFora = new MutationObserver(function (m) { m.forEach(function (x) {
        if (x.attributeName === "data-cents") return deFora(x.target, x.oldValue);
        if (x.attributeName === "data-yn-money") { if (!x.target.matches(DINHEIRO)) largar(x.target); return; } /* o mesmo campo virou porcentagem */
        if (x.attributeName) { if (x.target !== doc.activeElement) fechar(x.target); return; } /* o limite mudou: desconto até o total, e entrou mais um item no pedido */
        [].forEach.call(x.removedNodes, function (n) { if (n.nodeType === 1) [n].concat([].slice.call(n.querySelectorAll(DINHEIRO))).forEach(function (c) { if (!c.isConnected) largar(c); }); });
      }); });
    }

    aoSurgir(DINHEIRO, function (c) {
      quandoAssentar(c, function () {
        ligarDinheiro();
        if (c.type === "number") c.type = "text"; /* campo de número joga fora o "50 mil" antes de alguém ler */
        if (!c.hasAttribute("inputmode")) c.setAttribute("inputmode", ligado(c, "data-negative") ? "text" : "decimal"); /* o teclado de número do iPhone não tem o menos */
        if (!c.hasAttribute("autocomplete")) { c._ynSemLista = true; semLista(c, c === doc.activeElement); }
        if (!c.value && atributo(c, "data-cents")) c.value = mostrarDinheiro(atributo(c, "data-cents"), false);
        var a = atualizar(c), janela = perto(c, "dialog[data-yn-guard]"), mexeu = janela && janela._ynMexeu;
        if (c !== doc.activeElement && a.cents != null && !a.erro) fechar(c);
        if (janela) janela._ynMexeu = mexeu; /* arrumar o que já veio escrito não é a pessoa mexer: fechar não pergunta nada */
        if (olhoDeFora) {
          olhoDeFora.observe(c, { attributes: true, attributeOldValue: true, attributeFilter: ["data-cents", "data-yn-money", "data-min", "data-max", "data-negative"] });
          if (c.parentNode) olhoDeFora.observe(perto(c, ".yn-field") || c.parentNode, { childList: true, subtree: true });
        }
      });
    });

    /* ========== Escolher vários ========== */
    var PICK = "[data-yn-pick]", CAIXA = 'input[type="checkbox"]', emLote = false, comShift = false, espacoComShift = false, conferindo = false, vigia = null;
    /* Os pedaços da peça, procurados uma vez: com 2.000 linhas no meio, achar o botão do pé a cada letra custa caro.
       Limpar e Aplicar podem estar na peça ou no rodapé da janela em que ela está */
    function partes(p) {
      var x = p._ynPartes, casa;
      if (x && x.lista.isConnected && p.contains(x.lista)) return x;
      casa = perto(p, "dialog, details.yn-menu");
      function um(s) { return p.querySelector(s) || (casa && [].filter.call(casa.querySelectorAll(s), function (b) { return !perto(b, PICK); })[0]); }
      return (p._ynPartes = { lista: p.querySelector(".yn-pick__list") || p, busca: p.querySelector('input[type="search"]'), geral: p.querySelector("[data-yn-pick-all]"), conta: p.querySelector('[role="status"]'),
        limpar: um("[data-yn-pick-none]"), aplicar: um("[data-yn-pick-apply]") });
    }
    function listaDe(p) { return partes(p).lista; }
    function buscaDe(p) { return partes(p).busca; }
    /* As peças de um botão: a dele ou, se ele está no rodapé, todas as da mesma janela */
    function pecasDe(b) { var p = perto(b, PICK), casa = !p && perto(b, "dialog, details.yn-menu"); return p ? [p] : casa ? [].slice.call(casa.querySelectorAll(PICK)) : []; }
    function simples(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim(); }
    function numero(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, "."); }

    /* data-yn-pick="a loja|as lojas": o artigo diz se é "achadas" ou "achados". Sem ele, palavra em -as é feminina */
    function nomes(p) {
      var v = atributo(p, "data-yn-pick") || "o item|os itens";
      if (p._ynNomes && p._ynNomes.v === v) return p._ynNomes;
      var s = v.split("|"), um = /^(?:(o|a) )?(.+)$/i.exec(s[0].trim()) || [], varios = /^(?:(os|as) )?(.+)$/i.exec((s[1] || s[0]).trim()) || [];
      var g = um[1] || varios[1] ? /^a/i.test(um[1] || varios[1]) : /as$/i.test(varios[2]);
      return (p._ynNomes = { v: v, um: um[2], varios: varios[2], g: g ? "a" : "o", nenhum: g ? "Nenhuma " : "Nenhum " });
    }

    /* As linhas, lidas uma vez e guardadas até a lista mudar. Aqui também: a lista inteira é uma parada de Tab só. Com 2.000
       itens, sair dela pelo teclado custaria 2.000 toques; dentro dela, quem anda são as setas */
    function linhasDe(p) {
      if (p._ynLinhas) return p._ynLinhas;
      var grupo = null, l = [], tudo = p._ynTudo = []; /* tudo: os nomes de grupo também, na ordem da tela */
      function item(e) { var x = { e: e, t: null, some: e.hasAttribute("data-yn-off") }; x.fora = x.some; tudo.push(x); return x; }
      [].forEach.call(listaDe(p).querySelectorAll(".yn-pick__group, " + CAIXA), function (e) {
        if (e.type !== "checkbox") { grupo = item(e); return; }
        var r = item(perto(e, "li") || perto(e, "label") || e);
        r.c = e;
        r.g = grupo;
        l.push(r);
        if (e !== p._ynPara && e.tabIndex !== -1) e.tabIndex = -1;
      });
      listaDe(p).toggleAttribute("data-long", l.length > 100);
      return (p._ynLinhas = l);
    }
    /* O texto da linha, menos o que não é nome (as iniciais da foto). Com espaço entre os pedaços: "Loja Batel" e "4 no estoque"
       não viram uma palavra só */
    function letras(r, menos) {
      return [].map.call(((r.c && perto(r.c, "label")) || r.e).childNodes, function (n) { return n.nodeType === 8 || (n.nodeType === 1 && n.matches(menos)) ? "" : n.textContent; }).join(" ");
    }
    /* O que a busca olha: o nome, o que está à direita, data-search e o nome do grupo */
    function textoDa(r) {
      if (r.t === null) r.t = simples(letras(r, ".yn-avatar") + " " + (r.e.getAttribute("data-search") || (r.c && r.c.getAttribute("data-search")) || "")) + (r.g ? " " + textoDa(r.g) : "");
      return r.t;
    }
    /* Trabalho que pode esperar o próximo desenho da tela. Com a aba escondida não há desenho: vai pelo relógio */
    function depoisDoQuadro(f) {
      function vai() { var g = f; f = null; if (g) g(); }
      global.requestAnimationFrame(function () { setTimeout(vai, 0); });
      setTimeout(vai, 150);
    }
    /* Assim que o cursor entra na busca, mede a lista e lê os textos, aos poucos: a primeira letra já encontra tudo pronto */
    function medir(p) { var l = listaDe(p); return (p._ynMedida = { altura: l.offsetHeight, barra: l.scrollHeight > l.clientHeight }); }
    function aquecer(p) {
      var ls = linhasDe(p), i = 0;
      depoisDoQuadro(function () { if (!p._ynBusca) medir(p); });
      depoisDoQuadro(function fatia() { for (var n = 0; i < ls.length && n < 200; i++, n++) textoDa(ls[i]); if (i < ls.length) setTimeout(fatia, 0); });
    }
    function livres(p) { return linhasDe(p).filter(function (r) { return !r.some && !r.c.disabled; }); }
    function parar(p, c) {
      if (p._ynPara && p._ynPara !== c) p._ynPara.tabIndex = -1;
      p._ynPara = c;
      if (c) c.tabIndex = 0;
    }
    function garantirParada(p) {
      var ls = livres(p);
      if (!ls.some(function (r) { return r.c === p._ynPara && r.n < p._ynAte; })) parar(p, ls.length ? ls[0].c : null);
    }

    /* A tela desenha as primeiras 200 linhas achadas, e mais conforme a pessoa rola ou anda com as setas. Quem conta, marca e busca
       continua vendo todas. Com 2.000 itens num celular lento, a letra custa o mesmo que com 200 */
    var PASSO = 200;
    /* Mostra e esconde só o que mudou, e em duas vezes: na hora, o que dá para ver; o resto, na primeira pausa de quem digita */
    function desenhar(p, inteiro) {
      var tudo = p._ynTudo, l = listaDe(p), i = 0, n = 0, vez = p._ynVez = (p._ynVez || 0) + 1, faltam = Math.max(0, p._ynAchou - p._ynAte);
      function fatia(vistos, escritas) {
        for (var x, some; i < tudo.length && n < vistos && escritas > 0; i++) {
          x = tudo[i];
          some = x.some || n >= p._ynAte;
          if (some !== x.fora) { x.fora = some; x.e.toggleAttribute("data-yn-off", some); escritas--; }
          if (x.c && !some) n++;
        }
        p._ynFalta = i < tudo.length;
        global.requestAnimationFrame(function () { esmaecer(l); });
        return p._ynFalta;
      }
      function resto() { if (vez === p._ynVez && fatia(Infinity, 100)) setTimeout(resto, 0); } /* outra letra já começou de novo: este para */
      if (p._ynFaltam !== faltam) { p._ynFaltam = faltam; l.style.paddingBlockEnd = faltam ? "calc(var(--space-1) + " + faltam + " * var(--control-md))" : ""; } /* a barra de rolar já nasce do tamanho certo */
      if (fatia(inteiro ? Infinity : cabem(p), Infinity)) setTimeout(resto, 180);
    }
    /* Quantas linhas cabem na lista, com folga. 28px é a menor que existe */
    function cabem(p) { return Math.max(24, p._ynMedida ? Math.ceil(p._ynMedida.altura / 28) + 1 : 0); }
    function desenharAte(p, n) {
      if (n > p._ynAte) { p._ynAte = n + PASSO; if (!p._ynBusca) p._ynAteCheio = p._ynAte; desenhar(p, true); }
      else if (p._ynFalta && n > cabem(p)) desenhar(p, true);
    }
    /* Chegando ao fim do que está desenhado (o resto da altura é vão), desenha mais */
    function rolou(p, l) {
      var topo = p._ynRolou = l.scrollTop, sobra;
      if (p._ynFalta && topo) desenhar(p, true);
      if (p._ynFaltam) {
        sobra = topo + 2 * l.clientHeight - l.scrollHeight + parseFloat(global.getComputedStyle(l).paddingBottom);
        if (sobra > 0) desenharAte(p, p._ynAte + Math.ceil(sobra / 28));
      }
      esmaecer(l);
    }

    /* "capital" traz as lojas do grupo Capital, e "Marcar as 3 achadas" marca o grupo */
    function filtrar(p) {
      var b = buscaDe(p), q = simples(b && b.value), termos = q ? q.split(" ") : [], l = listaDe(p), n = nomes(p), antes = p._ynBusca || "", achou = 0, proxima = null, ls = linhasDe(p), m;
      if (q && !antes) p._ynRolagem = p._ynRolou || 0;
      if (q && q !== antes && p._ynRolou) l.scrollTop = p._ynRolou = 0; /* antes de esconder: mexer na rolagem depois obrigaria a medir a lista inteira de novo */
      if (q && !antes) { /* a lista fica do tamanho que estava, com a barra de rolar no lugar: nada pula enquanto a pessoa digita */
        m = p._ynMedida && p._ynMedida.altura ? p._ynMedida : medir(p);
        l.style.flexBasis = m.altura + "px";
        if (m.barra) l.style.overflowY = "scroll";
      }
      p._ynTudo.forEach(function (x) { if (!x.c) x.some = !!q; }); /* o nome do grupo aparece se alguém dele aparece */
      ls.forEach(function (r) {
        r.some = !termos.every(function (t) { return textoDa(r).indexOf(t) >= 0; });
        if (r.some) return;
        r.n = achou++;
        if (r.g) r.g.some = false;
        if (q && !proxima && !r.c.disabled) proxima = r;
      });
      p._ynAchou = achou;
      if (q !== antes || !p._ynAte) p._ynAte = q ? PASSO : p._ynAteCheio || PASSO;
      desenhar(p, !q && antes && p._ynRolagem > 0);
      if (p._ynProxima !== proxima) {
        if (p._ynProxima) p._ynProxima.e.removeAttribute("data-yn-next");
        if (proxima) proxima.e.setAttribute("data-yn-next", ""); /* a que o Enter marca */
        p._ynProxima = proxima;
      }
      if (q && !achou) l.setAttribute("data-none", n.nenhum + n.um + " com \u201c" + b.value.trim().slice(0, 40) + "\u201d"); else l.removeAttribute("data-none");
      if (!q && antes) { l.style.flexBasis = l.style.overflowY = ""; if (p._ynRolagem || p._ynRolou) l.scrollTop = p._ynRolou = p._ynRolagem; }
      p._ynBusca = q;
      garantirParada(p);
      return achou;
    }

    /* Tem mais embaixo? A última linha some aos poucos em vez de ser cortada pelo risco */
    function esmaecer(l) { l.toggleAttribute("data-more", l.scrollHeight - l.clientHeight - l.scrollTop > 4); }

    function apurar(p) {
      var o = { marcadas: 0, fixas: 0, total: 0, vista: 0, vistaMarcadas: 0 };
      linhasDe(p).forEach(function (r) {
        var sim = r.c.checked, fixa = r.c.disabled;
        o.total++;
        if (sim) { o.marcadas++; if (fixa) o.fixas++; }
        if (!r.some && !fixa) { o.vista++; if (sim) o.vistaMarcadas++; }
      });
      o.conta = o.marcadas + "/" + o.fixas + "/" + o.total + "/" + o.vista + "/" + o.vistaMarcadas;
      return o;
    }
    /* Troca as letras sem trocar o nó, como o React faz: quem vigia a página não acorda por causa da conta */
    function por(e, texto) {
      if (!e || e.textContent === texto) return;
      if (e.childNodes.length === 1 && e.firstChild.nodeType === 3) e.firstChild.nodeValue = texto; else e.textContent = texto;
    }

    /* Escreve a conta, o "Marcar as 3 achadas" e o que acontece com nenhuma marcada */
    function contar(p, mexeu) {
      var o = apurar(p), n = nomes(p), x = partes(p), g = x.geral, limpar = x.limpar, as = n.g + "s ", todas = o.vistaMarcadas === o.vista;
      p._ynConta = o.conta;
      por(x.conta, !o.marcadas ? atributo(p, "data-empty") || n.nenhum + n.um + " marcad" + n.g :
        o.marcadas === o.total && o.total > 1 ? "Tod" + as + as + numero(o.total) + " " + n.varios :
        numero(o.marcadas) + " de " + numero(o.total) + " " + (o.total === 1 ? n.um : n.varios));
      if (g) {
        g.toggleAttribute("data-idle", !o.vista); /* nada achado: some, e o lugar dele fica */
        if (o.vista) por(g, (todas ? "Desmarcar " : "Marcar ") + (!p._ynBusca ? "tod" + n.g + "s" : o.vista === 1 ? n.g + " achad" + n.g : as + numero(o.vista) + " achad" + n.g + "s"));
      }
      p._ynSoltas = o.marcadas - o.fixas;
      if (limpar) { if (pecasDe(limpar).some(function (x) { return x._ynSoltas; })) limpar.removeAttribute("aria-disabled"); else limpar.setAttribute("aria-disabled", "true"); } /* apaga em vez de sumir: o foco não se perde */
      if (!p._ynRascunho) porTotal(p, o.marcadas); /* fora do rascunho, o número do botão acompanha: "Limpar filtros", resposta do servidor */
      if (!mexeu && !p._ynDeve) return;
      p._ynDeve = false;
      p.dispatchEvent(new CustomEvent("yn-pick", { bubbles: true, detail: detalhe(p, o) }));
    }
    function detalhe(p, o) {
      return { total: (o || apurar(p)).marcadas, valores: linhasDe(p).filter(function (r) { return r.c.checked; }).map(function (r) { return r.c.value; }) };
    }
    /* O número no botão que abre o menu: <span class="yn-count" data-yn-pick-count></span> */
    function porTotal(p, n) { var casa = perto(p, "details.yn-menu"), e = casa && casa.querySelector("[data-yn-pick-count]"); por(e, n ? numero(n) : ""); }

    /* Mudou por fora (limpou os filtros, chegou do servidor): a conta acompanha no quadro seguinte a qualquer clique ou tecla */
    function conferirDepois() {
      if (conferindo) return;
      conferindo = true;
      global.requestAnimationFrame(function () {
        conferindo = false;
        cada(PICK, function (p) { if (p._ynConta !== undefined && p._ynConta !== apurar(p).conta) contar(p); });
      });
    }

    /* Marca com click(), para o React ficar sabendo. Muitas de uma vez: oferece ao sistema marcar com um desenho só. Se ele não
       quis, marca em fatias de 12 ms: com 2.000, a tela responde na hora e a conta vai subindo. O que falta termina antes de
       enviar, de aplicar e de qualquer clique ou tecla fora da peça: ninguém lê a lista pela metade */
    var lotes = [], avisou = false;
    function terminar(ev) {
      if (emLote || !lotes.length) return;
      var sempre = !ev || ev.type === "submit", aqui = !sempre && perto(ev.target, PICK);
      lotes.slice().forEach(function (l) { if (sempre || (aqui !== l.p && l.falta() < 1000)) l.fatia(Infinity); });
    }
    function marcar(p, caixas, sim, noLugar) {
      if (noLugar) lotes = lotes.filter(function (l) { return l.p !== p; }); else terminar(); /* Limpar no meio do "Marcar todas": não precisa acabar de marcar */
      caixas = caixas.filter(function (c) { return c.checked !== sim; });
      if (!caixas.length) { contar(p, true); return; }
      if (caixas.length > 1 && !p.dispatchEvent(new CustomEvent("yn-pick-many", { bubbles: true, cancelable: true, detail: { marcar: sim, caixas: caixas } }))) {
        p._ynDeve = true;
        /* O sistema pode demorar a desenhar (startTransition, lista grande) */
        [0, 60, 250, 800, 2000].forEach(function (ms) { setTimeout(function () { if (p._ynConta !== apurar(p).conta) contar(p); if (ms === 2000) p._ynDeve = false; }, ms); });
        return;
      }
      var i = 0, gasto = 0, lote = { p: p, falta: function () { return gasto / i * (caixas.length - i); }, fatia: fatia };
      function fatia(prazo) {
        var agora = Date.now(), fim = agora + prazo;
        emLote = true;
        do { if (caixas[i].checked !== sim) caixas[i].click(); } while (++i < caixas.length && Date.now() < fim);
        emLote = false;
        gasto += Date.now() - agora;
        if (i >= caixas.length) lotes = lotes.filter(function (l) { return l !== lote; });
        contar(p, i >= caixas.length);
        if (gasto > 400 && lote.falta() > 1000 && !avisou && global.console) {
          avisou = true;
          console.warn("[YNPecas] marcar " + caixas.length + " de uma vez está redesenhando a tela a cada caixa. Ouça yn-pick-many e marque todas num setState só.", p);
        }
      }
      function resto() { if (lotes.indexOf(lote) >= 0) { fatia(12); setTimeout(resto, 0); } }
      lotes.push(lote);
      fatia(12);
      if (i < caixas.length) depoisDoQuadro(resto);
    }

    /* Com Aplicar, o que se marca é rascunho: fechar sem aplicar volta ao que era. O retrato sai antes do primeiro clique */
    function fotografar(p) {
      if (p._ynRascunho || p._ynConta === undefined || !partes(p).aplicar) return;
      p._ynRascunho = true;
      linhasDe(p).forEach(function (r) { r.c._ynEra = r.c.checked; });
    }
    function retratar(ev) {
      var casa = !perto(ev.target, PICK) && perto(ev.target, "dialog, details.yn-menu");
      if (casa && !casa.open) return; /* passou pelo botão do menu fechado: ainda não começou */
      pecasDe(ev.target).forEach(fotografar);
    }
    function fechou(p) {
      if (p._ynRascunho) {
        p._ynRascunho = false;
        [false, true].forEach(function (sim) {
          var volta = linhasDe(p).filter(function (r) { return r.c._ynEra === sim && r.c.checked !== sim; }).map(function (r) { return r.c; });
          if (volta.length) marcar(p, volta, sim);
        });
        terminar();
      }
      limparBusca(p);
      contar(p);
    }
    function comMouse() { return global.matchMedia("(hover: hover) and (pointer: fine)").matches; }
    function limparBusca(p) { var b = buscaDe(p); if (b && b.value) escrever(b, ""); }

    function clicou(ev) {
      var alvo = ev.target, p, b, ls, i, j;
      if (emLote || !alvo.matches) return;
      if ((b = perto(alvo, "[data-yn-pick-none]"))) {
        pecasDe(b).forEach(function (p) { marcar(p, linhasDe(p).filter(function (r) { return !r.c.disabled; }).map(function (r) { return r.c; }), false, true); }); /* a que a busca escondeu também */
        return;
      }
      if ((b = perto(alvo, "[data-yn-pick-apply]"))) {
        ls = pecasDe(b);
        if (!ls.length) return;
        terminar();
        ls.forEach(function (p) { p._ynRascunho = false; });
        ls.forEach(function (p) {
          porTotal(p, apurar(p).marcadas);
          p.dispatchEvent(new CustomEvent("yn-pick-apply", { bubbles: true, detail: detalhe(p) }));
        });
        b = perto(b, "dialog[open]"); /* o menu quem fecha é o movimento.js */
        if (b) { b._ynMexeu = false; b.close(); }
        return;
      }
      p = perto(alvo, PICK);
      if (!p) return;
      if (perto(alvo, "[data-yn-pick-all]")) {
        ls = livres(p).map(function (r) { return r.c; });
        marcar(p, ls, !ls.every(function (c) { return c.checked; }), true);
      } else if (alvo.matches(CAIXA) && perto(alvo, ".yn-pick__list")) {
        ls = (ev.shiftKey || comShift || espacoComShift) && p._ynUltima ? livres(p).map(function (r) { return r.c; }) : [];
        i = ls.indexOf(p._ynUltima);
        j = ls.indexOf(alvo);
        espacoComShift = false;
        p._ynUltima = alvo;
        marcar(p, i < 0 || j < 0 ? [] : ls.slice(Math.min(i, j), Math.max(i, j) + 1).filter(function (c) { return c !== alvo; }), alvo.checked);
      }
    }

    /* Shift vale na linha inteira, e o Firefox ignora o rótulo clicado com tecla: quem clica na caixa é o script */
    function shiftNaLinha(ev) {
      var r = ev.shiftKey && perto(ev.target, ".yn-pick__list label");
      if (!r || !r.control || !perto(r, PICK)) return;
      if (ev.type === "mousedown") { ev.preventDefault(); return; } /* não pinta o texto da lista */
      if (ev.target === r.control) return;
      ev.preventDefault();
      comShift = true;
      r.control.click();
      comShift = false;
      r.control.focus({ preventScroll: true });
    }

    function ir(p, r) {
      if (!r) return;
      desenharAte(p, r.n + 1); /* o foco não entra no que ainda não foi desenhado */
      r.c.focus({ preventScroll: true });
      r.e.scrollIntoView({ block: "nearest" }); /* sem centralizar: a lista anda uma linha, não meia tela */
    }

    /* Na captura, antes do menu e dos atalhos da página: aqui as setas andam na lista, e a letra vai para a busca */
    function teclou(ev) {
      var p = perto(ev.target, PICK), k = ev.key, b = p && buscaDe(p), aplicar, ls, i, passo, mod = ev.ctrlKey || ev.metaKey, naBusca = ev.target === b;
      if (!p || !k || ev.defaultPrevented || ev.isComposing || ev.altKey || !(naBusca || ev.target.matches(CAIXA))) return;
      function engolir() { ev.preventDefault(); ev.stopPropagation(); }
      if (k === "Escape") { if (b && b.value) { engolir(); limparBusca(p); b.focus(); } return; } /* um Esc, uma coisa: primeiro a busca, depois o menu */
      if (k === "Enter") {
        aplicar = mod && partes(p).aplicar;
        ev.preventDefault(); /* Enter aqui não envia o formulário */
        if (aplicar) aplicar.click();
        else if (!naBusca) ev.target.click();
        else if (!comMouse()) b.blur(); /* no teclado do celular, Enter é "pronto": fecha o teclado e mostra o que achou */
        else if (p._ynProxima) {
          p._ynProxima.c.click();
          falar(letras(p._ynProxima, ".yn-avatar, .yn-pick__meta").replace(/\s+/g, " ").trim() + (p._ynProxima.c.checked ? ": marcad" : ": desmarcad") + nomes(p).g, p);
          b.select(); /* a próxima palavra entra no lugar desta */
        }
        return;
      }
      if (naBusca) {
        if (k === "ArrowDown") { engolir(); ir(p, livres(p)[0]); }
        else if (/^(ArrowUp|Home|End)$/.test(k)) ev.stopPropagation(); /* ali a tecla é do texto, não do menu */
        return;
      }
      ls = livres(p);
      for (i = ls.length - 1; i >= 0 && ls[i].c !== ev.target; ) i--;
      passo = Math.max(1, Math.floor(listaDe(p).clientHeight / (ls[0] ? ls[0].e.offsetHeight || 36 : 36)) - 1);
      if (k === "ArrowDown") { engolir(); ir(p, ls[i + 1]); }
      else if (k === "ArrowUp") { engolir(); if (i > 0) ir(p, ls[i - 1]); else if (b) b.focus(); }
      else if (k === "Home") { engolir(); ir(p, ls[0]); }
      else if (k === "End") { engolir(); ir(p, ls[ls.length - 1]); }
      else if (k === "PageDown" || k === "PageUp") { engolir(); ir(p, ls[Math.max(0, Math.min(ls.length - 1, i + (k === "PageDown" ? passo : -passo)))]); }
      else if (k === " ") espacoComShift = ev.shiftKey;
      else if (mod && k.toLowerCase() === "a") { engolir(); marcar(p, ls.map(function (r) { return r.c; }), true, true); }
      else if (b && !mod && (k.length === 1 || k === "Backspace")) { ev.stopPropagation(); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
    }

    function buscou(ev) {
      var b = ev.target, p = b.type === "search" && perto(b, PICK), d;
      if (!p || p._ynConta === undefined || buscaDe(p) !== b) return;
      d = perto(p, "dialog[data-yn-guard]");
      if (d && ev.type === "input") p._ynLimpa = !d._ynMexeu;
      var achou = filtrar(p), n = nomes(p);
      contar(p);
      clearTimeout(p._ynFala);
      if (p._ynBusca) p._ynFala = setTimeout(function () { falar(achou ? numero(achou) + " achad" + n.g + (achou > 1 ? "s" : "") : n.nenhum + n.um + " achad" + n.g, p); }, 700);
    }

    /* O menu abriu ou fechou. Abriu: o cursor vai para a busca. No dedo não: o teclado cobriria a lista antes de a pessoa ver */
    function abriuOuFechou(ev) {
      var t = ev.target, p, b;
      if (!t.matches) return;
      if (t.matches("details.yn-menu")) p = t.querySelector(PICK); else if (t.matches(PICK) && ev.newState === "open") p = t;
      if (!p || p._ynConta === undefined || (p !== t && perto(p, "details.yn-menu") !== t)) return;
      if (p !== t && !t.open) { fechou(p); return; }
      fotografar(p);
      esmaecer(listaDe(p));
      b = buscaDe(p) || p._ynPara;
      if (b && b !== doc.activeElement && (p.contains(doc.activeElement) || comMouse())) b.focus({ preventScroll: true });
    }

    /* O menu nunca é mais alto que o espaço que tem: quem encolhe é a lista, e o Aplicar fica sempre à vista */
    function caber(ev) {
      var p = ev.target, s = ev.newState === "open" && p.matches && p.matches(PICK) && perto(p, "details.yn-menu"), r, alt;
      if (!s) return;
      r = s.querySelector("summary").getBoundingClientRect();
      alt = doc.documentElement.clientHeight;
      /* Celular deitado, com o botão no meio: sobrava uma linha só, e parecia que só havia uma opção. Com 240px cabem três, mesmo cobrindo o botão */
      p.style.maxHeight = global.matchMedia("(max-width: 768px)").matches ? "" : Math.floor(Math.max(r.top - 12, alt - r.bottom - 12, Math.min(240, alt - 16))) + "px";
    }

    var pickLigado = false;
    function ligarPick() {
      if (pickLigado) return;
      pickLigado = true;
      ["pointerdown", "keydown", "click", "submit"].forEach(function (t) { doc.addEventListener(t, terminar, true); });
      doc.addEventListener("click", conferirDepois, true);
      doc.addEventListener("change", conferirDepois, true);
      doc.addEventListener("click", clicou);
      doc.addEventListener("click", shiftNaLinha, true);
      doc.addEventListener("mousedown", shiftNaLinha, true);
      doc.addEventListener("keydown", teclou, true);
      doc.addEventListener("input", buscou, true);
      doc.addEventListener("scroll", function (ev) { var l = ev.target; if (l.matches && l.matches(PICK + " .yn-pick__list")) rolou(perto(l, PICK), l); }, { capture: true, passive: true });
      global.addEventListener("resize", function () { cada(PICK, function (p) { p._ynMedida = null; esmaecer(listaDe(p)); }); });
      /* Escrever na busca não é mexer na janela: sem isto, fechar perguntaria se é para descartar */
      doc.addEventListener("input", function (ev) { var p = perto(ev.target, PICK); if (p && p._ynLimpa && ev.target.type === "search") perto(p, "dialog[data-yn-guard]")._ynMexeu = false; });
      ["pointerdown", "keydown", "focusin"].forEach(function (t) { doc.addEventListener(t, retratar, true); });
      doc.addEventListener("focusin", function (ev) {
        var p = perto(ev.target, PICK);
        if (!p || p._ynConta === undefined) return;
        if (ev.target.matches(CAIXA)) { if (perto(ev.target, ".yn-pick__list")) parar(p, ev.target); } else if (ev.target === buscaDe(p)) aquecer(p);
      });
      doc.addEventListener("toggle", abriuOuFechou, true);
      doc.addEventListener("beforetoggle", caber, true);
      doc.addEventListener("close", function (ev) {
        var t = ev.target;
        if (t.querySelectorAll) [].forEach.call(t.querySelectorAll(PICK), function (p) { if (p._ynConta !== undefined) { fechou(p); t._ynMexeu = false; } }); /* voltar ao que era passa por clique, e não é a pessoa mexer: a próxima vez que abrir não pergunta nada */
      }, true);
      doc.addEventListener("reset", function () { setTimeout(conferirDepois, 0); }, true);
      global.addEventListener("pageshow", conferirDepois);
      if (global.MutationObserver) vigia = new MutationObserver(function (m) {
        var ps = [];
        m.forEach(function (x) {
          var t = x.target.nodeType === 1 ? x.target : x.target.parentNode, p = perto(t, PICK);
          if (p && x.type === "childList") p._ynPartes = null;
          if (p && ps.indexOf(p) < 0 && (t === p || perto(t, ".yn-pick__list"))) ps.push(p); /* o que o próprio script escreve fica fora da lista */
        });
        ps.forEach(recomecar);
      });
    }

    /* A lista mudou (chegou mais, o React trocou): lê de novo */
    function recomecar(p) { p._ynLinhas = p._ynMedida = null; filtrar(p); contar(p); }

    aoSurgir(PICK, function (p) {
      quandoAssentar(p, function () {
        var b = buscaDe(p);
        ligarPick();
        if (b) { if (!b.hasAttribute("autocomplete")) b.setAttribute("autocomplete", "off"); if (!b.hasAttribute("enterkeyhint")) b.setAttribute("enterkeyhint", "search"); }
        [partes(p).limpar, partes(p).geral].forEach(function (x) { if (x && perto(x, ".yn-menu__list")) x.setAttribute("data-yn-keep-open", ""); }); /* só o Aplicar fecha o menu */
        if (p.matches(".yn-menu__list") && !p.hasAttribute("role")) { p.setAttribute("role", "group"); if (!p.hasAttribute("aria-label")) p.setAttribute("aria-label", atributo(p, "data-title") || nomes(p).varios); }
        filtrar(p);
        contar(p);
        if (vigia) vigia.observe(p, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["disabled", "data-yn-picked", "data-yn-pick", "data-empty", "data-search"] });
      });
    });

    /* Marcou por código, sem clique nenhum: YNPecas.recontar(peca), ou sem nada para todas da página */
    P.recontar = function (p) { if (p) { if (p._ynConta !== undefined) recomecar(p); } else cada(PICK, P.recontar); };
  })();

  function comecar() {
    ligado = true;
    olhar();
    if (global.MutationObserver) new MutationObserver(function (m) {
      if (m.some(function (x) { return x.attributeName || [].some.call(x.addedNodes, function (n) { return n.nodeType === 1; }); })) olhar();
    }).observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: atributos });
  }
  if (!doc) return; /* no servidor só valem as contas */
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", comecar); else comecar();
})(typeof window !== "undefined" ? window : globalThis);
