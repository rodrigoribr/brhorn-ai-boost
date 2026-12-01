// DEV-0068: conteúdo da página /viaserra. Cada função e cada resposta foi conferida no código do
// brh_pousada em 2026-11-29 (lista com o arquivo de cada uma na Spec do plano, vault
// brhorn/Site_Brhorn/10_Planejamento/2026-11_DEV-0068_ViaSerra_Pagina_Reel). Regras:
// - só o que o app faz HOJE; função nova entra aqui depois de estar no ar (várias pousadas: DEV-0073, no ar em 2026-11-30);
// - nenhum número inventado, nenhum nome de cliente sem autorização por escrito;
// - "cancela quando quiser" fica fora até existirem os Termos da assinatura e o cancelamento pela tela.

import { VIASERRA_TESTE_DIAS } from "./viaserraPreco";

/** As funções em três momentos da rotina da pousada. Cada item foi conferido no app (ver o topo). */
export const VIASERRA_MOMENTOS: { id: string; etapa: string; titulo: string; itens: { titulo: string; texto: string }[] }[] = [
  {
    id: "reserva",
    etapa: "Quando a reserva chega",
    titulo: "Responde “tem quarto?” olhando uma tela só.",
    itens: [
      {
        titulo: "Nenhum quarto prometido duas vezes",
        texto: "O mesmo quarto não aceita duas reservas nas mesmas datas. O aviso aparece na hora de salvar.",
      },
      {
        titulo: "Grupo inteiro de uma vez",
        texto: "Vários quartos para a mesma família ou excursão. Se um estiver ocupado, nada fica reservado pela metade.",
      },
      {
        titulo: "Sinal registrado na reserva",
        texto: "Lance o sinal e o restante por Pix, dinheiro ou cartão. A reserva mostra se está paga, com sinal ou a pagar.",
      },
    ],
  },
  {
    id: "recepcao",
    etapa: "No dia a dia da recepção",
    titulo: "Quem chega, quem sai e o que mudou.",
    itens: [
      {
        titulo: "O dia num painel",
        texto: "Ocupação, chegadas e saídas de hoje e a receita do mês, logo ao abrir.",
      },
      {
        titulo: "Mudou a data? Arraste",
        texto: "Troque o dia ou o quarto arrastando a reserva no calendário. No computador, dá para esticar ou encurtar a estadia.",
      },
      {
        titulo: "Check-in e check-out marcados",
        texto: "Cada reserva mostra se está confirmada, hospedada ou concluída.",
      },
    ],
  },
  {
    id: "pousada",
    etapa: "Do jeito da sua pousada",
    titulo: "No bolso de quem atende.",
    itens: [
      {
        titulo: "Abre como um app no celular",
        texto: "Instala na tela inicial e abre direto, sem procurar no navegador.",
      },
      {
        titulo: "Mais de uma pousada, uma conta só",
        texto: "Cada pousada tem a sua cor no calendário, e um filtro mostra uma de cada vez, com a ocupação e a receita só dela.",
      },
      {
        titulo: "Histórico de cada hóspede",
        texto: "As estadias anteriores à mão, para reconhecer quem volta.",
      },
      {
        titulo: "Quartos na ordem da casa",
        texto: "Arrume a lista como os quartos são na pousada. O calendário segue a mesma ordem.",
      },
    ],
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
      "Hoje é um login por conta, mesmo com mais de uma pousada. Quem atende entra com esse login, e o sistema não cobra por pessoa. Contas separadas para cada funcionário ainda não existem.",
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
      "Ficam guardados com criptografia, e o acesso é por login, com verificação em duas etapas se quiser. A pousada pode baixar todos os dados da conta ou pedir a exclusão a qualquer momento, como manda a LGPD.",
  },
];
