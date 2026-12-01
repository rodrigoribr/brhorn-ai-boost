// DEV-0066: preço do ViaSerra na página /viaserra. Tem que bater com o app (trial_dias = 14 em
// assinatura_config) e com os segredos VIASERRA_PRECO_MENSAL/_ANUAL das funções (69 e 690, decisão
// do Comercial em 2026-11-22). Mudou lá, muda aqui.
// "Cancela quando quiser" ficou de fora: os Termos não tratam da assinatura do ViaSerra e o app não
// tem cancelamento pela tela (2026-11-27). Volta quando os dois existirem.

export const VIASERRA_TESTE_DIAS = 14;

// Impeccable critique (2026-11-29): o preço responde ali mesmo as dúvidas que antes só estavam no FAQ
// (fim do teste e cobrança por pessoa). Cada frase vem de uma resposta conferida em viaserraConteudo.ts.
export const VIASERRA_PRECO_TITULO = "R$ 69 por mês para a pousada toda.";

export const VIASERRA_PLANOS = [
  { nome: "Mensal", valor: "R$ 69", periodo: "por mês", nota: "Paga mês a mês.", destaque: null },
  { nome: "Anual", valor: "R$ 690", periodo: "por ano", nota: "Sai pelo preço de 10 meses.", destaque: "R$ 138 a menos no ano" },
] as const;

export const VIASERRA_CONDICOES = [
  `${VIASERRA_TESTE_DIAS} dias grátis, sem cartão e sem taxa de entrada`,
  "Não cobra por pessoa: quem atende entra com o mesmo login",
  "No fim do teste, nada é apagado",
  "Mais de uma pousada? Cada uma a mais soma R$ 29 por mês (R$ 290 por ano)",
] as const;

/** Debaixo do botão do preço. A primeira cobrança vence no último dia do teste (ver o FAQ "fim do teste"). */
export const VIASERRA_NOTA_PRECO = "O plano você escolhe só na hora de assinar, e a primeira cobrança vence no último dia do teste.";

export const VIASERRA_NOTA_CTA = "Sem cartão · depois R$ 69/mês";
