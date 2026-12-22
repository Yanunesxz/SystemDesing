/* O que a pessoa escolheu em Configurações > Aparência (tema, cor, vidro e altura das linhas), aplicado antes de a tela
   aparecer. Copie para public/tema.js e chame no <head>, antes do CSS, sem defer nem type="module":
     <script src="/tema.js"></script>
   Fica fora do HTML por causa da CSP. Quem troca e guarda é o ui/movimento.js (data-yn-pref). */
try {
  [["tema", "theme"], ["cor", "accent"], ["vidro", "glass"], ["densidade", "density"]].forEach(function (p) {
    var v = localStorage.getItem(p[0]);
    if (v && !(p[1] in document.documentElement.dataset)) document.documentElement.dataset[p[1]] = v;
  });
} catch (e) {}
