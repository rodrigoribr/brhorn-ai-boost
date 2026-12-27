import { useEffect, useState, type RefObject } from "react";

/** Vira verdadeiro na primeira vez que o elemento aparece na tela. */
export const useVisto = (alvo: RefObject<Element>) => {
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([v]) => v.isIntersecting && setVisto(true), { threshold: 0.35 });
    obs.observe(alvo.current);
    return () => obs.disconnect();
  }, [alvo]);
  return visto;
};

/**
 * Conta de 0 até `total`, um passo a cada `ms`, enquanto `ligada`. Mudar a `chave` recomeça do zero.
 * Com movimento reduzido vai direto ao último passo.
 */
export const useSequencia = (total: number, ms: number, ligada = true, chave: unknown = 0) => {
  const [estado, setEstado] = useState({ chave, passo: 0 });
  const passo = estado.chave === chave ? estado.passo : 0;
  useEffect(() => {
    if (!ligada || passo >= total) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const espera = window.setTimeout(() => setEstado({ chave, passo: parado ? total : passo + 1 }), parado ? 0 : ms);
    return () => window.clearTimeout(espera);
  }, [ligada, passo, total, ms, chave]);
  return passo;
};
