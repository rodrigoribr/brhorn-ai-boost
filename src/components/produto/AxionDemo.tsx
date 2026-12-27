import { useState } from "react";
import { Check, ClipboardList, MapPin, MessageCircle, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { AxionPedido, ETAPAS_AXION } from "./AxionPedido";

const ITENS = [
  { nome: "Café", caixas: 3, unidades: 36 },
  { nome: "Leite", caixas: 6, unidades: 72 },
];
const TOTAL_CAIXAS = ITENS.reduce((total, item) => total + item.caixas, 0);

const FICHA = "Pedido #024";
const CLIENTE = "Mercado do bairro";
const ROTA = "Rota Sul";
const MENSAGEM = "Bom dia! Manda 3 caixas de café e 6 de leite pra quinta?";

function ItensPedido() {
  return (
    <ul className="axion-items">
      {ITENS.map(({ nome, caixas, unidades }) => (
        <li key={nome}>
          <div><strong>{nome}</strong><span>{caixas} caixas</span></div>
          <span>{unidades} un.</span>
        </li>
      ))}
    </ul>
  );
}

function Entrega() {
  return (
    <div className="axion-route">
      <MapPin size={19} aria-hidden="true" />
      <div><strong>{ROTA}</strong><span>Entrega na quinta-feira</span></div>
    </div>
  );
}

const TEXTOS = [
  "Mensagem, foto da lista ou PDF, no WhatsApp que o revendedor já usa.",
  "Consulta catálogo e preços, converte caixas em unidades e acha o dia de entrega da região.",
  "O resumo volta na conversa, e o revendedor confere ali mesmo.",
  "A equipe vê o que foi pedido, quando sai e o que ficou combinado.",
];

export function AxionDemo() {
  const [etapa, setEtapa] = useState(0);
  return (
    <section id="como-funciona" className="axion-flow" aria-labelledby="axion-flow-title">
      <div className="axion-wrap">
        <div className="axion-section-heading">
          <div>
            <h2 id="axion-flow-title">Da conversa ao pedido.</h2>
            <p>Mande um pedido como se fosse o revendedor e acompanhe até o painel.</p>
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center lg:gap-12">
          <ol className="order-2 grid gap-3 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
            {ETAPAS_AXION.map((nome, i) => {
              const feita = etapa > i;
              return (
                <li key={nome} className={cn("border-l-2 pl-4 transition-colors duration-500", feita ? "border-t-accent" : "border-t-rulestrong")}>
                  <h3 className={cn("max-w-none text-xl transition-colors duration-500", feita && "text-t-accent")}>{nome}</h3>
                  <p className="mt-1 text-sm text-t-muted">{TEXTOS[i]}</p>
                </li>
              );
            })}
          </ol>
          <div className="order-1 min-w-0 lg:order-2"><AxionPedido aoMudar={setEtapa} /></div>
        </div>
      </div>
    </section>
  );
}

const PAINEL = [
  {
    id: "pedido",
    nome: "Pedido",
    icone: ClipboardList,
    texto: "Confira os itens e o status do pedido.",
    corpo: <><div className="axion-confirmed"><Check size={16} aria-hidden="true" /> Registrado</div><ItensPedido /></>,
  },
  {
    id: "rota",
    nome: "Rota",
    icone: MapPin,
    texto: "Veja qual rota atende o cliente e quando a entrega acontece.",
    corpo: <><Entrega /><div className="axion-package"><Package size={18} aria-hidden="true" /> {TOTAL_CAIXAS} caixas para entrega</div></>,
  },
  {
    id: "historico",
    nome: "Histórico",
    icone: MessageCircle,
    texto: "Volte à conversa para conferir o que foi combinado.",
    corpo: <><div className="axion-message">{MENSAGEM}</div><div className="axion-message axion-message-client">Pode confirmar!</div></>,
  },
] as const;

export function AxionPainel() {
  const [selecionado, selecionar] = useState<(typeof PAINEL)[number]["id"]>("pedido");
  const [previa, mostrarPrevia] = useState<typeof selecionado | null>(null);
  const atual = PAINEL.find(({ id }) => id === (previa ?? selecionado)) ?? PAINEL[0];

  return (
    <section id="painel" className="axion-panel-section" aria-labelledby="axion-panel-title">
      <div className="axion-wrap axion-panel-grid">
        <div className="axion-panel-copy">
          <h2 id="axion-panel-title">A equipe vê o que aconteceu.</h2>
          <p id="supervisao">Se um atendimento pede uma decisão humana, a equipe pode pausar o agente para aquele cliente e assumir a conversa.</p>
          <div className="axion-panel-controls" role="group" aria-label="Explorar detalhes do painel">
            {PAINEL.map(({ id, nome, icone: Icone }) => (
              <button
                type="button"
                key={id}
                aria-controls="axion-panel-detail"
                aria-pressed={selecionado === id}
                data-active={atual.id === id}
                onPointerEnter={evento => {
                  if (evento.pointerType === "mouse") mostrarPrevia(id);
                }}
                onPointerLeave={() => mostrarPrevia(null)}
                onClick={() => {
                  mostrarPrevia(null);
                  selecionar(id);
                }}
              >
                <Icone size={17} aria-hidden="true" /> {nome}
              </button>
            ))}
          </div>
        </div>
        <figure className="axion-panel-figure">
          <div className="axion-panel-top">
            <span><ClipboardList size={17} aria-hidden="true" /> {FICHA} <span className="axion-panel-client">/ {CLIENTE}</span></span>
          </div>
          <div id="axion-panel-detail" className="axion-panel-detail" role="region" aria-label="Detalhe selecionado do painel">
            <div key={atual.id} className="axion-panel-content">
              <h3>{atual.nome}</h3>
              <p>{atual.texto}</p>
              {atual.corpo}
            </div>
          </div>
          <figcaption className="axion-panel-caption">
            Demonstração do painel
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
