import type { Embarcacao } from "./types";

/** Lugares que dá para vender: com poltrona numerada, a venda para quando acabam as poltronas, mesmo que a lotação seja maior */
export function lugaresAVenda(e?: Pick<Embarcacao, "assentoLivre" | "assentos" | "capacidadePassageiros">) {
  if (!e) return 0;
  return e.assentoLivre || !e.assentos.length ? e.capacidadePassageiros : Math.min(e.capacidadePassageiros, e.assentos.length);
}

/** Criança de colo não ocupa poltrona, então a conta pode passar do total: para em 100% */
export const ocupacao = (pessoas: number, lugares: number) => (lugares ? Math.min(100, Math.round((pessoas / lugares) * 100)) : 0);
