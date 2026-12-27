// Abertura da home: "A peça que falta". Os sistemas que a empresa já tem e o aplicativo que liga um ao outro.
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { BotaoDiagnostico, CHAT_ATIVO, CLASSE_BOTAO_PRIMARIO, ConteudoBotao } from "@/components/diagnostico/BotaoDiagnostico";
import { CONTATO_ROTINA_WHATSAPP } from "@/lib/contato";
import { cn } from "@/lib/utils";
import { CenaPeca } from "./CenaPeca";
import type { Controle, Situacao } from "./Cena3D";
import { Operar } from "./Operar";
import { useRolagem } from "./useRolagem";

const Cena3D = lazy(() => import("./Cena3D"));
const temWebGL = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

const ABERTURA = {
  titulo: ["A peça que falta entre", "os sistemas da sua empresa."],
  texto: "Aplicativos sob medida que ligam o ERP, a planilha e o WhatsApp que você já usa. Com IA, quando a rotina pede.",
};
const MOMENTOS = [
  { de: 0.6, titulo: "Hoje, a ponte é a Carla.", texto: "Ela lê o pedido no WhatsApp, abre o ERP e digita tudo de novo. No fim do dia, repete na planilha." },
  { de: 1.45, titulo: "Primeiro, a brhorn vê a rotina de perto.", texto: "É acompanhando a Carla que aparece o que vale automatizar e o que o seu ERP deixa ligar." },
  { de: 2.35, titulo: "Depois, desenvolve o aplicativo que falta.", texto: "O ERP continua igual e o WhatsApp também. Só acaba a digitação repetida." },
  { de: 2.98, titulo: "O pedido entra uma vez só.", texto: "O aplicativo confere e grava onde precisa. Quando algo não bate, ele para e pergunta para a Carla." },
];
// em 3D o final é da pessoa, não da rolagem: a seção solta logo depois do encaixe
const TOTAL_3D = 3.6;
const TOTAL_PLANO = 4.2;
const PEDE_CENA = "(min-height: 32rem) and (prefers-reduced-motion: no-preference)";
const LARGA = "(min-width: 64rem)";

const useMedia = (consulta: string) => {
  const [vale, setVale] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const m = window.matchMedia(consulta);
    const trocar = () => setVale(m.matches);
    m.addEventListener("change", trocar);
    return () => m.removeEventListener("change", trocar);
  }, [consulta]);
  return vale;
};

const Botao = () => (
  <BotaoDiagnostico origem="hero" className={cn(CLASSE_BOTAO_PRIMARIO, "mt-5 lg:mt-7")} mensagemWhatsapp={CONTATO_ROTINA_WHATSAPP.mensagem}>
    <ConteudoBotao>{CHAT_ATIVO ? "Conversar pelo chat" : CONTATO_ROTINA_WHATSAPP.rotulo}</ConteudoBotao>
  </BotaoDiagnostico>
);

const Titulo = () => (
  <>
    <h1 id="hero-titulo" className="font-display text-[clamp(2.1rem,3vw+1rem,3.75rem)] font-normal leading-[1.05] tracking-[var(--tracking-display)] text-t-ink">
      {ABERTURA.titulo[0]} <span className="text-t-accent">{ABERTURA.titulo[1]}</span>
    </h1>
    <p className="lead mt-3 text-t-muted lg:mt-5">{ABERTURA.texto}</p>
    <Botao />
  </>
);

const H2 = "font-display text-[length:var(--text-section)] font-normal leading-[1.08] tracking-[var(--tracking-display)] text-t-ink";

const GRADE = {
  backgroundImage: "linear-gradient(rgba(22,26,58,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(22,26,58,.045) 1px,transparent 1px)",
  backgroundSize: "40px 40px",
};

export const PecaQueFaltava = () => {
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const cena = useMedia(PEDE_CENA);
  const larga = useMedia(LARGA);
  const [em3D] = useState(temWebGL);
  const total = em3D ? TOTAL_3D : TOTAL_PLANO;
  const [situacao, setSituacao] = useState<Situacao | null>(null);
  const controle = useRef<Controle | null>(null);
  const s = useRolagem(secao, palco, total, cena);

  if (!cena) {
    return (
      <section aria-labelledby="hero-titulo" className="bg-t-paper" style={GRADE}>
        <div className="mx-auto grid max-w-[var(--container)] items-center gap-8 px-[var(--gutter)] py-10 lg:grid-cols-[2fr_3fr]">
          <div><Titulo /></div>
          <CenaPeca s={5} grande={!larga} />
          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-2">
            {MOMENTOS.map((m) => (
              <div key={m.titulo}>
                <h2 className="font-display text-[length:var(--text-title)] font-normal text-t-ink">{m.titulo}</h2>
                <p className="mt-2 text-t-muted">{m.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const agora = MOMENTOS.reduce((n, m, i) => (s >= m.de ? i + 1 : n), 0);
  const momento = (i: number, conteudo: ReactNode) => (
    <div key={i} className={cn(
      "col-start-1 row-start-1 transition-[opacity,transform,visibility] duration-300",
      agora === i ? "opacity-100" : cn("invisible opacity-0", agora > i ? "-translate-y-3" : "translate-y-3"),
    )}>
      {conteudo}
    </div>
  );

  return (
    <section ref={secao} aria-labelledby="hero-titulo" className="relative bg-t-paper" style={{ height: `calc(${(total + 1) * 100}svh - 64px)` }}>
      <div ref={palco} className="sticky top-16 h-[calc(100svh-64px)] overflow-hidden bg-t-paper" style={GRADE}>
        <div className="mx-auto flex h-full max-w-[var(--container)] flex-col gap-2 px-[var(--gutter)] pb-3 pt-6 lg:flex-row lg:items-center lg:gap-6 lg:py-6">
          <div className="grid shrink-0 lg:w-[36%] lg:items-center">
            {momento(0, <Titulo />)}
            {MOMENTOS.map((m, i) => momento(i + 1, (
              <>
                <h2 className={H2}>{m.titulo}</h2>
                <p className="lead mt-3 text-pretty text-t-muted lg:mt-5">{i === MOMENTOS.length - 1 && em3D ? "Escolha o que chega e veja aonde vai." : m.texto}</p>
                {i === MOMENTOS.length - 1 && em3D && <Operar situacao={situacao} controle={controle} />}
                {i === MOMENTOS.length - 1 && <Botao />}
              </>
            )))}
          </div>
          <div className="-mx-[var(--gutter)] min-h-0 min-w-0 flex-1 lg:-ml-10 lg:h-full">
            {em3D ? <Suspense><Cena3D s={s} perto={!larga} aoMudar={setSituacao} controle={controle} /></Suspense> : <CenaPeca s={s} grande={!larga} />}
          </div>
          <p className="font-mono text-xs text-t-muted lg:absolute lg:bottom-4">Exemplo ilustrativo</p>
        </div>
      </div>
    </section>
  );
};
