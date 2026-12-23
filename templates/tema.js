/* O que a pessoa escolheu, aplicado antes de a tela aparecer: claro ou escuro em todo sistema; cor, vidro e altura das linhas
   no projeto que tem esses extras. O arquivo é o mesmo nos dois casos. Copie para public/tema.js e chame no <head>, antes do
   CSS, sem defer nem type="module":
     <script src="/tema.js"></script>
   Fica fora do HTML por causa da CSP. Quem troca e guarda é o ui/movimento.js (data-yn-pref). */
try {
  [["tema", "theme"], ["cor", "accent"], ["vidro", "glass"], ["densidade", "density"]].forEach(function (p) {
    var html = document.documentElement, v = localStorage.getItem(p[0]);
    if (!v || (p[1] in html.dataset) !== (p[1] === "glass")) return; // o que o dono fixou no <html> vale mais; vidro, só no projeto que tem
    html.dataset[p[1]] = v;
    if (v[0] === "#") v.split(" ").forEach(function (c, i) { html.style.setProperty("--accent-" + ["light", "dark", "on", "on-dark"][i], c); }); // cor livre
  });
} catch (e) {}
