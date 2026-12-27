import { ArrowDown, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/home/SiteHeader";
import { AgentesDemo } from "@/components/produto/AgentesDemo";
import { CenaVideo } from "@/components/CenaVideo";
import Footer, { FechoCarta } from "@/components/Footer";
import { Cabeca, Secao } from "@/components/home/Titulos";
import { CLASSE_LINK_TEXTO } from "@/components/home/classes";
import { CLASSE_BOTAO_PRIMARIO } from "@/components/diagnostico/BotaoDiagnostico";
import { useContactIntent } from "@/hooks/use-contact-intent";
import { usePageTitle } from "@/hooks/use-page-title";
import { whatsappLink } from "@/lib/contato";
import "./agentes.css";

const MSG_WHATSAPP = "Olá! Vim pela página de configuração de agentes da brhorn e quero conversar sobre uma rotina que gostaria de automatizar.";

const ConfiguracaoAgentes = () => {
  const { trackWhatsapp } = useContactIntent();

  usePageTitle("Agente de IA para a rotina da sua empresa · brhorn");

  return (
    <div className="agentes-page min-h-screen bg-t-paper font-sans text-t-ink">
      <a
        href="#conteudo-agentes"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:bg-t-paper focus:px-4 focus:py-3 focus:text-t-ink"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader mensagemWhatsapp={MSG_WHATSAPP} />
      <main id="conteudo-agentes" tabIndex={-1}>
        <section className="agentes-hero py-8 lg:py-16" aria-labelledby="agentes-titulo">
          <div className="agentes-container agentes-hero-grid grid gap-6">
            <div className="agentes-hero-copy">
              <p className="mb-3 font-mono text-sm text-t-accent">Agente de IA</p>
              <h1 id="agentes-titulo" className="max-w-[16ch] text-[length:var(--text-display-hero)] leading-[1.04]">
                IA dentro do aplicativo, <span className="text-t-accent">onde ela ajuda.</span>
              </h1>
              <p className="mt-4 max-w-[37ch] text-lg text-t-muted">
                O agente de IA lê o e-mail, o PDF e a mensagem que chegam cada um de um jeito, e entrega os dados conferidos ao aplicativo da sua empresa.
              </p>
            </div>
            <figure className="agentes-hero-foto">
              <CenaVideo
                src="/projetos/agentes/agente-confere.mp4"
                poster="/projetos/agentes/agente-confere-poster.webp"
                descricao="Animação: e-mails chegam, o agente confere quantidade, valor e prazo de cada um. Os completos vão para Pronto; a cotação sem prazo vai para Para você revisar."
              />
            </figure>
            <div className="agentes-hero-acoes flex flex-wrap items-center gap-x-6 gap-y-1">
              <a
                href={whatsappLink(MSG_WHATSAPP)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsapp("agentes_hero_whatsapp")}
                className={`${CLASSE_BOTAO_PRIMARIO} gap-2 px-3 sm:px-6`}
              >
                Conversar sobre minha rotina <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a href="#delegar" className={`${CLASSE_LINK_TEXTO} min-h-11`}>
                Experimentar <ArrowDown size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <AgentesDemo />

        <Secao id="como-funciona" className="agentes-secao">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <Cabeca
              id="como-funciona"
              titulo="A IA entra só onde faz falta."
              texto="Você conta como o trabalho acontece hoje. A brhorn separa o que uma regra simples resolve do que precisa de leitura, e o agente cuida só dessa parte."
            />
            <p id="seguranca" className="max-w-[42ch] text-t-muted">
              O agente recebe só os acessos necessários. Você decide quais ações precisam de aprovação.
            </p>
          </div>
        </Secao>
      </main>
      <Footer mensagemWhatsapp={MSG_WHATSAPP}>
        <FechoCarta
          titulo="O que chega bagunçado na sua empresa?"
          texto="Conte de onde vem e em qual sistema precisa entrar."
          mensagemWhatsapp={MSG_WHATSAPP}
          onWhatsappClick={() => trackWhatsapp("agentes_final_whatsapp")}
        />
      </Footer>
    </div>
  );
};

export default ConfiguracaoAgentes;
