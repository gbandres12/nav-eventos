"use client";

import { useState, useTransition } from "react";
import { ArrowLeftRight, Loader2 } from "lucide-react";
import { SeatMap } from "@/components/seat-map";
import { Badge } from "@/components/ui";
import type { MapaTroca } from "@/lib/data/eventos";
import type { PassagemPublica } from "@/lib/data/pedidos";
import { trocarPoltronaAction } from "@/lib/eventos-actions";
import { date, label, money, time, weekday } from "@/lib/format";

type Item = PassagemPublica & { viagemId: string; assentoId: string; podeTrocar: boolean };

/** Passagens do pedido separadas por viagem, com a troca de poltrona no próprio mapa */
export function PassagensPedido({ codigo, itens, mapas }: { codigo: string; itens: Item[]; mapas: Record<string, MapaTroca> }) {
  const [trocando, setTrocando] = useState("");
  const [nova, setNova] = useState("");
  const [erro, setErro] = useState("");
  const [pending, start] = useTransition();
  const viagens = [...new Set([...itens].sort((a, b) => a.saida.localeCompare(b.saida)).map((x) => x.viagemId))];

  function abrir(id: string) {
    setTrocando(trocando === id ? "" : id);
    setNova("");
    setErro("");
  }

  return (
    <div className="space-y-6">
      {viagens.map((v, i) => {
        const lista = itens.filter((x) => x.viagemId === v);
        const p0 = lista[0];
        const mapa = mapas[v];
        const alvo = lista.find((x) => x.id === trocando);
        return (
          <section key={v} className="card overflow-hidden">
            <div className="p-5 pb-3">
              <h2 className="font-bold">{viagens.length > 1 ? (i === 0 ? "Ida: " : "Volta: ") : ""}{p0.origemCidade} → {p0.destinoCidade}</h2>
              <p className="text-sm text-slate-500">{weekday(p0.saida)} {date(p0.saida)} às {time(p0.saida)} · {p0.embarcacao} · {p0.portoEmbarque}</p>
            </div>
            <ul className="divide-y divide-slate-100 border-t border-slate-100">
              {lista.map((x) => (
                <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm">
                  <span className="grid h-10 min-w-10 place-items-center rounded-lg bg-rio-50 px-2 font-bold text-rio-800">{x.assento === "COLO" ? "Colo" : x.assento === "LIVRE" ? "Livre" : x.assento}</span>
                  <span className="min-w-40 flex-1"><strong className="block">{x.nome}</strong><span className="text-xs text-slate-500">{x.documento} · {label(x.tipo)}</span></span>
                  <span className="tabular-nums">{money(x.valor + x.taxaEmbarque)}</span>
                  <Badge status={x.status} />
                  {x.podeTrocar && mapa && (
                    <button type="button" onClick={() => abrir(x.id)} aria-expanded={trocando === x.id} className="btn-ghost py-1.5"><ArrowLeftRight size={15} /> Trocar poltrona</button>
                  )}
                </li>
              ))}
            </ul>
            {alvo && mapa && (
              <div className="border-t border-slate-200 bg-slate-50 p-5">
                <p className="mb-3 text-sm">Nova poltrona de <strong>{alvo.nome}</strong> (hoje na {alvo.assento}):</p>
                <SeatMap assentos={mapa.assentos} colunas={mapa.colunas} ocupados={mapa.ocupados} selecionados={nova ? [nova] : []} onToggle={(id) => setNova(id === nova ? "" : id)} />
                {erro && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{erro}</p>}
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!nova || pending}
                    onClick={() => start(async () => {
                      const r = await trocarPoltronaAction(codigo, alvo.id, nova);
                      if (r?.erro) setErro(r.erro);
                      else setTrocando("");
                    })}
                  >
                    {pending && <Loader2 size={16} className="animate-spin" />}
                    {nova ? `Mudar para ${mapa.assentos.find((a) => a.id === nova)?.codigo}` : "Escolha no mapa"}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => abrir(alvo.id)}>Fechar</button>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
