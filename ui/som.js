/*
 * SystemDesing — som v0.10.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * Quatro sons curtos para quando a pessoa não está olhando a tela: conferindo pedido na expedição, com a aba atrás, no balcão.
 * Extra, desligado de fábrica. Só toca depois que a pessoa liga nas Configurações, e nunca é o único sinal: o que o som diz também
 * está escrito na tela. Sem arquivo de áudio: o som é uma conta, feita uma vez por aparelho.
 *
 *   <script src=".../ui/movimento.js" defer></script>
 *   <script src=".../ui/som.js" defer></script>
 *
 *   <label class="yn-check"><input type="checkbox" role="switch" class="yn-switch" data-yn-pref="som"> Som e vibração</label>
 *   <button class="yn-btn yn-btn--secondary yn-btn--sm" type="button" data-yn-sound="venda">Ouvir</button>   toca mesmo desligado
 *   <p class="yn-hint" data-yn-sound-wait>Toque na tela para ligar o som.</p>   só aparece enquanto o navegador espera o primeiro toque
 *
 *   YNSom.tocar("certo")   o código de barras confere
 *   YNSom.tocar("erro")    não é deste pedido. Passa na frente dos outros
 *   YNSom.tocar("aviso", { soAtras: true })   mensagem nova: só com a aba atrás, e três abas abertas tocam uma vez só
 *   YNSom.tocar("venda", { umaVez: true })    venda nova: toca na frente também, e uma aba toca pelas outras
 *
 * No máximo um a cada 400 ms. No Android, vibra junto. No iPhone, a chave de silencioso cala. Nunca em clique, em salvar nem em erro de
 * formulário: som de toda hora irrita na décima vez.
 */
(function (global) {
  "use strict";
  if (global.YNSom) return;

  /* ---------- O desenho ---------- */
  /* A família é madeira, barra de marimba: a nota e dois parciais, em 4 e 9 vezes ela, que morrem antes. É o que faz soar como batida
     de baqueta e não como apito de máquina. "vidro" é barra de metal solta (2,76 e 5,4 vezes): o brilho da venda. "surdo" carrega nos
     parciais logo acima da nota (2, 3 e 4 vezes): alto-falante de celular não faz grave, e com eles o erro chega tão alto quanto o certo.
     Cada parcial: [quantas vezes a nota, volume, quanto dura] */
  var CORPO = {
    madeira: [[1, 1, 1], [3.93, 0.2, 0.3], [9.2, 0.05, 0.12]],
    vidro: [[1, 1, 1], [2.76, 0.16, 0.45], [5.4, 0.07, 0.25]],
    surdo: [[1, 0.8, 1], [2, 1, 1], [3, 0.7, 0.9], [4, 0.3, 0.7]]
  };
  /* Tudo em mi maior, menos o erro, que fica fora do tom de propósito. Os quatro se separam também pelo ritmo, para quem ouve mal ou
     está no barulho: um toque, dois iguais, dois que descem, uma subida. Cada nota: [começa em (s), Hz, volume, cai a um terço em (s), corpo] */
  var SONS = {
    /* Um toque agudo e seco, mais grave que o bipe de fábrica de um leitor de código (2.350 Hz): é o que se ouve centenas de vezes por dia */
    certo: { dura: 0.13, pico: 0.5, vibra: 30, notas: [[0, 1318.5, 1, 0.026, "madeira"]] },
    /* Duas batidas surdas e iguais, de duas notas vizinhas (349 e 370 Hz), que juntas arranham. Quase duas oitavas abaixo do certo: não se confunde */
    erro: { dura: 0.29, pico: 0.8, vibra: [70, 50, 70], notas: [[0, 349.2, 1, 0.05, "surdo"], [0, 370, 0.8, 0.05, "surdo"], [0.12, 349.2, 1, 0.055, "surdo"], [0.12, 370, 0.8, 0.055, "surdo"]] },
    /* Campainha de porta: desce uma terça. Alguém chamou */
    aviso: { dura: 0.3, pico: 0.3, vibra: 40, notas: [[0, 830.6, 0.9, 0.046, "madeira"], [0.1, 659.3, 1, 0.046, "madeira"]] },
    /* O acorde sobe e a última nota é de vidro. É o único que comemora */
    venda: { dura: 0.3, pico: 0.46, vibra: [30, 40, 60], notas: [[0, 659.3, 0.7, 0.04, "madeira"], [0.05, 830.6, 0.75, 0.04, "madeira"], [0.1, 987.8, 0.85, 0.04, "vidro"], [0.15, 1318.5, 1, 0.034, "vidro"], [0.15, 1975.5, 0.3, 0.03, "vidro"]] }
  };
  var SOBE = 0.003;    /* s: a batida entra em curva, senão estala */
  var MORRE = 0.012;   /* s: a ponta acaba em zero, pelo mesmo motivo */

  /* O som inteiro, amostra por amostra. A mesma conta gera os arquivos de prova no computador.
     Cada parcial é um seno que vai morrendo. As duas últimas amostras dão a próxima, sem chamar seno nem exponencial: 1 ms em vez de 10 */
  function onda(nome, taxa) {
    var s = SONS[nome], x = new Float32Array(Math.ceil(s.dura * taxa)), maior = 0, sobe = SOBE * taxa, morre = Math.round(MORRE * taxa), i;
    function curva(p) { return p < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * p) : 1; }
    s.notas.forEach(function (n) {
      CORPO[n[4]].forEach(function (c) {
        var de = Math.round(n[0] * taxa), giro = 2 * Math.PI * n[1] * c[0] / taxa, cai = Math.exp(-1 / (n[3] * c[2] * taxa));
        var a = 2 * cai * Math.cos(giro), b = -cai * cai, antes = -Math.sin(giro) / cai, atual = 0, vai, vol = n[2] * c[1];
        for (var k = 0; de + k < x.length; k++) {
          x[de + k] += vol * atual * (k < sobe ? curva(k / sobe) : 1);
          vai = a * atual + b * antes; antes = atual; atual = vai;
        }
      });
    });
    for (i = 0; i < x.length; i++) maior = Math.max(maior, Math.abs(x[i]));
    for (i = 0; i < x.length; i++) x[i] *= s.pico / maior * curva((x.length - 1 - i) / morre);
    return x;
  }

  var P = global.YNSom = { versao: "0.10.0", nomes: Object.keys(SONS), onda: onda }, doc = global.document;
  if (!doc) return; /* fora do navegador só vale a conta */

  /* ---------- Tocar ---------- */
  var ESPACO = 400, DESCANSA = 20000, ctx = null, livre = false, prontos = {}, tocando = null, ultimo = 0, qual = "", dorme = null;

  function ligado() { return doc.documentElement.getAttribute("data-sound") === "on"; }
  function acordado() { return !!ctx && ctx.state === "running"; }

  /* O navegador só deixa sair som depois de um toque ou uma tecla na página. Com o som ligado, o primeiro já serve, em qualquer lugar.
     O leitor de código digita como um teclado: a primeira leitura do dia acorda o som e já toca */
  var GESTOS = ["mousedown", "pointerup", "touchend", "keydown"];
  function escutar(sim) { GESTOS.forEach(function (g) { doc[sim ? "addEventListener" : "removeEventListener"](g, acordar, true); }); }

  function acordar() {
    var A = global.AudioContext || global.webkitAudioContext;
    if (!A) return Promise.resolve(false);
    try { ctx = ctx || new A(); } catch (e) { return Promise.resolve(false); }
    return Promise.resolve(acordado() || ctx.resume()).then(acordado, acordado).then(function (sim) {
      if (sim !== livre) { livre = sim; escutar(!sim && ligado()); doc.documentElement.toggleAttribute("data-sound-ready", sim); } /* ligação no iPhone corta o som: o próximo toque religa */
      if (sim) descansar();
      return sim;
    });
  }

  /* Ligado sem tocar nada, o áudio gasta bateria: dorme depois de 20 s e acorda sozinho no próximo som */
  function descansar() {
    clearTimeout(dorme);
    dorme = setTimeout(function () { if (acordado()) ctx.suspend(); }, DESCANSA);
  }

  function soar(nome) {
    var b = prontos[nome], fonte = ctx.createBufferSource(), ganho = ctx.createGain(), agora = ctx.currentTime, x;
    if (!b) {
      x = onda(nome, ctx.sampleRate);
      b = prontos[nome] = ctx.createBuffer(1, x.length, ctx.sampleRate);
      b.getChannelData(0).set(x);
    }
    if (tocando) { tocando.gain.setValueAtTime(1, agora); tocando.gain.linearRampToValueAtTime(0, agora + 0.01); } /* um por vez: o de antes some sem estalar */
    fonte.buffer = b; fonte.connect(ganho); ganho.connect(ctx.destination); fonte.start();
    tocando = ganho;
    fonte.onended = function () { ganho.disconnect(); if (tocando === ganho) tocando = null; };
    descansar();
  }

  /* Três abas abertas recebem a mesma mensagem: a que pega a vez toca, as outras ficam quietas */
  function vez(nome) {
    var L = global.navigator.locks;
    if (!L) return Promise.resolve(true);
    return new Promise(function (ok) {
      L.request("yn-som-" + nome, { ifAvailable: true }, function (l) { ok(!!l); return l && new Promise(function (f) { setTimeout(f, 1000); }); }).catch(function () { ok(true); });
    });
  }

  function agora(nome, gesto) {
    var pediu = Date.now();
    /* No máximo um a cada 400 ms. O erro passa na frente: "errado" que não se ouve manda produto trocado para o cliente */
    if (pediu - ultimo < ESPACO && !(nome === "erro" && qual !== "erro")) return Promise.resolve(false);
    if (!ctx && !gesto) return Promise.resolve(false); /* ninguém tocou na página ainda: o navegador não deixa, e reclama no console */
    ultimo = pediu; qual = nome;
    if (global.navigator.vibrate) { try { global.navigator.vibrate(SONS[nome].vibra); } catch (e) {} }
    return (acordado() ? Promise.resolve(true) : acordar()).then(function (sim) {
      if (!sim || Date.now() - pediu > ESPACO) return false; /* som atrasado engana: melhor nenhum */
      soar(nome);
      return true;
    });
  }

  /* Devolve a promessa de true quando tocou. Nunca é o único sinal: escreva na tela também */
  function tocar(nome, o) {
    o = o || {};
    if (!SONS[nome]) throw new Error("YNSom.tocar: use certo, erro, aviso ou venda.");
    if (!ligado() || (o.soAtras && !doc.hidden && doc.hasFocus())) return Promise.resolve(false);
    return o.soAtras || o.umaVez ? vez(nome).then(function (minha) { return minha && agora(nome); }) : agora(nome);
  }

  /* ---------- Liga sozinho ---------- */
  doc.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-yn-sound]"), nome = b && b.getAttribute("data-yn-sound");
    if (SONS[nome]) { ultimo = 0; agora(nome, true); } /* pediu para ouvir: toca mesmo desligado, e corta o anterior */
  });
  doc.addEventListener("yn-preference", function (ev) { /* mudou aqui ou em outra aba */
    if (ev.detail.nome !== "som") return;
    var ligou = ligado() && !estava; /* o sistema repõe a escolha do perfil a cada entrada: já estava ligado, fica quieto */
    estava = ligado();
    escutar(ligado() && !livre);
    if (!ligado()) { if (acordado()) ctx.suspend(); }
    else if (ligou && doc.hasFocus()) { ultimo = 0; agora("aviso", true); } /* ligou: ouve na hora se o volume está bom */
  });
  var estava = false;
  function comecar() { estava = ligado(); escutar(estava); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", comecar); else comecar();

  P.tocar = tocar;
  P.ligado = ligado;
  P.pronto = acordado;
})(typeof window !== "undefined" ? window : globalThis);
