import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { EditorMapa } from "@/components/admin/editor-mapa";
import { EmbarcacaoForm } from "@/components/admin/embarcacao-form";
import { Badge, PageHeader } from "@/components/ui";
import { garantirAcesso } from "@/lib/sessao";
import { embarcacao as buscarEmbarcacao } from "@/lib/data/catalogo";
import { comodos as listarComodos } from "@/lib/data/frota";
import { money } from "@/lib/format";

export const metadata = { title: "Lancha" };

export default async function EditarEmbarcacao({ params, searchParams }: PageProps<"/admin/embarcacoes/[id]">) {
  const op = await garantirAcesso("/admin/embarcacoes");
  const nova = (await searchParams).nova === "1";
  const { id } = await params;
  const e = await buscarEmbarcacao(id);
  if (!e) notFound();
  const cms = await listarComodos(e.id);
  return (
    <>
      <Link href="/admin/embarcacoes" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-rio-700"><ChevronLeft size={16} /> Lanchas</Link>
      <PageHeader title={e.nome} subtitle={<span className="flex items-center gap-2">{`${e.assentos.length} poltronas · lotação ${e.capacidadePassageiros}`} <Badge status={e.status} /></span>} />

      {nova && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
          <span><strong>Lancha cadastrada.</strong> Confira o mapa abaixo ou siga para criar a viagem.</span>
          <Link href="/admin/viagens/nova" className="btn-primary">Criar viagem</Link>
        </div>
      )}

      <div className="card p-6">
        <h2 className="mb-4 font-bold">Dados da lancha</h2>
        <EmbarcacaoForm e={e} />
      </div>

      <div className="card mt-6 p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-bold">Mapa de poltronas</h2>
          <p className="text-sm text-slate-500">Poltronas com passagem vendida para viagens futuras não podem ser removidas.</p>
        </div>
        {e.assentos.length > e.capacidadePassageiros && (
          <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            O mapa tem {e.assentos.length} poltronas, mas a lotação cadastrada é {e.capacidadePassageiros}: a venda para quando atinge a lotação.
          </p>
        )}
        {!e.assentoLivre && e.assentos.length > 0 && e.assentos.length < e.capacidadePassageiros && (
          <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            A lotação é {e.capacidadePassageiros}, mas o mapa tem só {e.assentos.length} poltronas: a venda para em {e.assentos.length} passageiros (fora criança de colo). Se faltam poltronas, aumente as fileiras, pinte as novas e salve o mapa.
          </p>
        )}
        {e.assentoLivre ? <p className="text-sm text-slate-500">Esta lancha usa assento livre, sem poltrona numerada.</p> : <EditorMapa embarcacaoId={e.id} assentos={e.assentos} colunasIniciais={e.colunasMapa} comodos={cms.filter((c) => c.ativo).map(({ id, nome, cor, acrescimo }) => ({ id, nome, cor, acrescimo }))} />}
      </div>

      {op.setores.includes("ROTAS") && (
      <div className="card mt-6 overflow-x-auto">
        <div className="flex items-center justify-between p-5">
          <h2 className="font-bold">Cômodos desta embarcação</h2>
          <Link href={`/admin/comodos?embarcacao=${e.id}`} className="text-sm font-semibold text-rio-700 hover:underline">Gerenciar cômodos</Link>
        </div>
        <table className="table-base">
          <thead><tr><th>Cômodo</th><th>Descrição</th><th className="text-right">Acréscimo</th><th className="text-right">Poltronas</th></tr></thead>
          <tbody>
            {cms.map((c) => (
              <tr key={c.id}>
                <td className="font-semibold">{c.nome}</td>
                <td className="text-slate-600">{c.descricao}</td>
                <td className="text-right tabular-nums">{c.acrescimo ? `+${money(c.acrescimo)}` : "—"}</td>
                <td className="text-right tabular-nums">{e.assentos.filter((a) => a.comodoId === c.id).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </>
  );
}
