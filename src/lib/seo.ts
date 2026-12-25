// SEO por rota: descrição, canonical e Open Graph. O título continua vindo de
// usePageTitle em cada página (e do index.html na home).
// Uma rota nova que deve ir ao Google entra aqui E no prerender.js (ROTAS_SEO).

export const SITE = "https://www.brhorn.com";

// imagem: prévia do link (WhatsApp, LinkedIn). Sem ela, vale a da home (index.html).
type SeoRota = { titulo: string; descricao: string; canonical: string; imagem?: { src: string; alt: string } };

const IMAGEM_PADRAO = {
  src: "/og-imagem.png",
  alt: "O monograma brh e as quatro fases do trabalho com agentes de IA. Diagnóstico, projeto, piloto e rotina.",
};

const IMAGEM_VIASERRA = {
  src: "/og-viaserra.png",
  alt: "O ViaSerra no celular: o calendário de ocupação dos quartos e o aviso de que já existe reserva ativa no período.",
};

export const SEO_ROTAS: Record<string, SeoRota> = {
  "/": {
    titulo: "IA para empresas: agentes de IA na sua rotina · brhorn",
    descricao:
      "IA para empresas com método de engenharia: a brhorn encontra onde um agente de IA economiza tempo na sua equipe. Diagnóstico, projeto, piloto e rotina.",
    canonical: "/",
  },
  "/configuracao-de-agentes": {
    titulo: "Agente de IA para a rotina da sua empresa · brhorn",
    descricao:
      "Agente de IA configurado para a rotina da sua equipe: confere documentos, organiza tarefas e prepara respostas, nas ferramentas que vocês já usam.",
    canonical: "/configuracao-de-agentes",
  },
  "/axion": {
    titulo: "Axion · Automação de WhatsApp para pedidos · brhorn",
    descricao:
      "Atendimento automático no WhatsApp para pedidos de revendedores: o Axion confere a conversa, confirma com o cliente e registra o pedido no painel.",
    canonical: "/axion",
  },
  "/viaserra": {
    titulo: "Sistema para pousada com reservas no celular · ViaSerra",
    descricao:
      "Sistema para pousada: o mesmo quarto não aceita duas reservas nas mesmas datas. Calendário, hóspedes e pagamentos no celular. Teste 14 dias grátis.",
    canonical: "/viaserra",
    imagem: IMAGEM_VIASERRA,
  },
  // mesma página do /viaserra: o canonical aponta para lá para não duplicar no Google
  "/pousadas": {
    titulo: "Sistema para pousada com reservas no celular · ViaSerra",
    descricao:
      "Sistema para pousada: o mesmo quarto não aceita duas reservas nas mesmas datas. Calendário, hóspedes e pagamentos no celular. Teste 14 dias grátis.",
    canonical: "/viaserra",
    imagem: IMAGEM_VIASERRA,
  },
  // Páginas legais: o texto mora só em src/pages. Não criar .html com o mesmo nome em public/,
  // porque ele vence a rota no acesso direto (DEV-0100).
  "/politica-privacidade": {
    titulo: "Política de Privacidade · brhorn",
    descricao: "Política de Privacidade do site da brhorn.",
    canonical: "/politica-privacidade",
  },
  "/termos-uso": {
    titulo: "Termos de Uso · brhorn",
    descricao: "Termos de Uso do site da brhorn.",
    canonical: "/termos-uso",
  },
  "/exclusao-dados": {
    titulo: "Solicitação de Exclusão de Dados · brhorn",
    descricao: "Como pedir à brhorn a exclusão dos seus dados.",
    canonical: "/exclusao-dados",
  },
};

const meta = (seletor: string, criar: () => HTMLElement) => {
  let el = document.head.querySelector<HTMLElement>(seletor);
  if (!el) {
    el = criar();
    document.head.appendChild(el);
  }
  return el;
};

const metaNome = (nome: string, valor: string) =>
  meta(`meta[name="${nome}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("name", nome);
    return m;
  }).setAttribute("content", valor);

const metaProp = (prop: string, valor: string) =>
  meta(`meta[property="${prop}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("property", prop);
    return m;
  }).setAttribute("content", valor);

export const aplicarSeo = (caminho: string) => {
  const limpo = caminho.length > 1 ? caminho.replace(/\/+$/, "") : caminho;
  const seo = SEO_ROTAS[limpo];
  const robots = document.head.querySelector('meta[name="robots"]');

  if (!seo) {
    // 404 e rotas de redirecionamento não entram no índice
    metaNome("robots", "noindex");
    return;
  }
  robots?.remove();

  const url = SITE + (seo.canonical === "/" ? "/" : seo.canonical);
  metaNome("description", seo.descricao);
  metaProp("og:title", seo.titulo);
  metaProp("og:description", seo.descricao);
  metaProp("og:url", url);
  const imagem = seo.imagem ?? IMAGEM_PADRAO;
  metaProp("og:image", SITE + imagem.src);
  metaProp("og:image:alt", imagem.alt);
  metaNome("twitter:image", SITE + imagem.src);
  meta('link[rel="canonical"]', () => {
    const l = document.createElement("link");
    l.setAttribute("rel", "canonical");
    return l;
  }).setAttribute("href", url);
};
