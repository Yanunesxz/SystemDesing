# Extra: a ficha ao lado da lista

**Desligado de fábrica.** Sem ele, clicar na linha abre a página da ficha, e na maioria dos sistemas é isso que serve ([base e extras](../00-processo-de-criacao.md#base-e-extras)).

**O projeto pede quando** alguém confere um registro atrás do outro no computador: quem libera pedidos, quem cobra, quem aprova cadastro, quem confere devolução. Abrir e voltar trinta vezes por hora cansa; com a ficha ao lado, a lista não sai da frente e a seta do teclado passa para o próximo.

**Não pede quando** a pessoa abre um registro e fica nele (editar proposta, montar pedido), quando a ficha tem muitos campos ou abas, quando a pessoa comenta sempre, ou quando a equipe usa mais o celular.

| Onde a pessoa está | O que acontece ao clicar na linha |
|---|---|
| Monitor, com 1.120px de área: tela de 1.408px com o menu aberto, ou de 1.232px com ele recolhido | A ficha abre à direita, a linha fica marcada e a lista continua clicável |
| Notebook estreito, tablet, celular | Abre a página da ficha, como sempre |
| Ctrl ou botão do meio, em qualquer tela | Outra aba do navegador |

Setas para cima e para baixo trocam de registro. Enter abre a ficha; Enter de novo entra nela. Esc fecha uma coisa por vez. Nada escurece: a pessoa pode mexer nos dois lados.

```html
<div class="yn-cols">
  <section class="yn-data">
    <!-- a barra de filtros, como sempre -->
    <div class="yn-table-wrap"><table class="yn-table yn-table--list" data-yn-peek="ficha">
      <!-- a linha não muda: o nome continua sendo link para a página -->
      <tbody><tr><td class="yn-table__main" data-cell="title"><a href="/pedidos/48201">Mercado São Jorge</a></td>...</tr></tbody>
    </table></div>
  </section>
  <aside class="yn-cols__side yn-peek" id="ficha" aria-label="Ficha do pedido" hidden>
    <div class="yn-card yn-stack yn-stack--sm">
      <div class="yn-head"><div><h2>Pedido 48201</h2><p class="yn-hint">3 de 7</p></div>
        <div class="yn-row">
          <button class="yn-btn yn-btn--ghost yn-btn--icon" type="button" data-yn-peek-go="-1" aria-label="Pedido anterior"><i data-lucide="chevron-up"></i></button>
          <button class="yn-btn yn-btn--ghost yn-btn--icon" type="button" data-yn-peek-go="1" aria-label="Próximo pedido"><i data-lucide="chevron-down"></i></button>
          <button class="yn-btn yn-btn--ghost yn-btn--icon" type="button" data-yn-peek-close aria-label="Fechar"><i data-lucide="x"></i></button>
        </div>
      </div>
      <dl class="yn-dl yn-dl--rows">...</dl>
      <a class="yn-btn yn-btn--secondary" href="/pedidos/48201">Abrir ficha inteira</a>
    </div>
  </aside>
</div>
```

O `movimento.js` abre, marca a linha, anda e fecha. Quem preenche é o sistema, ouvindo o evento:

```tsx
// React: a ficha é estado. O <aside> fica sempre na página, com hidden
const lista = useRef<HTMLDivElement>(null);          // <div className="yn-cols" ref={lista}>
const [aberto, setAberto] = useState<HTMLElementEventMap["yn-peek"]["detail"] | null>(null);
const id = aberto && new URL(aberto.href).pathname.split("/").pop();   // busque a ficha por ele
useEffect(() => {
  const area = lista.current!;
  const abriu = (ev: HTMLElementEventMap["yn-peek"]) => setAberto(ev.detail);
  area.addEventListener("yn-peek", abriu);
  return () => area.removeEventListener("yn-peek", abriu);
}, []);
```

- **Só o essencial na ficha ao lado:** o que decide, de 5 a 8 campos, e a ação do momento. O resto está em "Abrir ficha inteira".
- **Diga onde a pessoa está na fila,** embaixo do título: "3 de 7". Vem em `ev.detail.posicao` e `ev.detail.total`, contando só as linhas da tela; lista com páginas soma as anteriores e usa o total do banco.
- **Guarde o registro no endereço** (`?pedido=48201`), para o link compartilhado abrir igual.
- **A resposta chega depois do clique?** Mostre o nome que já está na linha e o esqueleto no resto. Nunca a ficha anterior com o nome novo.
- **Um botão cheio por tela continua valendo:** com a ficha aberta, a ação do registro é o cheio e "Novo pedido" fica secundário.

**Sem espaço para as duas, ou a ficha é comprida?** Quem trata em fila (expedição, cobrança, aprovação) ganha setas de anterior e próximo no topo da própria página da ficha: `<a rel="prev">` e `<a rel="next">`, em `.yn-btn--ghost .yn-btn--icon`. A fila vai no endereço (`/pedidos/48201?fila=atrasado`) e o banco devolve os dois vizinhos. Na ponta da fila, a seta fica desligada, não some.

**De onde veio.** Notion, Attio, HubSpot, Airtable, Jira e GitHub Projects abrem o registro ao lado e deixam a lista viva; o Jira passou isso para todo mundo na lista e na busca. Stripe e Shopify abrem a página inteira, que é o nosso padrão. No HubSpot e no Attio, em tabela, o painel abre por um ícone na linha. A Airtable escreve o critério: ao lado para passar por vários e continuar mexendo na lista; página inteira para ficar num só, com muitos campos e comentários. A entrada é de 120 ms: a Atlassian publica 200 para painel e pede menos de 150 para o que se repete dezenas de vezes por dia. Endereços: [Notion](https://www.notion.com/help/views-filters-and-sorts), [Attio](https://attio.com/help/reference/managing-your-data/records/create-and-view-records), [HubSpot](https://knowledge.hubspot.com/records/preview-a-record), [Airtable](https://support.airtable.com/docs/airtable-interface-layout-record-detail), [Jira](https://support.atlassian.com/jira-software-cloud/docs/preview-work-items-in-jira-search-and-the-list-view/).
