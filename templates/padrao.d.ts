// Padrão CPDTech v0.10.0: o que o TypeScript não conhece. Copie para src/padrao.d.ts, sem mudar (no React 19, tire só as duas linhas do popover, no fim).
/* eslint-disable */
import "react";

type Tarefa = () => unknown;
type Preferencia = "tema" | "cor" | "vidro" | "densidade" | "som";
type Pergunta = { titulo: string; texto?: string; acao: string; perigo?: boolean; cancelar?: string; fazendo?: string; feito?: string };
/** `motivo` é o código da lista (ou o texto, se a lista só tem textos); `nota`, a frase do "Outro". */
type Motivo = { motivo: string; rotulo: string; nota: string };

declare global {
  var YNMovimento: {
    salvar(botao: HTMLElement | null, tarefa: (diz: (texto: string) => void) => unknown, textos?: { salvando?: string; salvo?: string; falhou?: string | false; direto?: boolean; pulso?: boolean; espera?: number; ms?: number }): Promise<unknown>;
    confirmar(botao: HTMLElement | null, texto?: string, ms?: number, pulso?: boolean): void;
    /** Devolve true se a pessoa confirmou (e, com `executar`, se deu certo). Com `motivos`, devolve o motivo no lugar do true. */
    perguntar(o: Pergunta & { motivos: string[] | Record<string, string>; executar?: (r: Motivo, diz: (texto: string) => void) => unknown }): Promise<false | Motivo>;
    perguntar(o: Pergunta & { executar?: Tarefa }): Promise<boolean>;
    avisar(texto: string, o?: { desfazer?: Tarefa; acao?: string; executar?: Tarefa; falha?: string; ms?: number }): () => void;
    naHora(o: { aplicar: Tarefa; enviar: Tarefa; desfazer: (erro?: unknown) => unknown; falhou?: string | false }): Promise<boolean>;
    /** Devolve a função que desliga: é o retorno do useEffect. */
    sugerir<T extends { nome: string; apoio?: string }>(campo: HTMLInputElement | null, o: { procurar: (texto: string) => T[] | PromiseLike<T[] | { data: T[] | null }>; escolher: (item: T) => void; vazio?: string | { texto?: string; acao?: string; executar?: (texto: string) => void }; espera?: number }): () => void;
    preferir(nome: Preferencia, valor: string): void;
    preferencia(nome: Preferencia): string;
    anunciar(texto: string): void;
    /** Leva a lista até a linha (o id, ou ela mesma) e marca por um instante. false: não apareceu em 3 s, quase sempre pelo filtro. */
    mostrar(alvo: string | HTMLElement, o?: { rolar?: boolean; espera?: number }): Promise<boolean>;
    /** O endereço da lista como a pessoa deixou, com o filtro. */
    voltarPara(caminho: string): string;
    /** Depois de abrir o seu visor de foto. */
    crescer(miniatura: HTMLElement | null, foto: HTMLElement | null): void;
    /** Antes de fechar. */
    encolher(foto: HTMLElement | null, miniatura: HTMLElement | null): void;
    /** Só no projeto com o extra "resposta de IA". */
    receber(el: HTMLElement): { mais(pedaco: string): void; texto(tudoAteAgora: string): void; fim(texto?: string): string };
    pulsar(el: Element | null): void;
    trocar(el: Element | null, ligado?: boolean): void;
    copiar(botao: HTMLElement, texto: string): Promise<void>;
    expandir(card: HTMLElement, janela: HTMLElement | string): void;
    recolher(janela: HTMLElement | string): void;
    fecharJanela(janela: HTMLDialogElement): void;
    contarSelecao(area: Element | null): void;
    limparSelecao(area: Element): void;
    vigiar(aoDemorar?: (o: { tipo: string; alvo: Element | null; ms: number }) => void): unknown;
  };
  /** Só no projeto com o extra "som" (ui/som.js). A promessa diz se tocou. */
  var YNSom: { tocar(som: "certo" | "erro" | "aviso" | "venda", o?: { soAtras?: boolean; umaVez?: boolean }): Promise<boolean>; ligado(): boolean; pronto(): boolean };
  /** Só no projeto com o extra "cada pessoa escolhe a cor" (ui/cor.js). */
  var YNCor: { por(peca: Element, cor?: string, nome?: string): void; refletir(): void };
  interface YNPecas {
    /** "50 mil" e "R$ 1.250,5" viram centavos inteiros. Vazio, dúvida ("12,345") e negativo sem `negativo: true` dão null. */
    lerDinheiro(texto: string | number | null | undefined, opcoes?: { negativo?: boolean }): number | null;
    /** 5000000 vira "R$ 50.000,00". Sem o símbolo: `false`. Sem valor: texto vazio. */
    mostrarDinheiro(centavos: number | string | null | undefined, simbolo?: boolean): string;
    /** Marcou por código, sem clique: conta de novo. Sem nada, todas as peças da página. */
    recontar(peca?: Element | null): void;
  }
  interface HTMLElementEventMap {
    "yn-money": CustomEvent<{ cents: number | null; ok: boolean }>;
    "yn-pick": CustomEvent<{ total: number; valores: string[] }>;
    "yn-pick-many": CustomEvent<{ marcar: boolean; caixas: HTMLInputElement[] }>;
    "yn-pick-apply": CustomEvent<{ total: number; valores: string[] }>;
  }
  /** O que a gravação entrega: guarde os três. */
  interface YNGravacao { file: File; seconds: number; peaks: string }
  interface YNPecas {
    /** Abre o ver grande na foto deste link. */
    ver(alvo: Element | null): void;
    /** Para o Enviar: se está gravando, para e entrega; sem gravação, null. */
    pararAudio(alvo: Element | null): Promise<YNGravacao | null>;
    /** Depois de mandar: volta ao botão de gravar, sem perguntar. Gravando, solta o microfone e joga fora. */
    /** Com a gravação que foi, limpa só ela: a pessoa pode já estar gravando a próxima. */
    limparAudio(alvo: Element | null, gravacao?: YNGravacao | null): void;
  }
  interface HTMLElementEventMap {
    "yn-remove": CustomEvent<{ name: string; index: number; item: HTMLLIElement; undo?: () => unknown }>;
    "yn-retry": CustomEvent<{ name: string; index: number; item: HTMLLIElement }>;
    "yn-recorded": CustomEvent<YNGravacao>;
    "yn-discarded": CustomEvent<null>;
  }
  /** Um período. `nome` volta igual no data-yn-period e no endereço. Campo com hora: >= inicio e < fim. */
  interface YNPeriodo { nome: string; de: string; ate: string; dias: number; rotulo: string; datas: string; inicio: string; fim: string; antes: { de: string; ate: string; datas: string; inicio: string; fim: string }; anterior: string; proximo: string | null }
  type YNPeriodoLido = YNPeriodo & { comparar: boolean };
  interface YNPecas {
    /** O dia de hoje em São Paulo, "2026-12-23", esteja o computador onde estiver. */
    hoje(instante?: Date | string | number): string;
    periodo(nome: "hoje" | "ontem" | "mes" | "mes-passado" | "ano", hoje?: string | Date): YNPeriodo;
    /** null quando o nome ou as datas não existem. */
    periodo(nome: string | { de: string; ate: string }, hoje?: string | Date): YNPeriodo | null;
    /** O período que está no endereço, ou o padrão. É o valor inicial do useState. */
    lerPeriodo(padrao: string, o?: { busca?: string | URLSearchParams; nome?: string; hoje?: string; comparar?: boolean }): YNPeriodoLido;
    /** O endereço que abre a conversa com o texto pronto. */
    whatsapp(telefone: string | null | undefined, texto?: string): string;
    senhaProvisoria(): string;
  }
  /** Só no projeto que carrega o arquivo de um extra: ui/campos.js, ui/midia.js ou ui/painel.js. */
  var YNPecas: YNPecas;
  interface HTMLElementEventMap { "yn-period": CustomEvent<YNPeriodoLido>; "yn-copy-end": CustomEvent<{ motivo: "sumiu" | "venceu" }> }
  var YNDiagnostico: { montar(area: HTMLElement | null, o: { perfil: { publico: boolean; vende: boolean; rastreamento: boolean; dadosPessoais: boolean }; paginas: string[]; larguras?: number[]; esperar?: number }): unknown };
  interface HTMLElementEventMap {
    "yn-select": CustomEvent<{ total: number }>;
    "yn-select-many": CustomEvent<{ marcar: boolean; caixas: HTMLInputElement[] }>;
    "yn-tab": CustomEvent<{ aba: HTMLElement }>;
    "yn-peek": CustomEvent<{ href: string; linha: HTMLTableRowElement; lado: HTMLElement; posicao: number; total: number }>;
    "yn-peek-close": CustomEvent<null>;
    "yn-color": CustomEvent<{ color: string; on: string }>;
  }
  interface DocumentEventMap { "yn-preference": CustomEvent<{ nome: Preferencia; valor: string }> }
}

declare module "react" {
  interface CSSProperties { [variavel: `--${string}`]: string | number | undefined } // style={{ "--value": 86 }}
  /* Só no React 18. No 19 apague as duas linhas: lá já existe, com o nome popoverTarget e popoverTargetAction */
  interface HTMLAttributes<T> { popover?: "auto" | "manual" }
  interface ButtonHTMLAttributes<T> { popovertarget?: string; popovertargetaction?: "show" | "hide" }
}
