import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Check, Smartphone } from "lucide-react";
import {
  INSTALAR_APARELHOS,
  INSTALAR_INTRO,
  INSTALAR_PRONTO,
  INSTALAR_TITULO,
  aparelhoDoVisitante,
  type Aparelho,
} from "@/content/viaserraInstalar";

const ORDEM: Aparelho[] = ["android", "iphone"];

/** "**x**" vira <strong>x</strong>. Só isso: o texto vem do nosso conteúdo, nunca do visitante. */
function ComNegrito({ texto }: { texto: string }) {
  return (
    <>
      {texto
        .split("**")
        .map((parte, i) =>
          i % 2 ? (
            <strong key={i}>{parte}</strong>
          ) : (
            <Fragment key={i}>{parte}</Fragment>
          ),
        )}
    </>
  );
}

/** DEV-0075: passo a passo de instalação (âncora #instalar). Abre na aba do aparelho de quem visita. */
export function ViaSerraInstalar() {
  // No prerender não há navigator: sai a aba Android e as duas no HTML (a do iPhone com hidden).
  const [aba, setAba] = useState<Aparelho>("android");
  const abas = useRef<Record<Aparelho, HTMLButtonElement | null>>({
    android: null,
    iphone: null,
  });

  useEffect(() => {
    setAba(aparelhoDoVisitante(navigator.userAgent, navigator.maxTouchPoints));
  }, []);

  function teclado(e: KeyboardEvent<HTMLDivElement>) {
    const i = ORDEM.indexOf(aba);
    const prox =
      e.key === "ArrowRight"
        ? ORDEM[(i + 1) % ORDEM.length]
        : e.key === "ArrowLeft"
          ? ORDEM[(i - 1 + ORDEM.length) % ORDEM.length]
          : e.key === "Home"
            ? ORDEM[0]
            : e.key === "End"
              ? ORDEM[ORDEM.length - 1]
              : null;
    if (!prox) return;
    e.preventDefault();
    setAba(prox);
    abas.current[prox]?.focus();
  }

  return (
    <section
      id="instalar"
      className="viaserra-instalar"
      aria-labelledby="viaserra-instalar-titulo"
    >
      <div className="viaserra-wrap">
        {/* No computador: texto e abas à esquerda, os passos à direita (mesma grade do preço e das perguntas). */}
        <div className="viaserra-instalar-grade">
          <div className="viaserra-instalar-cab">
            <p className="viaserra-instalar-etiqueta">
              <Smartphone size={16} aria-hidden="true" /> Instalar no celular
            </p>
            <h2 id="viaserra-instalar-titulo">{INSTALAR_TITULO}</h2>
            {INSTALAR_INTRO.map((p) => (
              <p key={p} className="viaserra-instalar-intro">
                <ComNegrito texto={p} />
              </p>
            ))}

            <div
              role="tablist"
              aria-label="Escolha o seu celular"
              className="viaserra-instalar-abas"
              onKeyDown={teclado}
            >
              {ORDEM.map((id) => (
                <button
                  key={id}
                  ref={(el) => (abas.current[id] = el)}
                  type="button"
                  role="tab"
                  id={`instalar-aba-${id}`}
                  aria-selected={aba === id}
                  aria-controls={`instalar-painel-${id}`}
                  tabIndex={aba === id ? 0 : -1}
                  onClick={() => setAba(id)}
                >
                  {INSTALAR_APARELHOS[id].nome}{" "}
                  <small>{INSTALAR_APARELHOS[id].navegador}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="viaserra-instalar-paineis">
            {ORDEM.map((id) => {
              const { passos, dica } = INSTALAR_APARELHOS[id];
              return (
                <div
                  key={id}
                  role="tabpanel"
                  id={`instalar-painel-${id}`}
                  aria-labelledby={`instalar-aba-${id}`}
                  hidden={aba !== id}
                  className="viaserra-instalar-painel"
                >
                  <ol className="viaserra-instalar-passos">
                    {passos.map((p, i) => (
                      <li key={p.imagem}>
                        <img
                          src={p.imagem}
                          alt={p.alt}
                          width={540}
                          height={1048}
                          loading="lazy"
                          decoding="async"
                        />
                        <p>
                          <span aria-hidden="true">{i + 1}</span>
                          <span>
                            <ComNegrito texto={p.texto} />
                          </span>
                        </p>
                      </li>
                    ))}
                  </ol>
                  {dica && (
                    <p className="viaserra-instalar-dica">
                      <ComNegrito texto={dica} />
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="viaserra-instalar-pronto">
          <img
            src={INSTALAR_PRONTO.imagem}
            alt={INSTALAR_PRONTO.alt}
            width={540}
            height={1048}
            loading="lazy"
            decoding="async"
          />
          <div>
            <h3>{INSTALAR_PRONTO.titulo}</h3>
            <p>{INSTALAR_PRONTO.texto}</p>
            <ul>
              {INSTALAR_PRONTO.itens.map((item) => (
                <li key={item}>
                  <Check size={18} aria-hidden="true" />
                  <span>
                    <ComNegrito texto={item} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
