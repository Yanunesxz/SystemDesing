# Extra: vidro, a barra transparente

**Desligado de fábrica.** Sem ele, barras e menus são cheios e as abas de baixo encostam no pé da tela: é assim na maioria dos projetos.

**O projeto pede vidro quando** é um app de celular com foto ou mapa passando atrás das barras: catálogo, vitrine, entrega. Aí a barra deixa ver, desfocado, o que passa por trás, e a tela parece maior. **Não pede** em CRM, painel, tabela e formulário: atrás da barra só tem mais texto, e o celular barato gasta mais para desenhar.

- **Ligar no sistema todo:** `<html data-glass="on">`. As barras do celular também se soltam 8px das bordas.
- **Ligar só na área que precisa** (a galeria do produto, o mapa): `<div data-glass="on">` em volta dela. O resto continua cheio.

| Vidro | Cheio, sem vidro |
|---|---|
| Barra do topo e abas embaixo, no celular | Card, tabela, formulário, gráfico |
| Ações presas no pé: Salvar, seleção em lote | Menu lateral no computador |
| Menu aberto, busca com lista, aviso rápido, aviso de cookies | Janela, folha de baixo, gaveta: elas escurecem o fundo |
| Botão flutuante | Botão comum, campo, filtro |
| Botão em cima de foto ou mapa (`.yn-btn--glass`) | Qualquer coisa dentro de outra que já é de vidro |

**A regra que decide:** *ou escurece, ou deixa ver.* Janela que escurece a tela atrás tem superfície cheia; os dois juntos ficam cinza e sujos.

- Ligou, as peças do padrão **já vêm prontas**. Barra sua, por cima de mapa ou galeria: `<div class="yn-glass">`, e você só posiciona.
- **Texto em cima de vidro é tinta:** nunca cinza e nunca a cor do sistema. Nos menus o vidro é mais fechado (93% no claro, 97% no escuro), porque ali tem texto pequeno.
- **Lê bem mesmo sem o desfoque.** Contraste medido com o pior fundo possível atrás, em 5.832 cores de cliente: na barra, 11:1 no claro e 7:1 no escuro; no menu, nada abaixo de 4,5:1, contando o item escolhido, o desligado e o que está com o mouse em cima.
- **O botão de vidro responde como os outros:** a cor muda na hora do aperto. Sem brilho e sem salto.
- **O vidro pega um sopro da cor** do sistema (`--glass-base`). Trocou a cor em Aparência, ele acompanha.
- **Desliga sozinho** em aparelho de entrada (até 3 GB de memória), para quem pediu ao aparelho mais contraste ou menos transparência, e no navegador que não sabe desfocar. **Menos transparência, hoje, só o Chrome e o Edge contam para a página:** no iPhone, no Safari e no Firefox a pessoa desliga em Aparência. As barras ficam cheias e nada mais muda.
- **Nada dentro de uma peça de vidro pode ser `position: fixed`:** o desfoque prende a peça ali dentro. Janela e aviso já saem por cima de tudo.
- O valor do desfoque fica escrito uma vez só, no `componentes.css`. Não repita `backdrop-filter` no sistema: Safari e aparelho fraco têm defeitos com ele que o padrão já contorna.

**Na Aparência,** embaixo do tema. É por aqui que a pessoa desliga no iPhone, no Safari e no Firefox:

```html
<section class="yn-form-section">
  <div class="yn-form-section__intro"><h2>Barras e menus</h2><p>Transparentes, ou cheios se atrapalha a leitura.</p></div>
  <label class="yn-check"><input type="checkbox" role="switch" class="yn-switch" data-yn-pref="vidro"> Barras e menus transparentes</label>
</section>
```

Só com o vidro no `<html>`. Ligado só numa área, não ponha a chave: ela nasce desligada com o vidro à vista, o primeiro toque liga o vidro no sistema inteiro e, ao recarregar, a área volta a ter vidro mesmo para quem desligou.

## No app de iPhone feito com Expo (React Native)

O vidro nativo do iPhone é o pacote `expo-glass-effect` (`npx expo install expo-glass-effect`; confira a versão em https://docs.expo.dev/versions/latest/sdk/glass-effect/). Só existe no iOS 26 ou mais novo: nos outros aparelhos ele vira uma `View` comum, sem fundo, e o texto fica por cima do conteúdo. Por isso toda barra tem o plano B:

```tsx
import { useEffect, useState } from "react";
import { AccessibilityInfo, View, type ViewProps } from "react-native";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";

const temVidro = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/** Barra que flutua: vidro no iOS 26+, cheia no resto e para quem pediu menos transparência. */
export function Flutuante({ style, ...resto }: ViewProps) {
  const cores = useCores();                       // função do seu app: { tema: "light" | "dark", surfaceOverlay, border }
  const [cheia, setCheia] = useState(!temVidro);
  useEffect(() => { AccessibilityInfo.isReduceTransparencyEnabled().then(sim => sim && setCheia(true)); }, []);
  const forma = { borderRadius: 12 };
  return cheia
    ? <View style={[forma, { backgroundColor: cores.surfaceOverlay, borderWidth: 1, borderColor: cores.border }, style]} {...resto} />
    : <GlassView glassEffectStyle="regular" colorScheme={cores.tema} style={[forma, style]} {...resto} />;
}
```

Use `regular` onde tem texto; `clear` só por cima de foto ou vídeo. Não ponha `opacity` menor que 1 no `GlassView` nem em quem o contém: o efeito some. Sistema web, instalado na tela do celular ou não, usa o vidro do `componentes.css`.

**De onde veio.** A Apple criou o Liquid Glass e recuou duas vezes em um ano: primeiro uma opção mais fechada, depois um controle do transparente ao bem fechado. A Microsoft pede fundo cheio em painel fixo, a Atlassian proíbe vidro como acabamento e o Linear tirou a distorção porque atrapalha ler tela cheia de dado. Por isso aqui ele começa desligado e só entra onde há foto, mapa ou vídeo atrás.
