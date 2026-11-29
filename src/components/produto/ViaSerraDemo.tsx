// DEV-0068: demonstração interativa do calendário do ViaSerra. O visitante arrasta uma reserva para
// outro quarto ou dia; se cair em cima de outra reserva no mesmo quarto, volta para o lugar e aparece
// o bloqueio do app (constraint bookings_no_overlap; no app o aviso é "Já existe reserva ativa neste
// período"). Aqui a mensagem começa pelo que o visitante ganha: o quarto ficou protegido.
// Teclado e leitor de tela: cada reserva é um botão; com ela selecionada, as setas (ou os botões
// abaixo do calendário) movem um dia ou um quarto. Tudo é anunciado numa região aria-live.
// Dados de exemplo, nada de cliente real. As cores seguem as do app (status da reserva), como no Reel:
// verde hospedado, azul confirmada, amarelo a confirmar. Lima e Costa têm a mesma cor de propósito.

import { forwardRef, useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CircleCheck, RotateCcw, ShieldCheck } from "lucide-react";
import { CLASSE_BOTAO_PRIMARIO } from "@/components/diagnostico/BotaoDiagnostico";
import { VIASERRA_TESTE_DIAS } from "@/content/viaserraPreco";
import "@/pages/viaserra-demo.css";

const DIAS = ["Sex", "Sáb", "Dom", "Seg", "Ter", "Qua", "Qui"];
// Uma posição a mais que DIAS: a saída de quem fica até quinta é na sexta seguinte.
const DIAS_EXTENSO = ["sexta", "sábado", "domingo", "segunda", "terça", "quarta", "quinta", "sexta seguinte"];
const QUARTOS = ["Q1", "Q2", "Q3", "Q4"];

type Reserva = { id: string; familia: string; quarto: number; inicio: number; noites: number; cor: string };

const INICIAIS: Reserva[] = [
  { id: "pereira", familia: "Pereira", quarto: 0, inicio: 0, noites: 2, cor: "verde" },
  { id: "costa", familia: "Costa", quarto: 1, inicio: 1, noites: 3, cor: "azul" },
  { id: "lima", familia: "Lima", quarto: 2, inicio: 0, noites: 3, cor: "azul" },
  { id: "alves", familia: "Alves", quarto: 3, inicio: 3, noites: 3, cor: "ambar" },
];

/** conflito: id da reserva que já ocupa o quarto (fica marcada); movida: id da que acabou de mudar. */
type Aviso = { tipo: "ok" | "conflito"; titulo?: string; texto: string; conflito?: string; movida?: string } | null;

function conflitaCom(lista: Reserva[], r: Reserva): Reserva | undefined {
  return lista.find(
    (o) => o.id !== r.id && o.quarto === r.quarto && r.inicio < o.inicio + o.noites && o.inicio < r.inicio + r.noites,
  );
}

const periodo = (r: Reserva) => `${DIAS_EXTENSO[r.inicio]} a ${DIAS_EXTENSO[r.inicio + r.noites]}`;
const nomeQuarto = (q: number) => `quarto ${q + 1}`;
const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Depois de um conflito, o próximo passo: outro quarto livre nas mesmas datas (fora o de origem, onde a
 * reserva já está) ou, no mesmo quarto, as datas livres mais próximas.
 */
function sugestao(lista: Reserva[], destino: Reserva, origem: number): string {
  const quarto = QUARTOS.map((_, q) => q).find(
    (q) => q !== destino.quarto && q !== origem && !conflitaCom(lista, { ...destino, quarto: q }),
  );
  if (quarto !== undefined) return ` Nessas datas, o ${nomeQuarto(quarto)} está livre.`;
  const inicios = Array.from({ length: DIAS.length - destino.noites + 1 }, (_, i) => i)
    .filter((i) => !conflitaCom(lista, { ...destino, inicio: i }))
    .sort((a, b) => Math.abs(a - destino.inicio) - Math.abs(b - destino.inicio));
  if (inicios.length === 0) return "";
  return ` No ${nomeQuarto(destino.quarto)}, cabe de ${periodo({ ...destino, inicio: inicios[0] })}.`;
}

type Arraste = { id: string; dxCelula: number; quarto: number; inicio: number; moveu: boolean; x0: number; y0: number };

export const ViaSerraDemo = forwardRef<HTMLElement, { hrefTeste: string; onTeste: () => void }>(function ViaSerraDemo(
  { hrefTeste, onTeste },
  ref,
) {
  const [reservas, setReservas] = useState(INICIAIS);
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [arraste, setArraste] = useState<Arraste | null>(null);
  const grade = useRef<HTMLDivElement>(null);

  /** Tenta pôr a reserva noutro quarto/dia. Conflito: não move e mostra o aviso do app. */
  const mover = useCallback(
    (id: string, quarto: number, inicio: number) => {
      const atual = reservas.find((r) => r.id === id);
      if (!atual) return;
      const destino = {
        ...atual,
        quarto: limitar(quarto, 0, QUARTOS.length - 1),
        inicio: limitar(inicio, 0, DIAS.length - atual.noites),
      };
      if (destino.quarto === atual.quarto && destino.inicio === atual.inicio) return;
      const outra = conflitaCom(reservas, destino);
      if (outra) {
        setAviso({
          tipo: "conflito",
          titulo: `Bloqueado: o ${nomeQuarto(destino.quarto)} já é da família ${outra.familia} nesses dias.`,
          texto: `A família ${atual.familia} continua onde estava.${sugestao(reservas, destino, atual.quarto)}`,
          conflito: outra.id,
        });
        return;
      }
      setReservas((lista) => lista.map((r) => (r.id === id ? destino : r)));
      setAviso({
        tipo: "ok",
        texto: `Reserva da família ${atual.familia} no ${nomeQuarto(destino.quarto)}, de ${periodo(destino)}.`,
        movida: id,
      });
    },
    [reservas],
  );

  /** Célula (quarto, dia) sob o ponteiro, a partir da geometria da grade. */
  const celulaEm = (x: number, y: number) => {
    const el = grade.current;
    if (!el) return null;
    const corpo = el.querySelector<HTMLElement>("[data-corpo]");
    if (!corpo) return null;
    const caixa = corpo.getBoundingClientRect();
    const largura = caixa.width / DIAS.length;
    const altura = caixa.height / QUARTOS.length;
    return {
      dia: Math.floor((x - caixa.left) / largura),
      quarto: Math.floor((y - caixa.top) / altura),
    };
  };

  const aoPressionar = (e: PointerEvent<HTMLButtonElement>, r: Reserva) => {
    if (e.button !== 0) return;
    const cel = celulaEm(e.clientX, e.clientY);
    if (!cel) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setArraste({ id: r.id, dxCelula: cel.dia - r.inicio, quarto: r.quarto, inicio: r.inicio, moveu: false, x0: e.clientX, y0: e.clientY });
  };

  const aoMover = (e: PointerEvent<HTMLButtonElement>, r: Reserva) => {
    if (!arraste || arraste.id !== r.id) return;
    const cel = celulaEm(e.clientX, e.clientY);
    if (!cel) return;
    // No toque, um limite maior evita que um deslize curto vire arraste sem querer.
    const limite = e.pointerType === "touch" ? 12 : 6;
    const moveu = arraste.moveu || Math.hypot(e.clientX - arraste.x0, e.clientY - arraste.y0) > limite;
    setArraste({
      ...arraste,
      moveu,
      quarto: limitar(cel.quarto, 0, QUARTOS.length - 1),
      inicio: limitar(cel.dia - arraste.dxCelula, 0, DIAS.length - r.noites),
    });
  };

  const aoSoltar = (r: Reserva) => {
    if (!arraste || arraste.id !== r.id) return;
    if (arraste.moveu) mover(r.id, arraste.quarto, arraste.inicio);
    else setSelecionada((s) => (s === r.id ? null : r.id));
    setArraste(null);
  };

  const moverSelecionada = (dq: number, dd: number) => {
    const r = reservas.find((x) => x.id === selecionada);
    if (r) mover(r.id, r.quarto + dq, r.inicio + dd);
  };

  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>, r: Reserva) => {
    const passos: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const passo = passos[e.key];
    if (!passo) return;
    e.preventDefault();
    setSelecionada(r.id);
    mover(r.id, r.quarto + passo[0], r.inicio + passo[1]);
  };

  const reiniciar = () => {
    setReservas(INICIAIS);
    setSelecionada(null);
    setAviso(null);
  };

  // Pequeno salto na reserva que acabou de mudar de lugar (sem ele com movimento reduzido).
  useEffect(() => {
    if (!aviso?.movida || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    grade.current
      ?.querySelector<HTMLElement>(`[data-id="${aviso.movida}"]`)
      ?.animate([{ transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 400, easing: "cubic-bezier(.22, 1, .36, 1)" });
  }, [aviso]);

  const sel = reservas.find((r) => r.id === selecionada);
  const fantasma = arraste?.moveu ? reservas.find((r) => r.id === arraste.id) : undefined;
  const fantasmaConflita = fantasma && conflitaCom(reservas, { ...fantasma, quarto: arraste!.quarto, inicio: arraste!.inicio });
  // Reserva que já ocupa o lugar: durante o arraste, ou a do último aviso de conflito.
  const ocupante = fantasma ? fantasmaConflita?.id : aviso?.conflito;

  return (
    <section ref={ref} id="demonstracao" className="viaserra-demo" aria-labelledby="viaserra-demo-titulo">
      <div className="viaserra-wrap viaserra-demo-grid">
        <div className="viaserra-demo-texto">
          <h2 id="viaserra-demo-titulo">Tente prometer o mesmo quarto duas vezes.</h2>
          <p>
            Arraste uma reserva para outro dia ou quarto. Ponha a família Lima em cima da família Costa e veja o que o
            ViaSerra faz.
          </p>
          <p className="viaserra-demo-dica viaserra-demo-teclado">
            Pelo teclado: escolha uma reserva com Tab e mova com as setas.
          </p>
          <p className="viaserra-demo-dica viaserra-demo-toque">
            No celular: toque na reserva e arraste. Os botões abaixo do calendário também movem.
          </p>
        </div>

        <div className="viaserra-demo-app">
          <div className="viaserra-demo-barra">
            <strong>Reservas</strong>
            <span>Dados de exemplo</span>
          </div>
          <div
            ref={grade}
            className="viaserra-demo-cal"
            role="group"
            aria-label="Calendário de exemplo: 4 quartos, de sexta a quinta"
            style={{ ["--dias" as string]: DIAS.length, ["--quartos" as string]: QUARTOS.length }}
          >
            <span className="viaserra-demo-canto" aria-hidden="true" />
            {DIAS.map((d) => (
              <span key={d} className="viaserra-demo-dia" aria-hidden="true">{d}</span>
            ))}
            {QUARTOS.map((q, i) => (
              <span key={q} className="viaserra-demo-quarto" style={{ gridRow: i + 2 }} aria-hidden="true">{q}</span>
            ))}
            <div className="viaserra-demo-corpo" data-corpo>
              {QUARTOS.map((q, qi) =>
                DIAS.map((d, di) => (
                  <span key={`${q}-${d}`} className="viaserra-demo-celula" style={{ gridRow: qi + 1, gridColumn: di + 1 }} />
                )),
              )}
              {fantasma && arraste && (
                <span
                  className="viaserra-demo-fantasma"
                  data-conflito={Boolean(fantasmaConflita)}
                  style={{ gridRow: arraste.quarto + 1, gridColumn: `${arraste.inicio + 1} / span ${fantasma.noites}` }}
                  aria-hidden="true"
                />
              )}
              {reservas.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="viaserra-demo-reserva"
                  data-cor={r.cor}
                  data-selecionada={selecionada === r.id}
                  data-arrastando={arraste?.id === r.id && arraste.moveu}
                  data-ocupante={ocupante === r.id}
                  data-id={r.id}
                  aria-pressed={selecionada === r.id}
                  aria-label={`Família ${r.familia}, ${nomeQuarto(r.quarto)}, de ${periodo(r)}`}
                  style={{ gridRow: r.quarto + 1, gridColumn: `${r.inicio + 1} / span ${r.noites}` }}
                  onPointerDown={(e) => aoPressionar(e, r)}
                  onPointerMove={(e) => aoMover(e, r)}
                  onPointerUp={() => aoSoltar(r)}
                  onPointerCancel={() => setArraste(null)}
                  onKeyDown={(e) => aoTeclar(e, r)}
                  onClick={(e) => {
                    // Clique pelo teclado (Enter/Espaço) seleciona; o do ponteiro já foi tratado no pointerup.
                    if (e.detail === 0) setSelecionada((s) => (s === r.id ? null : r.id));
                  }}
                >
                  {r.familia}
                </button>
              ))}
            </div>
          </div>

          <div className="viaserra-demo-aviso" role="status" aria-live="polite">
            {!aviso && (
              <div data-tipo="dica">
                <ArrowRight size={18} aria-hidden="true" />
                <p>Comece pela família Lima: leve a reserva para o Q2, no sábado.</p>
              </div>
            )}
            {aviso && (
              <div data-tipo={aviso.tipo}>
                {aviso.tipo === "conflito" ? (
                  <ShieldCheck size={20} aria-hidden="true" />
                ) : (
                  <CircleCheck size={18} aria-hidden="true" />
                )}
                <p>
                  {aviso.titulo && <strong>{aviso.titulo} </strong>}
                  {aviso.texto}
                  {aviso.tipo === "conflito" && (
                    <a href={hrefTeste} onClick={onTeste}>
                      Isso na sua pousada: testar {VIASERRA_TESTE_DIAS} dias grátis
                    </a>
                  )}
                </p>
              </div>
            )}
          </div>

          <div className="viaserra-demo-controles" role="group" aria-label="Mover a reserva selecionada">
            <span>{sel ? `Família ${sel.familia}:` : "Escolha uma reserva para mover com os botões."}</span>
            <div>
              <button type="button" onClick={() => moverSelecionada(0, -1)} disabled={!sel} aria-label="Um dia antes">
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => moverSelecionada(0, 1)} disabled={!sel} aria-label="Um dia depois">
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => moverSelecionada(-1, 0)} disabled={!sel} aria-label="Quarto de cima">
                <ArrowUp size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => moverSelecionada(1, 0)} disabled={!sel} aria-label="Quarto de baixo">
                <ArrowDown size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={reiniciar} className="viaserra-demo-reiniciar" aria-label="Recomeçar a demonstração">
                <RotateCcw size={18} aria-hidden="true" /> <span aria-hidden="true">Recomeçar</span>
              </button>
            </div>
          </div>
        </div>

        <div className="viaserra-cta viaserra-demo-cta">
          <a href={hrefTeste} onClick={onTeste} className={`${CLASSE_BOTAO_PRIMARIO} gap-2`}>
            Testar {VIASERRA_TESTE_DIAS} dias grátis <ArrowRight size={18} aria-hidden="true" />
          </a>
          <p>Com as reservas da sua pousada, sem cartão.</p>
        </div>
      </div>
    </section>
  );
});
