// Desenho técnico: quatro sistemas que a empresa já usa, um vão no meio e a peça
// feita na medida dele. Tudo depende de `s` (telas de rolagem), então rolar para cima desfaz.
import type { ReactNode } from "react";

const K = { papel: "#fffdf8", tinta: "#161a3a", mudo: "#4f5368", linha: "#b9b4a5", azul: "#1a5fd6", claro: "#dfe9fb", ok: "#14804f", alerta: "#c25a0a" };
const CORPO = "'IBM Plex Sans', sans-serif";
const MONO = "'IBM Plex Mono', monospace";

const t = (s: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (s - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const mix = (a: number, b: number, x: number) => a + (b - a) * x;

// Cada bloco tem um encaixe diferente; a peça tem o contorno exato dos quatro.
const BLOCOS = {
  erp: "M150 90 H596 V200 H430 V262 L386 246 V326 L430 310 V376 H150 Z",
  planilha: "M150 384 H430 V440 A36 36 0 0 0 430 512 V560 H596 V670 H150 Z",
  whatsapp: "M604 90 H1050 V376 H770 V324 L816 286 L770 248 V200 H604 Z",
  email: "M770 384 H1050 V670 H604 V560 H770 V502 H810 V450 H770 Z",
};
const PECA =
  "M430 200 H770 V248 L816 286 L770 324 V450 H810 V502 H770 V560 H430 V512 A36 36 0 0 1 430 440 V310 L386 326 V246 L430 262 Z";

// posição solta de cada bloco no começo: [dx, dy, giro], e o centro do giro
const SOLTO = {
  erp: [-46, -30, -7, 290, 230],
  planilha: [-20, 44, 6, 290, 530],
  whatsapp: [40, -34, 8, 910, 230],
  email: [30, 40, -6, 910, 530],
} as const;

let trilha: { x: number; y: number }[];
const pontoDaPeca = (p: number) => {
  if (!trilha) {
    const caminho = document.createElementNS("http://www.w3.org/2000/svg", "path");
    caminho.setAttribute("d", PECA);
    const total = caminho.getTotalLength();
    trilha = Array.from({ length: 201 }, (_, i) => caminho.getPointAtLength((total * i) / 200));
  }
  return trilha[Math.round(p * 200)];
};

const Icone = ({ nome, x, y, cor }: { nome: keyof typeof BLOCOS; x: number; y: number; cor: string }) => (
  <g transform={`translate(${x} ${y}) scale(1.5)`} fill="none" stroke={cor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {nome === "erp" && <path d="M3.5 6 C3.5 3 20.5 3 20.5 6 V18 C20.5 21 3.5 21 3.5 18 Z M3.5 6 C3.5 9 20.5 9 20.5 6 M3.5 12 C3.5 15 20.5 15 20.5 12" />}
    {nome === "planilha" && <path d="M3.5 4 H20.5 V20 H3.5 Z M3.5 9.5 H20.5 M3.5 14.8 H20.5 M9.5 4 V20" />}
    {nome === "whatsapp" && <path d="M4 20 L5.4 15.6 A8.2 8.2 0 1 1 8.6 18.8 Z M9 9.5 C9 12.5 11.5 15 14.5 15" />}
    {nome === "email" && <path d="M3 6 H21 V18 H3 Z M3 6 L12 13 L21 6" />}
  </g>
);

const Bloco = ({ nome, rotulo, x, y, solto, aceso, grande, children }: {
  nome: keyof typeof BLOCOS; rotulo: string; x: number; y: number; solto: number; aceso: number; grande: boolean; children: ReactNode;
}) => {
  const [dx, dy, giro, cx, cy] = SOLTO[nome];
  return (
    <g transform={`translate(${dx * solto} ${dy * solto}) rotate(${giro * solto} ${cx} ${cy})`}>
      <path d={BLOCOS[nome]} fill={K.papel} stroke={K.tinta} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={BLOCOS[nome]} fill={K.claro} stroke={K.azul} strokeWidth="4" strokeLinejoin="round" opacity={aceso} />
      <Icone nome={nome} x={x} y={y} cor={K.tinta} />
      <text x={x + 48} y={y + (grande ? 32 : 28)} fontFamily={CORPO} fontWeight="600" fontSize={grande ? 40 : 28} fill={K.tinta}>{rotulo}</text>
      {children}
    </g>
  );
};

const Linha = ({ x, y, w, cor = K.linha, op = 1 }: { x: number; y: number; w: number; cor?: string; op?: number }) => (
  <rect x={x} y={y} width={w} height="9" rx="4.5" fill={cor} opacity={op} />
);

const Visto = ({ x, y, p }: { x: number; y: number; p: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={p}>
    <circle r="15" fill={K.ok} />
    <path d="M-7 0 L-2 5 L7 -5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Papel do pedido que passa de um lado para o outro. */
const Papel = ({ de, ate, p, cor = K.azul }: { de: [number, number]; ate: [number, number]; p: number; cor?: string }) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <g transform={`translate(${mix(de[0], ate[0], p)} ${mix(de[1], ate[1], p) - 26 * Math.sin(p * Math.PI)})`} opacity={Math.min(1, p * 8, (1 - p) * 8)}>
      <rect x="-26" y="-33" width="52" height="66" rx="7" fill="#fff" stroke={cor} strokeWidth="3.5" />
      <path d="M-14 -14 H14 M-14 0 H14 M-14 14 H4" stroke={cor} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
};

export const CenaPeca = ({ s, grande = false }: { s: number; grande?: boolean }) => {
  const solto = 1 - t(s, 0.15, 0.85);
  const vao = t(s, 0.7, 0.95) * (1 - t(s, 2.0, 2.2));
  const preso = t(s, 0.85, 1.15) * (1 - t(s, 1.4, 1.55)); // o pedido para na beira do vão
  const traco = t(s, 1.45, 2.15);
  const cotas = t(s, 1.75, 2.1) * (1 - t(s, 2.22, 2.35));
  const cheia = t(s, 2.35, 2.47);
  const desce = 1 - t(s, 2.4, 2.85);
  const encaixou = t(s, 2.8, 2.9) * (1 - t(s, 2.95, 3.2));

  const chega = t(s, 3.1, 3.35);
  const confere = [3.4, 3.47, 3.54].map((a) => t(s, a, a + 0.08));
  const grava = t(s, 3.65, 3.85);
  const segue = t(s, 3.85, 4.05);
  const aviso = (a: number, b: number) => t(s, a, a + 0.06) * (1 - t(s, b, b + 0.2));
  const ponta = traco > 0 && traco < 1 ? pontoDaPeca(traco) : null;
  const f = grande ? 32 : 21;

  return (
    <svg viewBox="70 20 1060 720" className="h-full w-full" role="img"
      aria-label="Desenho: ERP, planilha, WhatsApp e e-mail com um vão no meio. Uma peça feita na medida do vão encaixa entre eles, e um pedido passa do WhatsApp para o ERP, a planilha e o e-mail.">
      <g aria-hidden="true" transform={`translate(600 380) scale(${1 + 0.13 * (1 - solto)}) translate(-600 -380)`}>
        <path d={PECA} fill="rgba(26,95,214,.05)" stroke={K.azul} strokeWidth="2.5" strokeDasharray="4 12" strokeLinecap="round" opacity={vao * (1 - traco)} />

        <Bloco nome="erp" rotulo="ERP" x={178} y={116} solto={solto} aceso={Math.max(encaixou, aviso(3.8, 4))} grande={grande}>
          <Linha x={180} y={206} w={150} />
          <Linha x={180} y={236} w={110} />
          <g opacity={t(s, 3.82, 3.9)}>
            <rect x="172" y="268" width="196" height="62" rx="10" fill="#fff" stroke={K.ok} strokeWidth="2.5" />
            <text x="186" y={grande ? 310 : 306} fontFamily={MONO} fontSize={grande ? 30 : 19} fill={K.ok}>{grande ? "gravado" : "pedido gravado"}</text>
          </g>
        </Bloco>

        <Bloco nome="planilha" rotulo="Planilha" x={178} y={608} solto={solto} aceso={Math.max(encaixou, aviso(4, 4.15))} grande={grande}>
          <path d="M180 416 H372 V576 H180 Z M180 456 H372 M180 496 H372 M180 536 H372 M244 416 V576 M308 416 V576" fill="none" stroke={K.linha} strokeWidth="2.5" />
          <rect x="182" y="538" width="188" height="36" fill={K.ok} opacity={0.75 * t(s, 4, 4.08)} />
        </Bloco>

        <Bloco nome="whatsapp" rotulo="WhatsApp" x={796} y={116} solto={solto} aceso={Math.max(encaixou, aviso(3.05, 3.2))} grande={grande}>
          <rect x="846" y="196" width="178" height="72" rx="14" fill="#e3f4ea" stroke={K.ok} strokeWidth="2" />
          <text x="862" y={grande ? 243 : 239} fontFamily={CORPO} fontSize={f} fill={K.tinta}>{grande ? "12 caixas" : "Quero 12 caixas"}</text>
          <Linha x={890} y={296} w={134} />
          <Linha x={930} y={322} w={94} />
        </Bloco>

        <Bloco nome="email" rotulo="E-mail" x={796} y={608} solto={solto} aceso={Math.max(encaixou, aviso(4, 4.15))} grande={grande}>
          <Linha x={846} y={422} w={170} />
          <Linha x={846} y={452} w={120} />
          <g opacity={t(s, 4, 4.08)}>
            <rect x="836" y="492" width="190" height="62" rx="10" fill="#fff" stroke={K.ok} strokeWidth="2.5" />
            <text x="850" y={grande ? 534 : 530} fontFamily={MONO} fontSize={grande ? 28 : 17} fill={K.ok}>{grande ? "enviado" : "cliente avisado"}</text>
          </g>
        </Bloco>

        {/* antes da peça: o pedido para no vão, à espera de alguém digitar */}
        <g opacity={preso}>
          <g transform={`translate(${mix(860, 690, t(s, 0.85, 1.1))} 300)`}>
            <rect x="-30" y="-38" width="60" height="76" rx="8" fill="#fff" stroke={K.alerta} strokeWidth="3.5" />
            <path d="M-16 -16 H16 M-16 0 H16 M-16 16 H4" stroke={K.alerta} strokeWidth="4" strokeLinecap="round" />
          </g>
          <text x="600" y={grande ? 420 : 410} textAnchor="middle" fontFamily={MONO} fontSize={grande ? 32 : 21} fill={K.alerta}>digitar de novo</text>
        </g>

        {/* a peça: traço, medida, corpo e encaixe */}
        <g transform={`translate(600 380) scale(${1 + 0.1 * desce * cheia}) translate(-600 ${-380 - 34 * desce * cheia})`}>
          {cheia > 0 && <path d={PECA} fill={K.tinta} opacity={0.14 * cheia * desce} transform={`translate(0 ${54 * desce})`} />}
          <path d={PECA} fill={K.azul} opacity={cheia} />
          <path d={PECA} fill="none" stroke={K.azul} strokeWidth="4.5" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - traco} opacity={traco > 0 ? 1 : 0} />
          <g opacity={cheia}>
            <text x="600" y={grande ? 256 : 250} textAnchor="middle" fontFamily={CORPO} fontWeight="600" fontSize={grande ? 36 : 27} fill="#fff">App sob medida</text>
            <rect x="462" y="282" width="276" height="236" rx="12" fill="#fff" />
            <g opacity={1 - t(s, 3.3, 3.38)}>
              <Linha x={486} y={318} w={150} />
              <Linha x={486} y={352} w={220} />
              <Linha x={486} y={386} w={190} />
            </g>
            <g opacity={t(s, 3.32, 3.4)}>
              <text x="484" y="326" fontFamily={CORPO} fontWeight="600" fontSize={grande ? 32 : 25} fill={K.tinta}>Pedido novo</text>
              {["Cliente", "Produto", "Quantidade"].map((rotulo, i) => (
                <g key={rotulo}>
                  <text x="484" y={378 + i * 48} fontFamily={CORPO} fontSize={grande ? 30 : 23} fill={K.mudo}>{rotulo}</text>
                  <Visto x={708} y={370 + i * 48} p={confere[i]} />
                </g>
              ))}
            </g>
          </g>
        </g>

        <g opacity={cotas} stroke={K.mudo} strokeWidth="2" fill="none">
          <path d="M438 236 H762 M450 229 L438 236 L450 243 M750 229 L762 236 L750 243" />
          <path d="M736 268 V552 M729 280 L736 268 L743 280 M729 540 L736 552 L743 540" />
          <path d="M600 356 V404 M576 380 H624" stroke={K.azul} />
          <text x="600" y={grande ? 292 : 270} textAnchor="middle" stroke="none" fill={K.mudo} fontFamily={MONO} fontSize={grande ? 30 : 20}>na medida do vão</text>
        </g>
        {ponta && (
          <g transform={`translate(${ponta.x} ${ponta.y})`} stroke={K.azul} strokeWidth="2.5" fill="none">
            <circle r="11" fill={K.papel} />
            <path d="M-20 0 H20 M0 -20 V20" />
          </g>
        )}

        <Papel de={[900, 290]} ate={[640, 330]} p={chega} />
        <Papel de={[560, 330]} ate={[300, 300]} p={grava} />
        <Papel de={[560, 440]} ate={[290, 530]} p={segue} cor={K.ok} />
        <Papel de={[640, 440]} ate={[910, 520]} p={segue} cor={K.ok} />
      </g>
    </svg>
  );
};
