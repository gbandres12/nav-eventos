import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { LanchaNovaForm } from "@/components/admin/lancha-nova-form";
import { PageHeader } from "@/components/ui";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Nova lancha" };

export default async function NovaEmbarcacao() {
  await garantirAcesso("/admin/embarcacoes");
  return (
    <>
      <Link href="/admin/embarcacoes" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-rio-700"><ChevronLeft size={16} /> Lanchas</Link>
      <PageHeader title="Nova lancha" subtitle="O mapa de poltronas sai pronto; depois você pode ajustar uma por uma" />
      <LanchaNovaForm />
    </>
  );
}
