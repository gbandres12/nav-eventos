import Link from "next/link";
import { CaravanaForm } from "@/components/admin/caravana-form";
import { Empty, PageHeader } from "@/components/ui";
import { caravanas } from "@/lib/data/eventos";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Caravanas" };

export default async function Caravanas() {
  await garantirAcesso("/admin/caravanas");
  const lista = await caravanas();
  return (
    <>
      <PageHeader title="Caravanas" subtitle="Grupos com um responsável, com a lista de quem vai e quanto falta pagar" />
      <details open={lista.length === 0} className="card mb-6 p-5">
        <summary className="cursor-pointer font-bold">Nova caravana</summary>
        <CaravanaForm />
      </details>
      {lista.length === 0 ? (
        <Empty>Nenhuma caravana ainda.</Empty>
      ) : (
        <ul className="card divide-y divide-slate-100">
          {lista.map((c) => (
            <li key={c.id}>
              <Link href={`/admin/caravanas/${c.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-5 hover:bg-slate-50">
                <span className="flex-1"><strong>{c.nome}</strong>{!c.ativa && <span className="ml-2 text-xs text-slate-500">encerrada</span>}<span className="block text-sm text-slate-500">{c.responsavelNome}{c.responsavelTelefone && ` · ${c.responsavelTelefone}`}</span></span>
                <span className="text-sm text-slate-500">{c.pagamento === "GRUPO" ? "Responsável paga" : "Cada um paga o seu"}</span>
                <span className="text-sm font-semibold text-rio-700">Abrir</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
