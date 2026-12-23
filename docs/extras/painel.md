# Extra: período, linha no tempo, copiar e mandar

**Desligado de fábrica** ([base e extras](../00-processo-de-criacao.md#base-e-extras)). Entra no projeto que tem número por data ou que manda link, senha e código para fora. Pede o `ui/painel.js`, carregado depois do `ui/movimento.js` e antes do seu `main.tsx`. As partes de um todo (`.yn-parts`) são só CSS: servem em qualquer projeto.

```html
<script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/painel.js" integrity="sha384-GTqQ/wYRa+qn+WMQh3e0osNEMMkUt3yVEqIFwShtwLmB8GJfkmpfbQqzE59xvklY" crossorigin="anonymous" defer></script> <!-- depois do movimento.js -->
```

**Em React, prefira a cópia dentro do projeto.** Copie o arquivo da tag, sem editar, para `src/padrao/painel.js` e ponha na primeira linha do `main.tsx`, no lugar do `<script>`:

```tsx
import "./padrao/painel.js";
```

Os componentes chamam o `YNPecas` na hora de desenhar: com o `<script>` do CDN, uma rede que bloqueia o endereço deixa a tela inteira em branco. O `ui/movimento.js` continua no `<head>`.

## Período

Diz de quando a quando são os números da tela. Um por tela, no alto, na linha do título.

```html
<div class="yn-period" data-yn-period="mes" data-yn-compare></div>
```

A casa fica vazia no HTML: quem desenha é o script.

| O que você quer | Como |
|---|---|
| Em que período abre | `data-yn-period`: `hoje`, `ontem`, `7-dias` (de 2 a 999), `mes`, `mes-passado`, `ano` ou `"2026-12-01/2026-12-15"`. O que está no endereço vale mais |
| Quais nomes aparecem na lista | `data-yn-options="hoje 7-dias 30-dias mes mes-passado ano"` |
| "Comparar com antes" | `data-yn-compare` mostra a chave ligada; `data-yn-compare="off"` mostra desligada |
| Dois períodos na mesma tela | `data-yn-name="entrega"` no segundo. Sem nome, os dois andam juntos |
| Quem guarda no endereço é o seu roteador | `data-yn-url="off"` |
| Saber que mudou | Evento `yn-period`. O `detail` é o período, igual ao do `YNPecas.periodo` |

**O que vem no período** (`YNPecas.periodo("mes")`, `YNPecas.lerPeriodo("mes")` e o `detail` do evento):

| Campo | Exemplo em 23/12/2026 | Para quê |
|---|---|---|
| `nome` | `"mes"`, ou `"2026-12-01/2026-12-15"` | Guardar e devolver no `data-yn-period` |
| `de`, `ate` | `"2026-12-01"`, `"2026-12-23"` | Campo só de data (`due_on`): `>= de` e `<= ate` |
| `inicio`, `fim` | `"2026-12-01T00:00:00-03:00"`, `"2026-12-24T00:00:00-03:00"` | Campo com hora (`paid_at`): `>= inicio` e `< fim` |
| `rotulo`, `datas`, `dias` | `"Este mês"`, `"1º a 23 de dezembro"`, `23` | Escrever na tela |
| `antes` | `de`, `ate`, `inicio`, `fim` e `datas` do período de antes | Comparar |
| `anterior`, `proximo` | `"mes-passado"`, `null` | O que as setas abrem. `null`: ainda não chegou |
| `comparar` | `true` | Só no `lerPeriodo` e no evento |

**Com o que compara.** Mês e ano que ainda correm: com os mesmos dias do anterior (1º a 23 de novembro). Em 31 de março, com fevereiro inteiro. Mês fechado: com o mês inteiro antes dele. O resto: com os dias logo antes, na mesma conta.

**O dia é sempre o de São Paulo,** esteja o computador onde estiver. A tela que fica aberta vira o dia sozinha à meia-noite e avisa pelo evento.

**No servidor, confira de novo.** O endereço é texto de fora: quem busca valida as datas e limita o tamanho.

### Em React

```tsx
// src/components/Periodo.tsx
import { useEffect, useRef } from "react";

export function Periodo({ valor, aoMudar, nome, endereco = true }: { valor: YNPeriodoLido; aoMudar: (p: YNPeriodoLido) => void; nome?: string; endereco?: boolean }) {
  const casa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = casa.current;
    const mudou = (e: HTMLElementEventMap["yn-period"]) => aoMudar(e.detail);
    el?.addEventListener("yn-period", mudou);
    return () => el?.removeEventListener("yn-period", mudou);
  }, [aoMudar]);
  return <div className="yn-period" ref={casa} data-yn-period={valor.nome} data-yn-compare={valor.comparar ? "" : "off"} data-yn-name={nome} data-yn-url={endereco ? undefined : "off"} />;
}
```

```tsx
// na tela
const [p, setP] = useState(() => YNPecas.lerPeriodo("mes")); // o que está no endereço, ou este mês

useEffect(() => {
  let vale = true; // a resposta de um período antigo pode chegar depois da nova
  buscarVendas(p).then((v) => { if (vale) setVendas(v); });
  return () => { vale = false; };
}, [p]);

<Periodo valor={p} aoMudar={setP} />
```

Com React Router, quem escreve no endereço é ele, senão o próximo `setSearchParams` apaga o período:

```tsx
// na tela, com React Router
const [busca, setBusca] = useSearchParams();
const p = YNPecas.lerPeriodo("mes", { busca }); // no useEffect da busca: [p.inicio, p.fim, p.comparar]

<Periodo valor={p} endereco={false} aoMudar={(n) => setBusca((b) => { b.set("periodo", n.nome); b.set("comparar", n.comparar ? "sim" : "nao"); return b; }, { replace: true })} />
```

## Linha no tempo

Responde "está subindo ou caindo?". Para comparar nomes (vendedor, produto), use as barras (`.yn-bars`).

```html
<figure class="yn-lines" aria-label="Vendas acumuladas" data-goal="110000" data-unit="money">
  <div class="yn-lines__plot"></div>
  <details class="yn-as-table">
    <summary>Ver como tabela</summary>
    <div class="yn-table-wrap"><table class="yn-table">
      <thead><tr><th>Dia</th><th class="yn-num" data-line="previous">Mês passado</th><th class="yn-num">Este mês</th></tr></thead>
      <tbody>
        <tr><td>1</td><td class="yn-num" data-value="2100">R$&nbsp;2.100,00</td><td class="yn-num" data-value="3200">R$&nbsp;3.200,00</td></tr>
        <tr><td>2</td><td class="yn-num" data-value="6480">R$&nbsp;6.480,00</td><td class="yn-num"></td></tr>
      </tbody>
    </table></div>
  </details>
</figure>
```

A tabela é a fonte. Mudou a tabela, o desenho muda sozinho.

| O que você quer | Como |
|---|---|
| Período de antes, em cinza | `data-line="previous"` no `<th>` |
| Coluna que fica só na tabela | `data-line="off"` no `<th>` |
| Meta tracejada | `data-goal="110000"` na `<figure>`, na mesma medida das células; `data-goal-name="Mínimo"` troca a palavra |
| Medida do número | `data-unit="money"`, `"cents"` (os valores vêm em centavos) ou `"percent"`. O que aparece na dica é o que está escrito na célula |
| Eixo que não sai do zero | `data-zero="off"`: preço, peso, temperatura. Venda e quantidade saem sempre do zero |
| Dia que ainda não chegou | Célula vazia no fim: a linha para |
| Dia sem medida (falha, loja fechada) | Célula vazia no meio: a linha abre um buraco |
| Mais de três meses de dias | `<time datetime="2026-12-23">23/12</time>` na primeira célula: embaixo aparecem os meses |
| Duas ou três linhas de agora | Só escreva as colunas: escura, média e tracejada. Status: `data-tone="danger"` no `<th>`. Cor do sistema: `style={{ "--yn-line": "var(--color-series-2)" }}` no `<th>` |
| Buscando outro período | `aria-busy="true"` na `<figure>`: o desenho de antes fica, apagado |

- **Um ano de vendas por dia vira serrote,** porque todo domingo cai. Mande a média de 7 dias, ou some por semana.
- **Uma medida por gráfico.** Reais e quantidade são dois gráficos, um embaixo do outro.
- **A tabela fica na ordem do tempo:** sem o botão de ordenar, porque o desenho segue as linhas dela.
- **O número principal não fica escondido na dica.** A legenda já mostra o último dia.

### Em React

```tsx
// src/components/LinhaNoTempo.tsx
export type Dia = { dia: number; antes: number | null; agora: number | null }; // em centavos. null: sem medida, ou ainda não chegou

const reais = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function LinhaNoTempo({ titulo, dias, meta, buscando }: { titulo: string; dias: Dia[]; meta?: number; buscando?: boolean }) {
  return (
    <figure className="yn-lines" aria-label={titulo} data-unit="cents" data-goal={meta} aria-busy={buscando}>
      <div className="yn-lines__plot" />
      <details className="yn-as-table">
        <summary>Ver como tabela</summary>
        <div className="yn-table-wrap">
          <table className="yn-table">
            <thead><tr><th>Dia</th><th className="yn-num" data-line="previous">Mês passado</th><th className="yn-num">Este mês</th></tr></thead>
            <tbody>
              {dias.map((d) => (
                <tr key={d.dia}>
                  <td>{d.dia}</td>
                  <td className="yn-num" data-value={d.antes ?? undefined}>{d.antes != null && reais(d.antes)}</td>
                  <td className="yn-num" data-value={d.agora ?? undefined}>{d.agora != null && reais(d.agora)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
```

## Partes de um todo

De onde veio a venda, como o cliente pagou. Só CSS. `--value` é o tamanho da parte em qualquer medida: a barra divide a conta.

- Do maior para o menor, na mesma ordem na barra e na lista. Até seis partes; o resto junta em "Outros".
- `aria-current="true"` nos dois lugares destaca uma parte na cor da marca. `data-tone` nos dois quando a parte é um status.
- Total zero não tem barra: escreva "Sem vendas neste período."

### Em React

```tsx
// src/components/Partes.tsx
const reais = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function Partes({ titulo, partes }: { titulo: string; partes: { nome: string; centavos: number }[] }) {
  const total = partes.reduce((t, p) => t + p.centavos, 0);
  if (!total) return <p className="yn-muted">Sem vendas neste período.</p>;
  const parte = (p: { centavos: number }) => (p.centavos && p.centavos * 100 < total ? "<1%" : Math.round((p.centavos / total) * 100) + "%");
  return (
    <figure className="yn-parts" aria-label={titulo}>
      <div className="yn-parts__bar" aria-hidden="true">{partes.map((p) => <span key={p.nome} style={{ "--value": p.centavos }} />)}</div>
      <ul className="yn-parts__legend">
        {partes.map((p) => <li key={p.nome}><span>{p.nome}</span><strong>{parte(p)}</strong> <span>{reais(p.centavos)}</span></li>)}
      </ul>
      <details className="yn-as-table">
        <summary>Ver como tabela</summary>
        <div className="yn-table-wrap">
          <table className="yn-table">
            <thead><tr><th>Canal</th><th className="yn-num">Parte</th><th className="yn-num">Vendas</th></tr></thead>
            <tbody>{partes.map((p) => <tr key={p.nome}><td>{p.nome}</td><td className="yn-num">{parte(p)}</td><td className="yn-num">{reais(p.centavos)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
```

## Copiar e mandar

O que sai do sistema para outra pessoa. O botão é o `data-yn-copy-from="id"` (copia um campo ou um texto da tela) ou o `data-yn-copy="texto"`, do `ui/movimento.js`. Dentro do `.yn-copy`, quando o navegador não deixa copiar, o texto fica marcado e a tela diz o que fazer.

| Caso | Como |
|---|---|
| Link | `<input class="yn-input" readonly>` dentro do `.yn-copy__line`. Um clique marca o endereço inteiro |
| Senha provisória | `<span class="yn-copy__code">` no lugar do campo e `data-yn-hide="120"` no `.yn-copy`: em dois minutos ela sai da página, não só da vista |
| Link que vence | `data-yn-until`: `"2026-12-25"` vale até o fim do dia; com hora, `"2026-12-25T18:00"` é a de São Paulo; o `timestamptz` do Supabase entra como vem |
| Quando acaba | O que está no `.yn-copy__after` aparece no lugar. A peça avisa: evento `yn-copy-end`, com `detail.motivo` `"sumiu"` ou `"venceu"` |
| Código dentro da ficha | `<span class="yn-copy yn-copy--inline"><span id="rastreio">BR123456789BR</span>` e o botão de ícone |
| Mandar no WhatsApp | `YNPecas.whatsapp("(41) 99876-5432", texto)` devolve o endereço do botão: põe o país, tira o que não é número. Sem telefone, ou com número pela metade, a pessoa escolhe o contato |

- **Senha: `YNPecas.senhaProvisoria()`** devolve `K7M4-TQ9R-2HXD`, sem 0, O, 1, I e L, que se confundem ao ditar.
- **Senha não vai por WhatsApp nem por e-mail** ([06](../06-seguranca-lgpd.md)): em mãos ou por ligação, e troca no primeiro acesso.
- **Quem manda no prazo é o servidor.** O `data-yn-until` só avisa quem está olhando: o link vencido tem que ser recusado lá.

### Em React

```tsx
// src/components/SenhaProvisoria.tsx
import { useEffect, useId, useRef } from "react";

export function SenhaProvisoria({ de, senha, gerar, aoSumir }: { de: string; senha: string; gerar: () => void; aoSumir: () => void }) {
  const id = useId();
  const peca = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = peca.current;
    el?.addEventListener("yn-copy-end", aoSumir); // saiu da tela: tire do estado também
    return () => el?.removeEventListener("yn-copy-end", aoSumir);
  }, [aoSumir]);
  return (
    <section className="yn-copy" ref={peca} aria-label={"Senha provisória de " + de} data-yn-hide="120">
      <div className="yn-copy__line">
        <span className="yn-copy__code" id={id}>{senha}</span>
        <button className="yn-btn yn-btn--secondary yn-btn--sm" type="button" data-yn-copy-from={id} aria-label="Copiar a senha">Copiar</button>
      </div>
      <p className="yn-hint">Troca no primeiro acesso. Entregue em mãos ou por ligação.</p>
      <div className="yn-copy__after"><span>A senha saiu da tela.</span><button className="yn-btn yn-btn--secondary yn-btn--sm" type="button" onClick={gerar}>Gerar outra</button></div>
    </section>
  );
}
```

O link do WhatsApp é um `<a>` comum: `<a className="yn-btn yn-btn--primary" href={YNPecas.whatsapp(cliente.phone, texto)} target="_blank" rel="noopener">Mandar no WhatsApp</a>`.

## Página que chega pronta do servidor

No projeto de sempre (React + Vite) não precisa de nada. Com HTML do servidor (Next.js):

- **Diga ao React para não olhar dentro das duas casas vazias,** `.yn-period` e `.yn-lines__plot`: `suppressHydrationWarning dangerouslySetInnerHTML={VAZIO}`, com `const VAZIO = { __html: "" };` escrito uma vez, **fora** do componente. Escrito ali dentro é um objeto novo a cada desenho: o React 19 esvazia a casa de novo, e o período e o gráfico somem.
- **O `YNPecas` também tem que existir no servidor:** no lugar do `<script>`, ponha `import "./padrao/painel.js"` no topo do arquivo que usa a conta.
- **O servidor não vê o endereço da página.** Passe o que o Next entrega: `YNPecas.lerPeriodo("mes", { busca })`, com `busca` do `useSearchParams()`. Sem isso, quem abre o link de outro período recebe a tela desenhada duas vezes.
- **Sobrou "some attributes didn't match" no console?** Só aparece no computador de quem programa: é o `ui/movimento.js` medindo a tabela e ligando a ajuda ao campo. `suppressHydrationWarning` no `.yn-table-wrap` e no `.yn-hint` cala.

## De onde veio

- [Stripe](https://docs.stripe.com/payments/checkout-studio/analytics): "Compare to previous period" põe o período de antes, do mesmo tamanho, por cima do de agora. O [Looker](https://docs.cloud.google.com/looker/docs/period-over-period), do Google, tem a opção de comparar só até onde o período de agora chegou. A [Shopify](https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/report-types/custom-reports/time-ranges) traz os nomes prontos e as datas livres.
- [Apple](https://developer.apple.com/design/human-interface-guidelines/charts): a área inteira do gráfico responde ao dedo, as setas andam pelos valores e nada importante fica só na dica. [Datawrapper](https://www.datawrapper.de/docs/missing-data-in-line-charts): onde faltou dado, o buraco fica. [IBM](https://www.carbondesignsystem.com/building-blocks/foundations/accessibility/developers): a tabela junto do desenho.
- [IBM](https://www.carbondesignsystem.com/building-blocks/data-visualization/simple-charts): a barra dividida do espaço em disco. [Governo britânico](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/): na pizza, partes parecidas não se distinguem.
- [WhatsApp](https://faq.whatsapp.com/5913398998672934/): o link leva o número com o país, sem zero na frente, parêntese ou traço. [Vercel](https://vercel.com/geist/snippet): o botão de copiar mora dentro da caixa. [Bitwarden](https://bitwarden.com/help/generator/): senha sem os sinais que se confundem.
