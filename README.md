# SystemDesing — o padrão CPDTech

**[CPDTECH](https://cpdtech.com.br) — Sistemas & Consultoria.** Este repositório é a fonte única da verdade para tudo que a CPDTech cria: produtos próprios (CRM, Sales, Production), sistemas sob medida para clientes, automações, integrações, site e conteúdo.

> **Regra de ouro:** se não está aqui, não é padrão. Se é padrão, está aqui.

## 👉 Vai criar um sistema? Mande este arquivo para a IA

**[`PADRAO-CPDTECH.md`](PADRAO-CPDTECH.md)** é o documento único para anexar no ChatGPT, Claude, Lovable, v0, Cursor ou qualquer outra IA junto com o pedido. Ele tem tudo que ela precisa, sem depender de abrir o resto do repositório:

- fonte, tamanhos e pesos;
- cores em hexadecimal, estados (mouse, escolhido, apertado) e status;
- a estrutura de um sistema explicada peça por peça, com HTML pronto e o script do menu;
- tema claro e escuro (obrigatório) e como ser responsivo, do celular ao monitor, pelo espaço disponível;
- a tela Visão geral (o que o gestor vê no celular, obrigatória) e como deixar o sistema instalável na tela inicial do aparelho;
- a aba Diagnóstico, com as 19 regras de conformidade, segurança e acabamento e quais valem para cada tipo de sistema;
- as regras de segurança: segredos, RLS, links públicos, dependências, CSP, pagamento, IA e o roteiro de incidente;
- componentes, qual botão usar e a lista de trabalho pronta para copiar;
- o que faz uma tela parecer gerada por IA e o que fazer no lugar;
- o processo de criação, fase por fase, e as leis de UX;
- textos, avisos e modelos de mensagem para o cliente;
- formatos de dados;
- checklist de entrega;
- como servir os arquivos do padrão do próprio site.

O resto do repositório é o detalhe e o histórico de cada regra.

**Projeto novo do zero?** Mande o `PADRAO-CPDTECH.md` junto com o [`templates/PROMPT-NOVO-PROJETO.md`](templates/PROMPT-NOVO-PROJETO.md) preenchido. A IA segue as fases do processo e não pula para o código.

Ele junta três coisas que costumam ser confundidas:

- **Design System** (identidade): marca, fonte, cores, componentes de tela, voz.
- **System Design** (engenharia): formato dos dados, integrações, stack, segurança.
- **Processo** (como se cria): fases com portão, leis de UX e comunicação com o cliente e com quem usa o sistema.

O objetivo: qualquer projeto novo, feito por você, por outro desenvolvedor da equipe ou por uma IA, nasce com a mesma cara, a mesma qualidade e o mesmo jeito de trabalhar, sem reinventar nada.

## O que tem aqui

| Arquivo / pasta | Para que serve |
|---|---|
| [PADRAO-CPDTECH.md](PADRAO-CPDTECH.md) | **O documento para mandar à IA** (resumo autocontido de tudo) |
| [docs/00-processo-de-criacao.md](docs/00-processo-de-criacao.md) | As 7 fases de todo projeto (entender, desenhar, modelar, construir, conferir, entregar, acompanhar), cada uma com o portão para seguir |
| [docs/01-marca.md](docs/01-marca.md) | Posicionamento, atributos, produtos, regras do símbolo, crédito "Criado por", voz |
| [docs/02-visual.md](docs/02-visual.md) + [ui/](ui/) | Manrope, paleta, estados, status, tema claro e escuro, cor do cliente, aparência que a pessoa escolhe, vidro, qual botão usar, lista de trabalho, estrutura de um sistema, responsivo, densidade, componentes, movimento e ações ([ui/movimento.js](ui/movimento.js)), ponte do Tailwind 4 |
| [ui/exemplos/](ui/exemplos/) | Telas completas para copiar: [lista de pedidos](ui/exemplos/pedidos.html), [ficha do pedido](ui/exemplos/pedido.html), [painel com menu gaveta](ui/exemplos/menu-gaveta.html) (escritório), [abas embaixo](ui/exemplos/menu-abas.html) (rua), [Visão geral](ui/exemplos/visao-geral.html), [Configurações da conta](ui/exemplos/configuracoes.html), [login](ui/exemplos/entrar.html), [proposta](ui/exemplos/proposta.html) (abertura de página de apresentação) e [aba Diagnóstico](ui/exemplos/diagnostico.html) |
| [docs/extras/](docs/extras/) | O que vem desligado e só entra quando o projeto pede: [cor por pessoa](docs/extras/cor-por-pessoa.md), [vidro](docs/extras/vidro.md), [altura das linhas](docs/extras/altura-das-linhas.md), [ficha ao lado da lista](docs/extras/ficha-ao-lado.md), [dinheiro digitado e escolher vários](docs/extras/campos.md), [fotos, arquivos e áudio](docs/extras/fotos-e-audio.md), [período, linha no tempo, copiar e mandar](docs/extras/painel.md), [som](docs/extras/som.md), [resposta de IA](docs/extras/resposta-de-ia.md) e [movimento de vitrine](docs/extras/movimento-de-vitrine.md) |
| [templates/legal/](templates/legal/) | Esqueletos de política de privacidade, termos de uso, reembolso e cookies |
| [docs/03-dados.md](docs/03-dados.md) | Formatos obrigatórios, nomes de campos, status, cliente |
| [docs/04-integracoes.md](docs/04-integracoes.md) | Dono de cada dado, webhooks, retry, tokens OAuth, logs |
| [docs/05-stack-e-projeto.md](docs/05-stack-e-projeto.md) | Stack (React + TypeScript + Supabase), pastas, camadas, modo demonstração, offline, migrações, CI, contexto para IA |
| [docs/06-seguranca-lgpd.md](docs/06-seguranca-lgpd.md) | Segredos, RLS por papel, login, o que vem de fora (XSS, filtro), links públicos, CSP, dependências e CDN com `integrity`, arquivos, pagamento, LGPD, IA (inclusive *prompt injection*), ambientes e roteiro de incidente |
| [docs/07-diagnostico-e-conformidade.md](docs/07-diagnostico-e-conformidade.md) + [ui/diagnostico.js](ui/diagnostico.js) | A aba Diagnóstico: 19 regras (privacidade, cookies, reembolso, acessibilidade, contraste, responsivo, segurança no navegador, acabamento...), o perfil que decide quais valem e como a aba testa |
| [docs/08-leis-de-ux.md](docs/08-leis-de-ux.md) | As 20 leis de UX, o que cada uma diz, a regra que vira no sistema e as 8 perguntas para conferir uma tela |
| [docs/09-comunicacao.md](docs/09-comunicacao.md) | Comunicação com o cliente (canais, regras e 7 modelos de mensagem) e do sistema com quem usa (avisos, notificações, quando algo para) |
| [docs/10-acabamento.md](docs/10-acabamento.md) | As 15 regras de acabamento com medida, os 19 sinais de tela gerada e o que fazer no lugar, as quatro telas de toda lista e o teste do dado feio |
| [docs/dominios/](docs/dominios/) | Regras de um tipo de negócio: [representantes e pedidos B2B](docs/dominios/representantes.md), [CRM comercial](docs/dominios/crm.md), [atendimento/SAC](docs/dominios/atendimento.md) e [e-commerce](docs/dominios/ecommerce.md) |
| [templates/](templates/) | Arquivos para copiar ao criar um sistema, incluindo o [prompt de projeto novo](templates/PROMPT-NOVO-PROJETO.md) |
| [decisoes/](decisoes/) | Registro de decisões: o que foi decidido e por quê |
| [checklists/novo-sistema.md](checklists/novo-sistema.md) | Passo a passo para começar um sistema já no padrão |

**Ver o visual funcionando:** **https://systemdesing.vercel.app** — a vitrine do design system: fundamentos, componentes básicos, componentes de sistema, movimento e acabamento, extras e telas completas, cada peça funcionando, com o código para copiar e o gerador de tema do cliente. O arquivo é o [`index.html`](index.html) da raiz; abra no navegador para ver sem internet. A vitrine publicada só abre para a conta do Google que o dono liberou: quem cuida disso é o [`middleware.js`](middleware.js) da raiz, e a lista fica na Vercel, nunca no repositório. Como ligar e como liberar alguém: [Quem entra](#quem-entra).

## Como um sistema "segue" este padrão

Documento que ninguém lê não é padrão, é enfeite. Por isso existem quatro mecanismos concretos:

1. **A IA lê as regras.** Em conversa (ChatGPT, Claude, Lovable), anexe [`PADRAO-CPDTECH.md`](PADRAO-CPDTECH.md). Em repositório de código, copie esse arquivo para a raiz junto com [`templates/CLAUDE.md`](templates/CLAUDE.md), que manda o Claude Code ler o padrão (para outras IAs, copie também como `AGENTS.md`). Vale também para dev novo: é a primeira coisa que ele lê.
2. **O visual é importado, nunca reescrito.** Os arquivos vêm deste repositório, com versão fixa, por uma cópia da tag dentro do próprio site (`public/padrao/v0.10.0/`). O comando de copiar está no fim do [`PADRAO-CPDTECH.md`](PADRAO-CPDTECH.md):

   ```html
   <link rel="stylesheet" href="/padrao/v0.10.0/tokens.css" integrity="sha384-BrKwCkR7EqQ/hh4M0nejbnaMgHGiOgxAqKlAgPN8aiGIpK/r6zRJd2G/LLAwCUF8" crossorigin="anonymous">
   <link rel="stylesheet" href="/padrao/v0.10.0/componentes.css" integrity="sha384-qV9hzTzbyAbdwz6Yt2KjS+aQm99ga+24naZssi2z8Xd9ekg7ust1kn0C3zMqlLKz" crossorigin="anonymous">
   <script src="/padrao/v0.10.0/movimento.js" integrity="sha384-ZNi1zzPdTibb5lxZJRekc6FHUo/bLCHToXM/5tIAaDYhF4XUNXXh/+vifUbaoe7K" crossorigin="anonymous" defer></script>
   ```

   Os links são da versão leve ([`ui/min/`](ui/min/)), gerada dos arquivos de [`ui/`](ui/), que têm os comentários: metade do peso, o mesmo desenho.

   O `integrity` é a impressão digital do arquivo: cópia mexida ou incompleta o navegador recusa em vez de carregar. Ele muda a cada versão; copie sempre a linha inteira do [`PADRAO-CPDTECH.md`](PADRAO-CPDTECH.md) da versão que o sistema segue. Uma verificação automática (`.github/workflows/conferir.yml`) reprova o PR deste repositório se algum `integrity` não bater com o arquivo.

   Mudou algo aqui? Cria uma versão nova e cada sistema copia a pasta nova e troca o endereço (e o `integrity`) quando estiver pronto.
3. **Cada sistema declara a versão que segue.** No README de todo sistema: `Padrão: SystemDesing v0.10.0`.
4. **O CI do sistema confere.** [`templates/conferir-padrao.mjs`](templates/conferir-padrao.mjs) lê o código e reprova o PR que liga um extra sem o sim do dono, traz cor crua, maiúscula espaçada, canto de bolha, `confirm()` e outros desvios. Sistema antigo entra com a dívida que já tem anotada: ela só pode diminuir.

## Versionamento

Segue [SemVer](https://semver.org/lang/pt-BR/):

- **PATCH** (`0.1.1`): correção de texto, exemplo novo, ajuste que não muda regra.
- **MINOR** (`0.2.0`): regra ou componente novo. Nada quebra; o que vale mudar ao atualizar está no CHANGELOG.
- **MAJOR** (`1.0.0`): mudança que obriga a alterar sistemas existentes (ex.: renomear um token).

Toda mudança entra no [CHANGELOG.md](CHANGELOG.md). Mudança de regra importante gera um registro em [decisoes/](decisoes/).
Para publicar uma versão, crie a release no GitHub com a tag no formato `v0.5.0` (v minúsculo e os pontos), escolhida no botão **Tag**, não no título. É dessa tag que cada sistema copia os arquivos. Tag publicada **nunca** é apagada nem movida: os sistemas confiam no `integrity` dela. Errou? Publique a versão seguinte (`v0.6.1`). **Ordem:** primeiro o merge do PR na `main`, depois a release com target `main`. Release criada antes do merge aponta para a versão antiga, e os `integrity` não batem.

## Quem entra

O padrão é fechado ([decisão 0024](decisoes/0024-padrao-fechado.md)). Três portas, e só o dono abre cada uma:

| O quê | Quem entra | Onde libera |
|---|---|---|
| **Este repositório** (privado) | O dono e o Claude ligado ao GitHub dele | GitHub → Settings → Collaborators |
| **Vitrine** (https://systemdesing.vercel.app) | Conta do Google que está na lista | Vercel → Settings → Environment Variables → `VITRINE_EMAILS`, e depois **Redeploy** |
| **Cópia dentro de cada sistema** | O CSS e o script vão para o navegador de quem abre o sistema: isso não dá para esconder. O documento e o código do sistema ficam no repositório dele, que também tem que ser privado | GitHub, no repositório do sistema |

**Ligar a entrada da vitrine** (uma vez):

1. No [Google Cloud](https://console.cloud.google.com/auth/clients), crie um projeto e um **cliente OAuth** do tipo **Aplicativo da Web**, público **Externo**. Em "URIs de redirecionamento autorizados", ponha `https://systemdesing.vercel.app/entrar/google/volta`. **Copie na hora o ID e o segredo do cliente:** o segredo não aparece de novo. Perdeu? Gere outro no mesmo cliente.
2. Em **Público-alvo**, publique o app. Ele pede só o e-mail, então não passa por verificação do Google.
3. Na Vercel, no projeto da vitrine, crie quatro variáveis em **Production**:
   - `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`: os dois valores do cliente criado;
   - `VITRINE_EMAILS`: quem entra, separado por vírgula. Gmail ou conta de empresa no Google Workspace;
   - `VITRINE_SEGREDO`: 32 ou mais caracteres aleatórios (`openssl rand -base64 32`).
4. **Redeploy.** Apague a `VITRINE_SENHA` antiga: ela não serve para mais nada.

Faltou uma das quatro, o site fica fechado para todos. A sessão dura 7 dias. Tirou alguém da lista, a pessoa cai assim que a publicação nova entrar no ar. Trocar o `VITRINE_SEGREDO` derruba todo mundo. Para sair: `/sair`.

**Precisa fechar já e a Vercel recusou o Redeploy** (limite diário do plano grátis)? Settings → Deployment Protection → Vercel Authentication → **All Deployments**: vale na hora e só o dono entra. Depois do Redeploy, volte para Standard Protection.

**Fechado não é cofre.** Este repositório já foi público, e quem copiou naquela época continua com a cópia. A regra não muda: **nunca** coloque aqui tokens, senhas, preços, margens, propostas, contratos, dados de clientes ou qualquer número do negócio.

## Status

`v0.10.0` — **Visual de ferramenta** ([decisão 0016](decisoes/0016-visual-de-ferramenta.md)): um bloco cheio por tela, status com sinal e palavra no lugar da pílula, indicadores numa faixa, rótulo em caixa normal, tema escuro em degraus, botões e linhas mais baixos (cabem 10 pedidos onde cabiam 7), lista de trabalho pronta (ordenar, marcar várias, desfazer, duas linhas por item no celular), base igual em todo projeto e extras que só entram quando o projeto pede ([decisão 0019](decisoes/0019-base-e-extras.md)): cor escolhida pela pessoa (a mesma no claro e no escuro) e vidro no que flutua ([decisão 0017](decisoes/0017-aparencia-e-vidro.md)); toda peça responde no aperto e o clique não trava, Configurações da conta pronta, login pronto com oito momentos ([decisão 0018](decisoes/0018-login.md)), regra 19 do Diagnóstico (acabamento) e CNPJ com letras. Nenhuma classe foi renomeada. O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md). Não use as tags `v0.5.0` e `v0.5.1` (saíram com o conteúdo errado) nem procure `v0.7.0` (não existe). Tudo marcado com **`TODO(definir)`** ainda precisa de uma decisão antes de virar regra.
