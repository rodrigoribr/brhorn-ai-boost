// DEV-0068: a seção de demonstração da página do ViaSerra. O calendário mora em ViaSerraCalendario.
import { forwardRef } from "react";
import { ArrowRight } from "lucide-react";
import { CLASSE_BOTAO_PRIMARIO } from "@/components/diagnostico/BotaoDiagnostico";
import { VIASERRA_TESTE_DIAS } from "@/content/viaserraPreco";
import { ViaSerraCalendario } from "./ViaSerraCalendario";

export const ViaSerraDemo = forwardRef<HTMLElement, { hrefTeste: string; onTeste: () => void }>(function ViaSerraDemo(
  { hrefTeste, onTeste },
  ref,
) {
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

        <ViaSerraCalendario
          acaoNoBloqueio={
            <a href={hrefTeste} onClick={onTeste}>
              Isso na sua pousada: testar {VIASERRA_TESTE_DIAS} dias grátis
            </a>
          }
        />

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
