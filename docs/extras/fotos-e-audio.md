# Extra: fotos, arquivos e áudio

**Desligado de fábrica** ([base e extras](../00-processo-de-criacao.md#base-e-extras)). Entra no projeto em que alguém manda ou recebe foto, arquivo e áudio. Pede o `ui/midia.js`, carregado depois do `ui/movimento.js` e antes do seu `main.tsx`.

```html
<script src="https://cdn.jsdelivr.net/gh/Yanunesxz/SystemDesing@v0.10.0/ui/min/midia.js" integrity="sha384-mbpar3SuQSa1IFUlLCOqDrAX1NsaF56uvZhY/G/zUnV83BsuQfAK/WwJNXSNVXcj" crossorigin="anonymous" defer></script> <!-- depois do movimento.js -->
```

**Em React, prefira a cópia dentro do projeto.** Copie o arquivo da tag, sem editar, para `src/padrao/midia.js` e ponha na primeira linha do `main.tsx`, no lugar do `<script>`:

```tsx
import "./padrao/midia.js";
```

Os componentes chamam o `YNPecas` na hora de desenhar: com o `<script>` do CDN, uma rede que bloqueia o endereço deixa a tela inteira em branco. O `ui/movimento.js` continua no `<head>`.

## Miniaturas

Todas do mesmo tamanho, quantas couberem na largura. O link abre a foto grande mesmo sem script.

| O que você quer | Como |
|---|---|
| Foto | `<a class="yn-gallery__item" href="grande.jpg" data-yn-view data-name="caixa.jpg"><img src="pequena.jpg" alt="..."></a>` |
| Foto numa conversa | A mesma `.yn-gallery` dentro do `.yn-bubble`: uma sai larga, várias saem duas por linha. `<img>` solta fica maior que a conversa |
| Vídeo | O mesmo, com `data-yn-view="video"` e `<span class="yn-gallery__badge"><i data-lucide="play"></i>0:12</span>` depois da imagem |
| PDF, planilha | `yn-gallery__item yn-gallery__item--file`, com o ícone, `.yn-gallery__name` e `.yn-gallery__meta`. Abre em outra aba |
| Mostrar só as primeiras | `data-limit="6"` na lista. A sexta vira "mais 3" |
| Tirar | Botão com `data-yn-remove` dentro do `<li>`. Some na hora, com Desfazer por 10 segundos |
| Enviando | `<li data-state="sending">`, a miniatura num `<span>` e um `<progress class="yn-progress">` depois dela |
| Não enviou | `<li data-state="error">`, a miniatura num `<button data-yn-retry>` com `<span class="yn-gallery__state"><strong>Não enviou</strong>Tentar de novo</span>` |

- **A imagem da lista é pequena,** de uns 320px. Dez fotos de celular inteiras são dezenas de megabytes na rua.
- **O `alt` diz o que a foto mostra** ("Caixa com o canto amassado"), não o nome do arquivo. Se a foto não carregar, é ele que aparece no lugar.
- **"mais 3" abre a foto grande.** Se a lista deixa tirar, ou tem PDF escondido, mostra o resto ali mesmo. Foto que está indo ou não enviou nunca fica escondida.

| Evento, na `.yn-gallery` | O que traz | O que fazer |
|---|---|---|
| `yn-remove` | `ev.detail`: `name`, `index`, `item` | Tire do seu sistema e escreva em `ev.detail.undo` como devolver. Sem isso, numa lista que o React redesenha, o aviso sai sem Desfazer. `ev.preventDefault()` para tudo, se você prefere perguntar antes |
| `yn-retry` | Igual | Mande de novo e troque o `data-state` |

## Ver grande

| Para | No computador | No celular |
|---|---|---|
| Trocar de foto | Setas do teclado ou da tela, Home e End | Deslizar para o lado, ou as setas embaixo |
| Ampliar | Clique na foto (100%), Ctrl e a roda do mouse, + e - | Dois toques ou dois dedos |
| Andar pela foto ampliada | Arrastar, ou as setas do teclado | Arrastar |
| Tocar e pausar o vídeo | Espaço, ou os botões do vídeo | Os botões do vídeo |
| Fechar | Esc, o x, ou clique no preto | Arrastar para baixo, ou o x |

- **A foto cresce da miniatura e volta para ela ao fechar,** em 200 e 120 ms: a pessoa não perde em que foto estava. Sem lugar para voltar (a miniatura está atrás de "mais 3"), só fecha. Visor seu faz igual com `YNMovimento.crescer(miniatura, foto)` ao abrir e `YNMovimento.encolher(foto, miniatura)` antes de fechar.
- A anterior e a próxima carregam antes. Com a economia de dados do celular ligada, só quando a pessoa vai até elas.
- Ao fechar, o foco volta para a miniatura que estava sendo vista, e não para a primeira.
- Fica por cima de janela aberta. Esc fecha uma coisa por vez.
- PDF não abre aqui: em outra aba, o navegador já tem busca, página e impressão.
- **Passam de uma para a outra** as fotos da mesma `.yn-gallery`, ou de uma área com `data-yn-view-group` (a conversa inteira).
- **Foto que não está na tela:** `<button type="button" data-yn-view data-full="comprovante.jpg" data-name="comprovante.jpg">Ver comprovante</button>`. Por código: `YNPecas.ver(el)`.
- **Baixar de outro endereço:** `<a href="https://..." download="nota.pdf" data-yn-download>`. Arquivo do Supabase baixa com o nome certo, em vez de abrir por cima do sistema.

## Ouvir

| Atributo no `<audio>` | Para quê |
|---|---|
| `data-seconds="42"` | Quanto dura. Aparece sem baixar nada, e o arquivo só é buscado por quem for ouvir |
| `data-peaks="0376665..."` | O desenho do som: de 8 a 64 números de 0 a 9. A gravação entrega pronto. Sem ele, é uma linha |
| `data-name="recado da cliente"` | O nome no leitor de tela e no arquivo baixado |

- Toca um por vez, e a velocidade (1x, 1,5x e 2x) vale para todos.
- No teclado, com o foco na linha: espaço toca e pausa, setas andam 1 segundo (5 em áudio de mais de 30).
- O que o aparelho não toca vira "Baixar para ouvir". Sem internet, vira "Tentar de novo".
- **Endereço que vence** (URL assinada): guarde no estado e troque só quando vencer. `src` novo com o áudio tocando volta ao começo.

## Gravar

Parado é um botão: "Gravar áudio", ou só o microfone dentro da `.yn-composer`, antes do Enviar. Gravando ali, ocupa a barra: o que vem antes dele (anexar, texto) sai, e o Enviar fica.

| O que acontece | O que a pessoa vê |
|---|---|
| Está abrindo o microfone | "Abrindo o microfone", e dá para cancelar |
| Gravando | O tempo, o nível do som e Parar. O x joga fora, com Desfazer |
| Perto do fim | "faltam 8 s". No limite ele para e guarda |
| Parou | Ouve antes de mandar. O lixo descarta, com Desfazer |
| Permissão negada, sem microfone, outro programa usando, navegador antigo | O motivo em português e a saída de cada um |
| Quatro segundos sem som nenhum | "Sem som. Confira o microfone." |

**O microfone é solto sempre:** parou, cancelou, a peça saiu da tela, a janela em volta fechou, outra gravação começou, a aba ficou escondida por um minuto. O que já foi gravado fica guardado; só se perde quando a pessoa sai da página gravando.

| O que você quer | Como |
|---|---|
| O limite, em segundos | `data-max="120"`. Sem ele, 5 minutos |
| Escolher o formato | `data-type="audio/ogg;codecs=opus"`. Vale se o navegador souber gravar assim |
| Saber que gravou | `yn-recorded`: `ev.detail.file`, `ev.detail.seconds`, `ev.detail.peaks`. Descartou: `yn-discarded`. Desfez o descarte: `yn-recorded` de novo |
| O botão Enviar | `await YNPecas.pararAudio(el)`: se ainda está gravando, para e entrega; se já gravou, entrega; se não tem nada, `null` |
| Depois de mandar | `YNPecas.limparAudio(el, audio)`: limpa só o que foi. Se a pessoa já começou outro, ele fica |

**Onde funciona.** O navegador só abre o microfone em https (ou `localhost`). O modelo de [`vercel.json`](../../templates/vercel.json) vem com ele fechado: no projeto que grava, troque `microphone=()` por `microphone=(self)`, que libera só para o próprio site. Com `microphone=()`, a pessoa lê "O microfone está desligado neste sistema" e o console diz o que trocar.

**O formato.** `audio/mp4` primeiro, que todo iPhone toca. O Firefox só grava webm: o iPhone toca a partir do iOS 17.4. O WhatsApp oficial não lista webm entre os áudios que aceita: confira na documentação da Meta e converta no servidor se for mandar para lá.

**Guarde os três juntos:** o arquivo, `seconds` e `peaks`. Sem os dois últimos, quem abrir a conversa baixa cada áudio só para saber quanto dura.

```sql
alter table attachments add column if not exists seconds numeric(6,1);
alter table attachments add column if not exists peaks text check (peaks ~ '^[0-9]{0,64}$');
```

## Como fica a cara

- **Foto é o conteúdo:** miniatura quadrada, com um fio por dentro para foto branca não sumir na página branca. Ampliada, sempre no preto, nos dois temas.
- **O que está indo e o que não foi aparece na própria foto.** Barra em cima dela; no erro, a miniatura inteira é o botão de tentar de novo.
- **Áudio parado não tem cor.** Só o que já tocou fica na cor da marca, na linha ou no desenho do som.
- **Gravando nada pisca:** quem mostra que está valendo é o tempo e o nível do som.

## Em React

```tsx
// src/components/FotosEAudio.tsx
import { useEffect, useRef } from "react";
import { FileText, Play, X } from "lucide-react";

/** Ouve um evento da peça, sempre com a função mais nova. */
function useEvento<N extends keyof HTMLElementEventMap>(casa: { readonly current: HTMLElement | null }, nome: N, faz: (ev: HTMLElementEventMap[N]) => void) {
  const agora = useRef(faz);
  useEffect(() => { agora.current = faz; });
  useEffect(() => {
    const el = casa.current;
    const ouve = (ev: HTMLElementEventMap[N]) => agora.current(ev);
    el?.addEventListener(nome, ouve);
    return () => el?.removeEventListener(nome, ouve);
  }, [casa, nome]);
}

export type Anexo = {
  id: string; name: string; url: string;
  thumb?: string;     // a foto pequena. Sem ela, aparece como arquivo
  alt?: string;       // o que a foto mostra
  duration?: string;  // "0:12": é vídeo
  size?: string;      // "PDF, 184 KB"
  progress?: number;  // de 0 a 100, enquanto envia
  failed?: boolean;
};

function Miniatura({ a }: { a: Anexo }) {
  const classe = a.thumb ? "yn-gallery__item" : "yn-gallery__item yn-gallery__item--file";
  const dentro = a.thumb
    ? <><img src={a.thumb} alt={a.alt ?? a.name} loading="lazy" />{a.duration && <span className="yn-gallery__badge"><Play />{a.duration}</span>}</>
    : <><FileText strokeWidth={1.75} /><span className="yn-gallery__name">{a.name}</span><span className="yn-gallery__meta">{a.size}</span></>;
  if (a.failed) return <button className={classe} type="button" data-yn-retry data-name={a.name}>{dentro}<span className="yn-gallery__state"><strong>Não enviou</strong>Tentar de novo</span></button>;
  if (a.progress !== undefined) return <span className={classe} data-name={a.name}>{dentro}</span>;
  if (!a.thumb) return <a className={classe} href={a.url} target="_blank" rel="noopener" data-name={a.name}>{dentro}</a>;
  return <a className={classe} href={a.url} data-yn-view={a.duration ? "video" : "photo"} data-name={a.name}>{dentro}</a>;
}

/** aoTirar tira da lista e devolve a função que põe de volta: é ela que o Desfazer chama. */
export function Fotos({ itens, nome, limite, aoTirar, aoTentar }: { itens: Anexo[]; nome: string; limite?: number; aoTirar?: (a: Anexo, posicao: number) => () => unknown; aoTentar?: (a: Anexo) => void }) {
  const lista = useRef<HTMLUListElement>(null);
  useEvento(lista, "yn-remove", (ev) => { const i = ev.detail.index, a = itens[i]; if (a && aoTirar) ev.detail.undo = aoTirar(a, i); });
  useEvento(lista, "yn-retry", (ev) => { const a = itens[ev.detail.index]; if (a) aoTentar?.(a); });
  return (
    <ul className="yn-gallery" ref={lista} aria-label={nome} data-limit={limite}>
      {itens.map((a) => (
        <li key={a.id} data-state={a.failed ? "error" : a.progress !== undefined ? "sending" : undefined}>
          <Miniatura a={a} />
          {a.progress !== undefined && !a.failed && <progress className="yn-progress" value={a.progress} max={100} aria-label={`Enviando ${a.name}`} />}
          {aoTirar && <button className="yn-btn yn-btn--secondary yn-btn--icon yn-gallery__remove" type="button" data-yn-remove aria-label={`Tirar ${a.name}`}><X strokeWidth={1.75} /></button>}
        </li>
      ))}
    </ul>
  );
}

export function Ouvir({ src, nome, seconds, peaks }: { src: string; nome: string; seconds?: number; peaks?: string }) {
  return <div className="yn-audio"><audio src={src} controls preload="none" data-seconds={seconds} data-peaks={peaks} data-name={nome} /></div>;
}

export function Gravar({ limite = 120, aoGravar }: { limite?: number; aoGravar: (a: YNGravacao | null) => void }) {
  const casa = useRef<HTMLDivElement>(null);
  useEvento(casa, "yn-recorded", (ev) => aoGravar(ev.detail));
  useEvento(casa, "yn-discarded", () => aoGravar(null));
  return <div className="yn-audio" ref={casa} data-yn-record data-max={limite} />;
}
```

```tsx
// na tela: a lista é estado, e tirar devolve a função que põe de volta
const [fotos, setFotos] = useState<Anexo[]>([]);
const tirar = (f: Anexo, i: number) => {
  setFotos((l) => l.filter((x) => x.id !== f.id));
  return () => setFotos((l) => [...l.slice(0, i), f, ...l.slice(i)]);
};

<Fotos nome="Fotos da devolução" itens={fotos} aoTirar={tirar} aoTentar={enviar} />
```

Na conversa, quem manda é o botão Enviar:

```tsx
// src/components/CaixaDeEscrever.tsx
import { useRef, useState } from "react";
import { Send } from "lucide-react";

export function CaixaDeEscrever({ aoEnviar }: { aoEnviar: (texto: string, audio: YNGravacao | null) => Promise<unknown> }) {
  const gravador = useRef<HTMLDivElement>(null);
  const [texto, setTexto] = useState("");
  const [indo, setIndo] = useState(false);
  async function enviar() {
    setIndo(true);
    try {
      const audio = await YNPecas.pararAudio(gravador.current); // ainda gravando? para e entrega
      if (!audio && !texto.trim()) return;
      await aoEnviar(texto.trim(), audio);
      YNPecas.limparAudio(gravador.current, audio);             // só este: a próxima pode já estar gravando
      setTexto((agora) => (agora === texto ? "" : agora));      // já começou a próxima enquanto esta ia? fica
    } catch (erro) {
      console.error(erro);
      YNMovimento.avisar("Não deu para enviar. O texto e o áudio continuam aqui.");
    } finally { setIndo(false); }
  }
  return (
    <div className="yn-composer">
      <textarea className="yn-input" rows={1} aria-label="Mensagem" placeholder="Escreva a mensagem" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <div className="yn-audio" ref={gravador} data-yn-record data-max={120} />
      <button className="yn-btn yn-btn--primary yn-btn--icon" type="button" aria-label="Enviar" aria-busy={indo || undefined} onClick={enviar}><Send size={16} strokeWidth={1.75} /></button>
    </div>
  );
}
```

O arquivo sobe como qualquer outro: `supabase.storage.from("attachments").upload(caminho, audio.file, { contentType: audio.file.type })`.

## Página que chega pronta do servidor

No projeto de sempre (React + Vite) não precisa de nada. Com HTML do servidor (Next.js), o script pode desenhar os botões antes de o React ligar, e o React reclama. Desenhe as quatro peças só depois de montar:

```tsx
const [montado, setMontado] = useState(false);
useEffect(() => setMontado(true), []);

{montado && <Ouvir src={url} nome="recado da cliente" seconds={42} />}
```

## De onde veio

- [WhatsApp](https://blog.whatsapp.com/making-voice-messages-better): ouvir o recado antes de mandar, o desenho do som, 1,5x e 2x. O ponto se arrasta, como na [ajuda](https://faq.whatsapp.com/1165411581043811/?cms_platform=web) dele. [Slack](https://slack.com/help/articles/4406235165587-Create-audio-and-video-clips-in-Slack): grava até 5 minutos.
- [Apple](https://support.apple.com/guide/iphone/view-photos-iph3d267610/ios): no app Fotos, deslizar em cima da foto passa para a do lado. [PhotoSwipe](https://photoswipe.com/options/), visor de código aberto: carrega as vizinhas antes, fecha arrastando para baixo, devolve o foco. Nele também o [clique amplia](https://photoswipe.com/click-and-tap-actions/), e no celular, dois toques.
- A foto que cresce da miniatura e volta para ela: [Apple](https://developer.apple.com/documentation/uikit/enhancing-your-app-with-fluid-transitions), [Microsoft](https://learn.microsoft.com/en-us/windows/apps/design/motion/connected-animation) e [Ant Design](https://raw.githubusercontent.com/react-component/image/master/src/Image.tsx) (`mousePosition`, no código).
- [Slack](https://slack.com/help/articles/201330736-Add-files-to-Slack): a prévia do arquivo vai na própria mensagem, até dez de uma vez. [Shopify](https://help.shopify.com/en/manual/products/product-media/add-media): foto e vídeo do produto juntos, e o botão de apagar aparece com o mouse em cima.
- [Addpipe](https://blog.addpipe.com/duration-in-webm-videos-produced-by-chrome/): a gravação do navegador sai sem dizer quanto dura. Aqui a duração é escrita no arquivo.
