// As telas dos sistemas. Um acontecimento chega por um deles, passa pela ferramenta e aparece nos outros,
// sempre com o mesmo número e a mesma quantidade. Nomes e números fictícios.
import type { Sistema } from "./formas";

// segundos: chega na origem · sai para o aplicativo · confere · sai para os destinos · pousa · volta a resposta
const NORMAL = { sai: 0.45, entra: 1, confere: [1.15, 1.4, 1.65], parte: 2, pousa: 2.6, volta: 2.75, fim: 3.35 };
// quando o aplicativo estranha algo, o relógio para em PERGUNTA até a pessoa decidir
export const PERGUNTA = 2.1;
const COM_DUVIDA = { ...NORMAL, parte: 2.45, pousa: 3.05, volta: 3.2, fim: 3.8 };

interface Fato { origem: Sistema; quem: string; caixas: number; destinos: Sistema[]; volta?: Sistema; duvida?: string; botao: string; conta: string; pronto: string }
export const FATOS: Fato[] = [
  { origem: "whatsapp", quem: "Mercado Sol", caixas: 12, destinos: ["erp", "planilha"], volta: "whatsapp",
    botao: "Pedido no WhatsApp", conta: "O Mercado Sol pediu 12 caixas pelo WhatsApp.", pronto: "Está no ERP e na planilha, e o cliente já foi avisado." },
  { origem: "email", quem: "Padaria Lume", caixas: 8, destinos: ["erp", "planilha"], volta: "email",
    botao: "Pedido por e-mail", conta: "A Padaria Lume pediu 8 caixas por e-mail.", pronto: "Fez o mesmo caminho, e a resposta voltou por e-mail." },
  { origem: "erp", quem: "Caixa 12 un.", caixas: 0, destinos: ["planilha", "whatsapp"],
    botao: "Estoque baixo", conta: "O ERP avisou que o estoque baixou.", pronto: "A reposição entrou na planilha e a equipe foi avisada." },
  { origem: "whatsapp", quem: "Ana Doces", caixas: 60, destinos: ["erp", "planilha"], volta: "whatsapp", duvida: "60 ≠ 6",
    botao: "Pedido estranho", conta: "A Ana sempre pede 6 caixas. Hoje pediu 60.", pronto: "Decidido. O pedido seguiu com" },
];
/** Uma coisa que chegou. `decidiu` é a quantidade escolhida pela pessoa, quando o aplicativo pergunta. */
export interface Acontecimento { fato: number; decidiu?: number }
export const horas = (f: Fato) => (f.duvida ? COM_DUVIDA : NORMAL);

const p01 = (t: number, a: number, d = 0.35) => Math.round(Math.max(0, Math.min(1, (t - a) / d)) * 20) / 20;

interface Item { a: string; b: string; novo: number; tipo?: "alerta" | "saida" }
export interface Estado {
  erp: Item[]; planilha: Item[]; total: number; whatsapp: Item[]; email: Item[];
  peca: { titulo: string; sub: string; itens: string[]; ok: number[]; entrou: number; fim: number; alerta: boolean; duvida: string; pede: number; nota: string } | null;
}

/** Tudo o que está nas telas: a lista do que já chegou e os segundos do último (tau < 0: antes de a peça encaixar). */
export const estadoEm = (lista: Acontecimento[], tau: number): Estado => {
  const e: Estado = {
    erp: [{ a: "2478", b: "20 cx", novo: 1 }, { a: "2479", b: "6 cx", novo: 1 }],
    planilha: [{ a: "2478", b: "20", novo: 1 }, { a: "2479", b: "6", novo: 1 }],
    total: 26,
    whatsapp: [{ a: "Ana Doces", b: "Quero 6 caixas", novo: 1 }],
    email: [{ a: "Bar do Zé", b: "Pedido: 20 caixas", novo: 1 }],
    peca: null,
  };
  let numero = 2480;
  lista.forEach((ac, i) => {
    const ultimo = i === lista.length - 1;
    const f = FATOS[ac.fato];
    const M = horas(f);
    const parado = !!f.duvida && ac.decidiu === undefined; // sem decisão, não vira pedido
    const t = ultimo ? tau : parado ? PERGUNTA : 99;
    const caixas = ac.decidiu ?? f.caixas;
    const num = String(numero);
    if (f.volta && (ultimo || !parado)) numero++;
    const chegou = p01(t, 0.15);
    const pousou = p01(t, M.pousa);
    const voltou = p01(t, M.fim);
    if (f.volta) {
      const canal = f.volta === "whatsapp" ? e.whatsapp : e.email;
      if (chegou) canal.push({ a: f.quem, b: f.volta === "whatsapp" ? `Quero ${f.caixas} caixas` : `Pedido: ${f.caixas} caixas`, novo: chegou });
      if (pousou) {
        e.erp.push({ a: num, b: `${caixas} cx`, novo: pousou });
        e.planilha.push({ a: num, b: String(caixas), novo: pousou });
      }
      if (voltou) canal.push({ a: "Sua empresa", b: `Pedido ${num} confirmado`, novo: voltou, tipo: "saida" });
    } else {
      if (chegou) e.erp.push({ a: "Estoque", b: "baixo", novo: chegou, tipo: "alerta" });
      if (pousou) {
        e.planilha.push({ a: "Repor", b: "cx 12", novo: pousou, tipo: "alerta" });
        e.whatsapp.push({ a: "Sua empresa", b: "Repor caixa 12 un.", novo: pousou, tipo: "saida" });
      }
    }
    if (ultimo && t >= M.entra - 0.1) {
      e.peca = {
        titulo: f.volta ? `Pedido ${num}` : "Estoque baixo",
        sub: f.volta ? `${f.quem} · ${caixas} caixas` : f.quem,
        itens: f.volta ? ["Cliente", "Produto", "Quantidade"] : ["Produto", "Saldo", "Responsável"],
        ok: M.confere.map((c) => p01(t, c)),
        entrou: p01(t, M.entra - 0.1),
        fim: p01(t, M.parte),
        alerta: !f.volta,
        duvida: parado ? f.duvida : "",
        pede: f.duvida ? p01(t, PERGUNTA - 0.3, 0.2) : 0,
        nota: ac.decidiu === undefined ? "" : ac.decidiu === f.caixas ? `${caixas} aprovadas` : `Corrigido para ${caixas}`,
      };
    }
  });
  // soma dos pedidos na planilha, contando conforme a linha entra
  e.total = Math.round(e.planilha.reduce((s, l) => s + (l.tipo ? 0 : Number(l.b) * l.novo), 0));
  return e;
};

// ---------------------------------------------------------------- desenho
const K = { tinta: "#161a3a", mudo: "#5d6178", linha: "#dcd8cc", azul: "#1a5fd6", ok: "#14804f", alerta: "#c25a0a" };
type C = CanvasRenderingContext2D;
const fonte = (c: C, px: number, peso = 400, mono = false) => {
  c.font = `${peso} ${px}px ${mono ? "'IBM Plex Mono', monospace" : "'IBM Plex Sans', sans-serif"}`;
};
const caixa = (c: C, x: number, y: number, w: number, h: number, r: number, cor: string) => {
  c.fillStyle = cor;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const texto = (c: C, s: string, x: number, y: number, cor: string, max?: number) => {
  c.fillStyle = cor;
  c.fillText(s, x, y, max);
};
const topo = (c: C, w: number, nome: string, cor: string) => {
  caixa(c, 0, 0, w, 34, 0, cor);
  fonte(c, 18, 600);
  texto(c, nome, 14, 23, "#fff");
  [0, 1, 2].forEach((i) => { c.globalAlpha = 0.55; caixa(c, w - 20 - i * 12, 14, 6, 6, 3, "#fff"); c.globalAlpha = 1; });
};
const realce = (i: Item) => (i.tipo === "alerta" ? "194,90,10" : "20,128,79");
const ultimos = (l: Item[], n: number) => l.slice(-n);

export const TELAS: Record<Sistema | "peca", { x: number; y: number; w: number; h: number; pinta: (c: C, e: Estado) => void; chave: (e: Estado) => unknown }> = {
  erp: {
    x: 172, y: 112, w: 200, h: 242, chave: (e) => ultimos(e.erp, 6),
    pinta: (c, e) => {
      topo(c, 200, "Pedidos", K.tinta);
      const l = ultimos(e.erp, 6);
      const sobe = l.length === 6 ? l[5].novo : 0; // a lista rola quando entra linha nova
      c.save();
      c.beginPath(); c.rect(0, 36, 200, 206); c.clip();
      l.forEach((i, k) => {
        const y = 42 + (k - sobe) * 40;
        c.globalAlpha = i.novo;
        if (k === l.length - 1 && e.erp.length > 2) caixa(c, 8, y, 184, 34, 7, `rgba(${realce(i)},.15)`);
        fonte(c, 20, 500, true); texto(c, i.a, 16, y + 24, i.tipo ? K.alerta : K.tinta);
        fonte(c, 20, 400); c.textAlign = "right"; texto(c, i.b, 184, y + 24, i.tipo ? K.alerta : K.mudo); c.textAlign = "left";
        c.fillStyle = K.linha; c.fillRect(12, y + 36, 176, 1);
      });
      c.restore();
    },
  },
  planilha: {
    x: 172, y: 406, w: 200, h: 242, chave: (e) => [ultimos(e.planilha, 5), e.total],
    pinta: (c, e) => {
      topo(c, 200, "Controle", K.ok);
      const l = ultimos(e.planilha, 5);
      const sobe = l.length === 5 ? l[4].novo : 0;
      c.save();
      c.beginPath(); c.rect(0, 34, 200, 168); c.clip();
      l.forEach((i, k) => {
        const y = 34 + (k - sobe) * 42;
        if (k === l.length - 1 && e.planilha.length > 2) { c.globalAlpha = i.novo; caixa(c, 0, y, 200, 42, 0, `rgba(${realce(i)},.16)`); }
        // o valor é escrito letra a letra, como numa célula
        const letras = (s: string) => s.slice(0, Math.ceil(s.length * i.novo));
        c.globalAlpha = 1;
        fonte(c, 20, 400, true);
        texto(c, letras(i.a), 14, y + 28, i.tipo ? K.alerta : K.tinta);
        texto(c, letras(i.b), 114, y + 28, i.tipo ? K.alerta : K.tinta);
        c.fillStyle = K.linha; c.fillRect(0, y + 41, 200, 1.5);
      });
      c.fillStyle = K.linha; c.fillRect(100, 34, 1.5, 170);
      c.restore();
      caixa(c, 0, 202, 200, 40, 0, "#e4f1ea");
      fonte(c, 20, 600); texto(c, "Total", 14, 229, K.ok);
      fonte(c, 22, 500, true); texto(c, String(e.total), 114, 229, K.ok);
    },
  },
  whatsapp: {
    x: 828, y: 112, w: 200, h: 242, chave: (e) => ultimos(e.whatsapp, 4),
    pinta: (c, e) => {
      caixa(c, 0, 0, 200, 242, 0, "#efeae0");
      const l = ultimos(e.whatsapp, 4);
      let y = 234; // conversa ancorada embaixo; a mensagem nova empurra as outras
      for (let k = l.length - 1; k >= 0; k--) {
        const i = l[k];
        const h = 60;
        y -= (h + 8) * i.novo;
        const saida = i.tipo === "saida";
        c.save();
        c.globalAlpha = i.novo;
        c.translate(saida ? 192 : 8, y);
        c.scale(0.7 + 0.3 * i.novo, 0.7 + 0.3 * i.novo);
        caixa(c, saida ? -172 : 0, 0, 172, h, 12, saida ? "#cdeedb" : "#ffffff");
        const x = saida ? -161 : 11;
        fonte(c, 14, 600); texto(c, i.a, x, 21, saida ? K.ok : K.azul, 150);
        fonte(c, 19, 400); texto(c, i.b, x, 45, K.tinta, 150);
        c.restore();
      }
      topo(c, 200, "Conversas", "#0f7a4d");
    },
  },
  email: {
    x: 828, y: 406, w: 200, h: 242, chave: (e) => ultimos(e.email, 4),
    pinta: (c, e) => {
      const l = ultimos(e.email, 4).reverse();
      let y = 38; // caixa de entrada: o mais novo entra por cima
      l.forEach((i) => {
        c.save();
        c.globalAlpha = i.novo;
        const yy = y - 20 * (1 - i.novo);
        if (i === l[0] && e.email.length > 1) caixa(c, 0, yy, 200, 62, 0, i.tipo ? "rgba(20,128,79,.13)" : "rgba(26,95,214,.12)");
        caixa(c, 10, yy + 14, 9, 9, 5, i.tipo ? K.ok : K.azul);
        fonte(c, 18, 600); texto(c, i.a, 27, yy + 25, K.tinta, 165);
        fonte(c, 17, 400); texto(c, i.b, 27, yy + 49, i.tipo ? K.ok : K.mudo, 165);
        c.fillStyle = K.linha; c.fillRect(0, yy + 62, 200, 1.5);
        c.restore();
        y += 64 * i.novo;
      });
      topo(c, 200, "Entrada", "#35508f");
    },
  },
  peca: {
    x: 460, y: 246, w: 280, h: 286, chave: (e) => e.peca,
    pinta: (c, e) => {
      const p = e.peca;
      if (!p) {
        [[24, 30, 150], [24, 96, 232], [24, 152, 232], [24, 208, 232]].forEach(([x, y, w], i) => caixa(c, x, y, w, i ? 38 : 20, 10, i ? "#eef3fc" : "#cfdcf5"));
        return;
      }
      c.globalAlpha = p.entrou;
      fonte(c, 29, 600); texto(c, p.titulo, 24, 46, p.alerta ? K.alerta : K.tinta);
      fonte(c, 19, 400); texto(c, p.sub, 24, 74, K.mudo, 236);
      p.itens.forEach((nome, i) => {
        const y = 92 + i * 46;
        const estranho = i === 2 && p.duvida && p.ok[i];
        if (estranho) {
          caixa(c, 20, y, 240, 40, 10, "#fbe9dc");
          fonte(c, 21, 400); texto(c, nome, 34, y + 27, K.tinta);
          fonte(c, 20, 500, true); c.textAlign = "right"; texto(c, p.duvida, 250, y + 27, K.alerta); c.textAlign = "left";
          return;
        }
        caixa(c, 20, y, 240, 40, 10, p.ok[i] ? `rgba(20,128,79,${0.12 * p.ok[i]})` : "#f1f4fa");
        fonte(c, 21, 400); texto(c, nome, 34, y + 27, K.tinta);
        c.strokeStyle = "#c3cde0"; c.lineWidth = 2.5; c.beginPath(); c.arc(236, y + 20, 11, 0, 7); c.stroke();
        if (p.ok[i]) {
          c.fillStyle = K.ok; c.beginPath(); c.arc(236, y + 20, 13 * p.ok[i], 0, 7); c.fill();
          c.strokeStyle = "#fff"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(230, y + 20); c.lineTo(234.5, y + 25); c.lineTo(242, y + 15); c.stroke();
        }
      });
      const perguntando = p.pede > 0 && !!p.duvida;
      const nota = p.fim ? "Enviado aos sistemas" : perguntando ? "Aprovar 60?" : p.nota ? p.nota : "Conferindo";
      caixa(c, 20, 236, 240, 38, 10, p.fim || p.nota ? K.ok : perguntando ? K.alerta : K.azul);
      fonte(c, 19, 600); c.textAlign = "center"; texto(c, nota, 140, 261, "#fff"); c.textAlign = "left";
    },
  },
};
