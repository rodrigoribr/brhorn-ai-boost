import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Moldura das demonstrações: a janela de um aplicativo, com o aviso de que é um exemplo. */
export const Janela = ({ titulo, children, className }: { titulo: ReactNode; children: ReactNode; className?: string }) => (
  <div className={cn("flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-t-rule bg-[#fffdf8] text-t-ink shadow-[var(--shadow-float)]", className)}>
    <div className="flex min-h-11 items-center justify-between gap-3 bg-t-ink px-4 text-t-paper sm:px-5">
      <p className="font-medium">{titulo}</p>
      <p className="shrink-0 font-mono text-xs opacity-80">Exemplo ilustrativo</p>
    </div>
    {children}
  </div>
);
