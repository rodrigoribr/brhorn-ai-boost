// Os controles do final: quem visita escolhe o que chega e decide quando o aplicativo pergunta.
import { useEffect, useRef, type MutableRefObject } from "react";
import { FileWarning, Mail, MessageCircle, PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Controle, Situacao } from "./Cena3D";
import { FATOS } from "./telas";

const ICONES = [MessageCircle, Mail, PackageOpen, FileWarning];
const BOTAO = "flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border px-3 text-left text-sm font-medium leading-tight transition-colors duration-micro active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-focus)]";

export const Operar = ({ situacao, controle }: { situacao: Situacao | null; controle: MutableRefObject<Controle | null> }) => {
  const caixa = useRef<HTMLDivElement>(null);
  const teclado = useRef(false);
  const f = FATOS[situacao?.fato ?? 0];
  const pergunta = situacao?.fase === "pergunta";
  const frase = !situacao || situacao.fase === "andando" ? f.conta
    : pergunta ? `${f.conta} O que você faz?`
    : f.duvida ? `${f.pronto} ${situacao.caixas} caixas.` : f.pronto;

  // os botões trocam na pergunta e depois dela: quem usa o teclado não perde o lugar
  useEffect(() => {
    if (!teclado.current) return;
    caixa.current?.querySelector<HTMLButtonElement>(pergunta ? "button" : "button:last-of-type")?.focus({ preventScroll: true });
    if (!pergunta) teclado.current = false;
  }, [pergunta]);

  return (
    <div className="mt-3 lg:mt-6">
      <div ref={caixa} className="grid min-h-24 grid-cols-2 content-start gap-2">
        {pergunta ? [f.caixas, 6].map((n, i) => (
          <button key={n} type="button" onClick={(e) => { teclado.current = e.detail === 0; controle.current?.decidir(n); }}
            className={cn(BOTAO, "min-h-24 justify-center text-center text-base animate-in fade-in zoom-in-95 duration-300", i ? "border-t-ink text-t-ink hover:bg-t-ink hover:text-t-paper" : "border-[#c25a0a] bg-[#c25a0a] text-white hover:bg-[#a84c06]")}>
            {i ? `Corrigir para ${n}` : `Aprovar ${n}`}
          </button>
        )) : FATOS.map((x, k) => {
          const Icone = ICONES[k];
          const ativo = situacao?.fato === k;
          return (
            <button key={x.botao} type="button" aria-pressed={ativo} onClick={(e) => { teclado.current = e.detail === 0 && !!x.duvida; controle.current?.tocar(k); }}
              className={cn(BOTAO, ativo ? "border-t-accent bg-t-accent text-t-accentink" : "border-t-rulestrong bg-[#fffdf8] text-t-ink hover:border-t-accent hover:text-t-accent")}>
              <Icone className="h-4 w-4 shrink-0" aria-hidden="true" />{x.botao}
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-2 min-h-[2.8em] border-l-2 border-t-accent pl-3 text-sm leading-[1.4] text-t-ink lg:mt-4 lg:text-base">
        <span key={frase} className="block animate-in fade-in duration-300">{frase}</span>
      </p>
    </div>
  );
};
