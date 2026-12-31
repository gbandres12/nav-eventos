import Link from "next/link";
import { Pencil } from "lucide-react";
import { ActionForm, Campo } from "@/components/admin/action-form";
import { Empty, PageHeader, Stat } from "@/components/ui";
import { despesas, resultadoEvento } from "@/lib/data/eventos";
import { apagarDespesaAction, salvarDespesaAction } from "@/lib/eventos-actions";
import { dateShort, localDayKey, money, time } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Despesas e resultado" };

const CATEGORIAS: Record<string, string> = {
  COMBUSTIVEL: "Combustível", ALUGUEL: "Aluguel da lancha", TRIPULACAO: "Tripulação", ALIMENTACAO: "Alimentação", PORTO: "Porto e taxas",
  DIVULGACAO: "Divulgação", MANUTENCAO: "Manutenção", OUTROS: "Outros",
};
const dia = (d: string) => d.split("-").reverse().join("/");
const cor = (v: number) => (v < 0 ? "text-red-700" : "text-emerald-700");

export default async function Despesas({ searchParams }: PageProps<"/admin/despesas">) {
  await garantirAcesso("/admin/despesas");
  const { editar } = await searchParams;
  const [lista, r] = await Promise.all([despesas(), resultadoEvento()]);
  const e = lista.find((d) => d.id === editar);
  const nomeViagem = (id: string) => {
    const v = r.viagens.find((x) => x.id === id);
    return v ? `${dateShort(v.partida)} ${v.nome}` : "Evento inteiro";
  };
  const viagens = r.viagens.filter((v) => v.status !== "CANCELADA" || v.vendido || v.despesas || v.id === e?.viagemId);

  return (
    <>
      <PageHeader title="Despesas e resultado" subtitle="O que entrou, o que saiu e o que sobra" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Vendido" value={money(r.vendido)} hint={r.multas > 0 ? `Mais ${money(r.multas)} de multas de cancelamento` : "Passagens pagas"} />
        <Stat label="Despesas" value={money(r.gasto)} />
        <Stat label="Resultado" value={<span className={cor(r.resultado)}>{money(r.resultado)}</span>} hint={r.multas > 0 ? "Vendido, mais multas, menos despesas" : "Vendido menos despesas"} />
        <Stat label="Ainda a receber" value={money(r.aReceber)} hint="Reservas não pagas, fora do resultado" />
      </div>

      <section className="card mt-6 p-5">
        <h2 className="font-bold">{e ? "Editar despesa" : "Lançar despesa"}</h2>
        <ActionForm key={e?.id ?? "nova"} action={salvarDespesaAction} submit={e ? "Salvar" : "Lançar"} manterValores limparAoSalvar={!e} className="mt-4">
          {e && <input type="hidden" name="id" value={e.id} />}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Campo label="Com o que foi" className="lg:col-span-2"><input name="descricao" required minLength={2} defaultValue={e?.descricao} placeholder="Ex.: 500 litros de diesel" className="input" /></Campo>
            <Campo label="Valor (R$)"><input name="valor" required inputMode="decimal" defaultValue={e?.valor.toFixed(2).replace(".", ",")} placeholder="0,00" className="input" /></Campo>
            <Campo label="Data"><input name="data" type="date" required defaultValue={e?.data ?? localDayKey(new Date())} className="input" /></Campo>
            <Campo label="De qual viagem" className="lg:col-span-2">
              <select name="viagemId" defaultValue={e?.viagemId ?? ""} className="input" aria-label="De qual viagem">
                <option value="">Evento inteiro</option>
                {viagens.map((v) => <option key={v.id} value={v.id}>{dateShort(v.partida)} {time(v.partida)} · {v.nome} · {v.lancha}</option>)}
              </select>
            </Campo>
            <Campo label="Tipo">
              <select name="categoria" defaultValue={e?.categoria ?? "COMBUSTIVEL"} className="input">{Object.entries(CATEGORIAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </Campo>
            <Campo label="Fornecedor (opcional)"><input name="fornecedor" defaultValue={e?.fornecedor} className="input" /></Campo>
          </div>
        </ActionForm>
        {e && <Link href="/admin/despesas" className="mt-3 inline-block text-sm text-slate-500 hover:underline">Fechar</Link>}
      </section>

      <section className="card mt-6 overflow-x-auto">
        <h2 className="p-5 pb-3 font-bold">Resultado por viagem</h2>
        <table className="table-base">
          <thead><tr><th>Viagem</th><th className="text-right">Passageiros</th><th className="text-right">Vendido</th><th className="text-right">A receber</th><th className="text-right">Despesas</th><th className="text-right">Resultado</th></tr></thead>
          <tbody>
            {viagens.length === 0 && <tr><td colSpan={6} className="text-center text-sm text-slate-500">Nenhuma viagem criada.</td></tr>}
            {viagens.map((v) => (
              <tr key={v.id}>
                <td className="whitespace-nowrap"><Link href={`/admin/viagens/${v.id}`} className="font-medium hover:text-rio-700">{v.nome}</Link><p className="text-xs text-slate-500">{dateShort(v.partida)} {time(v.partida)} · {v.lancha}</p></td>
                <td className="text-right tabular-nums">{v.passageiros}</td>
                <td className="text-right tabular-nums">{money(v.vendido)}</td>
                <td className="text-right tabular-nums">{money(v.aReceber)}</td>
                <td className="text-right tabular-nums">{money(v.despesas)}</td>
                <td className={`text-right font-semibold tabular-nums ${cor(v.vendido - v.despesas)}`}>{money(v.vendido - v.despesas)}</td>
              </tr>
            ))}
            {r.gerais > 0 && <tr><td colSpan={4}>Despesas do evento inteiro</td><td className="text-right tabular-nums">{money(r.gerais)}</td><td className="text-right font-semibold tabular-nums text-red-700">{money(-r.gerais)}</td></tr>}
          </tbody>
        </table>
      </section>

      <h2 className="mt-8 mb-3 font-bold">Despesas lançadas</h2>
      {lista.length === 0 ? (
        <Empty>Nenhuma despesa lançada.</Empty>
      ) : (
        <ul className="card divide-y divide-slate-100">
          {lista.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm">
              <span className="min-w-48 flex-1"><strong>{d.descricao}</strong><span className="block text-xs text-slate-500">{dia(d.data)} · {CATEGORIAS[d.categoria] ?? d.categoria} · {nomeViagem(d.viagemId)}{d.fornecedor && ` · ${d.fornecedor}`}</span></span>
              <span className="font-semibold tabular-nums">{money(d.valor)}</span>
              <Link href={`/admin/despesas?editar=${d.id}`} aria-label={`Editar ${d.descricao}`} className="btn-ghost py-1.5"><Pencil size={15} /></Link>
              <ActionForm action={apagarDespesaAction} submit="Apagar" botaoClassName="btn py-1.5 text-red-700 hover:bg-red-50" className="[&>div]:mt-0" confirmar={`Apagar "${d.descricao}" (${money(d.valor)})?`}>
                <input type="hidden" name="id" value={d.id} />
              </ActionForm>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
