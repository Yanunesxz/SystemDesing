/*
 * SystemDesing — a escolha da cor v0.10.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * EXTRA: só entra no projeto em que o dono quer que cada pessoa escolha a cor do sistema. O resto não carrega este arquivo.
 * Fica em Configurações da conta > Aparência. Precisa do ui/movimento.js, que aplica e guarda a escolha.
 *
 *   <div class="yn-color">
 *     <div class="yn-swatches" role="radiogroup" aria-label="Cor do sistema">...as prontas (data-yn-pref="cor")...</div>
 *     <div class="yn-palette" data-yn-palette></div>       a cartela: 19 cores em 9 tons, é só clicar
 *     <div class="yn-wheel" data-yn-wheel></div>           a roda: branco no meio, a cor cheia na borda, é só arrastar
 *     <input class="yn-tone" type="range" data-yn-tone>    a régua: leva a cor para o escuro, até o preto
 *     <p class="yn-color__now"><strong data-yn-color-name></strong><input class="yn-input" data-yn-color-code></p>
 *   </div>
 *
 * A cor é uma só e vale igual no claro e no escuro: a que a pessoa vê na escolha é a do botão, com a letra em branco ou preto, o
 * que ler melhor (4,5:1 ou mais em qualquer ponto). As partes andam juntas, e cada uma pode ficar de fora. Status não muda.
 * Teclado: Tab chega em cada peça e as setas andam. Celular: na cartela, de lado escolhe e para cima ou para baixo rola a página.
 *
 * Para outra coisa que não a cor da pessoa (a cor de um cliente, uma etiqueta): data-yn-wheel="etiqueta", ouça "yn-color"
 * (ev.detail.color e ev.detail.on, a cor do texto) e chame ev.preventDefault(). YNCor.por(peca, "#D7263D") mostra uma cor.
 */
(function (global) {
  "use strict";
  if (global.YNCor) return;
  var doc = global.document, BRANCO = [255, 255, 255], PRETO = [0, 0, 0];

  function numeros(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function hexa(c) { return "#" + c.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  function mistura(a, b, q) { return a.map(function (v, i) { return v + (b[i] - v) * q; }); }
  function luz(c) { return c.reduce(function (s, v, i) { v /= 255; return s + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }, 0); }
  function texto(cor) { return luz(numeros(cor)) < 0.182 ? "#ffffff" : "#000000"; } /* 4,5:1 ou mais com qualquer cor */

  /* ---------- A cartela ---------- */
  /* As 19 cores e os 9 tons do Material Design (Google, licença Apache 2.0), do mais claro ao mais escuro */
  var CORES = "Vermelho,Rosa,Roxo,Violeta,Anil,Azul,Azul-claro,Ciano,Verde-água,Verde,Verde-claro,Limão,Amarelo,Âmbar,Laranja,Telha,Marrom,Cinza,Cinza-azulado".split(",");
  var TONS = [
    "ffcdd2 f8bbd0 e1bee7 d1c4e9 c5cae9 bbdefb b3e5fc b2ebf2 b2dfdb c8e6c9 dcedc8 f0f4c3 fff9c4 ffecb3 ffe0b2 ffccbc d7ccc8 f5f5f5 cfd8dc",
    "ef9a9a f48fb1 ce93d8 b39ddb 9fa8da 90caf9 81d4fa 80deea 80cbc4 a5d6a7 c5e1a5 e6ee9c fff59d ffe082 ffcc80 ffab91 bcaaa4 eeeeee b0bec5",
    "e57373 f06292 ba68c8 9575cd 7986cb 64b5f6 4fc3f7 4dd0e1 4db6ac 81c784 aed581 dce775 fff176 ffd54f ffb74d ff8a65 a1887f e0e0e0 90a4ae",
    "ef5350 ec407a ab47bc 7e57c2 5c6bc0 42a5f5 29b6f6 26c6da 26a69a 66bb6a 9ccc65 d4e157 ffee58 ffca28 ffa726 ff7043 8d6e63 bdbdbd 78909c",
    "f44336 e91e63 9c27b0 673ab7 3f51b5 2196f3 03a9f4 00bcd4 009688 4caf50 8bc34a cddc39 ffeb3b ffc107 ff9800 ff5722 795548 9e9e9e 607d8b",
    "e53935 d81b60 8e24aa 5e35b1 3949ab 1e88e5 039be5 00acc1 00897b 43a047 7cb342 c0ca33 fdd835 ffb300 fb8c00 f4511e 6d4c41 757575 546e7a",
    "d32f2f c2185b 7b1fa2 512da8 303f9f 1976d2 0288d1 0097a7 00796b 388e3c 689f38 afb42b fbc02d ffa000 f57c00 e64a19 5d4037 616161 455a64",
    "c62828 ad1457 6a1b9a 4527a0 283593 1565c0 0277bd 00838f 00695c 2e7d32 558b2f 9e9d24 f9a825 ff8f00 ef6c00 d84315 4e342e 424242 37474f",
    "b71c1c 880e4f 4a148c 311b92 1a237e 0d47a1 01579b 006064 004d40 1b5e20 33691e 827717 f57f17 ff6f00 e65100 bf360c 3e2723 212121 263238"
  ].map(function (l) { return l.split(" "); });

  function vizinho(cor) { /* a casa da cartela que é essa cor, ou a mais parecida */
    var a = numeros(cor), melhor = { erro: 1e9, c: 0, l: 0 };
    TONS.forEach(function (linha, l) {
      linha.forEach(function (h, c) {
        var erro = numeros("#" + h).reduce(function (s, v, i) { return s + (v - a[i]) * (v - a[i]); }, 0);
        if (erro < melhor.erro) melhor = { erro: erro, c: c, l: l };
      });
    });
    return melhor;
  }

  /* ---------- A roda e a régua ---------- */
  /* O ângulo é a cor, a distância do meio é a força (branco no centro, cor cheia na borda) e a régua leva
     essa cor até o preto. Igual no claro e no escuro. A cor cheia, de 15 em 15 graus a partir do vermelho: viva, sem ser neon */
  var BORDA = "E02A33 DA541C D97620 E09426 E3AF2B D8C12D B6C42C 80BC27 28B93F 28B47A 28B296 28B1AA 27A9B6 249FBE 2193C8 1D83D9 2958E1 5C50E4 7F48DE 9E44D4 BE45C7 CD39A8 D72E85 DE2760".split(" ").map(function (h) { return numeros("#" + h); });
  var NOMES = "Vermelho,Laranja,Laranja,Âmbar,Amarelo,Amarelo,Limão,Verde-limão,Verde,Verde,Verde-água,Verde-água,Turquesa,Ciano,Azul-claro,Azul,Azul,Anil,Violeta,Roxo,Magenta,Pink,Rosa,Carmim".split(",");
  var ESCUROS = "Vinho,Marrom,Marrom,Caramelo,Mostarda,Oliva,Oliva,Verde-musgo,Verde-escuro,Verde-escuro,Verde-petróleo,Verde-petróleo,Petróleo,Petróleo,Azul-petróleo,Marinho,Marinho,Anil-escuro,Roxo-escuro,Roxo-escuro,Ameixa,Ameixa,Vinho,Vinho".split(",");

  function cheia(ang) { var i = Math.floor(ang / 15) % 24; return mistura(BORDA[i], BORDA[(i + 1) % 24], ang % 15 / 15); }
  function abre(f) { return f < 0.45 ? f * 0.58 / 0.45 : 0.58 + (f - 0.45) * 0.42 / 0.55; } /* a mesma curva do degradê no CSS */
  function fecha(q) { return q < 0.58 ? q * 0.45 / 0.58 : 0.45 + (q - 0.58) * 0.55 / 0.42; }
  function naRoda(e) { return mistura(BRANCO, cheia(e.ang), abre(e.forca)); }
  function pintar(e) { return hexa(mistura(naRoda(e), PRETO, e.tom)); }

  function nomear(e) {
    var s = abre(e.forca), t = e.tom, i = Math.round(e.ang / 15) % 24;
    if (t > 0.92) return "Preto";
    if (s < 0.08) return t < 0.06 ? "Branco" : t < 0.35 ? "Cinza-claro" : t < 0.62 ? "Cinza" : "Grafite";
    if (t < 0.3) return NOMES[i] + (s < 0.5 ? " suave" : t < 0.12 ? "" : " fechado");
    return ESCUROS[i] + (t > 0.62 ? " profundo" : "");
  }

  /* De uma cor para o lugar dela: a direção que mais se parece, quanto dela tem e quanto escureceu */
  function lugar(cor) {
    var c = numeros(cor), melhor = { erro: 1e9, ang: 0, forca: 0, tom: 0 }, soma = c[0] + c[1] + c[2];
    for (var ang = 0; ang < 360; ang += 3) {
      var p = cheia(ang).map(function (v) { return 255 - v; }), sp = p[0] + p[1] + p[2], spp = 0, scp = 0, scq = 0, sqq = 0, erro = 0;
      p.forEach(function (v, i) { spp += v * v; scp += c[i] * v; scq += c[i] * (255 - v); sqq += (255 - v) * (255 - v); });
      var y = (sp * soma / 3 - scp) / (spp - sp * sp / 3), x = (soma + sp * y) / 765; /* cor = 255 x - falta y, no ponto que menos erra */
      if (y < 0) { y = 0; x = soma / 765; }
      if (x > 1) { x = 1; y = Math.max(0, Math.min(1, (sp * 255 - scp) / spp)); }
      if (y > x) y = x = Math.min(1, scq / sqq);
      p.forEach(function (v, i) { var d = 255 * x - v * y - c[i]; erro += d * d; });
      if (erro < melhor.erro) melhor = { erro: erro, ang: ang, forca: x ? fecha(y / x) : 0, tom: 1 - x };
    }
    return melhor;
  }

  /* ---------- As partes, juntas ---------- */
  var PARTES = "[data-yn-palette], [data-yn-wheel], [data-yn-tone]";
  function grupoDe(e) { return e.closest(".yn-color") || e.parentNode; }
  function acha(g, s) { return g.querySelector(s); }
  /* No React, <div data-yn-wheel> vira data-yn-wheel="true": também é a cor da pessoa */
  function daPessoa(g) { return [].every.call(g.querySelectorAll(PARTES), function (p) { return ["palette", "wheel", "tone"].every(function (n) { return /^(true)?$/.test(p.getAttribute("data-yn-" + n) || ""); }); }); }

  /* e = { ang, forca, tom, cor, nome, casa: [coluna, linha] da cartela, ou nada }. No arrasto só anda o que se vê: escrever nos
     campos e no código faz o navegador encaixar a página inteira de novo, e isso espera a mão parar (acertar) */
  function desenhar(g, e) {
    var cartela = acha(g, "[data-yn-palette]"), roda = acha(g, "[data-yn-wheel]"), regua = acha(g, "[data-yn-tone]"), nome = acha(g, "[data-yn-color-name]"), agora = acha(g, ".yn-color__now");
    g._yn = e;
    [cartela, roda, regua].forEach(function (p) { if (p) p.style.setProperty("--yn-pick", e.cor); }); /* em cada peça, e não no bloco: no bloco, as prontas todas se recalculam a cada passo */
    if (agora) agora.style.setProperty("--yn-pick", e.neutra ? "linear-gradient(135deg, #000 48.5%, #fff 51.5%)" : e.cor);
    if (cartela) {
      if (e.casa) cartela._ynCasa = e.casa;
      cartela.style.setProperty("--yn-x", cartela._ynCasa[0]);
      cartela.style.setProperty("--yn-y", cartela._ynCasa[1]);
      cartela.toggleAttribute("data-yn-none", !e.casa); /* a cor de agora não está na cartela: nada marcado */
    }
    if (roda) {
      var rad = e.ang * Math.PI / 180;
      roda.style.setProperty("--yn-x", (Math.sin(rad) * e.forca).toFixed(4));
      roda.style.setProperty("--yn-y", (-Math.cos(rad) * e.forca).toFixed(4));
    }
    if (regua) regua.style.setProperty("--yn-tones", hexa(naRoda(e)));
    if (nome && nome.textContent !== e.nome) nome.textContent = e.nome;
    if (!g._ynMao) acertar(g);
  }

  function valor(campo, v, fala) { if (campo.value !== String(v)) campo.value = v; campo.setAttribute("aria-valuetext", fala); }
  function acertar(g) {
    var e = g._yn, cartela = acha(g, "[data-yn-palette]"), roda = acha(g, "[data-yn-wheel]"), regua = acha(g, "[data-yn-tone]"), codigo = acha(g, "[data-yn-color-code]");
    if (cartela) {
      var c = cartela._ynCasa[0], l = cartela._ynCasa[1];
      valor(cartela._ynCampos[0], c, e.casa ? CORES[c] + ", tom " + (l + 1) + " de 9" : "Nenhuma da cartela");
      valor(cartela._ynCampos[1], l, e.casa ? "Tom " + (l + 1) + " de 9, " + CORES[c] : "Nenhuma da cartela");
    }
    if (roda) {
      valor(roda._ynCampos[0], Math.round(e.ang) % 360, e.nome);
      valor(roda._ynCampos[1], Math.round(e.forca * 100), Math.round(e.forca * 100) + "%");
    }
    if (regua) { var v = Math.round(e.tom * 100); valor(regua, v, v ? v + "% mais escura" : "Cor cheia"); }
    if (codigo) {
      var c6 = e.neutra ? "" : e.cor.toUpperCase();
      if (codigo.tagName !== "INPUT") codigo.textContent = c6;
      else if (doc.activeElement !== codigo) { if (codigo.value !== c6) codigo.value = c6; codigo.placeholder = "Código"; codigo.removeAttribute("aria-invalid"); }
    }
  }

  /* A escolha anda na hora; a tela inteira só troca de cor quando a mão para um instante ou solta: trocar a cada passo trava */
  function escolher(g, e, soltou) {
    desenhar(g, e);
    clearTimeout(g._ynEspera);
    g._ynEspera = setTimeout(function () {
      g._ynEspera = 0;
      acertar(g);
      var cor = g._yn.cor, on = texto(cor);
      if (!acha(g, PARTES).dispatchEvent(new CustomEvent("yn-color", { bubbles: true, cancelable: true, detail: { color: cor, on: on } }))) return; /* a tela usa a cor do jeito dela */
      g._ynMinha = cor + " " + on; /* a cor e a letra em cima dela */
      global.YNMovimento.preferir("cor", g._ynMinha);
    }, soltou ? 0 : 90);
  }

  function porCasa(c, l) { var cor = "#" + TONS[l][c], e = lugar(cor); return { ang: e.ang, forca: e.forca, tom: e.tom, cor: cor, nome: CORES[c] + ", tom " + (l + 1), casa: [c, l] }; }
  function porLugar(ang, forca, tom) { var e = { ang: ang, forca: forca, tom: tom }; e.cor = pintar(e); e.nome = nomear(e); return e; }
  /* Sem cor (preto no claro, branco no escuro): a bolinha espera no meio, no branco, e a régua no começo */
  function semCor(nome) { return { ang: 0, forca: 0, tom: 0, cor: "#ffffff", nome: nome || "Padrão", neutra: true }; }
  function porCor(cor, nome) { var v = vizinho(cor), e = v.erro ? lugar(cor) : porCasa(v.c, v.l); return { ang: e.ang, forca: e.forca, tom: e.tom, cor: cor, nome: nome || (v.erro ? nomear(e) : e.nome), casa: v.erro ? null : [v.c, v.l] }; }

  /* O navegador levou o gesto (rolagem, zoom de dois dedos): volta ao que estava */
  function desistir(g) {
    clearTimeout(g._ynEspera); g._ynEspera = 0; g._ynMao = false;
    if (!g._ynAntes) return;
    if (daPessoa(g)) { desenhar(g, g._ynAntes.e); global.YNMovimento.preferir("cor", g._ynAntes.cor); } else escolher(g, g._ynAntes.e, true);
  }
  function comecar(g) { g._ynMao = true; g._ynAntes = { e: g._yn, cor: doc.documentElement.getAttribute("data-accent") || "" }; }

  /* Os campos do teclado e do leitor de tela não aparecem. Quem não os escreveu no HTML ganha os dois aqui */
  function camposDe(r, lista) {
    if (!r.querySelector("input")) lista.forEach(function (p) {
      var c = doc.createElement("input");
      c.type = "range"; c.min = 0; c.max = p[1]; c.step = p[2];
      c.setAttribute("aria-label", p[0]);
      r.appendChild(c);
    });
    return r.querySelectorAll("input");
  }

  /* Arrastar rápido e tocar logo depois: o Chrome do celular acha que a página ainda está no embalo e engole o toque por até um segundo.
     Enquanto o dedo é da peça, a página não recebe o gesto; para cima e para baixo ela continua rolando, e dois dedos dão zoom */
  function semEmbalo(el, todoLado) {
    var x = 0, y = 0;
    el.addEventListener("touchstart", function (ev) { x = ev.touches[0].clientX; y = ev.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchmove", function (ev) {
      var t = ev.touches[0];
      if (ev.cancelable && ev.touches.length === 1 && (todoLado || Math.abs(t.clientX - x) > Math.abs(t.clientY - y))) ev.preventDefault();
    }, { passive: false });
  }

  function ligarCartela(g, r) {
    semEmbalo(r);
    r._ynCampos = camposDe(r, [["Cor", 18, 1], ["Tom", 8, 1]]);
    r._ynCampos[1].tabIndex = -1; /* um Tab só: as quatro setas andam a partir do primeiro */
    r._ynCasa = [5, 6];
    if (!r.hasAttribute("role")) { r.setAttribute("role", "group"); r.setAttribute("aria-label", "Cartela de cores"); }
    r.style.setProperty("--yn-table", TONS.map(function (linha, j) { /* cada linha vai até o pé e a seguinte cobre: sem fresta entre elas */
      return "linear-gradient(90deg, " + linha.map(function (h, i) { return "#" + h + " " + (i * 100 / 19).toFixed(3) + "% " + ((i + 1) * 100 / 19).toFixed(3) + "%"; }).join(", ") + ") 0 100% / 100% " + ((9 - j) * 100 / 9).toFixed(3) + "% no-repeat";
    }).reverse().join(", "));
    var ondeDesceu = null, pega = false, espera = 0;
    function apontar(ev, soltou, soDesenha) {
      var q = r.getBoundingClientRect(), e = porCasa(Math.max(0, Math.min(18, Math.floor((ev.clientX - q.left) / q.width * 19))), Math.max(0, Math.min(8, Math.floor((ev.clientY - q.top) / q.height * 9))));
      if (soDesenha) desenhar(g, e); else escolher(g, e, soltou);
    }
    function lupa() { r.setAttribute("data-yn-finger", ""); pega = true; }
    function fim() { clearTimeout(espera); ondeDesceu = null; pega = g._ynMao = false; r.removeAttribute("data-yn-finger"); }
    r.addEventListener("pointerdown", function (ev) {
      if (ev.button || !ev.isPrimary) return;
      ondeDesceu = { x: ev.clientX, y: ev.clientY };
      comecar(g);
      if (ev.pointerType === "mouse") {
        ev.preventDefault();
        r.setPointerCapture(ev.pointerId);
        pega = true;
        r._ynCampos[0].focus({ preventScroll: true, focusVisible: false });
        apontar(ev);
      } else espera = setTimeout(function () { lupa(); apontar(ev, false, true); }, 120); /* antes disso ainda pode ser a pessoa rolando a página */
    });
    r.addEventListener("pointermove", function (ev) {
      if (!ondeDesceu || !ev.isPrimary) return;
      if (!pega) { /* dedo: só vira escolha quando anda de lado */
        var dx = Math.abs(ev.clientX - ondeDesceu.x);
        if (dx < 8 || dx < Math.abs(ev.clientY - ondeDesceu.y)) return;
        clearTimeout(espera);
        lupa();
      }
      apontar(ev);
    });
    r.addEventListener("pointerup", function (ev) { if (!ondeDesceu || !ev.isPrimary) return; fim(); apontar(ev, true); });
    r.addEventListener("pointercancel", function () { if (!ondeDesceu) return; fim(); desistir(g); });
    r.addEventListener("keydown", function (ev) {
      var p = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[ev.key];
      if (!p || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      ev.preventDefault();
      escolher(g, porCasa((r._ynCasa[0] + p[0] + 19) % 19, Math.max(0, Math.min(8, r._ynCasa[1] + p[1]))));
    });
    r.addEventListener("input", function (ev) { ev.stopPropagation(); escolher(g, porCasa(+r._ynCampos[0].value, +r._ynCampos[1].value)); });
  }

  function ligarRoda(g, r) {
    semEmbalo(r, true);
    r._ynCampos = camposDe(r, [["Cor", 355, 5], ["Força da cor", 100, 5]]);
    if (!r.hasAttribute("role")) { r.setAttribute("role", "group"); r.setAttribute("aria-label", "Roda de cores"); }
    r.style.setProperty("--yn-hues", "conic-gradient(" + BORDA.concat([BORDA[0]]).map(function (c, k) { return hexa(c) + " " + k * 15 + "deg"; }).join(", ") + ")");
    var tom = 0;
    function apontar(ev, soltou) {
      var q = r.getBoundingClientRect(), x = ev.clientX - q.left - q.width / 2, y = ev.clientY - q.top - q.height / 2, forca = Math.min(1, Math.hypot(x, y) / (q.width / 2 - 12));
      escolher(g, porLugar(forca < 0.06 ? g._yn.ang : (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, forca < 0.06 ? 0 : forca, tom), soltou);
    }
    r.addEventListener("pointerdown", function (ev) {
      if (ev.button) return;
      if (!ev.isPrimary) { r.removeAttribute("data-yn-finger"); if (g._ynMao) desistir(g); return; } /* segundo dedo: é zoom */
      var q = r.getBoundingClientRect(), e = g._yn, rad = e.ang * Math.PI / 180, raio = e.forca * (q.width / 2 - 12);
      var naBolinha = Math.hypot(ev.clientX - q.left - q.width / 2 - Math.sin(rad) * raio, ev.clientY - q.top - q.height / 2 + Math.cos(rad) * raio) < 20;
      tom = naBolinha && e.tom < 0.85 ? e.tom : 0; /* pegou a bolinha: ajusta e guarda o tom. Tocou em outro ponto: quer a cor que está vendo ali */
      ev.preventDefault();
      r.setPointerCapture(ev.pointerId);
      comecar(g);
      if (ev.pointerType !== "mouse") r.setAttribute("data-yn-finger", "");
      r._ynCampos[0].focus({ preventScroll: true, focusVisible: false }); /* as setas já ajustam a partir daqui */
      if (!naBolinha) apontar(ev);
    });
    r.addEventListener("pointermove", function (ev) { if (g._ynMao && ev.isPrimary && r.hasPointerCapture(ev.pointerId)) apontar(ev); });
    r.addEventListener("pointerup", function (ev) { r.removeAttribute("data-yn-finger"); if (g._ynMao && ev.isPrimary) { g._ynMao = false; apontar(ev, true); } });
    r.addEventListener("pointercancel", function () { r.removeAttribute("data-yn-finger"); if (g._ynMao) desistir(g); });
    function noTeclado(ang, forca) { escolher(g, porLugar(ang, forca, g._yn.tom < 0.85 ? g._yn.tom : 0)); }
    /* No teclado as cores dão a volta: depois da última vem a primeira */
    r.addEventListener("keydown", function (ev) {
      var c = r._ynCampos[0], mais = /^Arrow(Right|Up)$/.test(ev.key);
      if (ev.target !== c || !(mais && +c.value >= +c.max || /^Arrow(Left|Down)$/.test(ev.key) && +c.value <= +c.min)) return;
      ev.preventDefault();
      noTeclado(mais ? +c.min : +c.max, g._yn.forca || 1);
    });
    r.addEventListener("input", function (ev) { ev.stopPropagation(); var c = r._ynCampos; noTeclado(+c[0].value, ev.target === c[0] && !g._yn.forca ? 1 : c[1].value / 100); }); /* no branco, mudar a cor já mostra a cor */
  }

  function ligarRegua(g, r) { /* sem semEmbalo: quem anda com o dedo aqui é o próprio navegador, e segurar o gesto trava a bolinha */
    r.type = "range"; r.min = 0; r.max = 100; r.step = 1;
    if (!r.hasAttribute("aria-label") && !r.id) r.setAttribute("aria-label", "Escurecer a cor");
    r.addEventListener("pointerdown", function () { comecar(g); });
    ["pointerup", "pointercancel"].forEach(function (t) { r.addEventListener(t, function () { g._ynMao = false; }); });
    r.addEventListener("keydown", function (ev) { /* de 5 em 5 no teclado */
      var d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      escolher(g, porLugar(g._yn.ang, g._yn.forca, Math.max(0, Math.min(1, (Math.round(g._yn.tom * 20) * 5 + d) / 100))));
    });
    r.addEventListener("input", function (ev) { ev.stopPropagation(); escolher(g, porLugar(g._yn.ang, g._yn.forca, r.value / 100)); });
    r.addEventListener("change", function (ev) { ev.stopPropagation(); if (g._ynEspera) escolher(g, g._yn, true); });
  }

  function ligarCodigo(g, r) { /* quem tem o código da marca cola aqui: com ou sem #, 3 ou 6 letras */
    if (r.tagName !== "INPUT") return;
    r.addEventListener("input", function (ev) {
      ev.stopPropagation();
      var v = r.value.trim().replace(/^#/, "").toLowerCase();
      if (/^[0-9a-f]{3}$/.test(v)) v = v.replace(/./g, "$&$&");
      if (/^[0-9a-f]{6}$/.test(v)) { r.removeAttribute("aria-invalid"); escolher(g, porCor("#" + v)); }
    });
    r.addEventListener("blur", function () { r.value = g._yn.neutra ? "" : g._yn.cor.toUpperCase(); r.removeAttribute("aria-invalid"); });
    r.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); r.blur(); r.focus(); r.select(); } });
  }

  function ligar(g) {
    if (g._ynLigado) return;
    g._ynLigado = true;
    [["[data-yn-palette]", ligarCartela], ["[data-yn-wheel]", ligarRoda], ["[data-yn-tone]", ligarRegua], ["[data-yn-color-code]", ligarCodigo]].forEach(function (p) { var r = acha(g, p[0]); if (r) p[1](g, r); });
    desenhar(g, semCor());
  }

  function refletir() {
    var raiz = doc.documentElement, atual = raiz.getAttribute("data-accent") || "", vistos = [];
    [].forEach.call(doc.querySelectorAll(PARTES), function (p) {
      var g = grupoDe(p);
      if (vistos.indexOf(g) >= 0) return;
      vistos.push(g);
      ligar(g);
      if (g._ynMao || g._ynEspera || !daPessoa(g)) return; /* no meio do arrasto, ou logo antes de valer: a marca é da mão */
      if (g._ynMinha === atual && g._yn) { desenhar(g, g._yn); return; }
      var cor = global.getComputedStyle(raiz).getPropertyValue("--color-brand").trim(), pronta = acha(g, '[data-yn-pref="cor"][value="' + (atual.charAt(0) === "#" ? "-" : atual) + '"]');
      var nome = pronta && pronta.parentNode.textContent.trim(); /* uma das prontas: vale o nome dela */
      if (!/^#[0-9a-f]{6}$/i.test(cor) || (!atual || atual === "tinta") && /^#(0{6}|f{6})$/i.test(cor)) desenhar(g, semCor(nome));
      else desenhar(g, porCor(cor.toLowerCase(), nome));
    });
  }

  /* Mostra uma cor sem escolher: YNCor.por(peca, "#D7263D", "Vermelho da marca"). Sem a cor, volta ao começo. O nome é opcional */
  function por(peca, cor, nome) { var g = grupoDe(peca); ligar(g); desenhar(g, cor ? porCor(cor.toLowerCase(), nome) : semCor(nome)); }

  global.YNCor = { versao: "0.10.0", refletir: refletir, por: por };
  refletir();
  doc.addEventListener("yn-preference", refletir);
  global.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refletir);
})(window);
