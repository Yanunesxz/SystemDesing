# Extra: dinheiro digitado e escolher vários

**Desligado de fábrica** ([base e extras](../00-processo-de-criacao.md#base-e-extras)). Entra no projeto em que alguém escreve valor na tela ou marca muitas opções de uma vez. Pede o `ui/campos.js`, carregado depois do `ui/movimento.js` e antes do seu `main.tsx`.

```html
<script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/campos.js" integrity="sha384-VeTpv+uW9gLjTZ91KyxHwAuLPL/k4Fgntfn2ljz8+H+p0ImPSag/8pBXnrngx+24" crossorigin="anonymous" defer></script> <!-- depois do movimento.js -->
```

**Em React, prefira a cópia dentro do projeto.** Copie o arquivo da tag, sem editar, para `src/padrao/campos.js` e ponha na primeira linha do `main.tsx`, no lugar do `<script>`:

```tsx
import "./padrao/campos.js";
```

Os componentes chamam o `YNPecas` na hora de desenhar: com o `<script>` do CDN, uma rede que bloqueia o endereço deixa a tela inteira em branco. O `ui/movimento.js` continua no `<head>`.

## Dinheiro digitado

A pessoa escreve do jeito dela. O campo diz na hora quanto ficou e guarda centavos inteiros.

| Escreveu ou colou | Fica |
|---|---|
| `50 mil`, `50k`, `50.000`, `50000,00` | R$ 50.000,00 |
| `1,5 mi`, `1,5 milhão` | R$ 1.500.000,00 |
| `R$ 1.250,5`, `*R$ 1.250,50*` do WhatsApp, `1 250,50` e `1250.50` da planilha | R$ 1.250,50 |
| `12,345` | Pergunta: "pode ser dois valores. Escreva 12.345,00 ou 12,34" |
| `vinte`, `10%`, `2*500` | Diz que não entendeu, e deixa o texto como está |
| nada | Vazio. Nunca zero |

```html
<div class="yn-field">
  <label class="yn-label" for="meta">Meta do mês</label>
  <div class="yn-affix"><span>R$</span><input class="yn-input" id="meta" data-yn-money="goal_cents"></div>
</div>
```

| Atributo | Para quê |
|---|---|
| `data-yn-money="goal_cents"` | O nome do campo escondido que o formulário envia, com os centavos. `data-yn-money=""` não cria nenhum: é o do React com estado |
| `data-cents="5000000"` | O valor de agora. Mudou, o campo acompanha; enquanto a pessoa escreve, ninguém mexe |
| `data-min`, `data-max` | Limites, em centavos. O recado diz qual é: "O mínimo é R$ 100,00." |
| `data-negative` | Aceita negativo: estorno, ajuste, prejuízo. Vale `-35,90` e `(35,90)` |

| Evento, no campo | O que traz |
|---|---|
| `yn-money` | `ev.detail.cents`: os centavos ou `null`. `ev.detail.ok`: `false` quando não deu para ler ou passou do limite |

- **O erro espera a pessoa sair do campo,** e some assim que fica certo.
- **O que não deu para ler não é enviado como vazio:** o formulário não envia, o recado aparece e o foco vai para o campo. Botão fora de um `<form>`: `if (!campo.reportValidity()) return;` faz o mesmo.
- **O teclado do celular é o de número.** Se a ajuda fala em "50 mil", ponha `inputmode="text"`: o de número não tem letra.
- **Confira de novo no servidor.** O campo escondido vem do navegador: aceite só número inteiro e refaça o limite lá.
- **O `R$` do lado é do HTML.** Outra moeda, porcentagem e peso não são desta peça.

As duas contas não usam a página. Servem na importação de planilha e na API:

```js
import "./campos.js"; // ou require
const { lerDinheiro, mostrarDinheiro } = globalThis.YNPecas;
lerDinheiro("R$ 1.250,5");                   // 125050
lerDinheiro("12,345");                       // null: serve para dois valores
lerDinheiro("(35,90)", { negativo: true });  // -3590
lerDinheiro(1250.5);                         // 125050: a célula da planilha que já é número
mostrarDinheiro(5000000);                    // "R$ 50.000,00"
mostrarDinheiro(null);                       // "": vazio não é zero
```

### Em React

```tsx
// src/components/CampoDinheiro.tsx
import { useId, type Ref } from "react";

/** cents e aoMudar em centavos; null é vazio, ou o que ainda não dá para ler. nome: só se quem envia é um formulário. campo: o ref, para o
 *  botão que fica fora do <form> perguntar campo.current.reportValidity() antes de gravar. */
export function CampoDinheiro({ rotulo, cents, aoMudar, nome = "", ajuda, min, max, negativo, campo }: { rotulo: string; cents: number | null; aoMudar?: (cents: number | null) => void; nome?: string; ajuda?: string; min?: number; max?: number; negativo?: boolean; campo?: Ref<HTMLInputElement> }) {
  const id = useId();
  return (
    <div className="yn-field">
      <label className="yn-label" htmlFor={id}>{rotulo}</label>
      <div className="yn-affix"><span>R$</span>
        <input className="yn-input" id={id} ref={campo} data-yn-money={nome} data-cents={cents ?? ""} data-min={min} data-max={max} data-negative={negativo}
          onChange={(e) => aoMudar?.(YNPecas.lerDinheiro(e.target.value, { negativo }))} />
      </div>
      {ajuda && <span className="yn-hint">{ajuda}</span>}
    </div>
  );
}
```

```tsx
// na tela
const [meta, setMeta] = useState<number | null>(5000000); // centavos

<CampoDinheiro rotulo="Meta do mês" cents={meta} aoMudar={setMeta} />
<p>{YNPecas.mostrarDinheiro(meta) || "Sem meta"}</p>
```

**Salvar por botão, sem `<form>`: pergunte ao campo antes de gravar.** Com "12,345" na tela o estado é `null`, e gravar `null` apagaria o valor de antes:

```tsx
const campo = useRef<HTMLInputElement>(null);

<CampoDinheiro rotulo="Meta do mês" cents={meta} aoMudar={setMeta} campo={campo} />
<button className="yn-btn yn-btn--primary" type="button" onClick={() => { if (!campo.current?.reportValidity()) return; salvar(meta); }}>Salvar</button>
```

**Limpar por botão: troque também a `key` do campo.** Com um texto que não deu para ler o estado já é `null`: `setMeta(null)` não muda nada, e o texto fica na tela.

Não ponha `value`: quem cuida do texto é o campo, e o estado guarda só o número. Num formulário nem precisa de estado: `<CampoDinheiro rotulo="Meta do mês" nome="goal_cents" cents={meta} />` e `new FormData(form).get("goal_cents")`.

## Escolher vários

Busca, grupos, "Marcar as 3 achadas" e, no pé, quantas foram e o que acontece com nenhuma.

| Opções | O que usar |
|---|---|
| Até 6 | `.yn-check` soltas, num `.yn-fieldset`. Ou esta peça, sem o `__head` |
| De 7 a 2.000 | Esta |
| Mais de 2.000 | Outra pergunta antes: cidade, linha, marca. Ninguém marca de uma lista desse tamanho |
| Marcar só uma | `.yn-combobox` |

**No formulário,** aberta, dentro de um `<fieldset class="yn-fieldset">` com a pergunta no `<legend>`:

```html
<div class="yn-pick" data-yn-pick="a loja|as lojas" data-empty="Nenhuma marcada: ninguém recebe">
  <div class="yn-pick__head">
    <div class="yn-input-wrap"><i data-lucide="search"></i><input class="yn-input" type="search" aria-label="Buscar loja" placeholder="Buscar loja"></div>
    <button class="yn-btn yn-btn--ghost yn-btn--sm" type="button" data-yn-pick-all>Marcar todas</button>
  </div>
  <div class="yn-pick__list">
    <p class="yn-pick__group">Capital</p>
    <label class="yn-check"><input type="checkbox" name="loja" value="1" checked>Loja Centro<span class="yn-pick__meta">38 no estoque</span></label>
    <label class="yn-check"><input type="checkbox" name="loja" value="2">Loja Batel<span class="yn-pick__meta">4 no estoque</span></label>
  </div>
  <div class="yn-pick__foot"><span role="status"></span><button class="yn-btn yn-btn--ghost yn-btn--sm" type="button" data-yn-pick-none>Limpar</button></div>
</div>
```

**No filtro,** ela é a lista do menu, na barra `.yn-filters`, ao lado dos `<select>`. Fica do tamanho deles, marcada quando vale alguma coisa, e o Limpar da barra limpa todos:

```html
<div class="yn-field"><span class="yn-label">Canais</span>
  <details class="yn-menu yn-menu--block">
    <summary class="yn-btn yn-btn--secondary">Canais<span class="yn-count" data-yn-pick-count></span><i data-lucide="chevron-down"></i></summary>
    <div class="yn-menu__list yn-pick" data-title="Canais" data-yn-pick="o canal|os canais" data-empty="Nenhum marcado: mostra todos">
      <!-- o mesmo __head e a mesma __list -->
      <div class="yn-pick__foot"><span role="status"></span><button class="yn-btn yn-btn--ghost" type="button" data-yn-pick-none>Limpar</button><button class="yn-btn yn-btn--primary" type="button" data-yn-pick-apply>Aplicar</button></div>
    </div>
  </details>
</div>
```

| Atributo | Para quê |
|---|---|
| `data-yn-pick="a loja\|as lojas"` | Os nomes, com o artigo. É ele que acerta "achadas" e "achados" |
| `data-empty="Nenhuma marcada: ninguém recebe"` | O que acontece com nenhuma. No filtro costuma ser o contrário: "Nenhum marcado: mostra todos" |
| `data-search="cwb 0012"` no `<input>` | Outras palavras que acham a linha: código, apelido, cidade |
| `data-yn-pick-all`, `-none`, `-apply` | Nos botões: marcar o que está à vista, limpar tudo, aplicar |
| `data-yn-pick-count` | O número no botão que abre o menu |
| `data-title` | No filtro: o título da folha, no celular |

| No teclado | O que faz |
|---|---|
| Escrever e Enter | Marca a primeira achada; a próxima palavra já entra no lugar |
| Seta para baixo | Da busca para a lista. As setas, Home, End e Page Down andam nela |
| Espaço, Shift e espaço | Marca. Com Shift, tudo desde a última |
| Ctrl A | Marca o que está à vista |
| Tab | Sai da lista de uma vez |
| Esc | Primeiro limpa a busca; depois fecha o menu |

- **A busca não liga para acento nem ordem:** "agua verde" acha "Loja Água Verde", e "interior" traz o grupo inteiro.
- **O que a busca esconde continua marcado e continua na conta.** "Limpar" tira tudo, também o que está escondido.
- **No filtro, marcar é rascunho.** Só vale com Aplicar; Esc e clique fora deixam como estava. No celular o menu sobe de baixo.
- **Lista longa não trava.** A tela desenha 200 linhas e completa conforme a pessoa rola. Por isso o Ctrl F do navegador só acha o que já apareceu: use a busca da peça.
- **Na impressão** saem só as marcadas.
- **Dentro de uma janela,** o Limpar e o Aplicar podem ficar no rodapé dela (`.yn-dialog__footer`). Aplicar fecha a janela; fechar sem aplicar volta ao que era.

| Evento, na peça | O que traz | Quando |
|---|---|---|
| `yn-pick` | `ev.detail.total` e `ev.detail.valores` (os `value` marcados) | A cada mudança |
| `yn-pick-many` | `ev.detail.caixas` e `ev.detail.marcar` | Antes de marcar ou desmarcar mais de uma. `ev.preventDefault()` diz que você marca |
| `yn-pick-apply` | Igual ao `yn-pick` | No Aplicar |

### Em React

```tsx
// src/components/EscolherVarios.tsx
import { Fragment, useEffect, useRef, type InputHTMLAttributes } from "react";
import { ChevronDown, Search } from "lucide-react";

export type Opcao = { id: string; nome: string; apoio?: string; grupo?: string };
type Comum = { nomes: string; buscar: string; vazio?: string; opcoes: Opcao[] }; // nomes: "a loja|as lojas"

function Miolo({ buscar, opcoes, caixa }: { buscar: string; opcoes: Opcao[]; caixa: (id: string) => InputHTMLAttributes<HTMLInputElement> }) {
  return (
    <>
      <div className="yn-pick__head">
        <div className="yn-input-wrap"><Search /><input className="yn-input" type="search" aria-label={buscar} placeholder={buscar} /></div>
        <button className="yn-btn yn-btn--ghost yn-btn--sm" type="button" data-yn-pick-all>Marcar todas</button>
      </div>
      <div className="yn-pick__list">
        {opcoes.map((o, i) => (
          <Fragment key={o.id}>
            {o.grupo && o.grupo !== opcoes[i - 1]?.grupo && <p className="yn-pick__group">{o.grupo}</p>}
            <label className="yn-check"><input type="checkbox" value={o.id} {...caixa(o.id)} />{o.nome}{o.apoio && <span className="yn-pick__meta">{o.apoio}</span>}</label>
          </Fragment>
        ))}
      </div>
    </>
  );
}

/** No formulário. marcar recebe uma opção, ou muitas de uma vez. */
export function EscolherVarios({ nomes, buscar, vazio, opcoes, marcadas, marcar }: Comum & { marcadas: Set<string>; marcar: (ids: string[], sim: boolean) => void }) {
  const peca = useRef<HTMLDivElement>(null);
  useEffect(() => { // muitas chegam juntas: um desenho só, mesmo com 2.000
    const el = peca.current;
    const muitas = (ev: HTMLElementEventMap["yn-pick-many"]) => { ev.preventDefault(); marcar(ev.detail.caixas.map((c) => c.value), ev.detail.marcar); };
    el?.addEventListener("yn-pick-many", muitas);
    return () => el?.removeEventListener("yn-pick-many", muitas);
  }, [marcar]);
  return (
    <div className="yn-pick" ref={peca} data-yn-pick={nomes} data-empty={vazio} data-yn-picked={marcadas.size}>
      <Miolo buscar={buscar} opcoes={opcoes} caixa={(id) => ({ checked: marcadas.has(id), onChange: (e) => marcar([id], e.target.checked) })} />
      <div className="yn-pick__foot"><span role="status" /><button className="yn-btn yn-btn--ghost yn-btn--sm" type="button" data-yn-pick-none>Limpar</button></div>
    </div>
  );
}

/** Na barra de filtros (.yn-filters). valor vem do endereço ou do estado da tela; aplicar só é chamado no Aplicar. */
export function FiltroVarios({ titulo, nomes, buscar, vazio, opcoes, valor, aplicar }: Comum & { titulo: string; valor: string[]; aplicar: (ids: string[]) => void }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = menu.current;
    const aplicou = (ev: HTMLElementEventMap["yn-pick-apply"]) => aplicar(ev.detail.valores);
    el?.addEventListener("yn-pick-apply", aplicou);
    return () => el?.removeEventListener("yn-pick-apply", aplicou);
  }, [aplicar]);
  return (
    <div className="yn-field">
      <span className="yn-label">{titulo}</span>
      <details className="yn-menu yn-menu--block" ref={menu}>
        <summary className="yn-btn yn-btn--secondary">{titulo}<span className="yn-count" data-yn-pick-count /><ChevronDown /></summary>
        <div className="yn-menu__list yn-pick" key={valor.join()} data-title={titulo} data-yn-pick={nomes} data-empty={vazio}>
          <Miolo buscar={buscar} opcoes={opcoes} caixa={(id) => ({ defaultChecked: valor.includes(id) })} />
          <div className="yn-pick__foot"><span role="status" /><button className="yn-btn yn-btn--ghost" type="button" data-yn-pick-none>Limpar</button><button className="yn-btn yn-btn--primary" type="button" data-yn-pick-apply>Aplicar</button></div>
        </div>
      </details>
    </div>
  );
}
```

```tsx
// na tela
const [lojas, setLojas] = useState(() => new Set(["centro"]));
const marcar = useCallback((ids: string[], sim: boolean) => setLojas((antes) => {
  const novo = new Set(antes);
  ids.forEach((id) => (sim ? novo.add(id) : novo.delete(id)));
  return novo;
}), []);
const [canais, setCanais] = useState<string[]>([]);

<EscolherVarios nomes="a loja|as lojas" buscar="Buscar loja" vazio="Nenhuma marcada: ninguém recebe" opcoes={LOJAS} marcadas={lojas} marcar={marcar} />
<FiltroVarios titulo="Canais" nomes="o canal|os canais" buscar="Buscar canal" vazio="Nenhum marcado: mostra todos" opcoes={CANAIS} valor={canais} aplicar={setCanais} />
```

- **Com mais de 100 opções, ouvir `yn-pick-many` não é enfeite.** Marcar 2.000 com um desenho só leva menos de um segundo; com um desenho por caixa, leva minutos. Esqueceu? A tela não trava, e o console avisa.
- **`data-yn-picked`** conta ao script o que o sistema mudou sem clique ("Limpar filtros", resposta do servidor).
- **`key={valor.join()}`** refaz a lista quando o filtro muda por fora: um link compartilhado, o "Limpar filtros" da tela.
- **Num formulário comum** dispense o estado: `name="loja"` nas caixas, `defaultChecked`, e `new FormData(form).getAll("loja")`.

## Página que chega pronta do servidor

Os dois esperam o React assumir a página antes de escrever nela: não dão erro de hidratação. No Next, o componente é desenhado primeiro no servidor, e lá o `YNPecas` também tem que existir: no lugar do `<script>`, ponha `import "./campos.js"` no topo do arquivo que usa a conta.

## De onde veio

- **Dinheiro:** [Oracle](https://docs.oracle.com/en/cloud/saas/planning-budgeting-cloud/pfusu/entering_data_quickly_using_commands.html) (escrever 5K vale 5.000), [governo britânico](https://design-system.service.gov.uk/components/text-input/) (a pessoa cola e escreve do jeito dela), [Adobe](https://react-aria.adobe.com/NumberField) (vai para o servidor o número puro) e [Shopify](https://shopify.dev/docs/api/app-home/latest/web-components/forms/money-field) (o erro diz qual é o limite).
- **Escolher vários:** [GitHub](https://primer.style/product/components/select-panel/) ("marcar todos" vale para o que está à vista; [sair sem Salvar não muda nada](https://primer.style/product/components/select-panel/guidelines/)), [Excel](https://support.microsoft.com/en-us/excel/use-autofilter-to-filter-your-data) (busca dentro do filtro, e só vale com OK) e [Fastmail](https://www.fastmail.com/blog/new-feature-use-shift-key-to-select-range-of-emails/) (Shift e clique marcam a faixa).
