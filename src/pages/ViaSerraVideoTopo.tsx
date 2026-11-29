// DEV-0068: trecho do Reel de 24/11 no topo da /viaserra (10,5 s a 26,5 s do v7, corte 4:5, sem som).
// O poster (16 KB) é o que pinta primeiro; o vídeo só entra depois do load da página, para não
// disputar o LCP. Com prefers-reduced-motion, fica o poster e o visitante dá o play se quiser.
// Botão de pausa sempre visível: vídeo que se move sozinho por mais de 5 s precisa dele (WCAG 2.2.2).

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const BASE = "/projetos/viaserra/viaserra-reel";

export function VideoTopo() {
  const video = useRef<HTMLVideoElement>(null);
  const [carregar, setCarregar] = useState(false);
  const [tocando, setTocando] = useState(false);

  useEffect(() => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzir) return;
    const iniciar = () => setCarregar(true);
    if (document.readyState === "complete") {
      const t = window.setTimeout(iniciar, 300);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", iniciar, { once: true });
    return () => window.removeEventListener("load", iniciar);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!carregar || !v) return;
    v.load();
    v.play().then(() => setTocando(true), () => setTocando(false));
  }, [carregar]);

  const alternar = () => {
    const v = video.current;
    if (!v) return;
    if (!carregar) {
      setCarregar(true);
      return;
    }
    if (v.paused) v.play().then(() => setTocando(true), () => setTocando(false));
    else {
      v.pause();
      setTocando(false);
    }
  };

  return (
    <figure className="viaserra-hero-video">
      <video
        ref={video}
        poster={`${BASE}-poster.webp`}
        width={540}
        height={676}
        muted
        loop
        playsInline
        preload="none"
        aria-label="Trecho do vídeo do ViaSerra: o calendário recusa a segunda reserva no mesmo quarto, a reserva é arrastada para outro dia e o painel mostra ocupação, chegadas e receita."
      >
        {carregar && (
          <>
            <source src={`${BASE}.webm`} type="video/webm" />
            <source src={`${BASE}.mp4`} type="video/mp4" />
          </>
        )}
      </video>
      <button type="button" onClick={alternar} aria-label={tocando ? "Pausar o vídeo" : "Tocar o vídeo"}>
        {tocando ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </figure>
  );
}
