// O Axion em uso: a pessoa manda o pedido como revendedor, confirma e vê o registro no painel da empresa.
// Nomes, preços e números fictícios. Formatos e etapas são os que o Axion tem: mensagem ou foto, conferência,
// confirmação na conversa e painel.
import { useEffect, useRef, useState } from "react";
import { Camera, Check, CheckCheck, LoaderCircle, RotateCcw, Send } from "lucide-react";
import { CLASSE_DEMO_PRIMARIO, CLASSE_DEMO_SECUNDARIO } from "@/components/home/classes";
import { useSequencia } from "@/hooks/use-sequencia";
import { cn } from "@/lib/utils";
import { Janela } from "./Janela";

const PEDIDOS = [
  { rotulo: "Mensagem", Icone: Send, texto: "Bom dia! Manda 3 caixas de café e 6 de leite pra quinta?", itens: [["Café", 3], ["Leite", 6]] },
  { rotulo: "Foto da lista", Icone: Camera, foto: ["4 cx café", "2 cx açúcar"], texto: "", itens: [["Café", 4], ["Açúcar", 2]] },
] as const;
const REGISTRADO = [{ numero: 23, cliente: "Padaria Lume", caixas: 5 }];
export const ETAPAS_AXION = ["O pedido chega", "O Axion confere", "O cliente confirma", "O pedido entra no painel"];

const Balao = ({ meu, children }: { meu?: boolean; children: React.ReactNode }) => (
  <div className={cn("w-fit max-w-[88%] rounded-lg px-3 py-2 text-sm leading-snug animate-in fade-in slide-in-from-bottom-2 duration-300",
    meu ? "ml-auto rounded-br-sm bg-[#d3f0de]" : "rounded-bl-sm bg-white")}>
    {children}
  </div>
);

/** `aoMudar` recebe quantas etapas já aconteceram (0 a 4). */
export const AxionPedido = ({ aoMudar }: { aoMudar?: (etapa: number) => void }) => {
  const [enviado, setEnviado] = useState<{ tipo: number; vez: number } | null>(null);
  const [confirmado, setConfirmado] = useState(false);
  const [registros, setRegistros] = useState(REGISTRADO);
  const conversa = useRef<HTMLDivElement>(null);
  const acao = useRef<HTMLDivElement>(null);
  const passo = useSequencia(2, 850, !!enviado, enviado?.vez); // 1: conferindo · 2: respondeu
  const pedido = enviado && PEDIDOS[enviado.tipo];
  const etapa = confirmado ? 4 : passo === 2 ? 2 : enviado ? 1 : 0;

  useEffect(() => aoMudar?.(etapa), [aoMudar, etapa]);
  useEffect(() => {
    conversa.current.scrollTop = conversa.current.scrollHeight;
  }, [etapa, passo]);

  const focar = () => requestAnimationFrame(() => acao.current?.querySelector("button")?.focus({ preventScroll: true }));
  const enviar = (tipo: number) => {
    setConfirmado(false);
    setEnviado({ tipo, vez: (enviado?.vez ?? 0) + 1 });
  };
  const confirmar = () => {
    setConfirmado(true);
    const caixas = pedido.itens.reduce((s, [, n]) => s + n, 0);
    setRegistros((r) => [...r, { numero: r[r.length - 1].numero + 1, cliente: "Mercado do bairro", caixas }].slice(-4));
    focar();
  };
  const reiniciar = () => {
    setEnviado(null);
    setConfirmado(false);
    focar();
  };

  return (
    <Janela titulo="Axion">
      <div className="grid flex-1 sm:grid-cols-2">
        <div className="flex flex-col border-b border-t-rule bg-[#efeae0] sm:border-b-0 sm:border-r">
          <h3 className="max-w-none bg-[#0f6b45] px-4 py-2 text-sm font-medium text-white">WhatsApp do revendedor</h3>
          <div ref={conversa} role="log" aria-label="Conversa de exemplo" className="flex h-60 flex-col justify-end gap-2 overflow-hidden p-3 sm:h-auto sm:min-h-56 sm:flex-1">
            {!pedido && <p className="m-auto max-w-[24ch] text-center text-sm text-t-muted">Você é o revendedor. Como quer mandar o pedido?</p>}
            {pedido && (
              <Balao key={enviado.vez} meu>
                {"foto" in pedido ? (
                  <span role="img" aria-label="Foto de uma lista escrita à mão" className="block -rotate-2 rounded-sm bg-[#fdf6d8] px-4 py-2 font-display text-base italic leading-relaxed text-t-ink2 shadow">
                    {pedido.foto.map((l) => <span key={l} className="block border-b border-[#a9c4ea]">{l}</span>)}
                  </span>
                ) : pedido.texto}
              </Balao>
            )}
            {passo === 1 && <Balao><span className="flex items-center gap-2 text-t-muted"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Conferindo</span></Balao>}
            {passo === 2 && (
              <Balao>
                Separei {pedido.itens.map(([nome, n]) => `${n} caixas de ${nome.toLowerCase()}`).join(" e ")}. Sua rota entrega na quinta. Posso confirmar?
              </Balao>
            )}
            {confirmado && <Balao meu><span className="flex items-center gap-2">Pode confirmar! <CheckCheck className="h-4 w-4 text-t-accent" aria-hidden="true" /></span></Balao>}
          </div>
          <div ref={acao} className="flex min-h-[4.25rem] flex-wrap items-center gap-2 border-t border-t-rule bg-[#fffdf8] p-3">
            {!enviado ? PEDIDOS.map(({ rotulo, Icone }, i) => (
              <button key={rotulo} type="button" onClick={() => enviar(i)} className={cn(i ? CLASSE_DEMO_SECUNDARIO : CLASSE_DEMO_PRIMARIO, "flex-1 whitespace-nowrap px-3")}>
                <Icone className="h-4 w-4 shrink-0" aria-hidden="true" />{rotulo}
              </button>
            )) : confirmado ? (
              <button type="button" onClick={reiniciar} className={CLASSE_DEMO_SECUNDARIO}><RotateCcw className="h-4 w-4" aria-hidden="true" />Mandar outro pedido</button>
            ) : (
              <button type="button" onClick={confirmar} disabled={passo < 2} className={CLASSE_DEMO_PRIMARIO}>Pode confirmar!</button>
            )}
          </div>
        </div>
        <div className="flex flex-col">
          <h3 className="max-w-none border-b border-t-rule px-4 py-2 text-sm font-medium">Painel da empresa</h3>
          <ul aria-label="Pedidos no painel" className="grid min-h-[9rem] content-start gap-1 p-3 sm:min-h-0 sm:flex-1">
            {registros.map((r, i) => {
              const novo = confirmado && i === registros.length - 1;
              return (
                <li key={r.numero} className={cn("flex items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-2 text-sm transition-colors duration-500", novo && "bg-[#e1f1e8] animate-in fade-in slide-in-from-left-4")}>
                  <span><span className="block font-medium">{r.cliente}</span><span className="font-mono text-xs text-t-muted">Pedido #0{r.numero}</span></span>
                  <span className="flex items-center gap-1.5 whitespace-nowrap text-[#14804f]"><Check className="h-4 w-4" aria-hidden="true" />{r.caixas} caixas</span>
                </li>
              );
            })}
          </ul>
          <p role="status" className="flex min-h-[4.25rem] items-center border-t border-t-rule px-4 text-sm text-t-muted">
            {confirmado ? "Registrado, com entrega na quinta. Ninguém digitou de novo." : passo === 2 ? "Conferido. Falta o cliente confirmar." : enviado ? "O Axion está conferindo o pedido." : "O que for confirmado aparece aqui."}
          </p>
        </div>
      </div>
    </Janela>
  );
};
