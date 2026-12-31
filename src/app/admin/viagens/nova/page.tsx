import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ActionForm, Campo } from "@/components/admin/action-form";
import { ViagemEventoForm } from "@/components/admin/viagem-evento-form";
import { Empty, PageHeader } from "@/components/ui";
import { viagemAvulsaAction } from "@/lib/admin-actions";
import { localDayKey } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";
import { embarcacoes as listarEmbarcacoes, linhas as listarLinhas } from "@/lib/data/catalogo";

export const metadata = { title: "Nova viagem" };

export default async function NovaViagem({ searchParams }: PageProps<"/admin/viagens/nova">) {
  const op = await garantirAcesso("/admin/viagens/nova");
  const porLinha = (await searchParams).linha === "1" && op.setores.includes("ROTAS");
  const lanchas = (await listarEmbarcacoes())
    .filter((e) => e.status === "ATIVA")
    .map((e) => ({ id: e.id, nome: e.nome, poltronas: e.assentoLivre ? `assento livre, ${e.capacidadePassageiros} lugares` : `${e.assentos.length} poltronas` }));
  const hoje = localDayKey(new Date());
  return (
    <>
      <Link href="/admin/viagens" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-rio-700"><ChevronLeft size={16} /> Viagens</Link>
      <PageHeader
        title="Nova viagem"
        subtitle={porLinha ? "Saída avulsa de uma linha com paradas" : "Ida e volta de uma vez, cada uma com seu horário e preço"}
        actions={op.setores.includes("ROTAS") && <Link href={porLinha ? "/admin/viagens/nova" : "/admin/viagens/nova?linha=1"} className="btn-ghost">{porLinha ? "Ida e volta" : "Usar uma linha com paradas"}</Link>}
      />
      {lanchas.length === 0 ? (
        <Empty>
          Antes, cadastre a lancha. <Link href="/admin/embarcacoes/nova" className="font-semibold text-rio-700 hover:underline">Cadastrar lancha</Link>
        </Empty>
      ) : porLinha ? (
        <div className="card max-w-2xl p-6">
          <ActionForm action={viagemAvulsaAction} submit="Criar viagem">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo label="Linha" className="sm:col-span-2">
                <select name="linhaId" required className="input">
                  {(await listarLinhas()).filter((l) => l.ativa).map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
                </select>
              </Campo>
              <Campo label="Lancha" className="sm:col-span-2">
                <select name="embarcacaoId" required className="input">{lanchas.map((e) => <option key={e.id} value={e.id}>{e.nome} · {e.poltronas}</option>)}</select>
              </Campo>
              <Campo label="Data da saída"><input name="dia" type="date" required min={hoje} className="input" /></Campo>
              <Campo label="Hora da saída"><input name="hora" type="time" required className="input" /></Campo>
            </div>
          </ActionForm>
        </div>
      ) : (
        <ViagemEventoForm lanchas={lanchas} hoje={hoje} />
      )}
    </>
  );
}
