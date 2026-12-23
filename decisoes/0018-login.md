# 0018 — Login: à esquerda o que está acontecendo, à direita o que fazer

- **Data:** 2026-12-23
- **Status:** aceita (vale a partir da v0.10.0). Complementa a [0016](0016-visual-de-ferramenta.md) (visual de ferramenta)

## Contexto

O padrão tinha lista, ficha, painel e Visão geral, e nenhuma tela de login. Resultado: seis sistemas com seis logins, todos um cartão no meio da tela, dois com o "mostrar senha" escrito do zero, quatro sem nenhum, e cada um tratando de um jeito a senha errada, o primeiro acesso e a falta de internet. É a primeira tela que qualquer pessoa vê.

O que pesou:

- Login não é uma tela, são oito: entrar, recusado, sessão vencida, primeiro acesso, esqueci a senha, link enviado, segundo fator e sem internet. Quem desenha só a primeira improvisa as outras.
- O navegador já guarda e preenche a senha. A tela precisa deixar, e não atrapalhar: bloquear o colar reprova na WCAG 2.2 (3.3.8).
- A resposta do servidor não pode contar quem é cliente.

## Decisão

1. **Uma composição só** (`.yn-login`): à esquerda o que está acontecendo, à direita o que fazer. É a mesma lógica do formulário longo do padrão, com o risco de 2px dos blocos. No celular, uma coluna.
2. **A assinatura fica onde vai continuar:** no celular, na altura da barra do topo.
3. **Os oito momentos usam a mesma moldura.** Muda o título, a frase e os campos.
4. **Um campo de senha com "mostrar"** (`.yn-password`), que se esconde ao enviar, no lugar de pedir para repetir.
5. **Senha se mede por tamanho**, sem exigir símbolo nem maiúscula.
6. **A recusa é uma frase só**, também para usuário bloqueado.

## Alternativas consideradas

- **Coluna única no centro também no computador:** a mais comum, e a que os seis sistemas já tinham. O "por quê" (sessão vencida, primeiro acesso) fica espremido entre o título e o campo.
- **A casca sem o menu**, com o formulário no canto: a assinatura não sairia do lugar nem no computador, mas a tela parece inacabada.
- **Metade da tela com foto ou cor cheia:** é o login de todo template, e quebra a regra de um bloco cheio por tela.

## Consequências

- Os sistemas trocam o login por este quando subirem para a v0.10.0, sem mudar a regra de acesso.
- "Esqueci a senha" só entra na tela com um serviço de e-mail ligado: o que vem com o Supabase manda dois por hora.
- A porta com senha da vitrine (`middleware.js`) repete as medidas desta tela, porque abre sem carregar nada do padrão. Mudou uma, confira a outra.
