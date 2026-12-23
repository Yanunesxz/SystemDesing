// Padrão CPDTech v0.10.0: o que o TypeScript não conhece. Copie para src/padrao.d.ts, sem mudar.
import "react";

type Tarefa = () => unknown;
type Preferencia = "tema" | "cor" | "vidro" | "densidade";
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
    avisar(texto: string, o?: { desfazer?: Tarefa; acao?: string; falha?: string; ms?: number }): () => void;
    naHora(o: { aplicar: Tarefa; enviar: Tarefa; desfazer: (erro?: unknown) => unknown; falhou?: string | false }): Promise<boolean>;
    /** Devolve a função que desliga: é o retorno do useEffect. */
    sugerir<T extends { nome: string; apoio?: string }>(campo: HTMLInputElement | null, o: { procurar: (texto: string) => T[] | PromiseLike<T[] | { data: T[] | null }>; escolher: (item: T) => void; vazio?: string | { texto?: string; acao?: string; executar?: (texto: string) => void }; espera?: number }): () => void;
    preferir(nome: Preferencia, valor: string): void;
    preferencia(nome: Preferencia): string;
    anunciar(texto: string): void;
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
  /** Só no projeto com o extra "cada pessoa escolhe a cor" (ui/cor.js). */
  var YNCor: { por(peca: Element, cor?: string, nome?: string): void; refletir(): void };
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
