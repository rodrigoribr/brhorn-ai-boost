// Projetos da home. Cada um aparece com o aplicativo funcionando (components/produto), com dados de exemplo.
//
// 🚫 O Agente BOM / wibom não entra (decisão de 2026-10-19, ligado à Versigent).
// ViaSerra: o sistema NÃO fala com o hóspede; quem usa é o gestor da pousada, com login.
// O agente de IA é um serviço, não um projeto: fica numa linha abaixo dos aplicativos (2026-12-26).

export interface Projeto {
  id: "axion" | "viaserra";
  nome: string;
  texto: string;
  destaque?: string;
  /** O que experimentar na demonstração. */
  convite: string;
  link: { to: string; label: string };
}

export const PROJETOS: Projeto[] = [
  {
    id: "axion",
    nome: "Axion",
    texto: "O revendedor pede pelo WhatsApp do jeito que escreve. O pedido chega conferido ao painel da empresa.",
    destaque: "50 revendedores no piloto",
    convite: "Mande um pedido e veja ele aparecer no painel.",
    link: { to: "/axion", label: "Conhecer o Axion" },
  },
  {
    id: "viaserra",
    nome: "ViaSerra",
    texto: "As reservas da pousada num calendário só. O mesmo quarto não aceita duas famílias nas mesmas datas.",
    convite: "Tente pôr a família Lima no quarto da família Costa.",
    link: { to: "/viaserra", label: "Conhecer o ViaSerra" },
  },
];

export const AGENTE = {
  texto: "Quando a rotina pede leitura de e-mail, PDF ou mensagem, um agente de IA entra no aplicativo.",
  link: { to: "/configuracao-de-agentes", label: "Ver como a IA ajuda" },
};
