# Extra: movimento de vitrine

**Desligado de fábrica.** São dois efeitos que vendem produto, não que ajudam a trabalhar ([base e extras](../00-processo-de-criacao.md#base-e-extras)). Confirmar no botão, trocar o ícone e escurecer atrás da janela **não** são deste arquivo: respondem ao clique e estão em todo projeto ([02](../02-visual.md#movimento)).

**A pergunta que decide:** *se eu tirar esta animação, a pessoa perde alguma informação?* Aqui a resposta é "não". Por isso só entra onde a foto é o motivo da visita.

## Cartão que cresce

**O projeto pede quando** são poucos cartões, grandes e com foto, e a pessoa abre um, olha e volta: vitrine de coleção, cardápio, portfólio. **Fica de fora** em lista de pedidos, clientes ou casos: ali se abre trinta por hora e a janela tampa a fila. Para isso existe a [ficha ao lado](ficha-ao-lado.md).

```html
<article class="yn-card yn-card--action" role="button" tabindex="0" data-yn-expand="camiseta">
  <img src="/camiseta.jpg" alt="Camiseta preta" width="640" height="800">
  <h3>Camiseta essencial</h3><p class="yn-muted">R$&nbsp;89,90</p>
</article>

<dialog class="yn-modal" id="camiseta" aria-labelledby="camiseta-t">
  <div class="yn-dialog__header"><h2 id="camiseta-t">Camiseta essencial</h2><button class="yn-btn yn-btn--ghost yn-btn--icon" type="button" data-yn-collapse aria-label="Fechar"><i data-lucide="x"></i></button></div>
  <img src="/camiseta-grande.jpg" alt="Camiseta preta vista de frente" width="960" height="1200">
  <div class="yn-dialog__footer"><button class="yn-btn yn-btn--secondary" type="button" data-yn-collapse>Fechar</button><button class="yn-btn yn-btn--primary" type="button">Pôr no carrinho</button></div>
</dialog>
```

- Leva 200 ms e não segura o clique: a janela já aceita toque enquanto cresce, e Esc no meio funciona.
- Pelo código: `YNMovimento.expandir(card, janela)` e `YNMovimento.recolher(janela)`.
- Precisa de link próprio para compartilhar o produto? Então é página, não janela.

## Foto que se revela

**O projeto pede quando** a foto é o anúncio: página de venda, lançamento. Abre como cortina, uma vez, quando termina de carregar.

```html
<img class="yn-reveal" src="/colecao.jpg" alt="Coleção de inverno na arara" width="1200" height="800" loading="lazy">
```

- **Uma por tela, e nunca a primeira foto.** A de cima é a que o Google cronometra para dizer se a página é rápida: esconder para animar atrasa essa medida em cerca de 0,1 s.
- Sempre com `width` e `height`: sem isso a página pula quando a foto chega.
- Foto que já estava guardada no aparelho aparece direto, sem cortina.
- Em sistema com login, nunca. Foto de produto na lista aparece seca.

## Pulso na confirmação

O ✓ e a palavra já confirmam. O pulo fica para o que acontece no máximo uma vez por dia: venda ganha, meta batida, mês fechado.

```js
YNMovimento.salvar(botao, () => api.ganharNegocio(id), { salvando: "Fechando", salvo: "Venda ganha", pulso: true });
```

**De onde veio.** O cartão que cresce é o *container transform* do Google e o zoom do iPhone. Os dois avisam: o Google desaconselha em aplicativo com muitos níveis, e a Apple pede cartão grande e pede para não animar o que se usa toda hora. Numa pesquisa do Google com cardápio de fotos, a maioria preferiu com o efeito. A cortina é de site de propaganda. O pulso só no que é raro é a régua da Atlassian. Endereços: [Google](https://m3.material.io/styles/motion/transitions/applying-transitions), [pesquisa do Google](https://m3.material.io/blog/motion-research-container-transform), [Apple](https://developer.apple.com/design/human-interface-guidelines/motion).
