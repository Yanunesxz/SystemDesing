/*
 * SystemDesing — a escolha da cor v0.10.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * EXTRA: só entra no projeto em que o dono quer que cada pessoa escolha a cor do sistema. O resto não carrega este arquivo.
 * Fica em Configurações da conta > Aparência. Precisa do ui/movimento.js, que aplica e guarda a escolha.
 *
 *   <div class="yn-color">
 *     <div class="yn-swatches" role="radiogroup" aria-label="Cor do sistema">...as principais (data-yn-pref="cor")...</div>
 *     <div class="yn-palette" data-yn-palette></div>   a cartela: 19 cores em 9 tons, é só clicar
 *     <div class="yn-wheel" data-yn-wheel></div>       a roda com todas, é só arrastar a bolinha
 *     <p class="yn-hint">Agora: <strong data-yn-color-name></strong></p>
 *   </div>
 *
 * As três partes andam juntas, e cada uma pode ficar de fora. Todo ponto dá um par, um tom para o claro e outro para o escuro,
 * com o texto do botão sempre legível: pode clicar em qualquer lugar. As cores de status não mudam.
 * Teclado: Tab chega em cada peça e as setas andam. Celular: na cartela, de lado escolhe e para cima ou para baixo rola a página.
 *
 * Para outra coisa que não a cor da pessoa (uma etiqueta, uma loja): data-yn-palette="etiqueta" ou data-yn-wheel="etiqueta",
 * ouça "yn-color" (ev.detail.light, .dark, .on e .onDark; os dois últimos são a cor do texto em cada tema) e chame
 * ev.preventDefault(). YNCor.por(peca, "#D7263D") marca a cor mais parecida.
 */
(function (global) {
  "use strict";
  if (global.YNCor) return;
  var doc = global.document;

  function escuro() {
    var t = doc.documentElement.getAttribute("data-theme");
    return t ? t === "dark" : global.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function numeros(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function hexa(c) { return "#" + c.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  function luz(c) { return c.reduce(function (s, v, i) { v /= 255; return s + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }, 0); }
  function texto(cor) { return luz(numeros(cor)) < 0.182 ? "#ffffff" : "#000000"; } /* 4,5:1 ou mais com qualquer cor */
  function par(claro, noEscuro) { return [claro, noEscuro, texto(claro), texto(noEscuro)].join(" "); }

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
  /* Tom que quase some no fundo não serve de botão. Por cor: o mais claro que aparece no tema claro e o mais escuro que aparece no
     escuro (medido: distância de 0,15 do branco e de 0,20 do card escuro, em OKLab). São 20 dos 171 no claro e 9 no escuro */
  var NO_CLARO = "1000011111122211131", NO_ESCURO = "8888788878888888566";

  /* No tema em que a pessoa está, a cor clicada, exata. No outro, a mesma cor no tom que combina com ele */
  function tons(c, l) {
    var agora = escuro();
    return { claro: Math.max(agora ? Math.max(l, 8 - l) : l, +NO_CLARO[c]), escuro: Math.min(agora ? l : Math.min(l, 8 - l), +NO_ESCURO[c]) };
  }
  function parDaCartela(c, l) { var t = tons(c, l); return par("#" + TONS[t.claro][c], "#" + TONS[t.escuro][c]); }
  function nomeNaCartela(c, l) { var t = tons(c, l)[escuro() ? "escuro" : "claro"]; return CORES[c] + ", tom " + (l + 1) + (t === l ? "" : " (no botão, tom " + (t + 1) + ")"); }
  function vizinho(cor) {
    var a = numeros(cor), melhor = { erro: 1e9, c: 0, l: 0 };
    TONS.forEach(function (linha, l) {
      linha.forEach(function (h, c) {
        var erro = numeros("#" + h).reduce(function (s, v, i) { return s + (v - a[i]) * (v - a[i]); }, 0);
        if (erro < melhor.erro) melhor = { erro: erro, c: c, l: l };
      });
    });
    return melhor;
  }

  /* No React, <div data-yn-palette> vira data-yn-palette="true": também é a cor da pessoa */
  function daPessoa(r, qual) { return /^(true)?$/.test(r.getAttribute(qual)); }

  function desenharCartela(r, c, l, nenhuma) {
    if (!r.style.getPropertyValue("--yn-table")) r.style.setProperty("--yn-table", TONS.map(function (linha, j) { /* cada linha vai até o pé e a seguinte cobre: sem fresta entre elas */
      return "linear-gradient(90deg, " + linha.map(function (h, i) { return "#" + h + " " + (i * 100 / 19).toFixed(3) + "% " + ((i + 1) * 100 / 19).toFixed(3) + "%"; }).join(", ") + ") 0 100% / 100% " + ((9 - j) * 100 / 9).toFixed(3) + "% no-repeat";
    }).reverse().join(", "));
    r._yn = { c: c, l: l };
    r.style.setProperty("--yn-x", c);
    r.style.setProperty("--yn-y", l);
    r.style.setProperty("--yn-pick", "#" + TONS[l][c]);
    if (nenhuma) r.setAttribute("data-yn-none", ""); else r.removeAttribute("data-yn-none"); /* a cor de agora não está na cartela: nada marcado */
    [c, l].forEach(function (v, k) { var campo = r._ynCampos[k]; campo.value = v; campo.setAttribute("aria-valuetext", nenhuma ? "Nenhuma da cartela" : k ? "Tom " + (l + 1) + " de 9, " + CORES[c] : CORES[c] + ", tom " + (l + 1) + " de 9"); });
  }

  function escolherNaCartela(r, c, l, soltou) {
    desenharCartela(r, c, l);
    r._ynTema = escuro() ? "dark" : "light";
    nomear(r, nomeNaCartela(c, l));
    valer(r, function () { return parDaCartela(c, l); }, soltou);
  }

  function ligarCartela(r) {
    r._ynCampos = camposDe(r, [["Cor", 18, 1], ["Tom", 8, 1]]);
    r._ynCampos[1].tabIndex = -1; /* um Tab só: as quatro setas andam a partir do primeiro */
    if (!r.hasAttribute("role")) { r.setAttribute("role", "group"); r.setAttribute("aria-label", "Cartela de cores"); }
    var ondeDesceu = null, espera = 0;
    function apontar(ev, soltou, soDesenha) {
      var q = r.getBoundingClientRect();
      var c = Math.max(0, Math.min(18, Math.floor((ev.clientX - q.left) / q.width * 19))), l = Math.max(0, Math.min(8, Math.floor((ev.clientY - q.top) / q.height * 9)));
      if (soDesenha) { desenharCartela(r, c, l); nomear(r, nomeNaCartela(c, l)); } else escolherNaCartela(r, c, l, soltou);
    }
    function lupa() { r.setAttribute("data-yn-finger", ""); r._ynMao = true; }
    function fim() { clearTimeout(espera); ondeDesceu = null; r._ynMao = false; r.removeAttribute("data-yn-finger"); }
    r.addEventListener("pointerdown", function (ev) {
      if (ev.button || !ev.isPrimary) return;
      ondeDesceu = { x: ev.clientX, y: ev.clientY };
      if (ev.pointerType === "mouse") {
        ev.preventDefault();
        r.setPointerCapture(ev.pointerId);
        r._ynMao = true;
        r._ynCampos[0].focus({ preventScroll: true, focusVisible: false });
        apontar(ev);
      } else espera = setTimeout(function () { lupa(); apontar(ev, false, true); }, 120); /* antes disso ainda pode ser a pessoa rolando a página */
    });
    r.addEventListener("pointermove", function (ev) {
      if (!ondeDesceu || !ev.isPrimary) return;
      if (!r._ynMao) { /* dedo: só vira escolha quando anda de lado */
        var dx = Math.abs(ev.clientX - ondeDesceu.x);
        if (dx < 8 || dx < Math.abs(ev.clientY - ondeDesceu.y)) return;
        clearTimeout(espera);
        lupa();
      }
      apontar(ev);
    });
    r.addEventListener("pointerup", function (ev) { if (!ondeDesceu || !ev.isPrimary) return; fim(); apontar(ev, true); });
    r.addEventListener("pointercancel", function () { if (!ondeDesceu) return; fim(); clearTimeout(r._ynEspera); r._ynEspera = 0; refletir(); }); /* era rolagem: volta ao que estava */
    r.addEventListener("keydown", function (ev) {
      var p = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[ev.key];
      if (!p || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      ev.preventDefault();
      escolherNaCartela(r, (r._yn.c + p[0] + 19) % 19, Math.max(0, Math.min(8, r._yn.l + p[1])));
    });
    r.addEventListener("input", function () { escolherNaCartela(r, +r._ynCampos[0].value, +r._ynCampos[1].value); });
  }

  /* ---------- A roda ---------- */
  /* O ângulo é a cor e a distância do meio é a força. A cor mais forte de cada direção, de 15 em 15 graus a partir do vermelho: uma
     lista para o claro, outra para o escuro. A roda é pintada com ela, então o que se vê é o que sai no botão. */
  var BORDA = {
    light: "E02A33 DA541C D97620 E09426 E3AF2B D8C12D B6C42C 80BC27 28B93F 28B47A 28B296 28B1AA 27A9B6 249FBE 2193C8 1D83D9 2958E1 5C50E4 7F48DE 9E44D4 BE45C7 CD39A8 D72E85 DE2760".split(" "),
    dark: "F19088 F1997B F2A46D F3AD55 E9BA50 DDC953 C8D659 A7DB6D 81DD85 5CE2A3 5CE0C1 5CDED7 5AD8E5 57CFF1 72C3F1 7EB6F0 8AAAEF 9DA3EF B09BEF C790EF E390E7 F08AD0 F18BB5 F18E9E".split(" ")
  };
  var NOMES = "Vermelho,Laranja,Laranja,Âmbar,Mostarda,Amarelo,Limão,Verde-limão,Verde,Verde,Verde-água,Verde-água,Turquesa,Ciano,Azul-claro,Azul,Azul,Anil,Violeta,Roxo,Magenta,Rosa-forte,Rosa,Carmim".split(",");

  function borda(tema, ang) {
    var i = Math.floor(ang / 15) % 24, f = ang % 15 / 15, a = numeros("#" + BORDA[tema][i]), b = numeros("#" + BORDA[tema][(i + 1) % 24]);
    return a.map(function (v, k) { return v + (b[k] - v) * f; });
  }
  function abre(f) { return f < 0.45 ? f * 0.58 / 0.45 : 0.58 + (f - 0.45) * 0.42 / 0.55; } /* a mesma curva do degradê no CSS */
  function fecha(q) { return q < 0.58 ? q * 0.45 / 0.58 : 0.45 + (q - 0.58) * 0.55 / 0.42; }
  function naRoda(tema, ang, forca) {
    var meio = tema === "light" ? 0 : 255, q = abre(forca);
    return borda(tema, ang).map(function (v) { return meio + (v - meio) * q; });
  }
  function nomeNaRoda(ang, forca) {
    if (forca < 0.06) return escuro() ? "Branco" : "Preto";
    return NOMES[Math.round(ang / 15) % 24] + (forca < 0.4 ? (escuro() ? " bem claro" : " bem escuro") : forca < 0.75 ? "" : " forte");
  }

  /* De uma cor para o lugar dela na roda: a direção que mais se parece e quanto dela tem */
  function lugar(tema, cor) {
    var meio = tema === "light" ? 0 : 255, c = numeros(cor).map(function (v) { return v - meio; }), melhor = { erro: 1e9, ang: 0, forca: 0 };
    for (var ang = 0; ang < 360; ang += 5) {
      var b = borda(tema, ang).map(function (v) { return v - meio; }), bb = 0, bc = 0, erro = 0;
      b.forEach(function (v, i) { bb += v * v; bc += v * c[i]; });
      var q = Math.max(0, Math.min(1, bc / bb));
      b.forEach(function (v, i) { erro += (v * q - c[i]) * (v * q - c[i]); });
      if (erro < melhor.erro) melhor = { erro: erro, ang: ang, forca: fecha(q) };
    }
    return melhor;
  }

  function desenharRoda(r, ang, forca) {
    var tema = escuro() ? "dark" : "light", rad = ang * Math.PI / 180;
    if (r._ynTema !== tema) {
      r._ynTema = tema;
      r.style.setProperty("--yn-mid", tema === "light" ? "0 0 0" : "255 255 255");
      r.style.setProperty("--yn-hues", "conic-gradient(" + BORDA[tema].concat(BORDA[tema][0]).map(function (c, k) { return "#" + c + " " + k * 15 + "deg"; }).join(", ") + ")");
    }
    r._yn = { ang: ang, forca: forca };
    r.style.setProperty("--yn-x", (Math.sin(rad) * forca).toFixed(4));
    r.style.setProperty("--yn-y", (-Math.cos(rad) * forca).toFixed(4));
    r.style.setProperty("--yn-pick", hexa(naRoda(tema, ang, forca)));
    [Math.round(ang) % 360, Math.round(forca * 100)].forEach(function (v, k) { var c = r._ynCampos[k]; if (!c) return; c.value = v; c.setAttribute("aria-valuetext", k ? v + "%" : nomeNaRoda(ang, forca)); });
  }

  function escolherNaRoda(r, ang, forca, soltou) {
    desenharRoda(r, ang, forca);
    nomear(r, nomeNaRoda(ang, forca));
    valer(r, function () { return par(hexa(naRoda("light", ang, forca)), hexa(naRoda("dark", ang, forca))); }, soltou);
  }

  function ligarRoda(r) {
    r._ynCampos = camposDe(r, [["Cor", 355, 5], ["Força da cor", 100, 5]]);
    if (!r.hasAttribute("role")) { r.setAttribute("role", "group"); r.setAttribute("aria-label", "Roda de cores"); }
    function apontar(ev, soltou) {
      var q = r.getBoundingClientRect(), x = ev.clientX - q.left - q.width / 2, y = ev.clientY - q.top - q.height / 2;
      var ang = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, forca = Math.min(1, Math.hypot(x, y) / (q.width / 2 - 14));
      escolherNaRoda(r, forca < 0.06 && r._yn ? r._yn.ang : ang, forca < 0.06 ? 0 : forca, soltou);
    }
    var antes = null;
    function desistir() { /* o navegador levou o gesto (dois dedos = zoom): a cor volta para a de antes */
      r.removeAttribute("data-yn-finger");
      if (!r._ynMao) return;
      r._ynMao = false;
      clearTimeout(r._ynEspera); r._ynEspera = 0;
      if (!daPessoa(r, "data-yn-wheel")) { escolherNaRoda(r, antes.ang, antes.forca, true); return; }
      global.YNMovimento.preferir("cor", antes.cor);
      refletir();
    }
    r.addEventListener("pointerdown", function (ev) {
      if (ev.button) return;
      if (!ev.isPrimary) { desistir(); return; }
      antes = { cor: doc.documentElement.getAttribute("data-accent") || "", ang: r._yn.ang, forca: r._yn.forca };
      ev.preventDefault();
      r.setPointerCapture(ev.pointerId);
      r._ynMao = true;
      if (ev.pointerType !== "mouse") r.setAttribute("data-yn-finger", "");
      r._ynCampos[0].focus({ preventScroll: true, focusVisible: false }); /* as setas já ajustam a partir daqui */
      apontar(ev);
    });
    r.addEventListener("pointermove", function (ev) { if (r._ynMao) apontar(ev); });
    r.addEventListener("pointerup", function (ev) { r.removeAttribute("data-yn-finger"); if (r._ynMao) { r._ynMao = false; apontar(ev, true); } });
    r.addEventListener("pointercancel", desistir);
    /* No teclado as cores dão a volta: depois da última vem a primeira */
    r.addEventListener("keydown", function (ev) {
      var c = r._ynCampos[0], mais = /^Arrow(Right|Up)$/.test(ev.key);
      if (ev.target !== c || !(mais && +c.value >= +c.max || /^Arrow(Left|Down)$/.test(ev.key) && +c.value <= +c.min)) return;
      ev.preventDefault();
      c.value = mais ? c.min : c.max;
      escolherNaRoda(r, +c.value, r._yn.forca);
    });
    r.addEventListener("input", function () { var c = r._ynCampos; escolherNaRoda(r, +c[0].value, c[1] ? c[1].value / 100 : 1); });
  }

  /* ---------- As duas ---------- */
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

  /* [data-yn-color-name], na mesma .yn-color, diz a cor de agora */
  function nomear(r, nome) {
    var e = (r.closest(".yn-color") || r.parentNode).querySelector("[data-yn-color-name]");
    if (e && e.textContent !== nome) e.textContent = nome;
  }

  /* A marca anda na hora; a tela inteira só troca de cor quando a mão para um instante ou solta: trocar a cada passo trava */
  function valer(r, qual, soltou) {
    clearTimeout(r._ynEspera);
    r._ynEspera = setTimeout(function () {
      r._ynEspera = 0;
      var cores = qual(), t = cores.split(" ");
      if (!r.dispatchEvent(new CustomEvent("yn-color", { bubbles: true, cancelable: true, detail: { light: t[0], dark: t[1], on: t[2], onDark: t[3] } }))) return; /* a tela usa a cor do jeito dela */
      r._ynMinha = cores;
      global.YNMovimento.preferir("cor", cores);
    }, soltou ? 0 : 90);
  }

  function refletir() {
    var raiz = doc.documentElement, atual = raiz.getAttribute("data-accent") || "", tema = escuro() ? "dark" : "light";
    var cor = global.getComputedStyle(raiz).getPropertyValue(atual ? "--accent-" + tema : "--color-brand").trim();
    if (!/^#[0-9a-f]{6}$/i.test(cor)) cor = tema === "light" ? "#000000" : "#ffffff";
    var pronta = doc.querySelector('[data-yn-pref="cor"][value="' + (atual.charAt(0) === "#" ? "-" : atual) + '"]'), nome = pronta && pronta.parentNode.textContent.trim(); /* uma das prontas: vale o nome dela */

    [].forEach.call(doc.querySelectorAll("[data-yn-palette]"), function (r) {
      if (!r._ynCampos) ligarCartela(r);
      if (r._ynMao || r._ynEspera) return; /* no meio do arrasto, ou logo antes de valer: a marca é da mão, não do que está guardado */
      if (!daPessoa(r, "data-yn-palette")) { desenharCartela(r, r._yn ? r._yn.c : 5, r._yn ? r._yn.l : 6, !r._yn || r.hasAttribute("data-yn-none")); return; } /* não é a cor da pessoa */
      if (r._yn && r._ynMinha === atual && r._ynTema === tema) { desenharCartela(r, r._yn.c, r._yn.l); nome = nomeNaCartela(r._yn.c, r._yn.l); return; }
      var v = vizinho(cor);
      desenharCartela(r, v.c, v.l, v.erro > 0);
      r._ynTema = tema;
      if (!nome && !v.erro) nome = nomeNaCartela(v.c, v.l);
    });

    [].forEach.call(doc.querySelectorAll("[data-yn-wheel]"), function (r) {
      if (!r._ynCampos) ligarRoda(r);
      if (r._ynMao || r._ynEspera) return;
      if (!daPessoa(r, "data-yn-wheel")) { desenharRoda(r, r._yn ? r._yn.ang : 0, r._yn ? r._yn.forca : 0); return; }
      var l = r._yn && r._ynMinha === atual ? r._yn : lugar(tema, cor);
      desenharRoda(r, l.ang, l.forca);
      if (!nome) nome = nomeNaRoda(l.ang, l.forca);
    });

    var pecas = [].filter.call(doc.querySelectorAll("[data-yn-palette], [data-yn-wheel]"), function (r) { return daPessoa(r, r.hasAttribute("data-yn-palette") ? "data-yn-palette" : "data-yn-wheel"); });
    if (nome && !pecas.some(function (r) { return r._ynMao || r._ynEspera; })) pecas.forEach(function (r) { nomear(r, nome); }); /* durante o arrasto, o nome é o da mão */
  }

  /* Marca a cor mais parecida, sem escolher: YNCor.por(peca, "#D7263D") */
  function por(r, cor) {
    if (r.hasAttribute("data-yn-palette")) { if (!r._ynCampos) ligarCartela(r); var v = vizinho(cor); desenharCartela(r, v.c, v.l, v.erro > 0); return; }
    if (!r._ynCampos) ligarRoda(r);
    var l = lugar("light", cor);
    desenharRoda(r, l.ang, l.forca);
  }

  global.YNCor = { versao: "0.10.0", refletir: refletir, por: por };
  refletir();
  doc.addEventListener("yn-preference", refletir);
  global.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refletir);
})(window);
