# Extra: cada pessoa escolhe a cor

**Desligado de fábrica.** Na maioria dos projetos a cor é a do cliente, igual para todos, e nada disto entra. Este arquivo é só para o projeto em que o dono disse sim ([base e extras](../00-processo-de-criacao.md#base-e-extras)).

**Onde fica:** Configurações da conta → Aparência, embaixo do tema. Tela pronta: [`ui/exemplos/configuracoes.html`](../../ui/exemplos/configuracoes.html).

## Quanto dessa escolha o projeto tem

| Jeito | O que fazer | Quando |
|---|---|---|
| Nenhuma | Nada. Vale a cor do cliente (ou o preto e branco) | É o de fábrica |
| Uma cor fixa para todos | `<html data-accent="petroleo">` e nenhum seletor | Dois produtos parecidos abertos ao lado |
| Uma cor por empresa ou loja | O dono dá a cada uma uma das prontas (nunca vermelho, amarelo ou verde: parecem status), em `data-accent`, com o nome dela sempre escrito no `.yn-context` | A mesma pessoa troca de empresa no mesmo dia e já lançou pedido na errada. Aí ninguém escolhe a própria cor: ela deixaria de avisar |
| A pessoa escolhe entre as prontas | Só `.yn-swatches`, sem o `ui/cor.js`. Numa barra com outros controles, `yn-swatches yn-swatches--dots`: só as bolinhas | Cada um tem login e passa horas por dia ali |
| As prontas, a cartela, a roda e a régua | `.yn-color` completa, com o `ui/cor.js` | O dono quer dar todas as cores |

O dono travou a cor depois de já ter deixado escolher? A linha fica em Configurações com o texto "A cor é definida pela empresa." e o seletor sai.

**Nunca:** app que roda dentro do painel da Shopify (botão de outra cor perde o selo Built for Shopify; confira a regra atual na documentação oficial), portal que o cliente final abre, tela de TV.

## As prontas, a cartela, a roda e a régua

- **As prontas:** 15 cores com nome, em cima. Resolvem para quase todo mundo.
- **A cartela:** 19 cores em 9 tons, do claro ao escuro. É só clicar no quadradinho. No celular, tocar ou deslizar de lado.
- **A roda:** todas as cores. É só arrastar a bolinha: o ângulo é a cor, a distância do meio é a força, e no meio fica o branco. A mesma roda no claro e no escuro.
- **A régua:** leva a cor da roda para o escuro, até o preto.
- **O código:** quem tem a cor da marca cola ali, com ou sem `#`.

```html
<script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/cor.js" integrity="sha384-RE3NTN0rgP6ljcdu9iBZYDnIXXEhf6vWgeYxlP2j2FxFrChHhUSdpxt5WZAiX1uW" crossorigin="anonymous" defer></script> <!-- só no projeto que tem este extra -->

<section class="yn-form-section">
  <div class="yn-form-section__intro"><h2 id="cor">Cor do sistema</h2><p>Só você vê, e vale na hora.</p></div>
  <div class="yn-color">
    <div class="yn-swatches" role="radiogroup" aria-labelledby="cor">
      <!-- A primeira volta para a cor do sistema. Em sistema de cliente, diga qual é -->
      <label class="yn-swatch" style="--accent: #D7263D"><input type="radio" name="cor" value="" data-yn-pref="cor"><span>Padrão</span></label>
      <label class="yn-swatch" data-accent="vermelho"><input type="radio" name="cor" value="vermelho" data-yn-pref="cor"><span>Vermelho</span></label>
      <label class="yn-swatch" data-accent="laranja"><input type="radio" name="cor" value="laranja" data-yn-pref="cor"><span>Laranja</span></label>
      <label class="yn-swatch" data-accent="amarelo"><input type="radio" name="cor" value="amarelo" data-yn-pref="cor"><span>Amarelo</span></label>
      <label class="yn-swatch" data-accent="verde"><input type="radio" name="cor" value="verde" data-yn-pref="cor"><span>Verde</span></label>
      <label class="yn-swatch" data-accent="turquesa"><input type="radio" name="cor" value="turquesa" data-yn-pref="cor"><span>Turquesa</span></label>
      <label class="yn-swatch" data-accent="azul"><input type="radio" name="cor" value="azul" data-yn-pref="cor"><span>Azul</span></label>
      <label class="yn-swatch" data-accent="anil"><input type="radio" name="cor" value="anil" data-yn-pref="cor"><span>Anil</span></label>
      <label class="yn-swatch" data-accent="roxo"><input type="radio" name="cor" value="roxo" data-yn-pref="cor"><span>Roxo</span></label>
      <label class="yn-swatch" data-accent="rosa"><input type="radio" name="cor" value="rosa" data-yn-pref="cor"><span>Rosa</span></label>
      <label class="yn-swatch" data-accent="ameixa"><input type="radio" name="cor" value="ameixa" data-yn-pref="cor"><span>Ameixa</span></label>
      <label class="yn-swatch" data-accent="terracota"><input type="radio" name="cor" value="terracota" data-yn-pref="cor"><span>Terracota</span></label>
      <label class="yn-swatch" data-accent="oliva"><input type="radio" name="cor" value="oliva" data-yn-pref="cor"><span>Oliva</span></label>
      <label class="yn-swatch" data-accent="petroleo"><input type="radio" name="cor" value="petroleo" data-yn-pref="cor"><span>Petróleo</span></label>
      <label class="yn-swatch" data-accent="marinho"><input type="radio" name="cor" value="marinho" data-yn-pref="cor"><span>Marinho</span></label>
      <label class="yn-swatch" data-accent="grafite"><input type="radio" name="cor" value="grafite" data-yn-pref="cor"><span>Grafite</span></label>
    </div>
    <div class="yn-palette" data-yn-palette></div>
    <div class="yn-wheel" data-yn-wheel></div>
    <input class="yn-tone" type="range" min="0" max="100" value="0" data-yn-tone aria-label="Escurecer a cor">
    <p class="yn-color__now"><strong data-yn-color-name></strong><input class="yn-input" data-yn-color-code aria-label="Código da cor" maxlength="7" spellcheck="false" autocomplete="off"></p>
  </div>
</section>
```

| Pronta | `data-accent` | Cor | Letra do botão |
|---|---|---|---|
| Vermelho | `vermelho` | `#C62A3C` | branca, 5,5:1 |
| Laranja | `laranja` | `#EE7A1C` | preta, 7,4:1 |
| Amarelo | `amarelo` | `#F2B90F` | preta, 11,7:1 |
| Verde | `verde` | `#1F7A4C` | branca, 5,3:1 |
| Turquesa | `turquesa` | `#0E7C86` | branca, 4,9:1 |
| Azul | `azul` | `#2563D9` | branca, 5,4:1 |
| Anil | `anil` | `#3F4FC4` | branca, 6,7:1 |
| Roxo | `roxo` | `#6C47C6` | branca, 6,3:1 |
| Rosa | `rosa` | `#D13C78` | branca, 4,5:1 |
| Ameixa | `ameixa` | `#6B2B61` | branca, 9,8:1 |
| Terracota | `terracota` | `#8E371B` | branca, 7,7:1 |
| Oliva | `oliva` | `#5B5F2C` | branca, 6,7:1 |
| Petróleo | `petroleo` | `#065765` | branca, 8,2:1 |
| Marinho | `marinho` | `#213966` | branca, 11,4:1 |
| Grafite | `grafite` | `#3F4650` | branca, 9,5:1 |
| Preto | `tinta` | `#000000` no claro, `#FFFFFF` no escuro | branca, preta |

- **A cor é uma só, igual no claro e no escuro.** A que a pessoa vê na bolinha é a que sai no botão, nos dois temas, com a letra branca ou preta, a que se lê melhor: 4,5:1 ou mais em 2.543 cores medidas, com o botão parado, com o mouse em cima e apertado.
- **As marcas finas se acertam sozinhas.** Linha da aba, caixa, chave e progresso usam a mesma cor num tom que não some no fundo (3:1 ou mais). Marinho no escuro fica um azul mais claro na linha da aba, e o botão continua marinho.
- **Preto (`tinta`)** é o único que troca de lado, porque preto no preto some. Só entra na lista de sistema de cliente. Em produto CPDTech ele já é o Padrão.
- **Sem cor escolhida, a bolinha espera no meio, no branco,** e a cartela fica sem marca.
- **A marca anda na hora; a tela troca quando a mão para.** Trocar a página inteira a cada passo travaria o arrasto.
- **No celular a página continua rolando:** na cartela, dedo de lado escolhe, dedo para cima ou para baixo rola. O tom aparece num círculo acima do dedo. Zoom com dois dedos em cima da roda não troca a cor.
- **Teclado e leitor de tela:** Tab chega em cada peça, as setas andam e o leitor fala a cor ("Azul, tom 7 de 9", "15% mais escura"), nunca só um número. Na cartela, seta para o lado troca a cor e seta para cima ou para baixo troca o tom; depois da última cor vem a primeira. Os campos do teclado não aparecem, e o `cor.js` cria.
- **Cada parte pode ficar de fora.** Sem a cartela, as prontas ficam ao lado da roda. Só as prontas? Tire o resto e o `cor.js`.
- **Status nunca muda** com a cor. Quem escolhe vermelho ou verde continua lendo o status, porque ele tem sinal e palavra, não só cor.
- **Ambiente de teste não se avisa só com cor.** Quem diz onde a pessoa está é a faixa do topo (`.yn-banner`: "Ambiente de treino. Nada daqui vale.").
- **Pronta nova** só pelo padrão, com o contraste medido.
- **Para outra coisa** (a cor de uma etiqueta, de uma loja): `data-yn-palette="etiqueta"` ou `data-yn-wheel="etiqueta"`, ouça `yn-color` (`ev.detail.color` e `ev.detail.on`, a cor da letra) e chame `ev.preventDefault()`. `YNCor.por(peca, "#D7263D", "Vermelho da marca")` mostra uma cor sem escolher.

## Guardar na conta

O `movimento.js` guarda no aparelho, para a tela já abrir na cor certa. Como a escolha é da conta, ela vai também para o perfil: a pessoa entra no celular e ele já está do jeito dela.

```sql
-- Só ela mesma muda, pela política que o perfil já tem (cada um na própria linha, sem mexer no papel)
alter table public.profiles add column if not exists accent text
  check (accent ~* '^(tinta|vermelho|laranja|amarelo|verde|turquesa|azul|anil|roxo|rosa|ameixa|terracota|oliva|petroleo|marinho|grafite|#[0-9a-f]{6} #[0-9a-f]{6})$');
```

```ts
// src/lib/cor-da-conta.ts
import { supabase } from "./supabase";

/** Chame depois do login: useEffect(() => corDaConta(perfil.id, perfil.accent), [perfil.id]) */
export function corDaConta(id: string, salva: string | null) {
  let ultima = salva ?? "", espera = 0;
  if (salva) YNMovimento.preferir("cor", salva);
  function guardar(ev: Event) {
    const { nome, valor } = (ev as CustomEvent<{ nome: string; valor: string }>).detail;
    if (nome !== "cor" || valor === ultima) return;
    ultima = valor;
    clearTimeout(espera); // arrastando, a cor muda várias vezes: grava uma só
    espera = window.setTimeout(async () => {
      const { error } = await supabase.from("profiles").update({ accent: valor || null }).eq("id", id);
      if (error) YNMovimento.avisar("A cor ficou só neste aparelho. Não deu para guardar na conta.");
    }, 600);
  }
  document.addEventListener("yn-preference", guardar);
  return () => document.removeEventListener("yn-preference", guardar);
}
```

**Ao sair,** antes do `signOut`, chame `YNMovimento.preferir("cor", "")` com o ouvinte já desligado. Sem isso, a próxima pessoa no mesmo computador entra com a cor da anterior.

**De onde veio.** Chrome e Windows deixam a pessoa escolher a cor num programa de uso diário e põem as principais primeiro, todas depois. A roda com o branco no meio e a régua que escurece são o desenho de costume dos seletores de cor, como o do iro.js (código aberto). A cartela em quadradinhos ao lado de outra forma de escolher é o seletor do iPhone. As 19 cores e os 9 tons são os do Material Design, do Google (tirados do pacote `material-design-lite` 1.3.0, licença Apache 2.0). No Telegram, as cores de certo e de erro ficam fora da troca. Cor definida pelo administrador, para a pessoa saber em que conta está, é da AWS. E o motivo de ser extra: em outubro de 2025 a Microsoft anunciou cor à escolha da pessoa no Teams e desistiu antes de lançar.

Endereços: [iro.js](https://iro.js.org), [Windows](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/color), [iPhone](https://support.apple.com/guide/iphone/draw-and-handwrite-with-markup-iph893c6f8bf/ios), [AWS](https://docs.aws.amazon.com/awsconsolehelpdocs/latest/gsg/uxc.html), [a trava do administrador no Gmail](https://knowledge.workspace.google.com/admin/gmail/turn-gmail-themes-on-or-off-for-users), [Teams](https://mc.merill.net/message/MC1115312) (cópia pública do aviso).
