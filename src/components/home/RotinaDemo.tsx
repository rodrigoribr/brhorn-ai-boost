import { useRef, useState } from "react";
import { Check, LoaderCircle, RotateCcw } from "lucide-react";
import { Cabeca, Secao } from "@/components/home/Titulos";
import { CLASSE_DEMO_PRIMARIO, CLASSE_DEMO_SECUNDARIO } from "@/components/home/classes";
import { Janela } from "@/components/produto/Janela";
import { useSequencia, useVisto } from "@/hooks/use-sequencia";
import { cn } from "@/lib/utils";

// A tela de um aplicativo sob medida: à esquerda, o que ele resolve sozinho; à direita, o que espera a pessoa.
// Quem visita o site decide de verdade. Nomes, números e regras fictícios.
const SOZINHO = [
  { nome: "Nota fiscal 1.284", conferiu: "Valor igual ao do pedido", feito: "Lançada" },
  { nome: "Pedido 2483", conferiu: "Cliente e estoque conferem", feito: "Gravado" },
  { nome: "Boleto do Mercado Sol", conferiu: "Pago na data", feito: "Baixado" },
];
const DECISOES = [
  {
    texto: "A nota 1.291 veio R$ 180 acima do pedido.",
    opcoes: [
      { rotulo: "Aceitar", efeito: "Nota lançada com o valor novo." },
      { rotulo: "Devolver", efeito: "Correção pedida ao fornecedor." },
    ],
  },
  {
    texto: "O Bar do Zé pediu 15% de desconto. A sua regra vai até 10%.",
    opcoes: [
      { rotulo: "Dar 15%", efeito: "Proposta enviada com 15%." },
      { rotulo: "Manter 10%", efeito: "Proposta enviada com 10%." },
    ],
  },
  {
    texto: "Faltou uma caixa na entrega da Padaria Lume.",
    opcoes: [
      { rotulo: "Mandar outra", efeito: "A caixa entrou na próxima rota." },
      { rotulo: "Dar crédito", efeito: "Crédito lançado para a padaria." },
    ],
  },
];
const PASSOS = SOZINHO.length * 2;
const NADA = DECISOES.map(() => -1);

const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-focus)]";
const TITULO = "flex max-w-none items-center justify-between gap-2 text-sm font-medium text-t-ink";

const Aplicativo = () => {
  const tela = useRef<HTMLDivElement>(null);
  const efeitos = useRef<(HTMLParagraphElement | null)[]>([]);
  const passo = useSequencia(PASSOS, 450, useVisto(tela)); // cada item: conferindo, feito
  const [escolhas, setEscolhas] = useState(NADA);
  const faltam = escolhas.filter((e) => e < 0).length;

  const decidir = (i: number, opcao: number) => {
    setEscolhas((e) => e.map((v, k) => (k === i ? opcao : v)));
    // o botão clicado some: o foco do teclado vai para o resultado
    requestAnimationFrame(() => efeitos.current[i]?.focus({ preventScroll: true }));
  };

  return (
    <div ref={tela} className="min-w-0">
    <Janela titulo="Rotina de hoje">
      <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="border-b border-t-rule p-4 sm:p-5 md:border-b-0 md:border-r">
          <h3 className={TITULO}>O aplicativo resolveu</h3>
          <ul className="mt-3 grid gap-3">
            {SOZINHO.map((item, i) => {
              const feito = passo >= i * 2 + 2;
              const lendo = passo === i * 2 + 1;
              return (
                <li key={item.nome} className={cn("flex items-start gap-3 transition-opacity duration-300", !feito && !lendo && "opacity-40")}>
                  <span className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors duration-300",
                    feito ? "border-transparent bg-[#14804f] text-white" : "border-t-rulestrong text-t-accent")}>
                    {feito ? <Check className="h-3.5 w-3.5 animate-in zoom-in-50" aria-hidden="true" /> : lendo && <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium leading-snug text-t-ink">{item.nome}</span>
                    <span className="block text-sm text-t-muted">{feito ? `${item.conferiu}. ${item.feito}.` : lendo ? "Conferindo" : "Na fila"}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="p-4 sm:p-5">
          <h3 className={TITULO}>
            Esperando você
            <span className={cn("grid h-6 min-w-6 place-items-center rounded-full px-2 font-mono text-xs text-white transition-colors duration-300", faltam ? "bg-[#c25a0a]" : "bg-[#14804f]")}>{faltam}</span>
          </h3>
          <ul className="mt-3 grid gap-3">
            {DECISOES.map((d, i) => {
              const escolha = d.opcoes[escolhas[i]];
              return (
                <li key={d.texto} className={cn("border-l-2 pl-3 transition-colors duration-300", escolha ? "border-[#14804f]" : "border-[#c25a0a]")}>
                  <p className="text-[0.95rem] leading-snug text-t-ink">{d.texto}</p>
                  <div className="mt-2 flex min-h-11 flex-wrap items-center gap-2">
                    {escolha ? (
                      <p ref={(el) => { efeitos.current[i] = el; }} tabIndex={-1} className="flex items-center gap-2 text-sm font-medium text-[#14804f] outline-none animate-in fade-in slide-in-from-left-2 duration-300">
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />{escolha.efeito}
                      </p>
                    ) : d.opcoes.map((o, k) => (
                      <button key={o.rotulo} type="button" onClick={() => decidir(i, k)}
                        className={k ? CLASSE_DEMO_SECUNDARIO : CLASSE_DEMO_PRIMARIO}>
                        {o.rotulo}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="flex min-h-14 items-center justify-between gap-3 border-t border-t-rule px-4 text-sm text-t-muted sm:px-5">
        <p role="status">{faltam ? "Clique e decida. O aplicativo faz o resto." : "Tudo decidido. A rotina segue."}</p>
        <button type="button" onClick={() => setEscolhas(NADA)}
          className={cn("inline-flex min-h-11 shrink-0 items-center gap-2 font-medium text-t-accent hover:underline", FOCO, faltam && "invisible")}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />Refazer
        </button>
      </div>
    </Janela>
    </div>
  );
};

export const RotinaDemo = () => (
  <Secao id="rotina" className="py-9 md:py-12">
    <div id="areas" className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,4fr)] lg:items-center lg:gap-x-[var(--gap-columns)]">
      <div id="problemas">
        <Cabeca
          id="rotina"
          titulo={<>A rotina anda.<br /><span className="text-t-accent">Você decide.</span></>}
          texto="O aplicativo resolve o que está dentro da regra. O que foge dela espera por você."
        />
      </div>
      <Aplicativo />
    </div>
  </Secao>
);
