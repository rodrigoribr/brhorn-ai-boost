import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Cabeca, Secao } from "@/components/home/Titulos";
import { CLASSE_LINK_TEXTO } from "@/components/home/classes";
import { AxionPedido } from "@/components/produto/AxionPedido";
import { ViaSerraCalendario } from "@/components/produto/ViaSerraCalendario";
import { AGENTE, PROJETOS } from "@/content/portfolio";
import { cn } from "@/lib/utils";

const DEMOS: Record<string, ReactNode> = {
  axion: <AxionPedido />,
  viaserra: <ViaSerraCalendario acaoNoBloqueio={<Link to="/viaserra">Conhecer o ViaSerra</Link>} />,
};

export const CasosSection = () => (
  <Secao id="casos" tom="papel2" className="py-8 md:py-10">
    <Cabeca id="casos" titulo="Projetos da brhorn" texto="Dois aplicativos para você experimentar aqui."
      className="xl:flex xl:items-end xl:justify-between xl:gap-8" />
    <div className="casos-demos mt-6 grid gap-8 xl:grid-cols-2 xl:gap-6">
      {PROJETOS.map((p) => (
        <article key={p.id} aria-labelledby={`projeto-${p.id}`} className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <h3 id={`projeto-${p.id}`} className="font-display text-[length:var(--text-title)] font-normal text-t-ink">{p.nome}</h3>
            <Link to={p.link.to} className={cn(CLASSE_LINK_TEXTO, "min-h-11 text-sm")}>
              {p.link.label}<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="max-w-none text-sm text-t-muted">
            {p.texto} {p.destaque && <strong className="font-medium text-t-ink">{p.destaque}.</strong>}
          </p>
          <p className="mb-3 mt-1 text-sm font-medium text-t-accent">{p.convite}</p>
          <div className="casos-demo min-w-0 flex-1">{DEMOS[p.id]}</div>
        </article>
      ))}
    </div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 border-t border-t-rulestrong pt-3">
      <p className="max-w-none text-sm text-t-ink">{AGENTE.texto}</p>
      <Link to={AGENTE.link.to} className={cn(CLASSE_LINK_TEXTO, "min-h-11 text-sm")}>
        {AGENTE.link.label}<ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  </Secao>
);
