// DEV-0075: seção "Instale no seu celular" da página /viaserra (âncora #instalar).
// FONTE ÚNICA: o folder "Primeiros passos no ViaSerra" do Marketing,
// ~/Documentos/Rodrigo Empresa/Marketing/estudio/2026-11-30-viaserra-primeiros-passos/
// (texto em folder.src.html, seção "Instale o ViaSerra no celular"; desenhos em ilustracoes/instalar.html,
// renderizados por scripts/ilustracoes.mjs para img/inst-*.webp, copiados para public/imagens/viaserra-instalar/).
// Mudou o texto ou o desenho? Muda no folder primeiro e copia para cá. O aviso dentro do app (DEV-0076) usa os mesmos textos.
// public/imagens/viaserra-email/ guarda as imagens do e-mail de boas-vindas do teste grátis (mesmo folder, pasta email/img/,
// enviado pelo n8n do brhcasa, workflow trial-viaserra). O e-mail aponta para https://brhorn.com/imagens/viaserra-email/:
// não renomear nem apagar esses arquivos, senão os e-mails já enviados perdem as imagens. O modelo do e-mail
// (boas-vindas.html, com %%OLA%% e %%CONTA%%) também mora lá: sai de email/montar_email.py (email-n8n.html) do folder.
// **negrito** é marcado com asteriscos duplos.

export type Aparelho = "android" | "iphone";

export interface PassoInstalar {
  imagem: string;
  alt: string;
  texto: string;
}

export const INSTALAR_TITULO = "Instale o ViaSerra no celular";

export const INSTALAR_INTRO = [
  "O ViaSerra não está na loja de aplicativos: ele se instala direto pelo navegador, em menos de um minuto. Depois disso, o ícone fica na tela inicial e o ViaSerra abre em tela cheia, como qualquer aplicativo.",
  "Abra **viaserra.brhorn.com** no celular e siga os passos do seu aparelho.",
];

const IMG = "/imagens/viaserra-instalar";

export const INSTALAR_APARELHOS: Record<Aparelho, { nome: string; navegador: string; passos: PassoInstalar[]; dica?: string }> = {
  android: {
    nome: "Android",
    navegador: "no Chrome",
    passos: [
      {
        imagem: `${IMG}/inst-android-1.webp`,
        alt: "Desenho do Chrome no Android com o endereço viaserra.brhorn.com e o botão de três pontinhos destacado",
        texto: "Toque nos **três pontinhos ⋮**, no canto de cima, ao lado do endereço.",
      },
      {
        imagem: `${IMG}/inst-android-2.webp`,
        alt: "Menu do Chrome aberto com a opção Instalar app destacada",
        texto: "Escolha **Instalar app**. Em alguns celulares, o nome é **Adicionar à tela inicial**.",
      },
      {
        imagem: `${IMG}/inst-android-3.webp`,
        alt: "Janela Instalar app com o ícone do ViaSerra e o botão Instalar destacado",
        texto: "Confirme em **Instalar**.",
      },
    ],
  },
  iphone: {
    nome: "iPhone",
    navegador: "no Safari",
    passos: [
      {
        imagem: `${IMG}/inst-iphone-1.webp`,
        alt: "Desenho do Safari no iPhone com o botão Compartilhar destacado na barra de baixo",
        texto: "Toque em **Compartilhar**, o quadrado com a seta para cima. Se ele não aparecer, toque antes em **⋯** ao lado do endereço.",
      },
      {
        imagem: `${IMG}/inst-iphone-2.webp`,
        alt: "Folha de compartilhamento do Safari com a opção Adicionar à Tela de Início destacada",
        texto: "Desça a lista e escolha **Adicionar à Tela de Início**.",
      },
      {
        imagem: `${IMG}/inst-iphone-3.webp`,
        alt: "Tela Adicionar à Tela de Início com o nome ViaSerra e o botão Adicionar destacado",
        texto: "Confira o nome **ViaSerra** e toque em **Adicionar**.",
      },
    ],
    dica: "No iPhone, use o **Safari**: é o caminho mais garantido. Se você abriu o link pelo WhatsApp ou pelo Instagram, copie o endereço e abra no Safari.",
  },
};

export const INSTALAR_PRONTO = {
  imagem: `${IMG}/inst-pronto.webp`,
  alt: "Tela inicial do celular com o ícone do ViaSerra entre os outros aplicativos",
  titulo: "Pronto: o ViaSerra está na sua tela inicial",
  texto: "Daqui para a frente, abra sempre pelo ícone.",
  itens: [
    "Você entra uma vez e continua conectado.",
    "As melhorias chegam sozinhas. Quando aparecer o aviso **Nova versão disponível**, toque em **Atualizar** na hora que for melhor para você.",
    "No computador, é só abrir o mesmo endereço no navegador.",
  ],
};

/** iPhone, iPad (inclusive o iPadOS que se apresenta como Mac com toque) e iPod abrem na aba iPhone; o resto, na Android. */
export function aparelhoDoVisitante(userAgent: string, toques = 0): Aparelho {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "iphone";
  if (/Macintosh/i.test(userAgent) && toques > 1) return "iphone";
  return "android";
}
