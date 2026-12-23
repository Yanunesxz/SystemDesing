# Extra: som

**Desligado de fábrica** ([base e extras](../00-processo-de-criacao.md#base-e-extras)). Entra no projeto em que alguém precisa saber de alguma coisa sem olhar para a tela: conferindo pedido com leitor de código na expedição, esperando pedido no balcão, atendendo o WhatsApp com a aba atrás. Pede o `ui/som.js`, carregado depois do `ui/movimento.js`.

```html
<script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/som.js" integrity="sha384-safa+ydi2p270CIzoWjV1Yg3LE+lhXXExHe2rk73Q3gOul12ahP9o9u+z7e212st" crossorigin="anonymous" defer></script> <!-- depois do movimento.js -->
```

## Os quatro sons

| Som | Como é | Para quê |
|---|---|---|
| `certo` | Um toque de madeira, curto e agudo (0,13 s) | O código lido confere |
| `erro` | Duas batidas surdas e iguais (0,29 s) | Não é deste pedido. Passa na frente dos outros |
| `aviso` | Campainha, duas notas que descem (0,3 s) | Mensagem nova, com a aba atrás |
| `venda` | O acorde sobe e brilha no fim (0,3 s) | Venda ou pedido novo |

São da mesma família e se separam também pelo ritmo, para quem ouve mal ou está no barulho: um toque, dois iguais, dois que descem, uma subida. Não há arquivo de áudio: o navegador calcula cada um na primeira vez, então a CSP não muda.

## Como usar

Em Configurações da conta, a pessoa liga e escuta antes:

```html
<label class="yn-check"><input type="checkbox" role="switch" class="yn-switch" data-yn-pref="som"> Som e vibração</label>
<button class="yn-btn yn-btn--secondary yn-btn--sm" type="button" data-yn-sound="certo">Ouvir</button>
<p class="yn-hint" data-yn-sound-wait>Toque na tela para ligar o som.</p>
```

No sistema:

```js
YNSom.tocar(confere ? "certo" : "erro");     // ao ler o código, com o resultado escrito na tela
YNSom.tocar("aviso", { soAtras: true });     // mensagem nova: só com a aba atrás
YNSom.tocar("venda", { umaVez: true });      // venda nova: com três abas abertas, uma toca
```

Em React é a mesma chamada, no evento ou no `useEffect` que recebe a mensagem. Com o som desligado, `tocar` não faz nada e devolve `false`.

## Regras

- **Nasce desligado.** Quem liga é a pessoa, e a escolha fica no aparelho.
- **Nunca é o único sinal.** O que o som diz também está escrito na tela, em letra grande.
- **Nunca em clique, em salvar nem em erro de formulário.** Som de toda hora irrita na décima vez.
- **O navegador só deixa tocar depois do primeiro toque ou tecla na página.** O leitor de código digita como um teclado: a primeira leitura do dia já acorda o som. Até lá, o aviso com `data-yn-sound-wait` aparece sozinho.
- No máximo um a cada 0,4 s. Som que ia sair atrasado não sai: atrasado, ele engana.
- No Android vibra junto. No iPhone, a chave de silencioso cala.
- `umaVez` e `soAtras` dependem de endereço `https` (ou `localhost`). Sem ele, cada aba toca.

## Quem faz assim

O leitor de código da [Honeywell](https://www.manualsdir.com/manuals/91621/honeywell-voyager-1200g.html?page=53) sai de fábrica com um apito agudo para leitura boa e um ronco grave para erro. O painel do [Uber Eats](https://merchants.ubereats.com/ca/en/academy/orders/) e o da [Goomer](https://ajuda.goomer.com.br/goomergo/painel/pedidos/opcoes/alerta-sonoro) tocam quando entra pedido. A [Shopify](https://raw.githubusercontent.com/Shopify/polaris/main/polaris.shopify.com/content/design/sounds.mdx) pede som curto de até 0,25 s e longo de até 1 s, com outro sinal sempre junto, e avisa que som de toda hora irrita depois de dez vezes.
