# Extra: altura das linhas

**Desligado de fábrica.** A altura normal (linha de 40px, botão e campo de 36px, 44px no dedo) serve para a maioria. Este extra muda tudo junto: lista, botão, campo e letra.

| Escolha | Como | Para quem |
|---|---|---|
| Normal | Sem atributo | Todo mundo |
| Compacta | `<html data-density="compact">` | Quem passa o dia em lista, no computador: linha de 32px. Não vale no dedo |
| Toque grande | `<html data-density="touch">`, guardado no aparelho | Tablet na produção, tela de toque no balcão: alvo de 52px e letra 12,5% maior |

- **Igual para todos** (o tablet é sempre da produção): atributo fixo no `<html>` e nada na tela. O que o dono fixou não é trocado pela escolha guardada no aparelho.
- **Vale para o sistema inteiro,** nunca para um pedaço da tela.
- **Cada pessoa escolhe a sua,** em Configurações:

```html
<section class="yn-form-section">
  <div class="yn-form-section__intro"><h2 id="linha">Altura das linhas</h2><p>Lista, botão e campo mudam juntos.</p></div>
  <div class="yn-segmented" role="group" aria-labelledby="linha">
    <button type="button" data-yn-pref="densidade" value="" aria-pressed="true">Normal</button>
    <button type="button" data-yn-pref="densidade" value="compact" aria-pressed="false">Compacta</button>
    <button type="button" data-yn-pref="densidade" value="touch" aria-pressed="false">Toque grande</button>
  </div>
</section>
```

**De onde veio.** A SAP usa os mesmos dois tamanhos (44px no dedo, 32px no mouse) e proíbe misturar os dois na mesma página; o Carbon, da IBM, também parte de 40px.
