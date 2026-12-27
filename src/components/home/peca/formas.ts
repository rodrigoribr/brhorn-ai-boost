// Contornos das cinco peças, em unidades do desenho (1200×760). Blocos e peça usam os MESMOS vértices no encontro,
// por isso o encaixe é exato. Terceiro número = raio do canto,
// sempre maior que o chanfro (4): com raio igual, a curva se anula e a face do bloco cobre o conector.
import { Shape } from "three";

type V = [number, number, number];
export type Sistema = "erp" | "planilha" | "whatsapp" | "email";

const arco = (sobe: boolean): V[] =>
  Array.from({ length: 29 }, (_, i) => {
    const a = (Math.PI * (sobe ? 28 - i : i)) / 28;
    return [430 - 36 * Math.sin(a), 476 - 36 * Math.cos(a), 0];
  });

export const BLOCOS: Record<Sistema, V[]> = {
  erp: [[150, 90, 28], [596, 90, 10], [596, 200, 9], [430, 200, 9], [430, 262, 9], [386, 246, 9], [386, 326, 9], [430, 310, 9], [430, 376, 9], [150, 376, 10]],
  planilha: [[150, 384, 10], [430, 384, 9], ...arco(false), [430, 560, 9], [596, 560, 9], [596, 670, 10], [150, 670, 28]],
  whatsapp: [[604, 90, 10], [1050, 90, 28], [1050, 376, 10], [770, 376, 9], [770, 324, 9], [816, 286, 9], [770, 248, 9], [770, 200, 9], [604, 200, 9]],
  email: [[770, 384, 9], [1050, 384, 10], [1050, 670, 28], [604, 670, 10], [604, 560, 9], [770, 560, 9], [770, 502, 9], [810, 502, 9], [810, 450, 9], [770, 450, 9]],
};
export const PECA: V[] = [
  [430, 200, 9], [770, 200, 9], [770, 248, 9], [816, 286, 9], [770, 324, 9], [770, 450, 9], [810, 450, 9], [810, 502, 9], [770, 502, 9],
  [770, 560, 9], [430, 560, 9], ...arco(true), [430, 310, 9], [386, 326, 9], [386, 246, 9], [430, 262, 9],
];

/** Do desenho (y para baixo, 1200×760) para a cena (y para cima, centro no meio da peça). */
export const X = (x: number) => (x - 600) / 100;
export const Y = (y: number) => (380 - y) / 100;

export const forma = (vs: V[], cx = 0, cy = 0) => {
  const p = vs.map(([x, y, r]) => ({ x: X(x) - cx, y: Y(y) - cy, r: r / 100 }));
  const s = new Shape();
  p.forEach((v, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const b = p[(i + 1) % p.length];
    const la = Math.hypot(a.x - v.x, a.y - v.y);
    const lb = Math.hypot(b.x - v.x, b.y - v.y);
    const ini = { x: v.x + ((a.x - v.x) * v.r) / la, y: v.y + ((a.y - v.y) * v.r) / la };
    if (i === 0) s.moveTo(ini.x, ini.y);
    else s.lineTo(ini.x, ini.y);
    if (v.r) s.quadraticCurveTo(v.x, v.y, v.x + ((b.x - v.x) * v.r) / lb, v.y + ((b.y - v.y) * v.r) / lb);
  });
  s.closePath();
  return s;
};
