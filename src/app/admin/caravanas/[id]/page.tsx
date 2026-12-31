import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ShoppingCart } from "lucide-react";
import { CaravanaForm } from "@/components/admin/caravana-form";
import { Badge, Empty, PageHeader, Stat } from "@/components/ui";
import { caravanaDetalhe } from "@/lib/data/eventos";
import { dateShort, money } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Caravana" };

export default async function CaravanaPagina({ params }: PageProps<"/admin/caravanas/[id]">) {
  const op = await garantirAcesso("/admin/caravanas");
  const { id } = await params;
  const c = /^[0-9a-f-]{36}$/i.test(id) ? await caravanaDetalhe(id) : null;
  if (!c) notFound();
  const soma = (st: string) => c.pedidos.filter((p) => p.status === st).reduce((s, p) => s + p.total, 0);
  const pessoas = new Set(c.pedidos.flatMap((p) => p.passagens.map((x) => x.documento.replace(/\W/g, "").toUpperCase() || x.nome)));
  return (
    <>
      <Link href="/admin/caravanas" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-rio-700"><ChevronLeft size={16} /> Caravanas</Link>
      <PageHeader
        title={c.nome}
        subtitle={`${c.responsavelNome}${c.responsavelTelefone ? ` · ${c.responsavelTelefone}` : ""} · ${c.pagamento === "GRUPO" ? "o responsável paga por todos" : "cada um paga o seu"}`}
        actions={c.ativa && <Link href={`/admin/vender?caravana=${c.id}`} className="btn-primary"><ShoppingCart size={16} /> Vender para a caravana</Link>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pessoas" value={pessoas.size} />
        <Stat label="Recebido" value={money(soma("PAGO"))} />
        <Stat label="A receber" value={money(soma("AGUARDANDO_PAGAMENTO"))} />
      </div>
      <div className="mt-6 space-y-4">
        {c.pedidos.length === 0 && <Empty>Ninguém nesta caravana ainda.</Empty>}
        {c.pedidos.map((p) => (
          <section key={p.id} className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 p-4">
              <Link href={`/admin/pedidos/${p.codigo}`} className="flex-1 font-bold hover:text-rio-700">{p.comprador_nome}</Link>
              <span className="font-semibold tabular-nums">{money(p.total)}</span>
              <Badge status={p.status} />
            </div>
            <ul className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
              {p.passagens.map((x) => (
                <li key={x.id} className="flex flex-wrap gap-x-4 px-4 py-2.5"><span className="flex-1 font-medium">{x.nome}</span>{x.viagem && <span className="text-slate-500">{dateShort(x.viagem.partida)} {x.viagem.linha.nome}</span>}<span className="w-12 text-right font-bold">{x.assento?.codigo ?? "—"}</span></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {op.papel !== "VENDEDOR" && (
        <details className="card mt-6 p-5">
          <summary className="cursor-pointer font-bold">Dados da caravana</summary>
          <CaravanaForm c={c} />
        </details>
      )}
    </>
  );
}
