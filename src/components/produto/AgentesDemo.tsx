// A IA dentro do aplicativo: um recado bagunçado vira campos conferidos, e a pessoa resolve a dúvida.
// Textos, nomes e valores fictícios.
import { useRef, useState } from "react";
import { Check, CircleHelp, FileText, LoaderCircle, Mail, MessageCircle } from "lucide-react";
import { CLASSE_DEMO_PRIMARIO, CLASSE_DEMO_SECUNDARIO } from "@/components/home/classes";
import { useSequencia, useVisto } from "@/hooks/use-sequencia";
import { cn } from "@/lib/utils";
import { Janela } from "./Janela";

// No texto, [colchetes] marcam o trecho de onde saiu cada campo, na ordem.
const CASOS = [
  {
    nome: "E-mail", Icone: Mail, origem: "Paulo, fornecedor", mono: false,
    texto: "Oi, tudo bem? Segue a cotação dos [24] [kits de escritório] que você pediu. Fica [1.440 no total], entrego [semana que vem, acho que quarta]. Abraço, Paulo",
    campos: [["Quantidade", "24"], ["Produto", "Kit de escritório"], ["Valor", "R$ 1.440,00"]],
    duvida: { campo: "Entrega", texto: "“Acho que quarta” não é uma data certa." },
    opcoes: [
      { rotulo: "Perguntar ao Paulo", efeito: "Pergunta enviada. A entrega fica em aberto até ele responder." },
      { rotulo: "Aceitar quarta", efeito: "Entrega marcada para quarta-feira." },
    ],
  },
  {
    nome: "PDF", Icone: FileText, origem: "nota-1291.pdf", mono: true,
    texto: "PAPELARIA CENTRAL · [NF 1291]\n[24] KIT ESCRIT.  UN [60,00]\nTOTAL [1.620,00]\nVENC 15/01",
    campos: [["Nota", "1.291"], ["Quantidade", "24"], ["Valor unitário", "R$ 60,00"]],
    duvida: { campo: "Total", texto: "24 vezes 60 dá 1.440, e a nota diz 1.620." },
    opcoes: [
      { rotulo: "Pedir correção", efeito: "Correção pedida ao fornecedor. A nota não foi lançada." },
      { rotulo: "Lançar assim", efeito: "Nota lançada com R$ 1.620,00." },
    ],
  },
  {
    nome: "Mensagem", Icone: MessageCircle, origem: "Bar do Zé", mono: false,
    texto: "bom dia, manda [10 cx] do [detergente] e 2 daquele outro, [o azul], [pra sexta] sem falta",
    campos: [["Quantidade", "10 caixas"], ["Produto", "Detergente"], ["Entrega", "Sexta-feira"]],
    ordem: [0, 1, 3, 2], // a dúvida está no meio da frase
    duvida: { campo: "Outro produto", texto: "O catálogo tem dois azuis." },
    opcoes: [
      { rotulo: "Desinfetante", efeito: "Duas caixas de desinfetante azul no pedido." },
      { rotulo: "Limpa-vidros", efeito: "Duas caixas de limpa-vidros azul no pedido." },
    ],
  },
];

export function AgentesDemo() {
  const tela = useRef<HTMLDivElement>(null);
  const resultado = useRef<HTMLParagraphElement>(null);
  const [caso, setCaso] = useState(0);
  const [vez, setVez] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const visto = useVisto(tela);
  const passo = useSequencia(4, 520, visto, vez);
  const c = CASOS[caso];
  const abrir = (i: number) => {
    setCaso(i);
    setEscolha(null);
    setVez(vez + 1);
  };
  const decidir = (i: number) => {
    setEscolha(i);
    requestAnimationFrame(() => resultado.current?.focus({ preventScroll: true }));
  };

  let marca = -1;
  return (
    <section id="delegar" className="border-y border-t-rule bg-t-paper2 py-8 lg:py-12" aria-labelledby="delegar-titulo">
      <div className="agentes-container">
        <h2 id="delegar-titulo" className="text-[length:var(--text-section)]">Chega bagunçado. Entra conferido.</h2>
        <p className="mt-3 max-w-none text-t-muted">Escolha o que chegou e veja o agente separar os dados. O que deixa dúvida, ele pergunta.</p>
        <div ref={tela} className="mt-5">
          <Janela titulo="Pedidos e notas">
            <div className="grid md:grid-cols-2">
              <div className="border-b border-t-rule p-4 sm:p-5 md:border-b-0 md:border-r">
                <h3 className="max-w-none text-sm font-medium">O que chegou</h3>
                <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Escolher o que chegou">
                  {CASOS.map(({ nome, Icone }, i) => (
                    <button key={nome} type="button" aria-pressed={i === caso} onClick={() => abrir(i)}
                      className={cn(i === caso ? CLASSE_DEMO_PRIMARIO : CLASSE_DEMO_SECUNDARIO, "px-2")}>
                      <Icone className="hidden h-4 w-4 shrink-0 min-[420px]:block" aria-hidden="true" />{nome}
                    </button>
                  ))}
                </div>
                <div key={vez} className="mt-4 min-h-40 rounded-[var(--radius-card)] border border-t-rule bg-t-paper p-4 animate-in fade-in slide-in-from-bottom-2 duration-300 sm:p-5">
                  <p className="font-mono text-xs text-t-muted">{c.origem}</p>
                  <p className={cn("mt-3 whitespace-pre-line leading-relaxed", c.mono ? "font-mono text-sm" : "text-lg")}>
                    {c.texto.split(/(\[[^\]]+\])/).map((parte, i) => {
                      if (!parte.startsWith("[")) return parte;
                      marca += 1;
                      const campo = c.ordem?.[marca] ?? marca;
                      const lido = passo > campo;
                      return (
                        <mark key={i} className={cn("rounded-sm px-0.5 text-t-ink transition-colors duration-300",
                          !lido ? "bg-transparent" : campo === 3 && escolha === null ? "bg-[#fbdcc4]" : "bg-[#cfe0fb]")}>
                          {parte.slice(1, -1)}
                        </mark>
                      );
                    })}
                  </p>
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <h3 className="max-w-none text-sm font-medium">O que o aplicativo recebe</h3>
                <dl className="mt-3 divide-y divide-t-rule">
                  {c.campos.map(([campo, valor], i) => (
                    <div key={campo} className="flex min-h-11 items-center justify-between gap-3">
                      <dt className="text-t-muted">{campo}</dt>
                      <dd className="flex items-center gap-2 font-medium">
                        {passo > i ? (
                          <span key={vez} className="flex items-center gap-2 animate-in fade-in slide-in-from-left-3 duration-300">{valor}<Check className="h-4 w-4 text-[#14804f]" aria-hidden="true" /></span>
                        ) : passo === i && visto ? <LoaderCircle className="h-4 w-4 animate-spin text-t-accent" aria-label="Lendo" /> : null}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div role="status" className="mt-3 min-h-32">
                  {passo === 4 && (escolha === null ? (
                    <div className="border-l-2 border-[#c25a0a] pl-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <p className="flex items-center gap-2 font-medium"><CircleHelp className="h-4 w-4 shrink-0 text-[#c25a0a]" aria-hidden="true" />{c.duvida.campo}</p>
                      <p className="mt-1 text-t-muted">{c.duvida.texto} O que você faz?</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {c.opcoes.map((o, i) => (
                          <button key={o.rotulo} type="button" onClick={() => decidir(i)} className={i ? CLASSE_DEMO_SECUNDARIO : CLASSE_DEMO_PRIMARIO}>{o.rotulo}</button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p ref={resultado} tabIndex={-1} className="border-l-2 border-[#14804f] pl-4 font-medium text-[#14804f] outline-none animate-in fade-in duration-300">{c.opcoes[escolha].efeito}</p>
                  ))}
                </div>
              </div>
            </div>
          </Janela>
        </div>
      </div>
    </section>
  );
}
