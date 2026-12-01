import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, BadgeCheck, Check, MountainSnow, Plus } from "lucide-react";
import { SiteHeader } from "@/components/home/SiteHeader";
import { ViaSerraDemo } from "@/components/produto/ViaSerraDemo";
import { ViaSerraInstalar } from "@/components/produto/ViaSerraInstalar";
import Footer from "@/components/Footer";
import { useAvisoAberto } from "@/components/AvisoCookies";
import { CLASSE_LINK_TEXTO } from "@/components/home/classes";
import { CLASSE_BOTAO_PRIMARIO } from "@/components/diagnostico/BotaoDiagnostico";
import { VIASERRA_DEPOIMENTO, VIASERRA_MOMENTOS, VIASERRA_PERGUNTAS, VIASERRA_PROVA } from "@/content/viaserraConteudo";
import {
  VIASERRA_CONDICOES,
  VIASERRA_NOTA_CTA,
  VIASERRA_NOTA_PRECO,
  VIASERRA_PLANOS,
  VIASERRA_PRECO_TITULO,
  VIASERRA_TESTE_DIAS,
} from "@/content/viaserraPreco";
import { useContactIntent } from "@/hooks/use-contact-intent";
import { usePageTitle } from "@/hooks/use-page-title";
import { whatsappLink } from "@/lib/contato";
import { type BotaoTeste, linkTesteViaSerra, origemDaChegada } from "@/lib/viaserraTeste";
import { VideoTopo } from "./ViaSerraVideoTopo";
import "./viaserra.css";

const MSG_WHATSAPP = "Olá! Vi o ViaSerra no site da brhorn e quero conversar sobre a gestão da minha pousada.";

/** Links do teste por botão, com a origem da chegada. No prerender (sem window) saem com a origem padrão. */
function useLinksTeste() {
  const { search } = useLocation();
  const [chegada, setChegada] = useState<Record<string, string>>({});
  useEffect(() => setChegada(origemDaChegada(search)), [search]);
  return (botao: BotaoTeste) => linkTesteViaSerra(botao, chegada);
}

/** DEV-0066: barra "Testar grátis" no celular, entre o botão do topo e o fecho. */
function BarraTeste({ href, onClick, alvos }: { href: string; onClick: () => void; alvos: React.RefObject<HTMLElement>[] }) {
  const avisoAberto = useAvisoAberto();
  const [visiveis, setVisiveis] = useState<Record<number, boolean>>({ 0: true });

  useEffect(() => {
    const obs = alvos.map((alvo, i) => {
      if (!alvo.current) return null;
      const o = new IntersectionObserver(([e]) => setVisiveis((v) => ({ ...v, [i]: e.isIntersecting })));
      o.observe(alvo.current);
      return o;
    });
    return () => obs.forEach((o) => o?.disconnect());
  }, [alvos]);

  // Some com o aviso de cookies aberto (fica no mesmo lugar) e com o botão do topo ou o fecho na tela.
  const mostrar = !avisoAberto && !Object.values(visiveis).some(Boolean);
  return (
    <div className="viaserra-barra" data-visivel={mostrar} aria-hidden={!mostrar}>
      <span>{VIASERRA_TESTE_DIAS} dias grátis, sem cartão</span>
      <a href={href} onClick={onClick} tabIndex={mostrar ? 0 : -1} className={CLASSE_BOTAO_PRIMARIO}>
        Testar grátis
      </a>
    </div>
  );
}

const ViaSerraPage = () => {
  const { trackWhatsapp, trackTesteViaSerra } = useContactIntent();
  const linkTeste = useLinksTeste();
  const ctaTopo = useRef<HTMLDivElement>(null);
  const fecho = useRef<HTMLElement>(null);
  const demo = useRef<HTMLElement>(null);
  const ctaPreco = useRef<HTMLDivElement>(null);
  // A barra some quando outro "Testar" está na tela (topo, preço, fecho) e na demonstração, onde cobriria os controles.
  const [alvosBarra] = useState(() => [ctaTopo, demo, ctaPreco, fecho]);
  usePageTitle("Sistema para pousada com reservas no celular · ViaSerra");

  return (
    <div className="viaserra-page min-h-screen bg-t-paper font-sans text-t-ink">
      <a
        href="#conteudo-viaserra"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:bg-t-paper focus:px-4 focus:py-3 focus:text-t-ink"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader
        acao={
          <a
            href={linkTeste("cabecalho")}
            onClick={() => trackTesteViaSerra("viaserra_cabecalho")}
            className={`${CLASSE_BOTAO_PRIMARIO} viaserra-topo-cta hidden md:inline-flex`}
          >
            Testar grátis
          </a>
        }
      />
      <main id="conteudo-viaserra" tabIndex={-1}>
        <section className="viaserra-hero" aria-labelledby="viaserra-title">
          <div className="viaserra-wrap viaserra-hero-grid">
            <div className="viaserra-hero-copy">
              <p className="viaserra-wordmark">
                <span aria-hidden="true"><MountainSnow size={18} /></span>
                ViaSerra
              </p>
              <h1 id="viaserra-title">
                O mesmo quarto prometido para duas famílias? <span>Não com o ViaSerra.</span>
              </h1>
              <p>
                O sistema para pousada que junta a reserva do caderno, da planilha e do WhatsApp num calendário só, no
                celular de quem atende. E o mesmo quarto não aceita duas reservas nas mesmas datas.
              </p>
            </div>
            <VideoTopo />
            <div className="viaserra-hero-actions" ref={ctaTopo}>
              <div className="viaserra-cta">
                <a
                  href={linkTeste("hero")}
                  onClick={() => trackTesteViaSerra("viaserra_hero")}
                  className={`${CLASSE_BOTAO_PRIMARIO} gap-2`}
                >
                  Testar {VIASERRA_TESTE_DIAS} dias grátis <ArrowRight size={18} aria-hidden="true" />
                </a>
                <p>{VIASERRA_NOTA_CTA}</p>
              </div>
              <p className="viaserra-prova-curta">
                <BadgeCheck size={18} aria-hidden="true" />
                {VIASERRA_PROVA}
              </p>
            </div>
            <div className="viaserra-hero-extra">
              <a
                href={whatsappLink(MSG_WHATSAPP)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsapp("viaserra_hero_whatsapp")}
                className={`${CLASSE_LINK_TEXTO} min-h-11`}
              >
                Conversar no WhatsApp
              </a>
            </div>
          </div>
        </section>

        <ViaSerraDemo ref={demo} hrefTeste={linkTeste("demo")} onTeste={() => trackTesteViaSerra("viaserra_demo")} />

        <section id="funcoes" className="viaserra-funcoes" aria-labelledby="viaserra-funcoes-titulo">
          <div className="viaserra-wrap">
            <h2 id="viaserra-funcoes-titulo">Do primeiro “tem quarto?” ao check-out.</h2>
            <p className="viaserra-funcoes-lead">Tudo o que o ViaSerra já faz hoje, na ordem em que o dia da pousada acontece.</p>
            <ol className="viaserra-momentos">
              {VIASERRA_MOMENTOS.map(({ id, etapa, titulo, itens }, i) => (
                <li key={id} className="viaserra-momento" aria-labelledby={`viaserra-momento-${id}`}>
                  <p className="viaserra-momento-etapa">
                    <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span> {etapa}
                  </p>
                  <h3 id={`viaserra-momento-${id}`}>{titulo}</h3>
                  <ul>
                    {itens.map((item) => (
                      <li key={item.titulo}>
                        <Check size={18} aria-hidden="true" />
                        <div>
                          <strong>{item.titulo}</strong>
                          <p>{item.texto}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
            {/* Lugar do depoimento: só aparece com autorização por escrito (ver viaserraConteudo.ts). */}
            {VIASERRA_DEPOIMENTO && (
              <figure className="viaserra-prova">
                <blockquote>{VIASERRA_DEPOIMENTO.texto}</blockquote>
                <figcaption>
                  {VIASERRA_DEPOIMENTO.autor}
                  {VIASERRA_DEPOIMENTO.pousada && `, ${VIASERRA_DEPOIMENTO.pousada}`}
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        <section id="preco" className="viaserra-preco" aria-labelledby="viaserra-preco-titulo">
          <div className="viaserra-wrap viaserra-preco-grid">
            <div>
              <h2 id="viaserra-preco-titulo">{VIASERRA_PRECO_TITULO}</h2>
              <ul className="viaserra-condicoes">
                {VIASERRA_CONDICOES.map((c) => (
                  <li key={c}><Check size={18} aria-hidden="true" />{c}</li>
                ))}
              </ul>
            </div>
            <div className="viaserra-preco-escolha">
              <ul className="viaserra-planos">
                {VIASERRA_PLANOS.map((p) => (
                  <li key={p.nome} data-destaque={Boolean(p.destaque)}>
                    <span>
                      {p.nome}
                      {p.destaque && <em>{p.destaque}</em>}
                    </span>
                    <p><strong>{p.valor}</strong> {p.periodo}</p>
                    <small>{p.nota}</small>
                  </li>
                ))}
              </ul>
              <div ref={ctaPreco} className="viaserra-cta viaserra-preco-cta">
                <a
                  href={linkTeste("preco")}
                  onClick={() => trackTesteViaSerra("viaserra_preco")}
                  className={`${CLASSE_BOTAO_PRIMARIO} gap-2`}
                >
                  Testar {VIASERRA_TESTE_DIAS} dias grátis <ArrowRight size={18} aria-hidden="true" />
                </a>
                <p>{VIASERRA_NOTA_PRECO}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="perguntas" className="viaserra-faq" aria-labelledby="viaserra-faq-titulo">
          <div className="viaserra-wrap viaserra-faq-grid">
            <h2 id="viaserra-faq-titulo">Perguntas frequentes</h2>
            <div>
              {VIASERRA_PERGUNTAS.map(({ id, pergunta, resposta }) => (
                <details key={id} id={id} name="viaserra-faq">
                  <summary>
                    {pergunta}
                    <Plus size={20} aria-hidden="true" />
                  </summary>
                  <p>{resposta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <ViaSerraInstalar />

        {/* Fecho próprio do ViaSerra, no verde do produto, retomando a promessa do topo. */}
        <section ref={fecho} id="contato" className="viaserra-fecho" aria-labelledby="viaserra-fecho-titulo">
          <div className="viaserra-wrap viaserra-fecho-grid">
            <div>
              <h2 id="viaserra-fecho-titulo">A partir da próxima reserva, nenhum quarto prometido duas vezes.</h2>
              <p>
                {VIASERRA_TESTE_DIAS} dias grátis, sem cartão, com as reservas da sua pousada. No fim do teste, nada é
                apagado.
              </p>
            </div>
            <div className="viaserra-fecho-acoes">
              <a href={linkTeste("final")} onClick={() => trackTesteViaSerra("viaserra_final")} className={`${CLASSE_BOTAO_PRIMARIO} gap-2`}>
                Testar {VIASERRA_TESTE_DIAS} dias grátis <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a
                href={whatsappLink(MSG_WHATSAPP)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsapp("viaserra_final_whatsapp")}
              >
                Prefere conversar antes? Chame no WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BarraTeste href={linkTeste("barra")} onClick={() => trackTesteViaSerra("viaserra_barra")} alvos={alvosBarra} />
    </div>
  );
};

export default ViaSerraPage;
