# Extra: resposta de IA que chega aos pedaços

**Desligado de fábrica** ([base e extras](../00-processo-de-criacao.md#base-e-extras)). Entra no projeto em que a tela mostra a IA escrevendo: resumo da conversa do WhatsApp, sugestão de resposta, análise da campanha. Não pede arquivo a mais: já está no `ui/movimento.js`.

Cada palavra aparece inteira, no lugar em que vai ficar. A linha não pula, e o que está embaixo não desce.

```html
<p class="yn-stream" id="resumo" data-placeholder="Lendo a conversa" style="--yn-lines: 4"></p>
```

```js
const r = YNMovimento.receber(resumo);
try {
  for await (const pedaco of resposta) r.mais(pedaco);
  r.fim();
} catch {
  r.fim("Não deu para resumir agora.");
}
```

| O que você quer | Como |
|---|---|
| Guardar o lugar do texto | `style="--yn-lines: 4"`: quantas linhas ele costuma ter |
| O que aparece antes da primeira palavra | `data-placeholder="Lendo a conversa"` |
| Mandar só o pedaço novo | `r.mais(pedaco)` |
| Mandar tudo o que chegou até agora | `r.texto(tudo)`. Pode repetir |
| Terminou, ou deu errado | `r.fim()`, ou `r.fim("...")` com o texto final |
| Pediu de novo no meio | Chame `receber` outra vez: o pedido velho não escreve mais ali |

Em React:

```tsx
// src/components/Resumo.tsx
import { useEffect, useRef } from "react";

export function Resumo({ texto, pronto }: { texto: string; pronto: boolean }) {
  const p = useRef<HTMLParagraphElement>(null);
  const r = useRef<ReturnType<typeof YNMovimento.receber> | null>(null);
  const antes = useRef("");
  useEffect(() => {
    if (!p.current) return;
    if (!r.current || !texto.startsWith(antes.current)) r.current = YNMovimento.receber(p.current); // começou outra resposta: a de antes sai
    antes.current = texto;
    r.current.texto(texto); // texto é tudo o que chegou até agora
    if (pronto) r.current.fim();
  }, [texto, pronto]);
  return <p ref={p} className="yn-stream" data-placeholder="Lendo a conversa" style={{ "--yn-lines": 4 }} />;
}
```

Na tela que troca de conversa sem fechar a ficha, dê uma chave a cada uma: `<Resumo key={conversa.id} ... />`. O resumo de um cliente nunca fica na tela do outro.

## Regras

- **Só para o que chega aos pedaços de verdade.** Texto que já está pronto aparece de uma vez: fatiar é teatro e faz a pessoa esperar. O `receber` já faz isso sozinho quando a resposta chega inteira.
- **Entra como texto, nunca como HTML.** Uma tag que a IA repetiu da mensagem do cliente aparece escrita, não vira tela.
- **O leitor de tela espera** e ouve a resposta inteira no fim, uma vez.
- **A IA sugere, a pessoa manda** ([segurança](../06-seguranca-lgpd.md)): resposta sugerida cai na caixa de escrever, nunca vai sozinha para o cliente.
- Enquanto chega, gasta o dobro de processador do jeito comum. Em aparelho fraco com resposta longa, use só o `--yn-lines` e `r.fim(texto)` no final.

## Quem faz assim

A Vercel, dona do v0, publica a peça pronta em [Streamdown](https://streamdown.ai/docs/animation): palavra por palavra, 150 ms cada, e para quando o texto acaba. O [AI SDK](https://ai-sdk.dev/docs/reference/ai-sdk-core/smooth-stream) dela também só solta palavra inteira.
