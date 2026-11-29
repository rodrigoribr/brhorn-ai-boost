// DEV-0068: conteúdo da página /viaserra. Cada função e cada resposta foi conferida no código do
// brh_pousada em 2026-11-29 (lista com o arquivo de cada uma na Spec do plano, vault
// brhorn/Site_Brhorn/10_Planejamento/2026-11_DEV-0068_ViaSerra_Pagina_Reel). Regras:
// - só o que o app faz HOJE; função nova entra aqui depois de estar no ar;
// - nenhum número inventado, nenhum nome de cliente sem autorização por escrito;
// - "cancela quando quiser" fica fora até existirem os Termos da assinatura e o cancelamento pela tela.

import { VIASERRA_TESTE_DIAS } from "./viaserraPreco";

export type IconeFuncao =
  | "conflito"
  | "arrastar"
  | "painel"
  | "status"
  | "historico"
  | "celular"
  | "pagamento"
  | "grupo"
  | "ordem";

export const VIASERRA_FUNCOES: { icone: IconeFuncao; titulo: string; texto: string }[] = [
  {
    icone: "conflito",
    titulo: "Sem quarto prometido duas vezes",
    texto: "O mesmo quarto não aceita duas reservas nas mesmas datas. O calendário avisa na hora.",
  },
  {
    icone: "arrastar",
    titulo: "Arraste para mudar",
    texto: "Mudou a data ou o quarto? Arraste a reserva. No computador, dá também para esticar ou encurtar a estadia.",
  },
  {
    icone: "painel",
    titulo: "O dia numa tela",
    texto: "Ocupação, chegadas e saídas de hoje e a receita do mês no painel.",
  },
  {
    icone: "status",
    titulo: "Check-in e check-out",
    texto: "Cada reserva mostra o status: confirmada, hospedada ou concluída.",
  },
  {
    icone: "historico",
    titulo: "Histórico do hóspede",
    texto: "As estadias anteriores de cada hóspede, para reconhecer quem volta.",
  },
  {
    icone: "celular",
    titulo: "No celular, como um app",
    texto: "Instala na tela inicial e abre direto, sem procurar no navegador.",
  },
  {
    icone: "pagamento",
    titulo: "Sinal e pagamento parcial",
    texto: "Lance o sinal e o restante por Pix, dinheiro ou cartão. A reserva mostra se está paga, com sinal ou a pagar.",
  },
  {
    icone: "grupo",
    titulo: "Reserva de grupo",
    texto: "Vários quartos para o mesmo grupo de uma vez. Se um deles estiver ocupado, nada é reservado pela metade.",
  },
  {
    icone: "ordem",
    titulo: "Quartos na sua ordem",
    texto: "Arrume os quartos como eles são na pousada. O calendário segue a mesma ordem.",
  },
];

/** Fato F04 do QG. */
export const VIASERRA_PROVA = "Em uso numa pousada de verdade há meses.";

/**
 * Depoimento da 1ª assinante: só com autorização por escrito (tarefa Comercial "Pedir autorização de
 * depoimento à Pousada São José"). Enquanto for null, a página não mostra nada no lugar.
 */
export const VIASERRA_DEPOIMENTO: { texto: string; autor: string; pousada?: string } | null = null;

export const VIASERRA_PERGUNTAS: { id: string; pergunta: string; resposta: string }[] = [
  {
    id: "caderno",
    pergunta: "Tenho tudo no caderno. Como eu começo?",
    resposta:
      "Crie a conta e cadastre os quartos. A conta já vem com reservas de exemplo para você ver como o calendário funciona, e um botão apaga o exemplo quando quiser começar. Depois, passe as reservas que já estão marcadas do caderno para o calendário. Ainda não existe importação de planilha.",
  },
  {
    id: "pessoas",
    pergunta: "Quantas pessoas podem usar?",
    resposta:
      "Hoje é uma conta por pousada. Quem atende entra com o mesmo login, e o sistema não cobra por pessoa. Contas separadas para cada funcionário ainda não existem.",
  },
  {
    id: "aparelhos",
    pergunta: "Funciona em mais de um celular?",
    resposta:
      "Sim. O mesmo login entra no computador da recepção e em quantos celulares precisar. Uma reserva feita num aparelho aparece no calendário dos outros sem recarregar a página.",
  },
  {
    id: "fim-do-teste",
    pergunta: "O que acontece no fim do teste?",
    resposta: `São ${VIASERRA_TESTE_DIAS} dias sem cartão. No fim, nada é apagado: as reservas continuam lá para consulta, mas criar e alterar passa a pedir a assinatura. Quem assina antes do fim não perde os dias que faltam, porque a primeira cobrança vence no último dia do teste.`,
  },
  {
    id: "privacidade",
    pergunta: "E os dados dos hóspedes?",
    resposta:
      "Cada pousada só vê os próprios dados, com acesso por login e verificação em duas etapas disponível. A pousada pode exportar os dados da sua conta ou pedir a exclusão a qualquer momento.",
  },
];
