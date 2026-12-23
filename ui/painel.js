/*
 * SystemDesing — Número no tempo e o que sai do sistema v0.10.0
 * CPDTech · Sistemas & Consultoria
 * https://github.com/Yanunesxz/SystemDesing
 *
 * Período ("este mês contra os mesmos dias do mês passado"), linha no tempo desenhada da tabela, copiar e mandar.
 *
 *   .yn-period[data-yn-period]    de quando a quando, no dia de São Paulo. Evento yn-period
 *   YNPecas.periodo("mes")        as datas, com o período de antes; YNPecas.lerPeriodo("mes") lê o endereço. Rodam no servidor também
 *   .yn-lines                     a linha, desenhada a partir da tabela que está dentro dela
 *   .yn-copy                      data-yn-hide tira a senha da página; data-yn-until avisa o link que venceu. Evento yn-copy-end
 *   YNPecas.whatsapp(tel, texto)  o endereço que abre a conversa; YNPecas.senhaProvisoria() sem sinal que se confunde
 *
 * Carregue só no sistema que usa, depois do ui/movimento.js. O desenho está no ui/componentes.css.
 *
 *   <script src=".../ui/movimento.js" defer></script>
 *   <script src=".../ui/painel.js" defer></script>
 *
 * Funciona em HTML puro e em React: cada peça liga sozinha quando aparece na página, e o valor que ela muda chega ao onChange.
 */
(function (global) {
  "use strict";
  var doc = global.document, P = global.YNPecas = global.YNPecas || {};
  if (P.painel) return;
  P.painel = { versao: "0.10.0" };

  function perto(e, s) { return e && e.closest ? e.closest(s) : null; }
  function cada(s, f) { if (doc) [].forEach.call(doc.querySelectorAll(s), f); }

  /* Liga cada peça uma vez: as que já estão na página e as que aparecerem depois (React, busca, janela) */
  var nascem = [], atributos = [], ligado = false;
  function aoSurgir(s, f) {
    nascem.push([s, f, "_ynpainel" + nascem.length]);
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

  /* ---------- Painel: período, linha no tempo e copiar ---------- */
  /* Numa função só desta parte, para nenhum nome daqui esbarrar no das outras peças. As contas (hoje, periodo, lerPeriodo,
     whatsapp, senhaProvisoria) não tocam na página e vêm antes do "if (!doc) return": valem também no servidor.
     As partes de um todo (.yn-parts) são só CSS. */
  (function () {
    /* ---------- 1. Período: as contas ---------- */
    /* Um dia é o texto "AAAA-MM-DD" e a conta é em dias inteiros, nunca em horas: com hora no meio, o computador em outro fuso
       jogaria o pedido das 22h para o dia seguinte. */
    var FUSO = "America/Sao_Paulo", UM_DIA = 864e5, relogio;
    var MESES = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" ");
    var SEMANA = "domingo segunda terça quarta quinta sexta sábado".split(" ");
    var NOMES = { hoje: "Hoje", ontem: "Ontem", mes: "Este mês", "mes-passado": "Mês passado", ano: "Este ano" };

    function emNumero(dia) { return Date.UTC(+dia.slice(0, 4), dia.slice(5, 7) - 1, +dia.slice(8)) / UM_DIA; }
    function emDia(numero) { return new Date(numero * UM_DIA).toISOString().slice(0, 10); }
    function existe(dia) { return /^[12]\d{3}-\d\d-\d\d$/.test(dia) && emDia(emNumero(dia)) === dia; } /* 30 de fevereiro não passa */
    function primeiro(dia) { return dia.slice(0, 8) + "01"; }
    function ultimo(dia) { return emDia(emNumero(outroMes(primeiro(dia), 1)) - 1); }

    /* O mesmo dia, n meses para lá ou para cá, parando no último: 31 de março menos um mês é 28 ou 29 de fevereiro, nunca 3 de março */
    function outroMes(dia, n) {
      var ano = +dia.slice(0, 4), mes = dia.slice(5, 7) - 1 + n, fim = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
      return emDia(Date.UTC(ano, mes, Math.min(+dia.slice(8), fim)) / UM_DIA);
    }

    function agoraLa(instante) { /* o relógio de São Paulo, esteja o computador onde estiver */
      relogio = relogio || new Intl.DateTimeFormat("en-US", { timeZone: FUSO, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
      var p = {};
      relogio.formatToParts(instante == null ? new Date() : new Date(instante)).forEach(function (x) { p[x.type] = x.value; });
      return p;
    }

    P.hoje = function (instante) { var p = agoraLa(instante); return p.year + "-" + p.month + "-" + p.day; };

    /* "1º a 23 de dezembro", "28 de novembro a 4 de dezembro", "3 de outubro de 2025". O ano só aparece quando não é o de agora.
       Curto, para o botão no celular e o menu: "1 a 23 dez" */
    function porExtenso(de, ate, hoje, curto) {
      function escrever(dia, comMes, comAno) {
        var n = +dia.slice(8), mes = MESES[dia.slice(5, 7) - 1];
        return (n === 1 && !curto ? "1º" : n) + (comMes ? (curto ? " " + mes.slice(0, 3) : " de " + mes) : "") + (comAno ? (curto ? " " : " de ") + dia.slice(0, 4) : "");
      }
      var virouAno = de.slice(0, 4) !== ate.slice(0, 4), comAno = virouAno || ate.slice(0, 4) !== hoje.slice(0, 4);
      return (de === ate ? "" : escrever(de, virouAno || de.slice(5, 7) !== ate.slice(5, 7), virouAno) + " a ") + escrever(ate, true, comAno);
    }

    /* O nome vira datas. meses = de quantos meses inteiros é o período; 0 quer dizer que ele se mede em dias */
    function entender(qual, hoje) {
      var q = qual && typeof qual === "object" ? qual.de + "/" + qual.ate : String(qual), m;
      if (q === "hoje") return { nome: q, de: hoje, ate: hoje, meses: 0 };
      if (q === "ontem") return { nome: q, de: emDia(emNumero(hoje) - 1), ate: emDia(emNumero(hoje) - 1), meses: 0 };
      if (q === "mes") return { nome: q, de: primeiro(hoje), ate: hoje, meses: 1 };
      if (q === "mes-passado") return { nome: q, de: outroMes(primeiro(hoje), -1), ate: emDia(emNumero(primeiro(hoje)) - 1), meses: 1 };
      if (q === "ano") return { nome: q, de: hoje.slice(0, 4) + "-01-01", ate: hoje, meses: 12 };
      if ((m = /^([1-9]\d{0,2})-dias$/.exec(q)) && +m[1] > 1) return { nome: q, de: emDia(emNumero(hoje) - m[1] + 1), ate: hoje, meses: 0 };
      m = q.split("/");
      if (m.length !== 2 || !existe(m[0]) || !existe(m[1]) || m[0] < "1900" || m[1] < "1900") return null; /* o endereço é texto de fora: do ano 1000 até hoje, o período de antes cairia fora do calendário */
      m.sort(); /* escreveu ao contrário: a pessoa quis dizer a mesma coisa */
      if (m[0] > hoje) return null;
      if (m[1] > hoje) m[1] = hoje;
      return { nome: m.join("/"), de: m[0], ate: m[1], meses: m[0] === primeiro(m[0]) && m[1] === ultimo(m[1]) ? entreMeses(m[0], m[1]) : 0 };
    }

    function entreMeses(de, ate) { return (ate.slice(0, 4) - de.slice(0, 4)) * 12 + (ate.slice(5, 7) - de.slice(5, 7)) + 1; }

    /* O período do lado, do mesmo tamanho: mês anda de mês em mês, o resto anda em dias. Para a frente, para em hoje */
    function aoLado(e, sentido, hoje) {
      var dias = emNumero(e.ate) - emNumero(e.de) + 1, meses = e.meses, de, ate;
      if (!meses && dias > 1 && e.nome.indexOf("/") > 0 && e.de === primeiro(e.de) && e.ate === hoje) meses = entreMeses(e.de, e.ate); /* trimestre que ainda corre: a seta volta para o trimestre inteiro */
      if (meses) { de = outroMes(e.de, meses * sentido); ate = ultimo(outroMes(de, meses - 1)); }
      else { de = emDia(emNumero(e.de) + dias * sentido); ate = emDia(emNumero(e.ate) + dias * sentido); }
      if (de > hoje) return null;
      if (ate >= hoje) { ate = hoje; if (!meses) de = emDia(emNumero(hoje) - dias + 1); }
      if (meses === 1 && de === primeiro(hoje)) return "mes";
      if (meses === 1 && de === outroMes(primeiro(hoje), -1)) return "mes-passado";
      if (meses === 12 && de === hoje.slice(0, 4) + "-01-01") return "ano";
      if (!meses && dias === 1 && emNumero(hoje) - emNumero(ate) < 2) return ate === hoje ? "hoje" : "ontem";
      if (!meses && dias > 1 && dias < 1000 && ate === hoje) return dias + "-dias";
      return de + "/" + ate;
    }

    function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

    function chamar(e, hoje) {
      var m = /^(\d+)-dias$/.exec(e.nome), a = e.de.slice(0, 4), b = e.ate.slice(0, 4);
      if (NOMES[e.nome]) return NOMES[e.nome];
      if (m) return "Últimos " + m[1] + " dias";
      if (!e.meses) return porExtenso(e.de, e.ate, hoje);
      if (e.meses === 12 && a === b) return a;
      var de = MESES[e.de.slice(5, 7) - 1] + (a !== b ? " de " + a : ""), ate = MESES[e.ate.slice(5, 7) - 1] + (a !== b || b !== hoje.slice(0, 4) ? " de " + b : "");
      return maiuscula(e.meses === 1 ? ate : de + " a " + ate);
    }

    /* O instante em que o dia começa em São Paulo, com o fuso escrito: vai direto na busca do banco. No horário de verão (até 2019) era -02:00 */
    function meiaNoite(dia) { return dia + "T00:00:00" + (P.hoje(dia + "T00:00:00-02:00") === dia ? "-02:00" : "-03:00"); }

    /* P.periodo("mes") → { nome, de, ate, dias, rotulo, datas, inicio, fim, antes: { de, ate, datas, inicio, fim }, anterior, proximo }, ou
       null se o nome não existe. inicio e fim são para campo com hora (created_at >= inicio e < fim): "até 23" perderia o dia 23 inteiro.
       Aceita hoje, ontem, 7-dias (qualquer número), mes, mes-passado, ano, "2026-12-01/2026-12-15" e { de, ate }.
       Mês e ano que ainda correm comparam com os mesmos dias do anterior; mês fechado, com o mês inteiro; o resto, com os dias de antes. */
    P.periodo = function (qual, hoje) {
      hoje = typeof hoje === "string" ? hoje : P.hoje(hoje);
      if (!existe(hoje)) throw new Error('YNPecas.periodo: hoje é "AAAA-MM-DD", e veio "' + hoje + '".');
      var e = entender(qual, hoje);
      if (!e) return null;
      var dias = emNumero(e.ate) - emNumero(e.de) + 1, corre = e.nome === "mes" || e.nome === "ano";
      var antes = { de: e.meses ? outroMes(e.de, -e.meses) : emDia(emNumero(e.de) - dias), ate: corre ? outroMes(e.ate, -e.meses) : emDia(emNumero(e.de) - 1) };
      function limites(p) { p.datas = porExtenso(p.de, p.ate, hoje); p.inicio = meiaNoite(p.de); p.fim = meiaNoite(emDia(emNumero(p.ate) + 1)); return p; }
      return limites({ nome: e.nome, de: e.de, ate: e.ate, dias: dias, rotulo: chamar(e, hoje), antes: limites(antes), anterior: aoLado(e, -1, hoje), proximo: aoLado(e, 1, hoje) });
    };

    /* No endereço: ?periodo=mes, ou ?de=2026-12-01&ate=2026-12-15. Com nome ("entrega"): ?entrega=mes, ?entrega-de= e ?entrega-ate= */
    function chaves(nome) { var p = nome ? nome + "-" : ""; return { periodo: nome || "periodo", de: p + "de", ate: p + "ate", comparar: p + "comparar" }; }

    /* O período do endereço. Sem nada lá, ou com algo que não existe (o endereço é texto de fora), vale o padrão */
    P.lerPeriodo = function (padrao, o) {
      o = o || {};
      var q = new URLSearchParams(o.busca != null ? o.busca : global.location ? global.location.search : ""), k = chaves(o.nome), hoje = o.hoje || P.hoje();
      var p = P.periodo(q.get(k.periodo) || { de: q.get(k.de), ate: q.get(k.ate) }, hoje) || P.periodo(padrao, hoje) || P.periodo("mes", hoje);
      p.comparar = q.has(k.comparar) ? q.get(k.comparar) !== "nao" : o.comparar !== false;
      return p;
    };

    /* ---------- 2. Copiar e mandar: as contas ---------- */
    /* O endereço que abre a conversa no WhatsApp com o texto pronto. O telefone vai só com números e com o país: (41) 99876-5432 vira
       5541998765432. Com "+" na frente já tem país. Faltou número, vai sem telefone e a pessoa escolhe o contato: número pela metade
       abriria a conversa de um estranho em outro país. */
    P.whatsapp = function (telefone, texto) {
      var t = String(telefone == null ? "" : telefone).trim(), n = t.replace(/\D/g, ""), deFora = /^(\+|00)/.test(t);
      n = n.replace(/^0+/, "");
      if (!deFora && (n.length === 10 || n.length === 11)) n = "55" + n;
      if (/^55/.test(n)) n = n.replace(/^550+/, "55"); /* +55 (041) */
      if (/^55/.test(n) || !deFora ? !/^55[1-9]{2}\d{8,9}$/.test(n) : n.length < 8 || n.length > 15) n = ""; /* com ou sem o +, número do Brasil tem DDD, e DDD não tem zero */
      /* metade de um emoji (texto cortado no meio dele) derrubaria o encodeURIComponent */
      var dito = String(texto == null ? "" : texto).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, function (c) { return c.length === 2 ? c : ""; });
      return "https://wa.me/" + n + (dito ? "?text=" + encodeURIComponent(dito) : "");
    };

    /* Senha provisória fácil de ditar: sem 0, O, 1, I e L, que se confundem na tela, no papel e no telefone. Doze sinais sorteados
       pelo próprio navegador (nunca Math.random): K7M4-TQ9R-2HXD. Sempre com letra e número. */
    P.senhaProvisoria = function () {
      var SINAIS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", s = "", b = new Uint8Array(32), i;
      while (s.length < 12 || !/\d/.test(s) || !/[A-Z]/.test(s)) {
        s = "";
        global.crypto.getRandomValues(b);
        for (i = 0; i < b.length && s.length < 12; i++) if (b[i] < 248) s += SINAIS.charAt(b[i] % 31); /* 248 = 31 × 8: acima disso, as primeiras letras sairiam mais */
      }
      return s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8);
    };

    if (!doc) return;

    /* ---------- 3. O que as peças usam ---------- */
    var SVG = "http://www.w3.org/2000/svg", serie = 0;

    /* Tudo que vem de fora entra como texto, nunca como HTML */
    function criar(tag, classe, pai, texto) {
      var el = doc.createElement(tag);
      if (tag === "button") el.type = "button";
      if (classe) el.className = classe;
      if (texto != null) el.textContent = texto;
      if (pai) pai.appendChild(el);
      return el;
    }

    function desenho(tag, classe, pai) { var el = doc.createElementNS(SVG, tag); if (classe) el.setAttribute("class", classe); pai.appendChild(el); return el; }

    function icone(traco, pai) { /* Lucide, sem depender da biblioteca: em React ela não está na página */
      var s = desenho("svg", "lucide", pai);
      [["width", 16], ["height", 16], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", 1.75], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"]].forEach(function (a) { s.setAttribute(a[0], a[1]); });
      desenho("path", "", s).setAttribute("d", traco);
      return s;
    }

    function escrever(el, texto) { if (el.textContent !== texto) el.textContent = texto; }
    function falar(texto) { var m = global.YNMovimento; if (m && m.anunciar) m.anunciar(texto); }
    function reclamar(texto) { if (global.console) console.warn("ui/pecas.js: " + texto); }

    /* ---------- 4. Período: a peça ---------- */
    /* <div class="yn-period" data-yn-period="mes"></div>
       A casa fica vazia no HTML: quem desenha é o script, e o React não mexe no que não escreveu. */
    function noEndereco(casa) { return casa.getAttribute("data-yn-url") !== "off"; }

    function doEndereco(casa) {
      var e = casa._ynPeriodo;
      return P.lerPeriodo(e.padrao, { nome: casa.getAttribute("data-yn-name"), busca: noEndereco(casa) ? null : "", hoje: e.hoje, comparar: e.comparaPadrao });
    }

    function montarPeriodo(casa) {
      var e = casa._ynPeriodo = { hoje: P.hoje(), pagina: global.location.pathname };
      var dito = casa.getAttribute("data-yn-period"), compara = casa.getAttribute("data-yn-compare");
      casa.textContent = ""; /* página que o navegador guardou volta com o desenho de antes dentro */
      casa.setAttribute("role", "group");
      if (!casa.hasAttribute("aria-label") && !casa.hasAttribute("aria-labelledby")) casa.setAttribute("aria-label", "Período");

      var grupo = criar("div", "yn-btn-group", casa);
      e.volta = criar("button", "yn-btn yn-btn--secondary yn-btn--icon yn-tooltip", grupo);
      e.volta.setAttribute("aria-label", "Período anterior");
      icone("m15 18-6-6 6-6", e.volta);
      var menu = criar("details", "yn-menu yn-menu--block", grupo);
      e.agora = criar("summary", "yn-btn yn-btn--secondary yn-period__now", menu);
      var texto = criar("span", "yn-period__text", criar("span", "yn-period__room", e.agora)); /* a folga em volta guarda a largura do nome mais comprido */
      e.nome = criar("span", "yn-period__name", texto);
      e.longo = criar("span", "yn-period__dates yn-period__dates--long", texto);
      e.curto = criar("span", "yn-period__dates yn-period__dates--short", texto);
      icone("m6 9 6 6 6-6", e.agora);
      e.lista = criar("div", "yn-menu__list yn-period__list", menu);
      e.lista.setAttribute("data-title", "Período");
      e.vai = criar("button", "yn-btn yn-btn--secondary yn-btn--icon yn-tooltip", grupo);
      e.vai.setAttribute("aria-label", "Próximo período");
      icone("m9 18 6-6-6-6", e.vai);
      e.papel = criar("span", "yn-period__print", casa); /* no papel os botões não saem, mas o período precisa sair */

      e.padrao = dito || "mes";
      e.comparaPadrao = compara !== "off" && compara !== "false";
      if (dito && !P.periodo(dito, e.hoje)) reclamar('não existe o período "' + dito + '". Use hoje, ontem, 7-dias, mes, mes-passado, ano ou "2026-12-01/2026-12-15".');
      var p = doEndereco(casa);
      e.atual = p.nome; e.comparar = p.comparar;
      casa.addEventListener("click", cliqueNoPeriodo); /* na própria casa: um stopPropagation do sistema em volta não desliga a peça */
      montarLista(casa);
      pintar(casa);
      acertarRelogio();
      olhoNaCasa.observe(casa, { attributes: true, attributeFilter: ["data-yn-period", "data-yn-options", "data-yn-compare"] });
      /* O endereço mandou outro período que não o do atributo: o sistema precisa saber. Depois de pintar, quando o useEffect já está ouvindo */
      if (p.nome !== e.padrao && P.periodo(e.padrao, e.hoje)) setTimeout(function () { avisar(casa); }, 100); /* no Safari o useEffect roda depois do quadro e do setTimeout 0 */
    }

    function montarLista(casa) {
      var e = casa._ynPeriodo;
      e.lista.textContent = "";
      e.opcoes = [];
      (casa.getAttribute("data-yn-options") || "hoje ontem 7-dias mes mes-passado ano").split(/[\s,]+/).forEach(function (nome) {
        if (!nome) return;
        if (!P.periodo(nome, e.hoje)) return reclamar('data-yn-options: não existe o período "' + nome + '".');
        var b = criar("button", "", e.lista);
        b.value = nome;
        e.opcoes.push({ botao: b, nome: criar("span", "", b), quando: criar("span", "yn-period__when", b) });
      });
      criar("hr", "", e.lista);
      e.datas = criar("button", "", e.lista);
      e.datas.setAttribute("aria-haspopup", "dialog");
      criar("span", "", e.datas, "Escolher datas");
      e.datasQuando = criar("span", "yn-period__when", e.datas);
      e.compara = null;
      if (!casa.hasAttribute("data-yn-compare")) return;
      criar("hr", "", e.lista);
      e.compara = criar("button", "yn-period__compare", e.lista);
      e.compara.setAttribute("role", "switch");
      e.compara.setAttribute("data-yn-keep-open", ""); /* ligar e desligar não fecha o menu: a pessoa vê o efeito */
      var texto = criar("span", "", e.compara);
      criar("span", "", texto, "Comparar com antes");
      e.comparaQuando = criar("span", "yn-period__when", texto);
      criar("span", "yn-period__switch", e.compara);
    }

    function semana(dia) { return SEMANA[(emNumero(dia) + 4) % 7]; } /* 1º de janeiro de 1970 foi uma quinta */

    /* O que vai ao lado do nome: as datas, quando o nome é "Este mês"; o tamanho, quando o nome já são as datas */
    function aoLadoDoNome(p, hoje, curto) {
      var proprio = p.rotulo === p.datas || p.nome.indexOf("/") > 0;
      if (p.dias === 1) return proprio ? semana(p.de) : (curto ? "" : semana(p.de) + ", ") + porExtenso(p.de, p.ate, hoje, curto);
      return proprio ? p.dias + " dias" : porExtenso(p.de, p.ate, hoje, curto);
    }

    function pintar(casa) {
      var e = casa._ynPeriodo, h = e.hoje, p = e.p = P.periodo(e.atual, h), antes = P.periodo(p.anterior, h), depois = p.proximo && P.periodo(p.proximo, h);
      var datas = p.rotulo === p.datas;
      escrever(e.nome, p.rotulo.length > 24 ? porExtenso(p.de, p.ate, h, true) : p.rotulo); /* "21 out a 4 nov": por extenso, a peça mudaria de largura a cada seta */
      escrever(e.longo, aoLadoDoNome(p, h));
      escrever(e.curto, aoLadoDoNome(p, h, true));
      e.agora.setAttribute("aria-label", datas ? p.rotulo + ", " + aoLadoDoNome(p, h) : p.rotulo + ", " + p.datas); /* "1 a 23 dez" o leitor de tela lê "vinte e três dez" */
      e.volta.setAttribute("data-tooltip", antes ? antes.rotulo : "Não há mais para trás");
      if (antes) e.volta.removeAttribute("aria-disabled"); else e.volta.setAttribute("aria-disabled", "true");
      e.vai.setAttribute("data-tooltip", depois ? depois.rotulo : porqueNaoVai(p, h));
      e.vai.setAttribute("aria-label", "Próximo período" + (depois ? "" : ": " + porqueNaoVai(p, h).toLowerCase())); /* a dica é desenho: o leitor de tela não lê */
      if (depois) e.vai.removeAttribute("aria-disabled"); else e.vai.setAttribute("aria-disabled", "true");
      e.opcoes.forEach(function (o) {
        var q = P.periodo(o.botao.value, h);
        escrever(o.nome, q.rotulo);
        escrever(o.quando, porExtenso(q.de, q.ate, h, true));
        o.botao.setAttribute("aria-label", q.rotulo + ", " + q.datas);
        marcar(o.botao, o.botao.value === p.nome);
      });
      var solto = !e.opcoes.some(function (o) { return o.botao.value === p.nome; });
      escrever(e.datasQuando, solto ? porExtenso(p.de, p.ate, h, true) : "");
      marcar(e.datas, solto);
      if (e.compara) {
        e.compara.setAttribute("aria-checked", String(e.comparar));
        escrever(e.comparaQuando, porExtenso(p.antes.de, p.antes.ate, h, true));
        e.compara.setAttribute("aria-label", "Comparar com antes, " + p.antes.datas);
      }
      escrever(e.papel, p.rotulo + (datas ? "" : ", " + p.datas) + (e.compara && e.comparar ? ", comparado com " + p.antes.datas : ""));
    }

    function marcar(botao, sim) { if (sim) botao.setAttribute("aria-current", "true"); else botao.removeAttribute("aria-current"); }

    function porqueNaoVai(p, hoje) {
      if (p.nome === "hoje") return "Amanhã ainda não chegou";
      if (p.nome === "ano") return (+hoje.slice(0, 4) + 1) + " ainda não começou";
      if (p.nome !== "mes") return "Já vai até hoje";
      return maiuscula(MESES[hoje.slice(5, 7) % 12]) + " ainda não começou";
    }

    function avisar(casa) {
      var e = casa._ynPeriodo, d = P.periodo(e.atual, e.hoje);
      d.comparar = e.comparar;
      casa.dispatchEvent(new CustomEvent("yn-period", { bubbles: true, detail: d }));
    }

    /* Troca o período. calado = quem trocou foi o próprio sistema (mudou o atributo): ele já sabe */
    function escolher(casa, qual, calado) {
      var e = casa._ynPeriodo, p = P.periodo(qual, e.hoje);
      if (!p || (p.nome === e.atual && calado)) return;
      var mudou = p.nome !== e.atual;
      e.atual = p.nome;
      pintar(casa);
      if (casa.getAttribute("data-yn-period") !== p.nome) casa.setAttribute("data-yn-period", p.nome);
      gravarEndereco(casa);
      if (calado || !mudou) return;
      avisar(casa);
      falar(p.rotulo === p.datas ? p.rotulo : p.rotulo + ", " + p.datas);
      juntos(casa);
    }

    /* Duas peças que guardam no mesmo lugar do endereço são o mesmo período: andam juntas. Para andar cada uma por si, data-yn-name */
    function juntos(casa) {
      if (!noEndereco(casa)) return;
      cada(".yn-period", function (o) {
        var e = o._ynPeriodo, de = casa._ynPeriodo;
        if (o === casa || !e || !noEndereco(o) || o.getAttribute("data-yn-name") !== casa.getAttribute("data-yn-name") || (e.atual === de.atual && e.comparar === de.comparar)) return;
        e.atual = de.atual; e.comparar = de.comparar;
        pintar(o);
        o.setAttribute("data-yn-period", e.atual);
        avisar(o);
      });
    }

    function gravarEndereco(casa) {
      if (!noEndereco(casa)) return;
      var e = casa._ynPeriodo, k = chaves(encodeURIComponent(casa.getAttribute("data-yn-name") || "")), l = global.location, meus = [k.periodo, k.de, k.ate, k.comparar];
      /* O que já estava no endereço fica como estava, letra por letra */
      var tudo = l.search.slice(1).split("&").filter(function (x) { return x && meus.indexOf(x.split("=")[0]) < 0; });
      if (e.atual.indexOf("/") > 0) tudo.push(k.de + "=" + e.p.de, k.ate + "=" + e.p.ate); else tudo.push(k.periodo + "=" + e.atual);
      if (!e.comparar) tudo.push(k.comparar + "=nao"); else if (!e.comparaPadrao) tudo.push(k.comparar + "=sim"); /* sem nada escrito, compara: é o que o lerPeriodo entende */
      /* replaceState: o Voltar sai da tela, não desfaz período por período. O Safari recusa mais de 100 trocas em 30 segundos: a próxima grava */
      try { global.history.replaceState(global.history.state, "", l.pathname + "?" + tudo.join("&") + l.hash); } catch (erro) { reclamar("o navegador não deixou guardar o período no endereço."); }
    }

    function cliqueNoPeriodo(ev) {
      var casa = this, e = casa._ynPeriodo, b = perto(ev.target, "button");
      if (!b || b.getAttribute("aria-disabled") === "true") return;
      if (b === e.volta) escolher(casa, e.p.anterior);
      else if (b === e.vai) escolher(casa, e.p.proximo);
      else if (b === e.datas) abrirDatas(casa);
      else if (b === e.ver) verDatas(casa);
      else if (b === e.compara) {
        e.comparar = !e.comparar;
        pintar(casa); gravarEndereco(casa); avisar(casa); juntos(casa);
      } else if (e.lista.contains(b)) escolher(casa, b.value);
    }

    /* Escolher datas: dois campos do próprio aparelho, que no celular abrem o calendário dele */
    function abrirDatas(casa) {
      var e = casa._ynPeriodo;
      if (!e.janela) montarDatas(casa);
      e.de.max = e.ate.max = e.hoje;
      e.de.value = e.p.de; e.ate.value = e.p.ate;
      conferirDatas(casa);
      var mouse = global.matchMedia("(hover: hover)").matches; /* no dedo, o foco no campo abriria o calendário sozinho: entra pelo título */
      e.de.toggleAttribute("autofocus", mouse); e.titulo.toggleAttribute("autofocus", !mouse);
      e.janela.showModal();
    }

    function montarDatas(casa) {
      var e = casa._ynPeriodo, id = "yn-periodo-" + (++serie), d = e.janela = criar("dialog", "yn-sheet yn-period__dialog", casa);
      d.setAttribute("aria-labelledby", id);
      var topo = criar("div", "yn-dialog__header", d), campos = criar("div", "yn-period__fields", d);
      e.titulo = criar("h2", "", topo, "Escolher datas");
      e.titulo.id = id; e.titulo.tabIndex = -1;
      var x = criar("button", "yn-btn yn-btn--ghost yn-btn--icon", topo);
      x.setAttribute("aria-label", "Fechar"); x.setAttribute("data-yn-close", "");
      icone("M18 6 6 18M6 6l12 12", x);
      [["de", "De"], ["ate", "Até"]].forEach(function (c) {
        var f = criar("div", "yn-field", campos), r = criar("label", "yn-label", f, c[1]), i = e[c[0]] = criar("input", "yn-input", f);
        i.type = "date"; i.id = r.htmlFor = id + "-" + c[0];
        i.setAttribute("aria-describedby", id + "-conta");
      });
      e.conta = criar("p", "yn-hint yn-period__sum", d);
      e.conta.id = id + "-conta";
      e.conta.setAttribute("role", "status");
      var pe = criar("div", "yn-dialog__footer", d);
      criar("button", "yn-btn yn-btn--ghost", pe, "Cancelar").setAttribute("data-yn-close", "");
      e.ver = criar("button", "yn-btn yn-btn--primary", pe, "Ver");
      /* Os campos são da peça: o formulário do sistema em volta não recebe a mudança deles, nem o Enter */
      ["input", "change"].forEach(function (t) { d.addEventListener(t, function (ev) { ev.stopPropagation(); conferirDatas(casa); }); });
      d.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && ev.target.type === "date") { ev.preventDefault(); verDatas(casa); } });
    }

    function lerDatas(e) {
      if (e.de.value === e.p.de && e.ate.value === e.p.ate) return e.p; /* não mudou nada: "Este mês" continua "Este mês", com a comparação dele */
      return e.de.value && e.ate.value ? P.periodo({ de: e.de.value, ate: e.ate.value }, e.hoje) : null;
    }

    function conferirDatas(casa) {
      var e = casa._ynPeriodo, p = lerDatas(e), falta = !e.de.value || !e.ate.value ? "Escolha o primeiro e o último dia." : e.de.value < "1900" || e.ate.value < "1900" ? "Escreva o ano com quatro números." : "Esse período ainda não começou.";
      escrever(e.conta, !p ? falta : (p.dias === 1 ? maiuscula(semana(p.de)) + ", " + p.datas : p.datas) + (e.compara && e.comparar ? ". Compara com " + p.antes.datas + "." : "."));
      escrever(e.ver, p ? "Ver " + (p.dias === 1 ? "1 dia" : p.dias + " dias") : "Ver período");
      if (p) e.ver.removeAttribute("aria-disabled"); else e.ver.setAttribute("aria-disabled", "true");
      if (p) e.ver.removeAttribute("data-tooltip"); else e.ver.setAttribute("data-tooltip", falta);
    }

    function verDatas(casa) {
      var e = casa._ynPeriodo, p = lerDatas(e);
      if (!p) return;
      e.janela.close(); /* o foco volta para o botão do período */
      escolher(casa, p.nome);
    }

    /* O sistema mudou o atributo (estado do React, botão "Limpar filtros"): a peça acompanha sem avisar de volta */
    var olhoNaCasa = new MutationObserver(function (m) {
      m.forEach(function (x) {
        var casa = x.target, e = casa._ynPeriodo, v = casa.getAttribute("data-yn-period");
        if (x.attributeName === "data-yn-period") { if (v && v !== e.atual) { if (P.periodo(v, e.hoje)) escolher(casa, v, true); else reclamar('não existe o período "' + v + '".'); } return; }
        if (x.attributeName === "data-yn-compare") {
          v = casa.getAttribute("data-yn-compare");
          e.comparar = e.comparaPadrao = v !== "off" && v !== "false";
          if (!!e.compara === (v !== null)) return pintar(casa);
        }
        montarLista(casa); pintar(casa);
      });
    });

    global.addEventListener("popstate", function () {
      cada(".yn-period", function (casa) {
        var e = casa._ynPeriodo;
        if (!e || !noEndereco(casa) || global.location.pathname !== e.pagina) return; /* foi para outra tela: esta já vai sair */
        var p = doEndereco(casa);
        if (p.nome === e.atual && p.comparar === e.comparar) return;
        e.atual = p.nome; e.comparar = p.comparar;
        pintar(casa);
        casa.setAttribute("data-yn-period", p.nome);
        avisar(casa);
      });
    });

    /* A tela que fica aberta (TV da produção, balcão) passa da meia-noite de São Paulo: "Hoje" e "Este mês" mudam sozinhos, e o
       sistema recebe o aviso. Um despertador só, e nenhum quando não há período na página. */
    var despertador, vira = 0;
    function acertarRelogio() {
      var p = agoraLa(), hoje = p.year + "-" + p.month + "-" + p.day, tem = 0;
      cada(".yn-period", function (casa) {
        var e = casa._ynPeriodo, antes = e && e.p;
        if (!e) return;
        tem++;
        if (e.hoje === hoje) return;
        e.hoje = hoje;
        pintar(casa);
        if (antes && (antes.de !== e.p.de || antes.ate !== e.p.ate)) avisar(casa);
      });
      clearTimeout(despertador);
      var falta = (86400 - p.hour * 3600 - p.minute * 60 - p.second) * 1000 + 500;
      vira = tem ? Date.now() + falta : 0;
      if (tem) despertador = setTimeout(acertarRelogio, falta);
    }

    /* O computador que dormiu acerta quando a pessoa volta: o despertador dele também dormiu */
    function acordou() {
      if (vira && Date.now() >= vira) acertarRelogio();
      if (vence && Date.now() >= vence) verPrazos();
    }
    doc.addEventListener("visibilitychange", acordou);
    doc.addEventListener("pointerdown", acordou, true);
    global.addEventListener("focus", acordou);

    aoSurgir(".yn-period", montarPeriodo);

    /* ---------- 5. Linha no tempo ---------- */
    /* <figure class="yn-lines"><div class="yn-lines__plot"></div><details class="yn-as-table">...a tabela...</details></figure>
       A tabela é a fonte: o script lê, desenha dentro do .yn-lines__plot e desenha de novo quando ela muda. */
    function numero(cel, f) { /* data-value, ou o número como está escrito em português: R$ 3.200,00, −40, 12,5% */
      var v = cel.getAttribute("data-value"), t = (v !== null ? v : cel.textContent).trim();
      if (v !== null && t && isFinite(t)) return Number(t) / (f.getAttribute("data-unit") === "cents" ? 100 : 1);
      if (!/\d/.test(t)) return null; /* vazio, "—" ou "Sem dados" */
      t = t.replace(/R\$|%|\s/g, "").replace(/[−–]/g, "-");
      if (v === null && /^[-+]?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(t)) return Number(t.replace(/\./g, "").replace(",", "."));
      if (!f._ynReclamou) { f._ynReclamou = true; reclamar('.yn-lines não leu "' + (v !== null ? v : cel.textContent.trim()) + '" como número. No data-value vai o número puro: 1234.5'); }
      return null;
    }

    function trocarSinal(t) { return t.replace(/^-/, "−"); } /* o sinal de menos de verdade, da largura de um número */
    function comVirgula(v, casas) { return trocarSinal(v.toLocaleString("pt-BR", { maximumFractionDigits: casas })); }

    function curto(v, unidade) { /* no eixo: 12 mil, 1,5 mi */
      var a = Math.abs(v), d = a >= 1e9 ? [1e9, " bi"] : a >= 1e6 ? [1e6, " mi"] : a >= 1e3 ? [1e3, " mil"] : [1, ""];
      return comVirgula(v / d[0], 2) + d[1] + (unidade === "percent" ? "%" : "");
    }

    function inteiro(v, unidade) { /* na legenda: R$ 100.000 */
      if (unidade !== "money" && unidade !== "cents") return comVirgula(v, 2) + (unidade === "percent" ? "%" : "");
      return trocarSinal(v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: v % 1 ? 2 : 0 }));
    }

    function lerTabela(f, tab) {
      var cab = tab.tHead && tab.tHead.rows[tab.tHead.rows.length - 1], linhas = [], d = { series: [], x: [], longo: [], dias: [] };
      if (!cab) { reclamar(".yn-lines precisa de uma tabela com <thead>: é dela que saem os nomes das linhas."); return d; }
      [].forEach.call(tab.tBodies, function (b) { [].forEach.call(b.rows, function (l) { if (l.cells.length > 1) linhas.push(l); }); });
      var titulo = cab.cells[0] ? cab.cells[0].textContent.trim() : "", hoje = P.hoje(), iguais = 0; /* linhas de agora sem cor própria: a segunda e a terceira precisam se separar da primeira */
      linhas.forEach(function (l) {
        var c = l.cells[0], t = c.textContent.trim(), h = c.querySelector("time"), dia = h && h.getAttribute("datetime");
        dia = dia && existe(dia.slice(0, 10)) ? dia.slice(0, 10) : null;
        d.x.push(t); d.dias.push(dia);
        d.longo.push(c.title || (dia ? maiuscula(semana(dia)) + ", " + porExtenso(dia, dia, hoje) : /^\d+$/.test(t) && titulo ? titulo + " " + t : maiuscula(t)));
      });
      [].slice.call(cab.cells, 1).forEach(function (th, i) {
        var tipo = th.getAttribute("data-line") || "", s = { nome: th.textContent.trim(), tipo: tipo, tom: th.getAttribute("data-tone"), cor: th.style.getPropertyValue("--yn-line"), v: [], t: [] };
        if (tipo === "off") return;
        if (!tipo && !s.tom && !s.cor && ++iguais > 1) { s.tipo = String(iguais); if (iguais === 4) reclamar(".yn-lines com mais de três linhas não se lê. Divida em dois gráficos ou junte em Outros."); }
        linhas.forEach(function (l) { var c = l.cells[i + 1]; s.v.push(c ? numero(c, f) : null); s.t.push(c ? c.textContent.trim() : ""); });
        s.fim = s.v.reduce(function (u, v, k) { return v == null ? u : k; }, -1);
        d.series.push(s);
      });
      d.series.sort(function (a, b) { return (a.tipo === "previous") - (b.tipo === "previous"); }); /* na legenda e na dica, o de agora vem primeiro */
      /* Onde a linha de agora está. No primeiro dia, antes da primeira venda, ela ainda não existe: vale o fim da de antes */
      d.fim = (d.series[0] || { fim: -1 }).fim;
      if (d.fim < 0) d.fim = d.series.reduce(function (u, x) { return Math.max(u, x.fim); }, -1);
      return d;
    }

    /* De onde até onde vai o eixo, em conta redonda. Sai do zero, senão uma diferença pequena parece enorme (data-zero="off" solta) */
    function escala(todos, soltar) {
      var min = Math.min.apply(null, todos), max = Math.max.apply(null, todos), inteiros = todos.every(function (v) { return v % 1 === 0; });
      if (!soltar) { min = Math.min(min, 0); max = Math.max(max, 0); }
      if (min === max) { var folga = soltar && min ? Math.abs(min) / 10 : 1; return { base: soltar ? min - folga : min, topo: min + folga, marcas: [min] }; } /* tudo zero: a linha corre no pé */
      /* Entre os passos redondos que dão de 3 a 5 vãos, o que sobra menos em branco em cima e embaixo */
      var vao = max - min, dez = Math.pow(10, Math.floor(Math.log(vao / 5) / Math.LN10)), melhor = null, i, r = { marcas: [] };
      [1, 2, 2.5, 5, 10, 20, 25, 50].forEach(function (x) {
        var p = Number((x * dez).toPrecision(6)), de = Math.floor(min / p + 1e-9), ate = Math.ceil(max / p - 1e-9), sobra = (ate - de) * p - vao;
        if ((inteiros && p % 1) || ate - de > 5 || (melhor && ate - de < 3)) return;
        if (!melhor || sobra < melhor.sobra + vao / 1e6) melhor = { p: p, de: de, ate: ate, sobra: sobra }; /* empatou: menos riscos */
      });
      for (i = melhor.de; i <= melhor.ate; i++) r.marcas.push(Number((i * melhor.p).toPrecision(12)));
      r.base = r.marcas[0]; r.topo = r.marcas[r.marcas.length - 1];
      return r;
    }

    function palco(f) {
      var casa = f.querySelector(".yn-lines__plot"), g;
      if (!casa) { casa = doc.createElement("div"); casa.className = "yn-lines__plot"; f.insertBefore(casa, f.querySelector(":scope > .yn-as-table") || null); }
      if (casa._ynPalco) return casa._ynPalco;
      casa.textContent = "";
      g = casa._ynPalco = { f: f, casa: casa, em: -1 };
      g.legenda = criar("ul", "yn-lines__legend", casa);
      g.quadro = criar("div", "yn-lines__chart", casa);
      g.y = criar("div", "yn-lines__y", g.quadro);
      g.area = criar("div", "yn-lines__area", g.quadro);
      g.x = criar("div", "yn-lines__x", g.quadro);
      g.y.setAttribute("aria-hidden", "true"); g.x.setAttribute("aria-hidden", "true");
      g.riscos = criar("div", "yn-lines__rules", g.area);
      g.svg = desenho("svg", "", g.area);
      [["viewBox", "0 0 100 100"], ["preserveAspectRatio", "none"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { g.svg.setAttribute(a[0], a[1]); });
      g.fio = criar("div", "yn-lines__cursor", g.area);
      g.pontos = criar("div", "yn-lines__dots", g.area);
      g.dica = criar("div", "yn-lines__tip", g.area);
      g.dica.setAttribute("aria-hidden", "true");
      g.fio.hidden = g.dica.hidden = true;
      g.vazio = criar("p", "yn-lines__empty", casa, "Sem dados neste período.");
      ligarArea(g);
      return g;
    }

    /* O gráfico muda de largura (menu recolhido, celular girado, letra maior): só os nomes do eixo se rearrumam. A linha estica sozinha */
    var olhoNoTamanho = global.ResizeObserver ? new ResizeObserver(function (m) {
      m.forEach(function (x) {
        var casa = perto(x.target, ".yn-lines__plot");
        if (x.target.isConnected && casa) return arrumarEixos(casa._ynPalco);
        olhoNoTamanho.unobserve(x.target); /* saiu da página: o Firefox seguraria o elemento na memória */
        if (casa && casa._ynPalco) { casa._ynPalco.visto = false; if (aberto === casa._ynPalco) aberto = null; }
      });
    }) : null;

    function desenhar(f) {
      var g = palco(f), tab = f.querySelector("table"), d = tab ? lerTabela(f, tab) : { series: [], x: [] }, un = f.getAttribute("data-unit") || "";
      var dita = (f.getAttribute("data-goal") || "").trim(), meta = dita && isFinite(dita) ? Number(dita) / (un === "cents" ? 100 : 1) : null;
      if (dita && meta == null && !f._ynReclamou) { f._ynReclamou = true; reclamar('.yn-lines não leu a meta "' + dita + '". No data-goal vai o número puro: 110000'); }
      var todos = [], n = d.x.length, titulo = f.querySelector("figcaption") || (f.hasAttribute("aria-labelledby") && doc.getElementById(f.getAttribute("aria-labelledby"))) || (tab && tab.caption);
      d.series.forEach(function (s) { s.v.forEach(function (v) { if (v != null) todos.push(v); }); });
      g.d = d; g.n = n; g.meta = meta;
      g.vazio.hidden = todos.length > 0;
      g.legenda.hidden = g.quadro.hidden = !todos.length;
      if (!todos.length) { d.series = []; mostrar(g, -1); return; }
      if (meta != null) todos.push(meta);
      var e = escala(todos, f.getAttribute("data-zero") === "off");
      g.X = function (i) { return n > 1 ? i / (n - 1) * 100 : 50; };
      g.Y = function (v) { return (e.topo - v) / (e.topo - e.base) * 100; };
      g.casa.toggleAttribute("data-compared", d.series.some(function (s) { return s.tipo === "previous"; }));
      g.casa.toggleAttribute("data-dense", n > 100);
      g.area.setAttribute("role", "slider"); /* setas andam de dia em dia e o leitor de tela lê cada um; no iPhone, deslizar para cima e para baixo */
      g.area.tabIndex = 0;
      g.area.setAttribute("aria-label", f.getAttribute("aria-label") || (titulo && titulo.textContent.trim()) || "Gráfico");
      g.area.setAttribute("aria-valuemin", "1");
      g.area.setAttribute("aria-valuemax", String(n));

      g.riscos.textContent = ""; g.y.textContent = ""; g.pontos.textContent = ""; g.legenda.textContent = "";
      while (g.svg.firstChild) g.svg.removeChild(g.svg.firstChild);
      g.marcas = e.marcas.map(function (v) {
        var r = criar("i", "", g.riscos), t = criar("span", "", g.y, curto(v, un));
        r.style.setProperty("--y", g.Y(v)); t.style.setProperty("--y", g.Y(v));
        if (v === 0) r.setAttribute("data-zero", "");
        return { y: g.Y(v), texto: t };
      });
      if (meta != null) {
        var m = criar("i", "", g.riscos), mt = criar("span", "", g.y, f.getAttribute("data-goal-name") || "Meta");
        m.setAttribute("data-line", "goal"); mt.setAttribute("data-line", "goal");
        m.style.setProperty("--y", g.Y(meta)); mt.style.setProperty("--y", g.Y(meta));
      }

      g.dia = criar("li", "yn-lines__day", g.legenda);
      g.dica.textContent = "";
      g.dicaDia = criar("p", "", g.dica);
      d.series.slice().reverse().forEach(function (s) { riscar(g, s); }); /* a de agora por último: passa por cima */
      d.series.forEach(function (s) { s.legenda = item("li", g.legenda, s); s.dica = item("p", g.dica, s); });
      d.series.slice().reverse().forEach(function (s) { s.bola = vestir(criar("i", "yn-lines__dot", g.pontos), s); s.bola.hidden = true; });
      if (meta != null) item("li", g.legenda, { nome: f.getAttribute("data-goal-name") || "Meta", tipo: "goal" }).textContent = inteiro(meta, un);
      lerNaLegenda(g, d.fim);
      if (olhoNoTamanho && !g.visto) { g.visto = true; olhoNoTamanho.observe(g.area); }
      arrumarEixos(g);
      mostrar(g, g.em < n ? g.em : -1); /* a tabela mudou com a pessoa olhando um dia: continua nele */
    }

    function vestir(el, s) { if (s.tipo) el.setAttribute("data-line", s.tipo); if (s.tom) el.setAttribute("data-tone", s.tom); if (s.cor) el.style.setProperty("--yn-line", s.cor); return el; }
    function item(tag, pai, s) { var l = vestir(criar(tag, "", pai), s); criar("span", "", l, s.nome); return criar("strong", "", l); }

    /* Um traço para cada trecho com valor. Dia sem valor no meio é buraco: ligar os vizinhos inventaria um dia que ninguém mediu */
    function riscar(g, s) {
      var d = "", solto = true;
      s.v.forEach(function (v, i) {
        if (v == null) { solto = true; return; }
        d += (solto ? "M" : "L") + g.X(i).toFixed(2) + " " + g.Y(v).toFixed(2);
        if (i === s.fim ? s.tipo !== "previous" || solto : solto && s.v[i + 1] == null) { /* onde a linha está agora, e o dia sozinho entre dois buracos */
          var p = vestir(criar("i", "yn-lines__dot", g.pontos), s);
          p.style.setProperty("--x", g.X(i)); p.style.setProperty("--y", g.Y(v));
          if (i !== s.fim || s.tipo === "previous") p.setAttribute("data-alone", "");
        }
        solto = false;
      });
      if (!d) return;
      vestir(desenho("path", "yn-lines__line", g.svg), s).setAttribute("d", d);
    }

    function valorNoDia(s, i) { return s.v[i] != null ? s.t[i] : i > s.fim && s.fim >= 0 ? "—" : "Sem dados"; } /* "—" é o dia que ainda não chegou */

    function lerNaLegenda(g, i) {
      escrever(g.dia, g.d.longo[i]);
      g.d.series.forEach(function (s) { escrever(s.legenda, valorNoDia(s, i)); });
      dizer(g, i);
    }

    function dizer(g, i) { /* o que o leitor de tela lê a cada seta */
      g.area.setAttribute("aria-valuenow", String(i + 1));
      g.area.setAttribute("aria-valuetext", g.d.longo[i] + ": " + g.d.series.filter(function (s) { return i <= s.fim || s.fim < 0; }).map(function (s) { return s.nome + " " + valorNoDia(s, i); }).join(", "));
    }

    var aberto = null; /* o gráfico com um dia à mostra: um por vez na tela */

    function mostrar(g, i) {
      g.em = i;
      g.fio.hidden = g.dica.hidden = i < 0;
      if (i >= 0) aberto = g; else if (aberto === g) aberto = null;
      if (!g.d.series.length) return;
      g.d.series.forEach(function (s) {
        s.bola.hidden = i < 0 || s.v[i] == null;
        if (!s.bola.hidden) { s.bola.style.setProperty("--x", g.X(i)); s.bola.style.setProperty("--y", g.Y(s.v[i])); }
      });
      if (i < 0) return lerNaLegenda(g, g.d.fim);
      g.fio.style.setProperty("--x", g.X(i));
      escrever(g.dicaDia, g.d.longo[i]);
      g.d.series.forEach(function (s) { escrever(s.dica, valorNoDia(s, i)); s.dica.parentNode.hidden = i > s.fim && s.fim >= 0; });
      dizer(g, i);
      var larga = g.dica.offsetWidth, w = g.area.clientWidth, x = g.X(i) / 100 * w;
      if (!larga) return lerNaLegenda(g, i); /* espaço estreito: a caixinha cobriria a linha, e o dedo cobriria a caixinha. Quem mostra é a legenda, em cima */
      x = x + 12 + larga <= w ? x + 12 : x - 12 - larga;
      g.dica.style.setProperty("--x", Math.round(Math.max(g.quadro.offsetLeft - g.area.offsetLeft, x)) + "px");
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

    function ligarArea(g) {
      var a = g.area, toque = null;
      semEmbalo(a);
      function qual(ev) { var r = a.getBoundingClientRect(); return Math.max(0, Math.min(g.n - 1, Math.round((ev.clientX - r.left) / r.width * (g.n - 1)))) || 0; }
      function ir(ev) { var i = qual(ev); if (i !== g.em) mostrar(g, i); }
      a.addEventListener("pointermove", function (ev) {
        if (ev.pointerType !== "touch") return ir(ev);
        if (!toque) return;
        /* O dedo que desce está rolando a página: só vale quando ele anda de lado */
        if (!toque.anda) { var dx = Math.abs(ev.clientX - toque.x), dy = Math.abs(ev.clientY - toque.y); if (dx < 6 || dx < dy) return; toque.anda = true; }
        ir(ev);
      });
      a.addEventListener("pointerdown", function (ev) { if (ev.pointerType === "touch") toque = { x: ev.clientX, y: ev.clientY, anda: false }; });
      a.addEventListener("pointerup", function (ev) { if (toque) ir(ev); toque = null; }); /* soltou: o dia fica, para a pessoa ler sem o dedo na frente */
      a.addEventListener("pointercancel", function () { toque = null; });
      a.addEventListener("pointerleave", function (ev) { if (ev.pointerType !== "touch" && !(doc.activeElement === a && peloTeclado(a))) mostrar(g, -1); });
      a.addEventListener("focus", function () { if (g.em < 0 && g.d.series.length && peloTeclado(a)) mostrar(g, g.d.fim); });
      a.addEventListener("blur", function () { mostrar(g, -1); });
      a.addEventListener("keydown", function (ev) {
        var em = g.em < 0 ? g.d.fim : g.em, passo = g.em < 0 ? 0 : 1, n; /* depois do Esc, a primeira seta mostra de novo onde estava */
        if (ev.ctrlKey || ev.metaKey || ev.altKey || !g.d.series.length) return;
        n = { ArrowLeft: em - passo, ArrowDown: em - passo, ArrowRight: em + passo, ArrowUp: em + passo, PageDown: em - 7, PageUp: em + 7, Home: 0, End: g.n - 1 }[ev.key];
        if (n == null) return;
        ev.preventDefault();
        mostrar(g, Math.max(0, Math.min(g.n - 1, n)));
      });
    }

    function peloTeclado(el) { try { return el.matches(":focus-visible"); } catch (erro) { return true; } }

    /* Tocou fora: o dia que ficou à mostra sai */
    doc.addEventListener("pointerdown", function (ev) { if (aberto && ev.pointerType === "touch" && !aberto.area.contains(ev.target)) mostrar(aberto, -1); }, true);

    /* Esc esconde o dia, também com o mouse parado em cima. Com menu, lista, filtro ou janela por cima do gráfico, a tecla é deles:
       o dia sai e eles fecham junto. Com o gráfico dentro da janela, o primeiro Esc é do dia e o segundo é da janela. */
    function temAlgoPorCima(el) {
      var j = [].filter.call(doc.querySelectorAll("dialog[open]"), function (d) { return d.offsetWidth; }).pop();
      if (j && !j.contains(el)) return true;
      try { if (doc.querySelector(":popover-open")) return true; } catch (erro) { /* iPhone parado no iOS 16 */ }
      return !!doc.querySelector('details.yn-menu[open], [role="combobox"][aria-expanded="true"]');
    }
    doc.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape" || !aberto) return;
      if (aberto.area.isConnected && !temAlgoPorCima(aberto.area)) { ev.preventDefault(); ev.stopPropagation(); }
      mostrar(aberto, -1);
    }, true);

    /* Quais nomes entram embaixo: os que cabem, em conta redonda (1, 5, 10, 15; ou o dia 1º de cada mês) */
    function arrumarEixos(g) {
      var w = g.area.clientWidth, h = g.area.clientHeight, d = g.d, n = g.n;
      if (!w || !d || !d.series.length) return;
      var numeros = n > 10 && d.x.every(function (t, i) { return /^\d+$/.test(t) && +t === +d.x[0] + i; }), meses = n > 62 && d.dias.every(Boolean), anos = meses && d.dias[0].slice(0, 4) !== d.dias[n - 1].slice(0, 4);
      var nomes = d.x.map(function (t, i) { return !meses ? t : d.dias[i].slice(8) !== "01" ? "" : anos && d.dias[i].slice(5, 7) === "01" ? d.dias[i].slice(0, 4) : MESES[d.dias[i].slice(5, 7) - 1].slice(0, 3); });
      g.x.textContent = "";
      var regua = criar("span", "", g.x, nomes.reduce(function (a, b) { return b.length > a.length ? b : a; }, "")), cabe = Math.max(1, Math.min(meses || !numeros ? 12 : 8, Math.floor(w / (regua.offsetWidth + 14)))), quais = [];
      g.x.textContent = "";
      if (numeros) {
        var k = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(function (p) { return n / p <= cabe; })[0];
        quais = nomes.map(function (t, i) { return i; }).filter(function (i) { return +nomes[i] % k === 0 || (i === 0 && (k - nomes[0] % k) / n * w > regua.offsetWidth + 14 + String(nomes[0]).length * 7); });
      } else {
        quais = nomes.map(function (t, i) { return i; }).filter(function (i) { return nomes[i]; });
        var pula = Math.ceil(quais.length / cabe);
        quais = quais.filter(function (i, q) { return q % pula === 0; });
      }
      quais.map(function (i) { var t = criar("span", "", g.x, nomes[i]); t.style.setProperty("--x", g.X(i)); return { t: t, x: g.X(i) / 100 * w }; })
        .map(function (o) { o.metade = o.t.offsetWidth / 2; return o; }) /* mede todos, depois mexe: uma conta de tela só */
        .forEach(function (o) { var passa = Math.max(0, o.x + o.metade - w - 8) || Math.min(0, o.x - o.metade + g.area.offsetLeft - g.quadro.offsetLeft); if (passa) o.t.style.setProperty("--shift", -passa + "px"); });
      var linha = g.y.lastChild.offsetHeight; /* a altura de um nome, medida no da meta: o que está escondido mede zero */
      g.marcas.forEach(function (m) { m.texto.toggleAttribute("data-under", g.meta != null && Math.abs(m.y - g.Y(g.meta)) / 100 * h < linha - 2); }); /* "Meta" no lugar do número que ficaria em cima dela */
    }

    aoSurgir(".yn-lines", function (f) {
      var pedido = 0;
      new MutationObserver(function (m) {
        if (pedido || m.every(function (x) { return perto(x.target.nodeType === 1 ? x.target : x.target.parentNode, ".yn-lines__plot"); })) return; /* o que eu mesmo desenhei */
        pedido = global.requestAnimationFrame(function () { pedido = 0; desenhar(f); }); /* o React muda cem células de uma vez: um desenho só */
      }).observe(f, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["data-value", "data-line", "data-tone", "data-goal", "data-goal-name", "data-unit", "data-zero", "datetime", "title", "aria-label"] });
      desenhar(f);
    });

    /* ---------- 6. Copiar e mandar ---------- */
    /* Quem copia é o data-yn-copy e o data-yn-copy-from do movimento.js. Aqui fica o que falta dentro do .yn-copy: quando o navegador
       não deixa (página dentro de outra, navegador que abre dentro do Instagram), tentar do jeito antigo; se nem assim, deixar o texto
       marcado e dizer o que fazer. */
    doc.addEventListener("click", function (ev) {
      var b = perto(ev.target, "[data-yn-copy], [data-yn-copy-from]"), m = global.YNMovimento;
      if (!b || !perto(b, ".yn-copy") || !m || !m.copiar) return;
      var de = b.getAttribute("data-yn-copy-from"), dito = b.getAttribute("data-yn-copy"), fonte = de ? doc.getElementById(de) : null;
      var texto = String(fonte ? (fonte.value != null ? fonte.value : fonte.textContent) : dito || "").trim();
      if (!texto) return;
      /* Só durante este clique, o botão fica sem o atributo: senão o movimento.js copiaria de novo e avisaria que não deu */
      if (de !== null) b.removeAttribute("data-yn-copy-from");
      b.setAttribute("data-yn-copy", "");
      setTimeout(function () {
        if (de !== null && !b.hasAttribute("data-yn-copy-from")) b.setAttribute("data-yn-copy-from", de);
        if (b.getAttribute("data-yn-copy") !== "") return; /* o React já escreveu outro texto neste clique: vale o dele */
        if (dito !== null) b.setAttribute("data-yn-copy", dito); else b.removeAttribute("data-yn-copy");
      }, 0);
      m.copiar(b, texto).catch(function () {
        if (copiarComoAntes(b, texto)) { if (b.querySelector(".yn-swap")) { m.trocar(b, true, 1600); m.anunciar(b.getAttribute("data-yn-copied") || "Copiado"); } else m.confirmar(b, b.getAttribute("data-yn-copied") || "Copiado"); return; }
        var dedo = global.matchMedia("(hover: none)").matches, mac = /Mac/.test(global.navigator.platform);
        var oque = dedo ? "segure o texto e toque em Copiar" : "aperte " + (mac ? "\u2318C" : "Ctrl+C");
        if (fonte) { selecionar(fonte); m.avisar("O navegador não deixou copiar. O texto está marcado: " + oque + ".", { ms: 8000 }); }
        else copieDaqui(b, texto, oque);
      });
    }, true);

    function selecionar(fonte) {
      if (fonte.select) { fonte.focus(); fonte.select(); if (fonte.setSelectionRange) try { fonte.setSelectionRange(0, fonte.value.length); } catch (erro) { /* campo de e-mail não aceita */ } return; }
      var r = doc.createRange(), s = global.getSelection();
      r.selectNodeContents(fonte);
      s.removeAllRanges(); s.addRange(r);
    }

    function copiarComoAntes(botao, texto) {
      var a = doc.createElement("textarea"), foi = false, casa = perto(botao, "dialog[open]") || doc.body; /* com janela aberta, só o que está nela recebe foco */
      a.value = texto; a.readOnly = true; a.setAttribute("aria-hidden", "true");
      a.style.position = "fixed"; a.style.top = "0"; a.style.opacity = "0"; a.style.fontSize = "16px"; /* menos que isso, o iPhone dá zoom */
      casa.appendChild(a);
      a.select(); a.setSelectionRange(0, texto.length);
      try { foi = doc.execCommand("copy"); } catch (erro) { foi = false; }
      a.remove();
      botao.focus({ preventScroll: true });
      return foi;
    }

    /* A mensagem que não está escrita na tela não tem o que marcar: aparece numa janela, já marcada */
    function copieDaqui(botao, texto, oque) {
      var id = "yn-copiar-" + (++serie), d = criar("dialog", "yn-sheet yn-copy__dialog", perto(botao, "dialog[open]") || doc.body), topo = criar("div", "yn-dialog__header", d);
      d.setAttribute("aria-labelledby", id);
      criar("h2", "", topo, "Copie daqui").id = id;
      criar("p", "yn-muted", d, "O navegador não deixou copiar sozinho. O texto está marcado: " + oque + ".");
      var t = criar("textarea", "yn-input", d), pe = criar("div", "yn-dialog__footer", d);
      t.readOnly = true; t.value = texto; t.rows = Math.min(8, texto.split("\n").reduce(function (n, l) { return n + Math.max(1, Math.ceil(l.length / 34)); }, 1)); t.setAttribute("aria-labelledby", id);
      criar("button", "yn-btn yn-btn--secondary", pe, "Fechar").addEventListener("click", function () { d.close(); });
      d.addEventListener("close", function () { d.remove(); botao.focus({ preventScroll: true }); });
      d.showModal();
      selecionar(t);
    }

    /* Entrou no campo do link: marca tudo. Meio endereço copiado não abre nada */
    doc.addEventListener("focusin", function (ev) { if (perto(ev.target, ".yn-copy__line > .yn-input[readonly]")) global.requestAnimationFrame(function () { if (doc.activeElement === ev.target) ev.target.select(); }); });
    doc.addEventListener("click", function (ev) { var c = perto(ev.target, ".yn-copy__line > .yn-input[readonly]"); if (c && c.selectionStart === c.selectionEnd) c.select(); });

    /* Prazo: data-yn-hide="120" some da tela depois de 120 segundos (senha provisória); data-yn-until="2026-12-25T18:00:00-03:00" vence
       (link). Nos dois, o .yn-copy ganha data-state e mostra o .yn-copy__after, onde o sistema diz o que fazer agora.
       Um despertador só, para o prazo mais perto: ele olha a página em vez de guardar a peça, e a que saiu dela não fica na memória. */
    var alarme, vence = 0, nascendo = false;
    function verPrazos() {
      clearTimeout(alarme);
      vence = 0;
      cada(".yn-copy", function (c) {
        if (!c._ynFim || c.hasAttribute("data-state")) return;
        if (c._ynFim <= Date.now()) acabou(c); else vence = Math.min(vence || Infinity, c._ynFim);
      });
      if (vence) alarme = setTimeout(verPrazos, Math.min(vence - Date.now(), 864e5)); /* o setTimeout do navegador não passa de 24 dias */
    }

    /* O instante escrito no data-yn-until. Só o dia ("2026-12-25") vale até o fim dele; hora sem fuso é a de São Paulo, não a do
       computador; e entra também do jeito que o Postgres escreve ("2026-12-25 21:00:00+00") */
    function instante(t) {
      t = String(t).trim();
      if (/^\d{4}-\d\d-\d\d$/.test(t)) t += "T23:59:59-03:00";
      t = t.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00");
      return Date.parse(/(Z|[+-]\d\d:?\d\d)$/i.test(t) ? t : t + "-03:00");
    }

    function codigoDe(c) { return [].map.call(c.querySelectorAll(".yn-copy__code"), function (x) { return x.textContent; }).join("").trim(); }

    function armar(c) {
      var some = c.getAttribute("data-yn-hide"), ate = c.getAttribute("data-yn-until"), codigo = codigoDe(c), fim;
      c._ynFim = 0;
      if (some === null && ate === null) return;
      if (some !== null && !codigo) { /* a senha ainda não chegou: o tempo conta de quando ela aparece */
        if (!c.querySelector(".yn-copy__code") && c.querySelector(".yn-copy__line, [data-yn-copy], [data-yn-copy-from]")) reclamar("data-yn-hide só apaga o que está no .yn-copy__code. Assim, esta senha não sai da tela.");
        return;
      }
      fim = some === null ? instante(ate) : some.trim() ? Date.now() + Number(some) * 1000 : NaN;
      if (isNaN(fim)) {
        reclamar('.yn-copy não entendeu o prazo "' + (some !== null ? some : ate) + '".');
        fim = some !== null ? Date.now() + 120000 : 0; /* na dúvida, a senha some em dois minutos */
      }
      if (!c.querySelector(".yn-copy__after")) reclamar("falta o .yn-copy__after: quando o prazo acaba, é ele que diz o que fazer.");
      c._ynFim = fim;
      c._ynCodigo = codigo;
      c.removeAttribute("data-state");
      verPrazos();
    }

    var olhoNoPrazo = new MutationObserver(function (m) { /* chegou a senha, ou gerou outra na mesma peça: conta de novo */
      var feitas = [];
      m.forEach(function (x) {
        var c = perto(x.target.nodeType === 1 ? x.target : x.target.parentNode, ".yn-copy"), codigo;
        if (!c || feitas.indexOf(c) >= 0) return;
        if (x.type !== "attributes") { codigo = codigoDe(c); if (!codigo || codigo === c._ynCodigo) return; } /* vazio: fui eu que apaguei */
        feitas.push(c);
        if (!c.hasAttribute("data-yn-hide") && !c.hasAttribute("data-yn-until")) c.removeAttribute("data-state"); /* tiraram o prazo */
        armar(c);
      });
    });

    function acabou(c) {
      var apaga = c.hasAttribute("data-yn-hide"), tinhaFoco = c.contains(doc.activeElement), depois = c.querySelector(".yn-copy__after"), alvo;
      /* Sai da página também, não só da vista. Muda o texto que já existe em vez de trocar o pedaço: o React continua dono dele */
      if (apaga) [].forEach.call(c.querySelectorAll(".yn-copy__code"), function (x) { for (var n = x.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) n.nodeValue = ""; });
      c._ynCodigo = ""; /* nem numa anotação minha */
      c.setAttribute("data-state", apaga ? "gone" : "late");
      if (depois) {
        falar(depois.textContent.replace(/\s+/g, " ").trim());
        if (tinhaFoco) { alvo = depois.querySelector("button, a[href]"); if (!alvo) { alvo = depois; depois.tabIndex = -1; } alvo.focus({ preventScroll: true }); }
      }
      function contar() { c.dispatchEvent(new CustomEvent("yn-copy-end", { bubbles: true, detail: { motivo: apaga ? "sumiu" : "venceu" } })); }
      if (nascendo) setTimeout(contar, 100); else contar(); /* já chegou vencido: o useEffect do sistema ainda não está ouvindo */
    }

    aoSurgir(".yn-copy:not(.yn-copy--inline), .yn-copy[data-yn-hide], .yn-copy[data-yn-until]", function (c) { /* o código dentro da ficha não tem prazo: mil linhas de rastreio não viram mil vigias */
      olhoNoPrazo.observe(c, { attributes: true, attributeFilter: ["data-yn-hide", "data-yn-until"], characterData: true, childList: true, subtree: true });
      nascendo = true;
      try { armar(c); } finally { nascendo = false; }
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
