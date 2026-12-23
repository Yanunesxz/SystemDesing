/*
 * SystemDesing — Foto, arquivo e áudio v0.10.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * Miniaturas com enviar e tirar, foto em tela cheia, ouvir áudio e gravar pelo microfone.
 *
 *   .yn-gallery                   miniaturas: data-yn-view abre a foto grande, data-yn-remove tira com Desfazer, data-yn-retry manda de
 *                                 novo. Eventos yn-remove e yn-retry
 *   YNPecas.ver(el)               abre a foto grande por código
 *   .yn-audio > audio             ouvir: um por vez, em 1x, 1,5x e 2x
 *   .yn-audio[data-yn-record]     gravar. Eventos yn-recorded ({ file, seconds, peaks }) e yn-discarded; no Enviar,
 *                                 YNPecas.pararAudio(el) e, depois de mandar, YNPecas.limparAudio(el)
 *   data-yn-download              baixa com o nome certo o arquivo de outro endereço
 *
 * Carregue só no sistema que usa, depois do ui/movimento.js. O desenho está no ui/componentes.css.
 *
 *   <script src=".../ui/movimento.js" defer></script>
 *   <script src=".../ui/midia.js" defer></script>
 *
 * Funciona em HTML puro e em React: cada peça liga sozinha quando aparece na página, e o valor que ela muda chega ao onChange.
 */
(function (global) {
  "use strict";
  var doc = global.document, P = global.YNPecas = global.YNPecas || {};
  if (P.midia) return;
  P.midia = { versao: "0.10.0" };

  function perto(e, s) { return e && e.closest ? e.closest(s) : null; }
  function cada(s, f) { if (doc) [].forEach.call(doc.querySelectorAll(s), f); }

  /* Liga cada peça uma vez: as que já estão na página e as que aparecerem depois (React, busca, janela) */
  var nascem = [], atributos = [], ligado = false;
  function aoSurgir(s, f) {
    nascem.push([s, f, "_ynmidia" + nascem.length]);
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

  /* ---------- Foto, arquivo e áudio ---------- */
  /* Miniaturas (.yn-gallery), ver grande (.yn-viewer), ouvir (.yn-audio) e gravar (data-yn-record). Moram juntas porque dividem três
     coisas: só um áudio ou vídeo toca por vez, gravar cala o que está tocando, e baixar arquivo de outro endereço. */
  (function () {
    if (!doc) return;
    /* Desenhos do Lucide (licença ISC). O que o script cria não depende do lucide.createIcons nem do lucide-react */
    var DESENHO = {
      play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
      pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
      square: '<rect width="16" height="16" x="4" y="4" rx="2"/>',
      mic: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
      trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
      download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      esquerda: '<path d="m15 18-6-6 6-6"/>',
      direita: '<path d="m9 18 6-6-6-6"/>',
      mais: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6M8 11h6"/>',
      menos: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M8 11h6"/>'
    };
    function desenho(n) { return '<svg class="lucide" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DESENHO[n] + "</svg>"; }

    /* html aqui é sempre texto nosso. Nome de arquivo e descrição, que vêm de fora, entram por textContent */
    function criar(tag, classe, html) { var e = doc.createElement(tag); if (classe) e.className = classe; if (html) e.innerHTML = html; return e; }
    function botao(classe, nome, html) { var b = criar("button", "yn-btn yn-btn--" + classe, html); b.type = "button"; if (nome) b.setAttribute("aria-label", nome); return b; }
    function avisar(texto, o) { return global.YNMovimento ? global.YNMovimento.avisar(texto, o) : function () {}; }
    function falar(texto, de) { if (global.YNMovimento) global.YNMovimento.anunciar(texto, de); }
    function contar(el, nome, detalhe) { return el.dispatchEvent(new CustomEvent(nome, { bubbles: true, cancelable: true, detail: detalhe })); }
    function agora() { return global.performance.now(); }
    /* Depois de um deslize rápido, o Chrome segue mais de um segundo com um embalo que ninguém vê e engole o toque seguinte: a pessoa
       troca de foto, toca no x e nada. Barrar o touchmove enquanto o gesto é nosso acaba com o embalo */
    function semEmbalo(el, nosso) { el.addEventListener("touchmove", function (ev) { if (ev.cancelable && nosso()) ev.preventDefault(); }, { passive: false }); }
    function sumiu(e) { return !e || !e.isConnected || !e.getClientRects().length; }
    function semFoco() { var f = doc.activeElement; return !f || f === doc.body || sumiu(f); }
    function menosMovimento(el) { return global.matchMedia("(prefers-reduced-motion: reduce)").matches || !!perto(el, '[data-motion="off"]'); }
    function tempo(s) {
      s = Math.max(0, Math.floor(s));
      var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = s % 60;
      return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (r < 10 ? "0" : "") + r;
    }
    /* Só troca a letra: textContent cria um nó novo a cada segundo, e a página inteira seria conferida por isso */
    function escrever(e, texto) {
      if (!e) return;
      if (e.firstChild && e.firstChild.nodeType === 3) { if (e.firstChild.nodeValue !== texto) e.firstChild.nodeValue = texto; } else e.textContent = texto;
    }

    /* Quem clica duas vezes em tudo: o primeiro clique troca o que está embaixo do mouse (a foto sai e vem a seguinte, o Parar vira
       lixo, a foto abre grande), e o segundo cairia no que apareceu. No mesmo ponto e em menos de 350 ms ele não vale, como no movimento.js */
    var trocou = null;
    function anotarClique(ev) { trocou = ev.detail ? { x: ev.clientX, y: ev.clientY, em: ev.timeStamp } : null; } /* detail 0: veio do teclado */
    function segundo(ev, ate) { return !!trocou && ev.timeStamp - trocou.em < (ate || 350) && Math.abs(ev.clientX - trocou.x) + Math.abs(ev.clientY - trocou.y) < 9; }

    /* ---------- Baixar ---------- */
    /* O "download" do link só vale no mesmo endereço. Arquivo guardado fora (Supabase) abriria na aba, por cima do sistema:
       aqui ele é buscado e salvo com o nome certo. <a href={url} download="nota.pdf" data-yn-download>Baixar</a> */
    function deFora(a) { return /^https?:$/.test(a.protocol) && a.origin !== global.location.origin; }
    function salvar(href, nome, fora) {
      var l = criar("a"); l.href = href; l.download = nome || ""; if (fora) { l.target = "_blank"; l.rel = "noopener"; }
      doc.body.appendChild(l); l.click(); l.remove();
    }
    function baixar(a) {
      if (a.getAttribute("aria-busy") === "true") return;
      a.setAttribute("aria-busy", "true");
      global.fetch(a.href).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) {
        var u = URL.createObjectURL(b);
        salvar(u, a.download || "arquivo");
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      }).catch(function (e) { /* o servidor de lá não deixa buscar: abre ao lado, e a pessoa salva */
        if (global.console) console.warn("YNPecas: não deu para buscar o arquivo, abrindo em outra aba.", e);
        avisar("O arquivo abriu em outra aba. Salve por lá.");
        salvar(a.href, "", true);
      }).then(function () { a.removeAttribute("aria-busy"); });
    }

    /* O endereço também vem de fora: "javascript:..." guardado como se fosse um arquivo não vira link */
    function endereco(u) { var l = criar("a"); l.href = u || ""; return u && /^(https?|blob|data):$/.test(l.protocol) ? l.href : ""; }
    function linkDeBaixar(texto, src, nome) {
      var l = criar("a", "yn-btn yn-btn--secondary yn-btn--sm");
      l.textContent = texto; l.href = endereco(src) || "#"; l.download = comExtensao(nome, l.href);
      l.setAttribute("data-yn-download", "");
      return l;
    }
    function semRede(m) { return navigator.onLine === false || !!(m.error && m.error.code === 2); }

    /* Nome escrito sem extensão ("recado da cliente") ganha a do endereço: sem ela o computador não sabe com o que abrir */
    function comExtensao(nome, src) {
      var x = /\.\w{2,5}$/, fim = x.exec(src.split(/[?#]/)[0]);
      return !nome || x.test(nome) || !fim || /^(blob|data):/.test(src) ? nome : nome + fim[0];
    }

    /* ---------- Miniaturas ---------- */
    function nomeDe(e) {
      var n = e.getAttribute("data-name"), img = e.querySelector("img");
      if (n) return n;
      n = (e.getAttribute("href") || e.getAttribute("data-full") || "").split(/[?#]/)[0].split("/").pop();
      try { n = decodeURIComponent(n); } catch (x) { /* nome com % solto: fica como veio */ }
      return /^(blob|data):/.test(e.getAttribute("href") || "") || !n ? (img && img.alt) || "Arquivo" : n;
    }
    function aVista(g) { return [].filter.call(g.children, function (li) { return !li.hidden; }); }

    /* Passou do limite: a última à vista vira "mais 7", contando com ela mesma, que o véu cobre. Enviando ou com erro, a lista fica
       aberta: foto que não foi nunca se esconde */
    function limitar(g) {
      var n = parseInt(g.getAttribute("data-limit"), 10), l = aVista(g), corta;
      if (l.some(function (li) { return li.hasAttribute("data-state"); })) g.setAttribute("data-open", "");
      corta = n > 0 && l.length > n && !g.hasAttribute("data-open");
      l.forEach(function (li, i) {
        var item = li.querySelector(".yn-gallery__item");
        li.toggleAttribute("data-over", corta && i >= n);
        if (!item) return;
        if (corta && i === n - 1) item.setAttribute("data-more", l.length - n + 1); else item.removeAttribute("data-more");
      });
    }

    aoSurgir(".yn-gallery[data-limit]", function (g) {
      limitar(g);
      if (global.MutationObserver) new MutationObserver(function () { limitar(g); }).observe(g, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-limit", "data-state"] });
    });

    /* A foto que não carregou diz o que era. O erro pode ter acontecido antes deste script */
    function semFoto(img) { var i = perto(img, ".yn-gallery__item"); if (i) i.setAttribute("data-broken", img.alt || nomeDe(i)); }
    aoSurgir(".yn-gallery__item > img", function (img) { if (img.complete && !img.naturalWidth && img.getAttribute("src")) semFoto(img); });

    /* O botão que a pessoa apertou sumiu (tirou, mandou de novo): o foco vai para a miniatura ao lado, não para o começo da página */
    function focoAoLado(g, li, i) {
      var l = aVista(g).filter(function (o) { return !sumiu(o); }), alvo = !sumiu(li) ? li : l[Math.min(i, l.length - 1)];
      alvo = alvo && (alvo.querySelector(".yn-gallery__remove") || alvo.querySelector("a[href], button"));
      if (!alvo) { alvo = g; g.setAttribute("tabindex", "-1"); }
      alvo.focus({ preventScroll: true });
    }

    /* Tirar: avisa o sistema na hora (yn-remove), some da tela e deixa o Desfazer. Quem guarda a lista em estado tira ali e escreve em
       ev.detail.undo como devolver. ev.preventDefault() para tudo: o sistema pergunta antes, ou cuida sozinho */
    function tirar(b) {
      var li = perto(b, "li"), g = perto(li, ".yn-gallery"), item = li && li.querySelector(".yn-gallery__item");
      if (!g || !item) return;
      var v = aVista(g).indexOf(li), d = { name: nomeDe(item), index: [].indexOf.call(g.children, li), item: li }, olho;
      function qual() { var x = li.querySelector(".yn-gallery__item"); return x ? nomeDe(x) + (x.getAttribute("href") || "") : ""; }
      var era = qual();
      if (!contar(g, "yn-remove", d)) return;
      li.hidden = true; limitar(g); focoAoLado(g, li, v);
      if (global.MutationObserver) { /* no React com chave por posição, este mesmo <li> vira o da foto seguinte: aí ele não pode ficar escondido */
        olho = new MutationObserver(function () { if (qual() === era) return; olho.disconnect(); li.hidden = false; limitar(g); if (g.contains(doc.activeElement) || semFoco()) focoAoLado(g, li, v); });
        olho.observe(li, { subtree: true, childList: true, attributes: true, attributeFilter: ["href", "data-name"] });
      }
      setTimeout(function () { /* depois do React: se a lista é do sistema e ele não disse como devolver, o aviso não promete Desfazer */
        avisar(d.name + " saiu da lista.", d.undo || (li.isConnected && qual() === era) ? { desfazer: function () {
          if (olho) olho.disconnect();
          if (li.isConnected && li.hidden) { li.hidden = false; limitar(g); item.focus({ preventScroll: true }); }
          return d.undo && d.undo();
        } } : {});
      }, 60);
    }

    function tentar(b) {
      var li = perto(b, "li"), g = perto(li, ".yn-gallery");
      if (!g) return;
      contar(g, "yn-retry", { name: nomeDe(li.querySelector(".yn-gallery__item") || b), index: [].indexOf.call(g.children, li), item: li });
      setTimeout(function () { if (semFoco()) focoAoLado(g, li, 0); }, 60); /* o botão virou barra de envio */
    }

    /* ---------- Ver grande ---------- */
    /* Um só na página, criado no primeiro clique. Fica fora do React de propósito: ele não sabe que existe, e nada redesenha por cima */
    var V = null;

    function dados(e) {
      var img = e.tagName === "IMG" ? e : e.querySelector("img"), v = e.querySelector("video");
      return { de: e, src: endereco(e.getAttribute("href") || e.getAttribute("data-full") || (img && img.src) || (v && v.src)), nome: nomeDe(e), alt: (img && img.alt) || nomeDe(e),
        mini: img ? img.currentSrc || img.src : v ? v.poster : "", video: e.getAttribute("data-yn-view") === "video" || !!v };
    }

    function montarVisor() {
      var d = criar("dialog", "yn-viewer"), acoes = criar("div", "yn-viewer__actions");
      V = { d: d, q: {}, dedos: {}, s: 1, x: 0, y: 0 };
      d.setAttribute("tabindex", "-1");
      V.nome = criar("p", "yn-viewer__name");
      V.conta = criar("p", "yn-viewer__count");
      V.zoom = botao("ghost yn-btn--icon", "Ampliar", desenho("mais"));
      V.baixa = criar("a", "yn-btn yn-btn--ghost yn-btn--icon", desenho("download"));
      V.baixa.setAttribute("aria-label", "Baixar");
      V.baixa.setAttribute("data-yn-download", "");
      V.fecha = botao("ghost yn-btn--icon", "Fechar", desenho("x"));
      V.palco = criar("div", "yn-viewer__stage");
      V.antes = botao("ghost yn-btn--icon yn-viewer__step", "Anterior", desenho("esquerda"));
      V.depois = botao("ghost yn-btn--icon yn-viewer__step yn-viewer__step--next", "Próxima", desenho("direita"));
      [V.zoom, V.baixa, V.fecha].forEach(function (b) { acoes.appendChild(b); });
      [V.nome, V.conta, acoes, V.palco, V.antes, V.depois].forEach(function (e) { d.appendChild(e); });
      V.fecha.addEventListener("click", fecharVisor);
      d.addEventListener("cancel", function () { devolverFoto(); trocou = null; }); /* Esc e o Voltar do Android: o clique que vem depois é outro, não o segundo do mesmo */
      V.antes.addEventListener("click", function () { ir(-1); });
      V.depois.addEventListener("click", function () { ir(1); });
      V.zoom.addEventListener("click", function () { alternarZoom(0, 0); });
      V.palco.addEventListener("pointerdown", desceu);
      V.palco.addEventListener("pointermove", moveu);
      V.palco.addEventListener("pointerup", subiu);
      V.palco.addEventListener("pointercancel", subiu);
      d.addEventListener("wheel", rodinha, { passive: false }); /* na janela inteira: nem em cima dos botões a página de trás rola */
      V.palco.addEventListener("dragstart", function (ev) { ev.preventDefault(); });
      semEmbalo(V.palco, function () { return pontos().length > 0 && d.style.touchAction !== "auto"; });
      d.addEventListener("keydown", teclaNoVisor);
      d.addEventListener("close", fechou);
    }

    function ver(el) {
      var g = perto(el, "[data-yn-view-group]") || perto(el, ".yn-gallery");
      var l = [].filter.call(g ? g.querySelectorAll("[data-yn-view]") : [el], function (e) { return e === el || !perto(e, "[hidden]"); });
      if (l.indexOf(el) < 0) l = [el]; /* chamado por código, num elemento sem data-yn-view */
      if (!V || !V.d.isConnected) montarVisor();
      if (V.d.open) return;
      limparVisor(); /* a pessoa fechou agora mesmo, e o aviso de "fechou" ainda não chegou */
      doc.body.appendChild(V.d);
      V.grupo = g; V.lista = l.map(dados); V.i = l.indexOf(el);
      /* Página já ampliada com os dedos: o zoom do navegador continua valendo aqui, senão o Fechar ficaria fora da vista, sem volta */
      V.palco.style.touchAction = V.d.style.touchAction = global.visualViewport && global.visualViewport.scale > 1.01 ? "auto" : "";
      V.d.showModal();
      focarVisor();
      mostrarFoto();
      if (global.YNMovimento && YNMovimento.crescer) YNMovimento.crescer(el, V.q[V.i].e);
      var v = V.q[V.i] && V.q[V.i].video;
      if (v) v.play().catch(function () { /* o navegador pediu um toque a mais: os controles estão ali */ });
      global.addEventListener("resize", encaixar);
      global.addEventListener("popstate", sairDaTela);
    }
    P.ver = function (el) { if (el && global.HTMLDialogElement) ver(el); };

    /* Quem estava com o foco vai sumir: sem devolver para a janela, as setas parariam de funcionar */
    function focarVisor() { V.d.focus({ preventScroll: true }); }

    /* A miniatura cresce até virar a foto, e na saída a foto volta para o lugar dela. Ampliada, em vídeo ou com a miniatura fora da
       vista, só fecha */
    function devolverFoto() {
      var q = V.q[V.i], f = V.lista[V.i], M = global.YNMovimento;
      return !!(M && M.encolher && q && f && !q.video && !q.falha && V.s < 1.01 && M.encolher(q.e, f.de));
    }
    function fecharVisor() { devolverFoto(); V.d.close(); }

    /* Voltar do navegador troca a tela por baixo: a foto não fica por cima da tela errada */
    function sairDaTela() { V.semVolta = true; if (V.d.open) V.d.close(); }

    function ir(n) { irPara(V.i + n); }
    function irPara(k) {
      if (k === V.i || !V.lista[k]) return;
      parar(V.q[V.i]);
      V.i = k;
      mostrarFoto();
      falar(rotuloDaFoto(), V.d);
    }
    function rotuloDaFoto() { var f = V.lista[V.i], n = V.lista.length; return f.alt + (n > 1 ? ", " + (V.i + 1) + " de " + n : ""); }

    /* Quadro da foto k: a miniatura segura o lugar até a grande chegar. Ficam no máximo três, e o resto sai da memória */
    function quadro(k) {
      var f = V.lista[k];
      if (!f || V.q[k]) return V.q[k];
      var e = criar("div", "yn-viewer__slide"), q = V.q[k] = { e: e };
      if (f.video) {
        q.m = q.video = criar("video", "yn-viewer__media");
        q.video.controls = true; q.video.playsInline = true; q.video.preload = "metadata";
        q.video.setAttribute("aria-label", f.alt);
        if (f.mini) q.video.poster = f.mini;
      } else {
        q.m = criar("img", "yn-viewer__media");
        q.m.alt = f.alt; q.m.decoding = "async"; q.m.draggable = false;
        if (f.mini && f.mini !== f.src) { q.mini = criar("img", "yn-viewer__media yn-viewer__thumb"); q.mini.alt = ""; q.mini.draggable = false; q.mini.src = f.mini; e.appendChild(q.mini); }
        girar(q);
      }
      q.m.addEventListener(f.video ? "loadedmetadata" : "load", function () { chegou(k, q); });
      q.m.addEventListener("error", function () { naoVeio(k, q); });
      q.m.src = f.src;
      e.appendChild(q.m);
      V.palco.appendChild(e);
      return q;
    }

    /* O girando só entra se demorar: foto que já estava guardada abre limpa */
    function girar(q) { q.relogio = setTimeout(function () { q.gira = criar("span", "yn-spinner"); q.e.appendChild(q.gira); }, 400); }
    function semGirar(q) { clearTimeout(q.relogio); if (q.gira) { q.gira.remove(); q.gira = null; } }

    function chegou(k, q) {
      q.pronta = true;
      semGirar(q);
      if (q.falha) { q.falha.remove(); q.falha = null; q.m.hidden = false; }
      function trocar() { if (q.mini) { q.mini.remove(); q.mini = null; } }
      if (q.m.decode) q.m.decode().then(trocar, trocar); else trocar(); /* só tira a miniatura quando a grande já pode ser pintada: não pisca */
      if (V.d.open && k === V.i) { vizinhas(); encaixar(); }
    }

    function naoVeio(k, q) {
      semGirar(q);
      if (q.falha || !V.d.open) return;
      q.falha = criar("div", "yn-viewer__fail");
      var f = V.lista[k], rede = semRede(q.m), p = criar("p"), b;
      p.textContent = rede ? "Sem internet." : f.video ? "Este vídeo não abre aqui." : "Não deu para abrir a foto grande.";
      if (f.video && !rede) b = linkDeBaixar("Baixar para ver", f.src, f.nome); /* formato que este aparelho não conhece: tentar de novo daria no mesmo */
      else {
        b = botao("secondary yn-btn--sm", "", "");
        b.textContent = "Tentar de novo";
        b.addEventListener("click", function () { q.falha.remove(); q.falha = null; q.m.hidden = false; girar(q); q.m.src = ""; q.m.src = f.src; focarVisor(); });
      }
      q.falha.appendChild(p); q.falha.appendChild(b);
      q.m.hidden = true;
      q.e.appendChild(q.falha);
      if (k === V.i) { falar(p.textContent, V.d); vizinhas(); encaixar(); }
    }

    /* A de antes e a próxima já ficam carregadas, depois que a de agora chegou. Com "economia de dados", só quando a pessoa for até elas */
    function vizinhas() {
      if (navigator.connection && navigator.connection.saveData) return;
      quadro(V.i + 1); quadro(V.i - 1);
      lugares(0);
    }

    function lugares(dx, dy) {
      var passo = V.palco.clientWidth + 24;
      Object.keys(V.q).forEach(function (k) {
        var e = V.q[k].e, d = k - V.i;
        e.style.transform = d || dx || dy ? "translate3d(" + (d * passo + dx) + "px," + (d ? 0 : dy || 0) + "px,0)" : "";
        if (d) e.setAttribute("aria-hidden", "true"); else e.removeAttribute("aria-hidden");
      });
    }

    function mostrarFoto() {
      var f = V.lista[V.i], n = V.lista.length;
      if (V.palco.contains(doc.activeElement)) focarVisor(); /* estava no vídeo ou no "Tentar de novo" da foto que saiu */
      Object.keys(V.q).forEach(function (k) { if (Math.abs(k - V.i) > 1) jogarFora(k); });
      V.s = 1; V.x = V.y = 0;
      Object.keys(V.q).forEach(function (k) { V.q[k].m.style.transform = V.q[k].m.style.transition = ""; });
      var q = quadro(V.i);
      lugares(0);
      if (q.pronta || q.falha) vizinhas();
      V.nome.textContent = f.nome;
      V.conta.textContent = n > 1 ? V.i + 1 + " de " + n : "";
      V.d.setAttribute("aria-label", rotuloDaFoto());
      V.antes.hidden = V.depois.hidden = n < 2;
      [[V.antes, V.i > 0], [V.depois, V.i < n - 1]].forEach(function (x) { if (x[1]) x[0].removeAttribute("aria-disabled"); else x[0].setAttribute("aria-disabled", "true"); });
      V.baixa.hidden = !f.src;
      V.baixa.href = f.src || "#"; V.baixa.download = comExtensao(f.nome, f.src);
      encaixar();
    }

    function parar(q) { if (q && q.video) q.video.pause(); }
    function jogarFora(k) {
      var q = V.q[k], v = q.video;
      semGirar(q);
      if (v) { v.pause(); v.removeAttribute("src"); v.load(); } /* senão o vídeo continua baixando */
      q.e.remove(); delete V.q[k];
    }

    function fechou() {
      if (V.d.open) return; /* chegou atrasado: já tem outra foto aberta */
      if (!V.semVolta) voltarParaMiniatura();
      limparVisor();
    }
    function limparVisor() {
      global.removeEventListener("resize", encaixar);
      global.removeEventListener("popstate", sairDaTela);
      clearTimeout(V.relogio); clearTimeout(V.saindo);
      Object.keys(V.q).forEach(jogarFora);
      ["data-zoom", "data-drag", "data-move", "data-closing", "data-grab"].forEach(function (a) { V.d.removeAttribute(a); });
      V.d.style.removeProperty("--yn-veil");
      V.dedos = {}; V.modo = V.p0 = V.toque = V.grupo = null; V.trocou = 0; V.semVolta = false; V.lista = [];
    }

    /* O foco volta para a miniatura que estava vendo. Trocada pelo React no meio do caminho, é achada pelo endereço; escondida, vale a "mais 7" */
    function voltarParaMiniatura() {
      var f = V.lista[V.i], e = f && f.de, g = V.grupo;
      if (e && !e.isConnected) e = g && [].filter.call(g.querySelectorAll("[data-yn-view]"), function (x) { return dados(x).src === f.src; })[0];
      if (sumiu(e)) e = g && (g.querySelector("[data-more]") || g.querySelector("[data-yn-view]"));
      if (e && !sumiu(e)) e.focus();
    }

    /* ---------- Ver grande: ampliar ---------- */
    /* s é quantas vezes o tamanho que cabe na tela. A conta parte do meio do palco */
    function medidas() {
      var q = V.q[V.i], m = q && !q.video && !q.falha && q.m;
      if (!m || !m.offsetWidth) return null;
      return { W: V.palco.clientWidth, H: V.palco.clientHeight, w: m.offsetWidth, h: m.offsetHeight, cheio: Math.max(1, m.naturalWidth / m.offsetWidth) };
    }
    function preso(v, lado, tela, solto) { /* não deixa a foto sair da tela; no meio do gesto, estica um pouco */
      var lim = Math.max(0, (lado - tela) / 2), p = Math.max(-lim, Math.min(lim, v));
      return solto ? p + (v - p) * 0.35 : p;
    }
    function por(s, x, y, suave, solto) {
      var r = medidas();
      if (!r) return;
      V.s = s; V.x = preso(x, r.w * s, r.W, solto); V.y = preso(y, r.h * s, r.H, solto);
      var m = V.q[V.i].m;
      m.style.transition = suave ? "transform var(--duration-normal) var(--ease-out)" : "";
      m.style.transform = s === 1 && !V.x && !V.y ? "" : "translate3d(" + V.x + "px," + V.y + "px,0) scale(" + s + ")";
      var zoom = s > 1.01, nome = zoom ? "Voltar ao tamanho da tela" : "Ampliar";
      V.d.toggleAttribute("data-zoom", zoom);
      if (V.zoom.getAttribute("aria-label") !== nome) { V.zoom.setAttribute("aria-label", nome); V.zoom.innerHTML = desenho(zoom ? "menos" : "mais"); }
    }
    function encaixar() { /* também quando a janela muda de tamanho ou o celular gira */
      var r = medidas();
      if (!r && doc.activeElement === V.zoom) focarVisor(); /* vídeo não amplia: o botão sai */
      V.zoom.hidden = !r;
      V.palco.toggleAttribute("data-can", !!r);
      if (r) por(V.s, V.x, V.y); else V.d.removeAttribute("data-zoom");
    }
    /* O ponto embaixo do dedo ou do mouse não sai do lugar */
    function ampliar(s, px, py, suave, solto) { var r = s / V.s; por(s, px - (px - V.x) * r, py - (py - V.y) * r, suave, solto); }
    /* 100% quer dizer um ponto da foto em cada ponto da tela. Foto que já cabe inteira vai ao dobro, para ler o que é miúdo */
    function alternarZoom(px, py, dedo) {
      var r = medidas();
      if (!r) return;
      if (V.s > 1.01) por(1, 0, 0, true); else ampliar(dedo ? Math.min(Math.max(r.cheio, 2), 3) : r.cheio > 1.15 ? r.cheio : 2, px, py, true);
    }
    function doMeio(ev) { var r = V.palco.getBoundingClientRect(); return [ev.clientX - r.left - r.width / 2, ev.clientY - r.top - r.height / 2]; }

    function rodinha(ev) {
      ev.preventDefault(); /* nem o zoom do navegador, nem a página de trás rolando */
      var r = medidas(), p = doMeio(ev), n = ev.deltaMode === 1 ? 16 : 1;
      if (!r) return;
      if (ev.ctrlKey || ev.metaKey) ampliar(Math.max(1, Math.min(Math.max(4, r.cheio * 2), V.s * Math.exp(-ev.deltaY * n * 0.008))), p[0], p[1]);
      else if (V.s > 1.01) por(V.s, V.x - ev.deltaX * n, V.y - ev.deltaY * n);
    }

    function teclaNoVisor(ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.tagName === "VIDEO") return; /* no vídeo, a seta anda no tempo */
      var k = ev.key, r = medidas(), z = V.s > 1.01, anda = 80, v = V.q[V.i] && V.q[V.i].video;
      if (k === "ArrowLeft") { if (z) por(V.s, V.x + anda, V.y, true); else ir(-1); }
      else if (k === "ArrowRight") { if (z) por(V.s, V.x - anda, V.y, true); else ir(1); }
      else if (k === "ArrowUp") { if (z) por(V.s, V.x, V.y + anda, true); }
      else if (k === "ArrowDown") { if (z) por(V.s, V.x, V.y - anda, true); }
      else if (k === "PageUp") ir(-1);
      else if (k === "PageDown") ir(1);
      else if (k === "Home") irPara(0);
      else if (k === "End") irPara(V.lista.length - 1);
      else if (r && (k === "+" || k === "=")) ampliar(Math.min(Math.max(4, r.cheio * 2), V.s * 1.5), 0, 0, true);
      else if (r && k === "-") { if (V.s / 1.5 <= 1.01) por(1, 0, 0, true); else ampliar(V.s / 1.5, 0, 0, true); }
      else if (r && k === "0") por(1, 0, 0, true);
      else if (v && k === " " && ev.target === V.d) { if (v.paused) v.play().catch(function () { /* não carregou: o aviso já está na tela */ }); else v.pause(); }
      else return;
      ev.preventDefault();
    }

    /* ---------- Ver grande: dedo e mouse ---------- */
    /* Um dedo de lado troca, para baixo fecha; ampliada, anda por dentro da foto. Dois dedos, zoom. Mouse: clique amplia, arrastar anda */
    function pontos() { return Object.keys(V.dedos).map(function (k) { return V.dedos[k]; }); }
    function pinca(p) { return [Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; }

    /* Clicou na foto ou no preto? Enquanto ela cresce da miniatura, a de verdade está escondida e o clique passa por ela: vale o lugar dela */
    function emCima(ev) {
      var q = V.q[V.i] || {};
      return !!perto(ev.target, ".yn-viewer__media") || [q.m, q.mini].some(function (m) {
        var r = m && m.getBoundingClientRect();
        return !!r && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom;
      });
    }

    function desceu(ev) {
      if (ev.button || perto(ev.target, "video, button, a")) return;
      if (V.d.hasAttribute("data-move")) assentar();
      V.dedos[ev.pointerId] = doMeio(ev);
      try { V.palco.setPointerCapture(ev.pointerId); } catch (e) { /* o dedo já saiu */ }
      var p = pontos();
      if (p.length === 2 && medidas()) { if (V.modo === "lado" || V.modo === "baixo") soltarFoto(0); V.modo = "pinca"; V.ini = pinca(p); V.s0 = V.s; }
      else if (p.length === 1) { V.modo = null; V.p0 = p[0]; V.x0 = V.x; V.y0 = V.y; V.t0 = ev.timeStamp; V.rastro = [[ev.timeStamp, p[0][0], p[0][1]]]; V.naFoto = emCima(ev); V.mouse = ev.pointerType === "mouse"; }
    }

    function moveu(ev) {
      if (!V.dedos[ev.pointerId]) return;
      var p = V.dedos[ev.pointerId] = doMeio(ev);
      if (V.modo === "pinca") {
        var a = pinca(pontos()), r = medidas(), max = Math.max(4, r.cheio * 2), s = V.s0 * a[0] / V.ini[0];
        s = s < 1 ? 1 - (1 - s) * 0.4 : s > max ? max + (s - max) * 0.2 : s; /* passa um pouco do limite e volta ao soltar */
        V.x += a[1] - V.ini[1]; V.y += a[2] - V.ini[2]; V.ini[1] = a[1]; V.ini[2] = a[2];
        return ampliar(s, a[1], a[2], false, true);
      }
      if (!V.p0) return;
      var dx = p[0] - V.p0[0], dy = p[1] - V.p0[1];
      V.rastro.push([ev.timeStamp, p[0], p[1]]);
      if (V.rastro.length > 6) V.rastro.shift();
      if (!V.modo) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        var lado = Math.abs(dx) > Math.abs(dy), m = medidas(), z = V.s > 1.01, beira = z && m && lado && Math.abs(V.x) > (m.w * V.s - m.W) / 2 - 1 && V.x * dx > 0;
        V.modo = V.mouse ? (z ? "anda" : "nada") : z && !beira ? "anda" : lado ? "lado" : "baixo"; /* ampliada e já na beira: o mesmo gesto passa para a vizinha, como no celular */
        if (V.modo === "lado") { quadro(V.i - 1); quadro(V.i + 1); }
        V.d.setAttribute(V.modo === "anda" ? "data-grab" : "data-drag", "");
      }
      if (V.modo === "anda") por(V.s, V.x0 + dx, V.y0 + dy, false, true);
      else if (V.modo === "lado") lugares(V.lista[V.i - (dx > 0 ? 1 : -1)] ? dx : dx * 0.3); /* na ponta, estica e não passa */
      else if (V.modo === "baixo") { lugares(0, dy); V.d.style.setProperty("--yn-veil", Math.max(0.2, 1 - Math.abs(dy) / 400).toFixed(3)); }
    }

    function subiu(ev) {
      var p = V.dedos[ev.pointerId], modo = V.modo;
      if (!p) return;
      delete V.dedos[ev.pointerId];
      if (modo === "pinca") {
        var r = medidas(), max = Math.max(4, r.cheio * 2), resta = pontos()[0];
        if (V.s < 1.05) por(1, 0, 0, true); else if (V.s > max) ampliar(max, V.ini[1], V.ini[2], true); else por(V.s, V.x, V.y, true);
        V.modo = resta ? "anda" : null; V.p0 = resta; V.x0 = V.x; V.y0 = V.y; V.rastro = resta ? [[ev.timeStamp, resta[0], resta[1]]] : [];
        return;
      }
      if (!V.p0) return;
      var a = V.rastro[0], dt = Math.max(16, ev.timeStamp - a[0]), vx = (p[0] - a[1]) / dt, vy = (p[1] - a[2]) / dt, dx = p[0] - V.p0[0], dy = p[1] - V.p0[1], fim = ev.type === "pointercancel";
      if (ev.timeStamp - V.rastro[V.rastro.length - 1][0] > 80) vx = vy = 0; /* parou o dedo antes de soltar: não é um arremesso */
      V.modo = V.p0 = null;
      V.d.removeAttribute("data-grab");
      if (modo === "anda") por(V.s, V.x + vx * 120, V.y + vy * 120, true);
      else if (modo === "lado") soltarFoto(!fim && (Math.abs(dx) > V.palco.clientWidth * 0.3 || Math.abs(vx) > 0.35) && vx * dx >= 0 ? (dx > 0 ? -1 : 1) : 0);
      else if (modo === "baixo") { if (!fim && (Math.abs(dy) > 110 || Math.abs(vy) > 0.5) && vy * dy >= 0) sairComFoto(dy); else soltarFoto(0); }
      else if (!modo && !fim) tocou(ev, p);
    }

    function tocou(ev, p) {
      if (segundo(ev, 500)) return; /* quem abre tudo com clique duplo fecharia o que acabou de abrir */
      if (V.mouse) { if (V.naFoto || V.s > 1.01) alternarZoom(p[0], p[1]); else fecharVisor(); return; } /* clique no preto fecha; toque no preto, não: é fácil demais encostar */
      if (V.toque && ev.timeStamp - V.toque[0] < 320 && Math.hypot(p[0] - V.toque[1], p[1] - V.toque[2]) < 36) { V.toque = null; alternarZoom(p[0], p[1], true); }
      else V.toque = [ev.timeStamp, p[0], p[1]];
    }

    /* Soltou: a foto desliza até o lugar e a troca acontece. Um toque no meio do caminho assenta na hora */
    function soltarFoto(n) {
      if (!V.lista[V.i + n]) n = 0;
      V.d.setAttribute("data-move", "");
      V.d.style.removeProperty("--yn-veil");
      parar(n ? V.q[V.i] : null);
      V.i += n;
      lugares(0);
      V.trocou = n;
      clearTimeout(V.relogio);
      V.relogio = setTimeout(assentar, menosMovimento(V.d) ? 0 : 200);
    }
    function assentar() {
      clearTimeout(V.relogio);
      V.d.removeAttribute("data-move"); V.d.removeAttribute("data-drag");
      if (V.trocou) { V.trocou = 0; mostrarFoto(); falar(rotuloDaFoto(), V.d); } else lugares(0);
    }
    function sairComFoto(dy) {
      if (menosMovimento(V.d) || devolverFoto()) return V.d.close();
      V.d.setAttribute("data-closing", ""); V.d.setAttribute("data-move", "");
      lugares(0, dy * 1.6);
      V.saindo = setTimeout(function () { if (V.d.open) V.d.close(); }, 120);
    }

    /* ---------- Ouvir ---------- */
    var tocando = null;  /* um por vez na página inteira: áudio daqui e vídeo do ver grande */
    var ritmo = 1;       /* a velocidade vale para todos: quem ouve a 1,5x ouve a fila toda assim */
    var arrasta = null, quadroPedido = 0, visto = -1, passo = 0, aDesenhar = [];

    function audioDe(e) { var c = perto(e, ".yn-audio"); return c && c.querySelector("audio"); }
    function caixaDe(a) { return a && a.tagName === "AUDIO" ? perto(a, ".yn-audio") : null; }
    function linhaDe(c) { return c.querySelector(".yn-audio__line"); }
    function duracao(a) { var d = a.duration; return d && isFinite(d) ? d : +a.getAttribute("data-seconds") || a._ynDura || 0; }
    function ondeEsta(a) { return a.ended ? 0 : a._ynIr != null ? a._ynIr : a._ynMede ? 0 : a.currentTime; }

    /* Barras com o desenho do som. Quem gravou já mediu (data-peaks): aqui nada é baixado para desenhar */
    function ondas(picos, n) {
      var d = "", i, k, v, l = picos.length, y;
      for (i = 0; i < n; i++) {
        for (v = 0, k = Math.floor(i * l / n); k < Math.max(Math.floor((i + 1) * l / n), Math.floor(i * l / n) + 1); k++) v = Math.max(v, +picos[k] || 0);
        y = Math.max(0.5, v);
        d += "M" + (i + 0.5) + " " + (10 - y).toFixed(1) + "V" + (10 + y).toFixed(1);
      }
      return d;
    }
    function onda(n, d) {
      var s = criar("span", "", '<svg class="yn-audio__wave" viewBox="0 0 ' + n + ' 20" preserveAspectRatio="none" aria-hidden="true"><path/></svg>').firstChild;
      if (d) s.firstChild.setAttribute("d", d);
      return s;
    }
    function barras(largura) { return Math.max(16, Math.min(64, Math.floor(largura / 4) || 40)); }

    function montarAudio(a) {
      var c = caixaDe(a);
      if (!c) return;
      if (!c.querySelector("[data-yn-play]")) {
        var b = botao("ghost yn-btn--icon", "", desenho("play") + desenho("pause")), v = botao("ghost yn-btn--sm", "", ""), l = criar("div", "yn-audio__line"), i = criar("input");
        b.setAttribute("data-yn-play", "");
        i.type = "range"; i.min = 0; i.max = 1; i.step = 1; i.value = 0;
        l.appendChild(i); l.appendChild(criar("span", "yn-audio__dot"));
        v.setAttribute("data-yn-speed", "");
        [b, l, criar("time", "yn-audio__time"), v].forEach(function (e) { c.insertBefore(e, c.querySelector(".yn-audio__drop")); });
        semEmbalo(l, function () { return arrasta === c; });
      }
      if (!a.hasAttribute("preload")) a.preload = a.hasAttribute("data-seconds") ? "none" : "metadata"; /* já se sabe quanto dura: só baixa quem for ouvir */
      vestirAudio(c, a);
      rotularRitmo(c);
      mostrar(c, a);
      if (a.error) falhou(c, a, false); else if (a.duration === Infinity) medir(a); /* já tinha carregado antes deste script */
    }
    aoSurgir(".yn-audio > audio", montarAudio);

    /* Nome e desenho do som são do áudio de agora: no React com chave por posição, o mesmo elemento passa a ser o recado de outra pessoa */
    function vestirAudio(c, a) {
      var nome = a.getAttribute("data-name"), p = a.getAttribute("data-peaks") || "", l = linhaDe(c), i = l && l.querySelector("input");
      rotularTocar(c, a, !a.paused);
      if (i) i.setAttribute("aria-label", "Posição" + (nome ? " em " + nome : " no áudio"));
      if (!l || (l._ynPicos || "") === p) return;
      l._ynPicos = p;
      if (!aDesenhar.length) Promise.resolve().then(desenharOndas);
      aDesenhar.push(l);
    }

    /* Primeiro lê a largura de todas, depois desenha: ler e escrever uma por uma refazia a tela inteira a cada áudio da conversa */
    function desenharOndas() {
      aDesenhar.splice(0).map(function (l) { return [l, barras(l.clientWidth)]; }).forEach(function (x) {
        var l = x[0], n = x[1], p = l._ynPicos, ponto = l.querySelector(".yn-audio__dot"), d;
        [].slice.call(l.querySelectorAll(".yn-audio__wave")).forEach(function (o) { o.remove(); });
        l.toggleAttribute("data-wave", /^\d{8,}$/.test(p));
        if (!l.hasAttribute("data-wave")) return;
        d = ondas(p, n);
        l.insertBefore(onda(n, d), ponto); l.insertBefore(onda(n, d), ponto);
      });
    }

    function rotularRitmo(c) {
      var v = c.querySelector("[data-yn-speed]"), t = String(ritmo).replace(".", ",") + "x";
      if (!v) return;
      escrever(v, t);
      if (v.getAttribute("aria-label") !== "Velocidade " + t) v.setAttribute("aria-label", "Velocidade " + t);
    }

    /* Parado no começo mostra quanto dura; andando, onde está. t vem de fora enquanto a pessoa arrasta */
    function mostrar(c, a, t) {
      var l = linhaDe(c), i = l && l.querySelector("input"), d = duracao(a), comeco;
      if (t == null) t = ondeEsta(a);
      comeco = a.paused && t < 0.05 && arrasta !== c;
      if (l) { l.style.setProperty("--yn-at", d ? Math.min(1, t / d).toFixed(4) : 0); if (l.hasAttribute("data-on") === comeco) l.toggleAttribute("data-on", !comeco); }
      escrever(c.querySelector(".yn-audio__time"), comeco ? (d ? tempo(Math.max(1, Math.round(d))) : "") : tempo(t));
      /* Com o foco na linha e o áudio tocando, o leitor de tela falaria cada segundo por cima da voz: espera a pausa */
      if (!i || (doc.activeElement === i && !a.paused && arrasta !== c && !a._ynAndou)) return;
      a._ynAndou = false;
      i.max = Math.max(1, Math.ceil(d));
      i.value = Math.round(t);
      i.setAttribute("aria-valuetext", d ? tempo(t) + " de " + tempo(Math.max(1, Math.round(d))) : tempo(t));
    }

    function estado(c, e) { if (e) c.setAttribute("data-state", e); else c.removeAttribute("data-state"); }

    function alternar(a) {
      var c = caixaDe(a);
      if (!c) return;
      if (a._ynMede) { a._ynToca = !a._ynToca; return; }
      if (!a.paused) return a.pause();
      if (a.error || c.getAttribute("data-state") === "error") { limparFalha(c); a.load(); }
      a._ynPediu = true;
      a.defaultPlaybackRate = a.playbackRate = ritmo;
      var p = a.play();
      if (p) p.catch(function (e) { /* pausou antes de começar não é erro. O que não toca chega pelo evento error */
        if (e && e.name === "NotSupportedError" && !a.error) falhou(c, a, true);
      });
    }

    function irNoAudio(a, t) {
      var c = caixaDe(a), d = duracao(a);
      t = Math.max(0, d ? Math.min(t, d - 0.1) : t);
      a._ynAndou = true;
      if (a.readyState && !a._ynMede) { a._ynIr = null; a.currentTime = t; } else a._ynIr = t; /* ainda não carregou: vai para lá quando chegar */
      mostrar(c, a, t);
    }

    /* A gravação do Chrome de antes da versão 140 não diz quanto dura (o navegador responde Infinity). Pular para o fim faz ele descobrir */
    function medir(a) {
      if (a._ynMede || a.duration !== Infinity || a.hasAttribute("data-seconds")) return;
      var ia = !a.paused, limite;
      a._ynMede = true; a._ynToca = ia;
      if (ia) a.pause();
      function viu() { if (isFinite(a.duration)) pronto(); }
      function pronto() {
        if (!a._ynMede) return;
        clearTimeout(limite); a.removeEventListener("durationchange", viu);
        a._ynMede = false;
        a.currentTime = a._ynIr || 0; a._ynIr = null;
        if (caixaDe(a)) mostrar(caixaDe(a), a);
        if (a._ynToca) alternar(a);
      }
      limite = setTimeout(pronto, 1500); /* o Firefox não descobre: toca assim mesmo, sem o total */
      a.addEventListener("durationchange", viu);
      try { a.currentTime = 1e101; } catch (e) { pronto(); }
    }

    function limparFalha(c) {
      var f = c.querySelector(".yn-audio__fail"), tinha = f && f.contains(doc.activeElement), b = c.querySelector("[data-yn-play]");
      if (f) f.remove();
      if (c.getAttribute("data-state") === "error") estado(c, "");
      if (tinha && b) b.focus({ preventScroll: true }); /* o "Tentar de novo" saiu: o foco fica no Ouvir */
    }

    /* Não tocou. Sem internet, a saída é tentar de novo; formato que este aparelho não conhece, é baixar */
    function falhou(c, a, fala) {
      var rede = semRede(a), f = criar("div", "yn-audio__fail"), p = criar("p", "yn-audio__text"), s;
      var tinha = c.contains(doc.activeElement);
      clearTimeout(a._ynEspera);
      if (!a.paused) a.pause(); /* o Firefox acusa o erro e às vezes continua andando */
      limparFalha(c);
      p.textContent = rede ? "Sem internet." : "Não toca aqui.";
      if (rede) { s = botao("secondary yn-btn--sm", "", ""); s.textContent = "Tentar de novo"; s.setAttribute("data-yn-play", ""); }
      else s = linkDeBaixar("Baixar para ouvir", a.currentSrc || a.src || (a.querySelector("source") || {}).src, a.getAttribute("data-name") || "");
      f.appendChild(p); f.appendChild(s);
      c.insertBefore(f, c.querySelector(".yn-audio__drop"));
      estado(c, "error");
      if (tinha) s.focus({ preventScroll: true });
      if (fala) falar(p.textContent + " " + s.textContent + ".", c);
    }

    /* O ponto anda a cada quadro só enquanto toca, e só escreve quando ele muda meio pixel de lugar */
    function rodar() {
      quadroPedido = 0;
      var a = tocando, c = caixaDe(a);
      if (!c || a.paused || !c.isConnected) return;
      var t = a.currentTime;
      if (arrasta !== c && !a._ynMede && (Math.abs(t - visto) * passo >= 0.5 || Math.floor(t) !== Math.floor(visto))) { visto = t; mostrar(c, a, t); }
      quadroPedido = global.requestAnimationFrame(rodar);
    }
    function correr(c, a) {
      var l = linhaDe(c);
      visto = -1;
      passo = menosMovimento(c) || !l ? 0 : l.clientWidth / (duracao(a) || 60);
      if (!quadroPedido) quadroPedido = global.requestAnimationFrame(rodar);
    }

    /* Os eventos do áudio não sobem, mas passam pela captura: um ouvinte serve para todos, inclusive os que o React criar depois */
    var OUVE = {
      play: function (a, c) {
        if (tocando && tocando !== a) tocando.pause();
        tocando = a;
        if (!c) return;
        a.playbackRate = ritmo;
        limparFalha(c); estado(c, "playing"); rotularTocar(c, a, true);
        esperar(a, c); correr(c, a);
      },
      playing: function (a, c) { if (!c) return; clearTimeout(a._ynEspera); estado(c, "playing"); correr(c, a); },
      waiting: function (a, c) { if (c) esperar(a, c); },
      seeked: function (a, c) { if (c && arrasta !== c) mostrar(c, a); }, /* o sistema também pode levar a um ponto: audio.currentTime = 42 */
      pause: function (a, c) { if (!c) return; clearTimeout(a._ynEspera); if (c.getAttribute("data-state") !== "error") estado(c, ""); rotularTocar(c, a, false); mostrar(c, a); },
      ended: function (a, c) { if (!isFinite(a.duration) && a.currentTime) a._ynDura = a.currentTime; if (c) mostrar(c, a); },
      loadedmetadata: function (a, c) {
        if (!c) return;
        limparFalha(c);
        if (a.duration === Infinity) medir(a);
        if (a._ynIr != null && !a._ynMede) { a.currentTime = a._ynIr; a._ynIr = null; }
        if (!a._ynMede) mostrar(c, a);
      },
      emptied: function (a, c) { if (!c) return; a._ynMede = false; a._ynIr = null; limparFalha(c); if (a.paused) estado(c, ""); vestirAudio(c, a); mostrar(c, a); }, /* o sistema trocou o arquivo */
      error: function (a, c) { if (c) falhou(c, a, a._ynPediu); }
    };
    function esperar(a, c) { /* internet boa não vê o girando */
      clearTimeout(a._ynEspera);
      if (a.readyState < 3) a._ynEspera = setTimeout(function () { if (!a.paused && a.readyState < 3) estado(c, "loading"); }, 300);
    }
    function rotularTocar(c, a, sim) {
      var b = c.querySelector("[data-yn-play]"), nome = a.getAttribute("data-name");
      if (b) b.setAttribute("aria-label", (sim ? "Pausar" : "Ouvir") + (nome ? " " + nome : ""));
    }
    Object.keys(OUVE).forEach(function (n) {
      doc.addEventListener(n, function (ev) {
        var t = ev.target, a = t.tagName === "SOURCE" ? t.parentNode : t;
        if (!a || !(a.tagName === "AUDIO" || a.tagName === "VIDEO")) return;
        var c = caixaDe(a);
        if (!c && !perto(a, ".yn-viewer")) return;
        if (a._ynMede && n !== "error" && n !== "emptied") return; /* medindo: a ida até o fim não aparece */
        if (t !== a) return setTimeout(function () { if (a.networkState === 3) OUVE.error(a, c); }, 0); /* <source>: só vale quando o último também falhou */
        OUVE[n](a, c);
      }, true);
    });

    /* Arrastar pela linha. No dedo, só depois de andar de lado: quem encosta para rolar a conversa não perde o lugar */
    function arrastar(l, ev) {
      var a = audioDe(l), c = caixaDe(a), r = l.getBoundingClientRect(), x0 = ev.clientX, valendo = ev.pointerType === "mouse";
      if (!duracao(a)) { if (!a.readyState) a.load(); return; }
      function t(e) { return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * duracao(a); }
      function mexeu(e) { if (e.pointerId !== ev.pointerId || (!valendo && Math.abs(e.clientX - x0) < 4)) return; valendo = true; arrasta = c; mostrar(c, a, t(e)); }
      function largou(e) {
        if (e.pointerId !== ev.pointerId) return;
        l.removeEventListener("pointermove", mexeu); l.removeEventListener("pointerup", largou); l.removeEventListener("pointercancel", largou);
        arrasta = null;
        if (e.type === "pointerup") irNoAudio(a, t(e)); else mostrar(c, a);
        var i = l.querySelector("input"); if (i) i.focus({ preventScroll: true }); /* as setas continuam de onde o dedo parou */
      }
      try { l.setPointerCapture(ev.pointerId); } catch (e) { /* o dedo já saiu */ }
      l.addEventListener("pointermove", mexeu); l.addEventListener("pointerup", largou); l.addEventListener("pointercancel", largou);
      if (valendo) mexeu(ev);
    }

    function teclaNaLinha(ev) {
      var i = ev.target, a = i.type === "range" && perto(i, ".yn-audio__line") && audioDe(i);
      if (!a || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var d = duracao(a), t = ondeEsta(a), p = d > 30 ? 5 : 1, k = ev.key, n;
      if (k === " " || k === "Enter") { ev.preventDefault(); return alternar(a); }
      n = k === "ArrowRight" || k === "ArrowUp" ? t + p : k === "ArrowLeft" || k === "ArrowDown" ? t - p : k === "PageUp" ? t + p * 3 : k === "PageDown" ? t - p * 3 : k === "Home" ? 0 : k === "End" ? d : null;
      if (n == null) return;
      ev.preventDefault();
      irNoAudio(a, n);
    }

    function trocarRitmo() {
      ritmo = ritmo === 1 ? 1.5 : ritmo === 1.5 ? 2 : 1;
      cada(".yn-audio", rotularRitmo);
      if (caixaDe(tocando)) tocando.playbackRate = ritmo;
      falar("Velocidade " + String(ritmo).replace(".", ",") + "x");
    }

    /* ---------- Gravar ---------- */
    /* mp4 primeiro: todo iPhone toca. O webm (Firefox) só toca nele a partir do iOS 17.4 */
    var TIPOS = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
    var LONGE = 60000;    /* ms com a aba escondida até parar e guardar o que gravou */
    var gravando = null;  /* um microfone por vez na página inteira */
    var prontas = [];     /* gravadas e ainda não mandadas. A de uma tela que já saiu é solta da memória quando aparece outro gravador */

    function varrer() { prontas = prontas.filter(function (g) { if (g.url && !g.c.isConnected) { URL.revokeObjectURL(g.url); g.url = null; } return g.url; }); }

    aoSurgir("[data-yn-record]", function (c) {
      var barra = perto(c, ".yn-composer"), g = c._ynG = { c: c, vez: 0, esperam: [] };
      g.b = botao(barra ? "ghost yn-btn--icon" : "secondary", "", "");
      g.b.setAttribute("data-yn-mic", "");
      g.curto = !!barra;
      varrer();
      repouso(g);
    });

    /* O botão é sempre o mesmo, de gravar a parar: quem usa o teclado não perde o foco no meio */
    function vestir(g, nome, html, classe) {
      g.b.className = "yn-btn yn-btn--" + classe;
      g.b.innerHTML = html;
      if (/--icon/.test(classe)) g.b.setAttribute("aria-label", nome); else { g.b.removeAttribute("aria-label"); g.b.appendChild(doc.createTextNode(nome)); }
    }
    function encher(g, filhos) { /* troca o miolo sem tirar o botão do lugar, que perderia o foco */
      var c = g.c, meio = filhos.indexOf(g.b);
      if (g.b.parentNode !== c) c.appendChild(g.b);
      [].slice.call(c.childNodes).forEach(function (n) { if (filhos.indexOf(n) < 0) n.remove(); });
      filhos.forEach(function (n, i) { if (i !== meio) c.insertBefore(n, i < meio ? g.b : null); });
    }
    function focar(g, alvo, tinha) { if (tinha && alvo) alvo.focus({ preventScroll: true }); }

    function repouso(g) {
      var tinha = g.c.contains(doc.activeElement);
      g.estado = ""; g.arq = null;
      if (g.url) { URL.revokeObjectURL(g.url); g.url = null; }
      estado(g.c, ""); g.c.removeAttribute("data-ready"); g.c.removeAttribute("data-ending");
      vestir(g, "Gravar áudio", desenho("mic"), g.curto ? "ghost yn-btn--icon" : "secondary");
      g.b.removeAttribute("aria-disabled"); g.b.removeAttribute("data-yn-stop"); g.b.hidden = false;
      encher(g, [g.b]);
      focar(g, g.b, tinha);
    }

    function abrir(g) {
      var md = navigator.mediaDevices, vez = ++g.vez;
      if (g.fechaAviso) { g.fechaAviso(); g.fechaAviso = null; } /* começou outra: o Desfazer da que foi jogada fora sai */
      if (!global.isSecureContext) return problema(g, "O navegador só libera o microfone em endereço https.", true);
      if (!md || !md.getUserMedia || !global.MediaRecorder) return problema(g, "Este navegador não grava áudio. Abra no Chrome, no Edge ou no Safari atual.", true);
      if (gravando) encerrar(gravando);
      if (tocando) tocando.pause();
      gravando = g; g.estado = "opening";
      g.c.removeAttribute("data-ready");
      vestir(g, "Parar", desenho("square"), "ghost yn-btn--sm");
      g.b.setAttribute("data-yn-stop", "");
      var x = botao("ghost yn-btn--icon", "Cancelar", desenho("x"));
      x.setAttribute("data-yn-cancel", "");
      aguardar(g, "Abrindo o microfone", [x]);
      md.getUserMedia({ audio: true }).then(function (fluxo) {
        if (vez !== g.vez || !g.c.isConnected) return calar(fluxo); /* a pessoa desistiu, ou a tela mudou, antes de abrir */
        comecar(g, fluxo, x);
      }, function (e) { if (vez === g.vez) { largar(g); problema(g, porque(e)); } });
    }

    function aguardar(g, texto, antes) {
      var p = criar("p", "yn-audio__text");
      p.textContent = g.curto ? texto.split(" ")[0] : texto; /* na barra da conversa cabe uma palavra: com a frase inteira ela descia de linha, e a barra crescia e encolhia a cada gravação */
      estado(g.c, "opening"); g.b.setAttribute("aria-disabled", "true"); /* desligado sem perder o foco */
      encher(g, antes.concat(criar("span", "yn-spinner"), p, g.b));
      falar(texto, g.c);
    }

    function calar(fluxo) { fluxo.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); }

    /* Solta tudo o que a gravação segurou: microfone, medidor do som, tela acesa e relógio */
    function largar(g) {
      clearInterval(g.relogio); clearTimeout(g.queda); clearTimeout(g.longe);
      if (g.fluxo) calar(g.fluxo);
      if (g.som) g.som.close().catch(function () {});
      if (g.tela) g.tela.release().catch(function () {});
      g.fluxo = g.som = g.ouvido = g.tela = null;
      if (gravando === g) gravando = null;
    }

    function comecar(g, fluxo, x) {
      var tipo = [g.c.getAttribute("data-type")].concat(TIPOS).filter(function (t) { return t && global.MediaRecorder.isTypeSupported(t); })[0], rec;
      g.fluxo = fluxo;
      try { rec = new MediaRecorder(fluxo, { mimeType: tipo, audioBitsPerSecond: /mp4/.test(tipo) ? 96000 : 32000 }); } /* 96 mil é o menor AAC que o Windows aceita */
      catch (e) { try { rec = new MediaRecorder(fluxo); } catch (e2) { largar(g); return problema(g, porque(e2)); } }
      g.rec = rec; g.partes = []; g.picos = []; g.maior = 0; g.segundos = null; g.cancelou = false; g.recado = "";
      rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) g.partes.push(ev.data); };
      rec.onstop = function () { fechar(g, rec); };
      rec.onerror = function (ev) { if (global.console) console.error("YNPecas: a gravação parou.", ev.error || ev); encerrar(g, "A gravação parou antes da hora. O que deu para gravar está aqui."); };
      fluxo.getAudioTracks().forEach(function (t) { t.onended = function () { encerrar(g, "O microfone desligou. O que deu para gravar está aqui."); }; });
      medidor(g);
      acender(g);
      g.hora = criar("time", "yn-audio__time"); g.hora.textContent = "0:00";
      g.nivel = criar("span", "yn-audio__level"); g.nivel.setAttribute("aria-hidden", "true");
      estado(g.c, "recording"); g.estado = "recording";
      g.b.removeAttribute("aria-disabled");
      encher(g, [x, criar("span", "yn-audio__live"), g.hora, g.nivel, g.b]);
      g.n = barras(g.nivel.clientWidth); g.barras = onda(g.n); g.nivel.appendChild(g.barras);
      g.desde = agora();
      try { rec.start(); } catch (e) { g.rec = null; largar(g); return problema(g, porque(e)); }
      g.relogio = setInterval(function () { tique(g); }, 100);
      falar("Gravando", g.c);
    }

    function acender(g) { /* tela apagada para a gravação no celular */
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (t) { if (g.fluxo) g.tela = t; else t.release(); }, function () { /* pouca bateria: a tela pode apagar */ });
    }

    function medidor(g) { /* sem o medidor a gravação segue: some só o desenho */
      try {
        g.som = new (global.AudioContext || global.webkitAudioContext)();
        g.ouvido = g.som.createAnalyser(); g.ouvido.fftSize = 1024;
        g.som.createMediaStreamSource(g.fluxo).connect(g.ouvido);
        g.amostra = new Uint8Array(1024);
        if (g.som.state === "suspended") g.som.resume().catch(function () {});
      } catch (e) { g.ouvido = null; }
    }
    function altura(g) {
      if (!g.ouvido) return 0;
      var i, m = 0;
      g.ouvido.getByteTimeDomainData(g.amostra);
      for (i = 0; i < g.amostra.length; i++) m = Math.max(m, Math.abs(g.amostra[i] - 128));
      return Math.min(1, Math.sqrt(m / 128) * 1.1);
    }

    function limite(g) { return parseFloat(g.c.getAttribute("data-max")) || 300; }

    function tique(g) {
      var s = (agora() - g.desde) / 1000, falta = limite(g) - s, n = altura(g), fim = falta <= Math.min(10, limite(g) / 3);
      if (!g.c.isConnected) return abandonar(g);               /* saiu da tela: solta o microfone e esquece */
      if (!g.c.getClientRects().length) return encerrar(g);    /* a janela ou a aba em volta fechou: solta e guarda */
      g.maior = Math.max(g.maior, n);
      while (g.picos.length < s * 10) g.picos.push(Math.round(n * 9)); /* dez por segundo, mesmo com o relógio atrasado pela aba escondida */
      if (g.ouvido && g.som.state === "running" && s > 4 && g.maior < 0.12) semSom(g, true); else { semSom(g, false); desenhar(g); }
      escrever(g.hora, fim ? "faltam " + Math.max(1, Math.ceil(falta)) + " s" : tempo(s));
      if (fim && !g.c.hasAttribute("data-ending")) { g.c.setAttribute("data-ending", ""); falar("Faltam " + Math.ceil(falta) + " segundos", g.c); }
      if (falta <= 0) encerrar(g, "A gravação chegou ao limite de " + tempo(limite(g)) + ".");
    }

    /* As últimas barras, com a de agora na direita. Antes de haver som, só os pontos da linha */
    function desenhar(g) {
      var l = g.picos.slice(-g.n);
      while (l.length < g.n) l.unshift(0);
      g.barras.firstChild.setAttribute("d", ondas(l, g.n));
      if (g.barras.animate && !menosMovimento(g.c)) g.barras.animate([{ transform: "translateX(" + 100 / g.n + "%)" }, { transform: "none" }], 100); /* desliza de uma barra à outra, em vez de pular */
    }
    /* Microfone mudo no aparelho grava silêncio. Melhor saber agora do que depois de falar dois minutos */
    function semSom(g, sim) {
      if (sim === !!g.mudo) return;
      if (sim) { g.mudo = criar("p", "yn-audio__text"); g.mudo.textContent = "Sem som. Confira o microfone."; g.nivel.hidden = true; g.c.insertBefore(g.mudo, g.nivel); falar(g.mudo.textContent, g.c); }
      else { g.mudo.remove(); g.mudo = null; g.nivel.hidden = false; }
    }

    /* Para e guarda. No meio da abertura, desiste */
    function encerrar(g, recado) {
      if (g.estado === "opening") { g.vez++; largar(g); repouso(g); return; }
      if (!g.rec || g.segundos != null) return;
      g.segundos = (agora() - g.desde) / 1000; g.recado = recado || "";
      clearInterval(g.relogio);
      g.queda = setTimeout(function () { /* o navegador demorou: o microfone já é solto, e a gravação ainda tem dez segundos para chegar */
        if (g.cancelou) return fechar(g, g.rec);
        largar(g); aguardar(g, "Guardando a gravação", []);
        g.queda = setTimeout(function () { fechar(g, g.rec); }, 10000);
      }, 1500);
      try { if (g.rec.state === "inactive") fechar(g, g.rec); else g.rec.stop(); } catch (e) { fechar(g, g.rec); }
    }
    function abandonar(g) { /* a peça saiu da página: ninguém vai ouvir isto */
      g.vez++; g.cancelou = true;
      if (g.rec) { g.rec.ondataavailable = g.rec.onstop = g.rec.onerror = null; try { if (g.rec.state !== "inactive") g.rec.stop(); } catch (e) { /* já tinha parado */ } }
      g.rec = null;
      largar(g);
      entregar(g, null);
    }

    function fechar(g, rec) {
      if (!rec || g.rec !== rec) return;
      if (g.segundos == null) g.segundos = (agora() - g.desde) / 1000; /* parou sozinho */
      g.rec = null; g.mudo = null;
      largar(g);
      var tipo = (rec.mimeType || (g.partes[0] && g.partes[0].type) || "audio/webm").split(";")[0], b = new Blob(g.partes, { type: tipo });
      var fim = { seconds: Math.round(g.segundos * 10) / 10, peaks: resumir(g.picos) };
      g.partes = [];
      if (!g.c.isConnected) return entregar(g, null);
      if (b.size < 100 || g.segundos < 0.6) {
        repouso(g); entregar(g, null);
        if (!g.cancelou) avisar(g.segundos < 0.6 ? "Ficou curto demais. Grave de novo." : "O navegador não entregou a gravação. Grave de novo.");
        return;
      }
      comDuracao(b, g.segundos * 1000).then(function (partes) {
        fim.file = new File([partes], nomeDaGravacao(tipo), { type: tipo });
        if (g.cancelou) { repouso(g); entregar(g, null); oferecer(g, fim); return; }
        guardar(g, fim);
        if (g.recado) avisar(g.recado);
      });
    }

    function nomeDaGravacao(tipo) {
      var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
      return "audio-" + d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "-" + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) + (/mp4|aac/.test(tipo) ? ".m4a" : /ogg/.test(tipo) ? ".ogg" : ".webm");
    }

    /* Desenho do som em até 64 números de 0 a 9: cabe numa coluna de texto e aparece igual para quem recebe */
    function resumir(picos) {
      var n = Math.min(64, picos.length), i, k, m, r = "";
      for (i = 0; i < n; i++) { for (m = 0, k = Math.floor(i * picos.length / n); k < Math.floor((i + 1) * picos.length / n); k++) m = Math.max(m, picos[k]); r += m; }
      return r.length < 8 ? "" : r;
    }

    /* O webm do Firefox diz que dura 0 e o do Chrome antigo não diz nada: a posição não andaria, e quem recebe não veria o tempo.
       Escreve a duração no cabeçalho do arquivo, que é onde ela deveria estar */
    function comDuracao(b, ms) {
      if (!/webm/.test(b.type) || !b.arrayBuffer) return Promise.resolve(b);
      return b.arrayBuffer().then(function (x) { return anotar(new Uint8Array(x), ms); }).catch(function () { return b; });
    }
    function anotar(b, ms) {
      var i, k, n = Math.min(b.length, 4096) - 24, larg = 1, tam, ini, fim, v = new DataView(b.buffer), c;
      for (i = 0; i < n; i++) if (b[i] === 0x15 && b[i + 1] === 0x49 && b[i + 2] === 0xA9 && b[i + 3] === 0x66) break; /* Info */
      if (i >= n) return b;
      i += 4;
      while (larg < 8 && !(b[i] & (0x80 >> (larg - 1)))) larg++;
      tam = b[i] & (0xFF >> larg);
      for (k = 1; k < larg; k++) tam = tam * 256 + b[i + k];
      ini = i + larg; fim = ini + tam;
      if (fim > b.length) return b;
      for (k = ini; k < fim - 6; k++) if (b[k] === 0x44 && b[k + 1] === 0x89) { /* Duration: só escreve por cima de zero */
        if (b[k + 2] === 0x88 && !v.getFloat64(k + 3)) v.setFloat64(k + 3, ms);
        else if (b[k + 2] === 0x84 && !v.getFloat32(k + 3)) v.setFloat32(k + 3, ms);
        return b;
      }
      if (tam + 11 >= Math.pow(2, 7 * larg) - 1) return b;
      c = new Uint8Array(b.length + 11);
      c.set(b.subarray(0, fim)); c.set(b.subarray(fim), fim + 11);
      for (tam += 11, k = larg - 1; k >= 0; k--) { c[i + k] = tam % 256; tam = Math.floor(tam / 256); }
      c[i] |= 0x80 >> (larg - 1);
      c[fim] = 0x44; c[fim + 1] = 0x89; c[fim + 2] = 0x88;
      new DataView(c.buffer).setFloat64(fim + 3, ms);
      return c;
    }

    /* Pronto para ouvir antes de mandar: o mesmo player, com o lixo no fim */
    function guardar(g, arq) {
      var a = criar("audio"), x = botao("ghost yn-btn--icon yn-audio__drop", "Descartar a gravação", desenho("trash")), tinha = g.c.contains(doc.activeElement);
      g.estado = "ready"; g.arq = arq; g.url = URL.createObjectURL(arq.file); prontas.push(g);
      a.preload = "metadata";
      a.setAttribute("data-seconds", arq.seconds);
      if (arq.peaks) a.setAttribute("data-peaks", arq.peaks);
      a.src = g.url;
      x.setAttribute("data-yn-discard", "");
      g.b.removeAttribute("data-yn-stop");
      estado(g.c, ""); g.c.removeAttribute("data-ending"); g.c.setAttribute("data-ready", "");
      g.c.replaceChildren(a, x);
      montarAudio(a);
      focar(g, g.c.querySelector("[data-yn-play]"), tinha);
      falar("Gravação pronta, " + tempo(Math.round(arq.seconds)), g.c);
      contar(g.c, "yn-recorded", arq);
      entregar(g, arq);
    }

    function entregar(g, arq) { g.esperam.splice(0).forEach(function (f) { f(arq); }); }

    function oferecer(g, arq) { /* jogou fora sem querer: a gravação ainda está na memória */
      g.fechaAviso = avisar("Gravação descartada.", { desfazer: function () { g.fechaAviso = null; if (g.c.isConnected && !g.estado) guardar(g, arq); } });
    }
    function descartar(g) {
      var arq = g.arq, a = g.c.querySelector("audio");
      if (!arq) return;
      if (a) a.pause();
      repouso(g);
      contar(g.c, "yn-discarded", null);
      oferecer(g, arq);
    }

    /* O que dizer em cada recusa. O navegador responde em inglês técnico, e cada caso tem uma saída diferente */
    function porque(e) {
      var n = (e && e.name) || "", m = String((e && e.message) || ""), regra = doc.permissionsPolicy || doc.featurePolicy;
      if (global.console) console.warn("YNPecas: microfone não abriu.", e);
      if (n === "NotAllowedError" || n === "SecurityError") {
        if (regra && regra.allowsFeature && !regra.allowsFeature("microphone")) {
          if (global.console) console.error('YNPecas: o cabeçalho Permissions-Policy do site barra o microfone. No vercel.json, troque microphone=() por microphone=(self).');
          return "O microfone está desligado neste sistema. Avise quem cuida dele.";
        }
        if (/system/i.test(m)) return "O aparelho não deixa o navegador usar o microfone. Libere na privacidade do aparelho.";
        if (/dismiss/i.test(m)) return "Para gravar, escolha Permitir quando o navegador perguntar.";
        return "O microfone está bloqueado para este site. Libere nas permissões do navegador.";
      }
      if (n === "NotFoundError" || n === "OverconstrainedError" || n === "DevicesNotFoundError") return "Nenhum microfone encontrado. Conecte um e tente de novo.";
      if (n === "NotReadableError" || n === "AbortError") return "Outro programa está usando o microfone. Feche a chamada e tente de novo.";
      return "Não deu para abrir o microfone.";
    }
    function problema(g, texto, semSaida) {
      var tinha = g.c.contains(doc.activeElement), p = criar("p", "yn-audio__text"), x = botao("ghost yn-btn--icon", "Fechar o aviso", desenho("x"));
      g.estado = "blocked";
      p.textContent = texto;
      g.b.removeAttribute("data-yn-stop"); g.b.removeAttribute("aria-disabled");
      vestir(g, "Tentar de novo", "", "secondary yn-btn--sm");
      g.b.hidden = !!semSaida; /* aqui tentar de novo daria no mesmo */
      x.setAttribute("data-yn-close-note", "");
      estado(g.c, "blocked");
      encher(g, [p, g.b, x]);
      focar(g, semSaida ? x : g.b, tinha);
      falar(texto, g.c);
      entregar(g, null);
    }

    /* Para o sistema: depois de mandar, limpa sem perguntar; e quem aperta Enviar no meio da gravação recebe o arquivo quando ele fechar */
    function gravadorDe(el) { return el && el._ynG; }
    /* Com a gravação junto, limpa só ela: enquanto a mensagem ia, a pessoa pode ter começado a gravar a próxima */
    P.limparAudio = function (el, qual) { var g = gravadorDe(el); if (!g || (qual !== undefined && (!qual || g.arq !== qual))) return; if (g.estado === "opening") return encerrar(g); if (g.rec) abandonar(g); var a = g.c.querySelector("audio"); if (a) a.pause(); repouso(g); };
    P.pararAudio = function (el) {
      var g = gravadorDe(el);
      return new Promise(function (ok) {
        if (!g || g.arq || (!g.rec && g.estado !== "opening")) return ok(g ? g.arq : null);
        g.esperam.push(ok);
        var abria = g.estado === "opening";
        encerrar(g);
        if (abria) entregar(g, null);
      });
    };

    doc.addEventListener("visibilitychange", function () {
      if (!gravando) return;
      clearTimeout(gravando.longe);
      if (doc.hidden) { gravando.foi = agora(); gravando.longe = setTimeout(longe, LONGE); }
      else if (gravando.foi && agora() - gravando.foi > LONGE) longe(); /* o celular para o relógio com a tela apagada: confere na volta */
      else { gravando.foi = 0; acender(gravando); } /* o navegador apaga o pedido quando a aba se esconde */
    });
    function longe() { if (gravando) { gravando.foi = 0; encerrar(gravando, "A gravação parou porque a tela ficou escondida por um minuto. O que deu para gravar está aqui."); } }
    global.addEventListener("pagehide", function () { if (gravando) { var g = gravando; encerrar(g); largar(g); } });

    /* ---------- Cliques e teclas ---------- */
    doc.addEventListener("click", function (ev) {
      var t = ev.target, e;
      if (!t || !t.closest || ev.defaultPrevented) return;
      if ((e = t.closest("[data-yn-play]")) && audioDe(e)) return alternar(audioDe(e));
      if ((e = t.closest("[data-yn-speed]")) && perto(e, ".yn-audio")) return trocarRitmo();
      if ((e = t.closest("[data-yn-mic], [data-yn-cancel], [data-yn-discard], [data-yn-close-note]")) && perto(e, "[data-yn-record]")) {
        var g = gravadorDe(perto(e, "[data-yn-record]"));
        if (!g || (segundo(ev) && g.estado !== "blocked")) return;
        anotarClique(ev);
        if (e.hasAttribute("data-yn-discard")) return descartar(g);
        if (e.hasAttribute("data-yn-close-note")) return repouso(g);
        if (e.hasAttribute("data-yn-cancel")) { g.cancelou = true; return encerrar(g); }
        if (e.getAttribute("aria-disabled") === "true") return;
        return g.rec ? encerrar(g) : abrir(g);
      }
      /* "mais 7" numa lista que deixa tirar, ou com arquivo que o ver grande não abre (PDF): mostra todos ali mesmo, em vez da foto */
      if ((e = t.closest(".yn-gallery__item[data-more]"))) {
        var lista = perto(e, ".yn-gallery");
        if (!e.hasAttribute("data-yn-view") || lista.querySelector("[data-yn-remove]") || [].some.call(lista.querySelectorAll("[data-over]"), function (li) { return !li.querySelector("[data-yn-view]"); })) {
          ev.preventDefault(); lista.setAttribute("data-open", ""); limitar(lista); return;
        }
      }
      if ((e = t.closest("[data-yn-remove]"))) { if (!segundo(ev)) { anotarClique(ev); tirar(e); } return; }
      if ((e = t.closest("[data-yn-retry]"))) return tentar(e);
      if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return; /* abrir em outra aba continua sendo do navegador */
      if ((e = t.closest("a[data-yn-download]"))) { if (deFora(e)) { ev.preventDefault(); baixar(e); } return; }
      if (!(e = t.closest("[data-yn-view]")) || !global.HTMLDialogElement) return;
      ev.preventDefault();
      anotarClique(ev);
      ver(e);
    });
    /* Enter que ficou apertado (mão que treme, tecla presa) repete o clique: tiraria uma foto atrás da outra, ou gravaria e pararia */
    doc.addEventListener("keydown", function (ev) { if (ev.repeat && ev.key === "Enter" && perto(ev.target, "[data-yn-remove], [data-yn-record] .yn-btn")) ev.preventDefault(); });
    doc.addEventListener("pointerdown", function (ev) { var l = !ev.button && ev.isPrimary && perto(ev.target, ".yn-audio__line"); if (l && audioDe(l)) arrastar(l, ev); });
    doc.addEventListener("keydown", teclaNaLinha);
    doc.addEventListener("input", function (ev) { var i = ev.target, a = i.type === "range" && perto(i, ".yn-audio__line") && audioDe(i); if (a) irNoAudio(a, +i.value); }); /* o gesto do VoiceOver e do TalkBack chega por aqui */
    ["load", "error"].forEach(function (n) {
      doc.addEventListener(n, function (ev) {
        var i = ev.target;
        if (!i || i.tagName !== "IMG" || !perto(i, ".yn-gallery__item")) return;
        if (n === "error") semFoto(i); else perto(i, ".yn-gallery__item").removeAttribute("data-broken");
      }, true);
    });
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
