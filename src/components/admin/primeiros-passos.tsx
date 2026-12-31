import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { primeirosPassos } from "@/lib/data/eventos";
import { getConfig } from "@/lib/data/utils";

/** Roteiro de quem está começando. Olha o que já existe de verdade e some quando tudo estiver feito. */
export async function PrimeirosPassos({ setores }: { setores: string[] }) {
  if (!setores.includes("VENDAS") || !setores.includes("VIAGENS")) return null;
  const [feito, { empresa }] = await Promise.all([primeirosPassos(), getConfig()]);
  const passos = [
    { ok: !!empresa.logoUrl && !!empresa.cnpj, t: "Logo, evento e empresa", d: "Saem no bilhete e no recibo", href: "/admin/configuracoes?aba=empresa" },
    { ok: feito.lancha, t: "Cadastrar a lancha", d: "O mapa de poltronas sai pronto", href: "/admin/embarcacoes/nova" },
    { ok: feito.viagem, t: "Criar a ida e a volta", d: "Data, hora e preço de cada uma", href: "/admin/viagens/nova" },
    { ok: feito.venda, t: "Fazer a primeira venda", d: "Passageiro, poltrona e recibo", href: "/admin/vender" },
  ];
  if (passos.every((p) => p.ok)) return null;
  const atual = passos.findIndex((p) => !p.ok);
  return (
    <section className="card mb-6 p-5">
      <h2 className="mb-4 font-bold">Para começar</h2>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {passos.map((p, i) => (
          <li key={p.t}>
            <Link href={p.href} className={`flex h-full items-start gap-3 rounded-xl border p-4 ${i === atual ? "border-rio-600 bg-rio-50" : "border-slate-200 hover:border-rio-300"}`}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${p.ok ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>{p.ok ? <Check size={15} /> : i + 1}</span>
              <span className="flex-1"><span className="block text-sm font-semibold">{p.t}</span><span className="block text-xs text-slate-500">{p.d}</span></span>
              {i === atual && <ArrowRight size={16} className="mt-1 text-rio-700" />}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
