import { useEffect, useState, type RefObject } from "react";

const CABECALHO = 64;

/** Quantas "telas" já rolaram dentro da seção presa (0 a `total`), com um leve amortecimento. */
export const useRolagem = (secao: RefObject<HTMLElement>, palco: RefObject<HTMLElement>, total: number, ligada: boolean) => {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!ligada) return;
    let quadro = 0;
    let antes = 0;
    let atual = -1;
    const passo = (agora: number) => {
      // altura do palco (svh), e não innerHeight: no celular a barra do navegador some e mudaria a conta
      const tela = palco.current.clientHeight + CABECALHO;
      const alvo = Math.max(0, Math.min(total, (CABECALHO - secao.current.getBoundingClientRect().top) / tela));
      const dt = antes ? Math.min(64, agora - antes) : 16;
      antes = agora;
      atual = atual < 0 ? alvo : atual + (alvo - atual) * (1 - Math.exp(-dt / 110));
      if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
      setS(atual);
      quadro = atual === alvo ? 0 : requestAnimationFrame(passo);
    };
    const pedir = () => {
      if (quadro) return;
      antes = 0;
      quadro = requestAnimationFrame(passo);
    };
    pedir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    };
  }, [secao, palco, total, ligada]);
  return s;
};
