# Extra: cada pessoa escolhe a cor

**Desligado de fábrica.** Na maioria dos projetos a cor é a do cliente, igual para todos, e nada disto entra. Este arquivo é só para o projeto em que o dono disse sim ([base e extras](../00-processo-de-criacao.md#base-e-extras)).

**Onde fica:** Configurações da conta → Aparência, embaixo do tema. Tela pronta: [`ui/exemplos/configuracoes.html`](../../ui/exemplos/configuracoes.html).

## Quanto dessa escolha o projeto tem

| Jeito | O que fazer | Quando |
|---|---|---|
| Nenhuma | Nada. Vale a cor do cliente (ou o preto e branco) | É o de fábrica |
| Uma cor fixa para todos | `<html data-accent="petroleo">` e nenhum seletor | Dois produtos parecidos abertos ao lado |
| Uma cor por empresa ou loja | O dono dá a cada uma uma das principais (nunca verde, amarelo ou vermelho de status), em `data-accent`, com o nome dela sempre escrito no `.yn-context` | A mesma pessoa troca de empresa no mesmo dia e já lançou pedido na errada. Aí ninguém escolhe a própria cor: ela deixaria de avisar |
| A pessoa escolhe entre as principais | Só `.yn-swatches`, sem o `ui/cor.js` | Cada um tem login e passa horas por dia ali |
| As principais, a cartela e a roda | `.yn-color` completa, com o `ui/cor.js` | O dono quer dar todas as cores |

O dono travou a cor depois de já ter deixado escolher? A linha fica em Configurações com o texto "A cor é definida pela empresa." e o seletor sai.

**Nunca:** app que roda dentro do painel da Shopify (botão de outra cor perde o selo Built for Shopify; confira a regra atual na documentação oficial), portal que o cliente final abre, tela de TV.

## As principais, a cartela e a roda

- **As principais:** seis cores com nome, em cima. Resolvem para quase todo mundo.
- **A cartela:** 19 cores em 9 tons, do claro ao escuro. É só clicar no quadradinho. No celular, tocar ou deslizar de lado.
- **A roda:** todas as cores. É só arrastar a bolinha: o ângulo é a cor, a distância do meio é a força, e no meio fica o preto (branco no tema escuro).

```html
<script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/cor.js" integrity="sha384-TLsbzMBVky0skTtIzK/oo6WQhg67mG9X+AlEgVorzwMFhViJYMsAS1Q3SUIRkIYP" crossorigin="anonymous" defer></script> <!-- só no projeto que tem este extra -->

<section class="yn-form-section">
  <div class="yn-form-section__intro"><h2 id="cor">Cor do sistema</h2><p>Só você vê, e vale na hora.</p></div>
  <div class="yn-color">
    <div class="yn-swatches" role="radiogroup" aria-labelledby="cor">
      <!-- A primeira volta para a cor do sistema. Em sistema de cliente, diga qual é, no claro e no escuro -->
      <label class="yn-swatch" style="--accent-light: #D7263D; --accent-dark: #D7263D"><input type="radio" name="cor" value="" data-yn-pref="cor"><span>Padrão</span></label>
      <label class="yn-swatch" data-accent="marinho"><input type="radio" name="cor" value="marinho" data-yn-pref="cor"><span>Marinho</span></label>
      <label class="yn-swatch" data-accent="petroleo"><input type="radio" name="cor" value="petroleo" data-yn-pref="cor"><span>Petróleo</span></label>
      <label class="yn-swatch" data-accent="oliva"><input type="radio" name="cor" value="oliva" data-yn-pref="cor"><span>Oliva</span></label>
      <label class="yn-swatch" data-accent="terracota"><input type="radio" name="cor" value="terracota" data-yn-pref="cor"><span>Terracota</span></label>
      <label class="yn-swatch" data-accent="ameixa"><input type="radio" name="cor" value="ameixa" data-yn-pref="cor"><span>Ameixa</span></label>
    </div>
    <div class="yn-palette" data-yn-palette></div> <!-- a cartela -->
    <div class="yn-wheel" data-yn-wheel></div>     <!-- a roda -->
    <p class="yn-hint">Agora: <strong data-yn-color-name></strong></p>
  </div>
</section>
```

| Cor principal | `data-accent` | Claro | Escuro | Texto do botão (claro / escuro) |
|---|---|---|---|---|
| Tinta | `tinta` | `#000000` | `#FFFFFF` | 21,0:1 / 19,8:1 |
| Marinho | `marinho` | `#213966` | `#A5BFEC` | 11,4:1 / 10,6:1 |
| Petróleo | `petroleo` | `#065765` | `#7EC9D1` | 8,2:1 / 10,5:1 |
| Oliva | `oliva` | `#494A26` | `#BDC393` | 9,2:1 / 10,7:1 |
| Terracota | `terracota` | `#8E371B` | `#E8AA8B` | 7,7:1 / 9,9:1 |
| Ameixa | `ameixa` | `#6B2B61` | `#D8A8D8` | 9,8:1 / 9,9:1 |

- **Na cartela, o que a pessoa clica é o que sai no botão**, com a letra branca ou preta, a que se lê melhor (4,5:1 ou mais nos 171 tons, nos dois temas). Só o tom que quase some no fundo muda para o vizinho da mesma cor: 20 no claro, como o amarelo pastel e o cinza de papel, e 9 no escuro, como o marrom quase preto. O nome embaixo diz: "Amarelo, tom 1 (no botão, tom 4)".
- **Cada escolha vale para os dois temas.** No tema em que a pessoa está, a cor exata. No outro, a mesma cor no tom que combina: azul forte no claro, azul-claro no escuro.
- **A roda só tem cor que serve.** Ela é pintada com cores em que o texto do botão se lê: 4,5:1 ou mais nos 36 mil pontos medidos no claro, 8:1 no escuro. Por isso ela existe no lugar do `<input type="color">` do navegador.
- **A marca anda na hora; a tela troca quando a mão para.** Trocar a página inteira a cada passo travaria o arrasto.
- **No celular a página continua rolando:** na cartela, dedo de lado escolhe, dedo para cima ou para baixo rola. O tom aparece num círculo acima do dedo. Zoom com dois dedos em cima da roda não troca a cor.
- **Teclado e leitor de tela:** Tab chega em cada peça, as setas andam e o leitor fala a cor ("Azul, tom 7 de 9"), nunca só um número. Na cartela, seta para o lado troca a cor e seta para cima ou para baixo troca o tom; depois da última cor vem a primeira. Os campos do teclado não aparecem, e o `cor.js` cria.
- **Cada parte pode ficar de fora.** Só as principais? Tire a cartela, a roda e o `cor.js`.
- **Tinta** só entra na lista de sistema de cliente (é o preto e branco da CPDTech). Em produto CPDTech ela já é o Padrão.
- **Status nunca muda** com a cor. Quem escolhe vermelho ou verde continua lendo o status, porque ele tem sinal e palavra, não só cor.
- **Ambiente de teste não se avisa só com cor.** Quem diz onde a pessoa está é a faixa do topo (`.yn-banner`: "Ambiente de treino. Nada daqui vale.").
- **Principal nova** só pelo padrão, com o contraste medido nos dois temas.
- **Para outra coisa** (a cor de uma etiqueta, de uma loja): `data-yn-palette="etiqueta"` ou `data-yn-wheel="etiqueta"`, ouça `yn-color` (`ev.detail.light`, `.dark`, `.on` e `.onDark`; os dois últimos são a cor da letra em cada tema) e chame `ev.preventDefault()`. `YNCor.por(peca, "#D7263D")` marca a cor mais parecida.

## Guardar na conta

O `movimento.js` guarda no aparelho, para a tela já abrir na cor certa. Como a escolha é da conta, ela vai também para o perfil: a pessoa entra no celular e ele já está do jeito dela.

```sql
-- Só ela mesma muda, pela política que o perfil já tem (cada um na própria linha, sem mexer no papel)
alter table public.profiles add column if not exists accent text
  check (accent ~* '^(tinta|marinho|petroleo|oliva|terracota|ameixa|#[0-9a-f]{6}( #[0-9a-f]{6}){3})$');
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

**De onde veio.** Chrome e Windows deixam a pessoa escolher a cor num programa de uso diário e põem as principais primeiro, todas depois. O Windows gera sozinho um jogo de tons para o claro e outro para o escuro, como aqui. A cartela em quadradinhos ao lado de outra forma de escolher é o seletor do iPhone. As 19 cores e os 9 tons são os do Material Design, do Google (tirados do pacote `material-design-lite` 1.3.0, licença Apache 2.0). No Telegram, as cores de certo e de erro ficam fora da troca. Cor definida pelo administrador, para a pessoa saber em que conta está, é da AWS. E o motivo de ser extra: em outubro de 2025 a Microsoft anunciou cor à escolha da pessoa no Teams e desistiu antes de lançar.

Endereços: [Windows](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/color), [iPhone](https://support.apple.com/guide/iphone/draw-and-handwrite-with-markup-iph893c6f8bf/ios), [AWS](https://docs.aws.amazon.com/awsconsolehelpdocs/latest/gsg/uxc.html), [a trava do administrador no Gmail](https://knowledge.workspace.google.com/admin/gmail/turn-gmail-themes-on-or-off-for-users), [Teams](https://mc.merill.net/message/MC1115312) (cópia pública do aviso).
