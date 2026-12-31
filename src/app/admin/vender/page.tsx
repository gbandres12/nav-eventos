import Link from "next/link";
import { VendaEvento } from "@/components/admin/venda-evento";
import { Empty, PageHeader } from "@/components/ui";
import { caravanas, inscrito, pacotes, viagensParaVenda } from "@/lib/data/eventos";
import { configPix } from "@/lib/data/pix";
import { getConfig } from "@/lib/data/utils";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Vender passagens" };

export default async function Vender({ searchParams }: PageProps<"/admin/vender">) {
  const op = await garantirAcesso("/admin/vender");
  const sp = await searchParams;
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const [viagens, listaPacotes, listaCaravanas, config, pix, pessoa] = await Promise.all([
    viagensParaVenda(),
    pacotes(true),
    caravanas(true),
    getConfig(),
    configPix(),
    /^[0-9a-f-]{36}$/i.test(s("passageiro")) ? inscrito(s("passageiro")) : null,
  ]);
  return (
    <>
      <PageHeader title="Vender passagens" subtitle="Ida, volta ou as duas no mesmo pedido" />
      {viagens.length === 0 ? (
        <Empty>
          Nenhuma viagem aberta para venda.{" "}
          {op.papel === "ADMIN" && <Link href="/admin/viagens/nova" className="font-semibold text-rio-700 hover:underline">Criar viagem</Link>}
        </Empty>
      ) : (
        <VendaEvento
          viagens={viagens}
          pacotes={listaPacotes}
          caravanas={listaCaravanas}
          descontos={config.valores.descontos}
          isentosTaxa={config.valores.isentosTaxa}
          pix={pix.recebedor}
          inicial={{ viagemId: s("viagem"), caravanaId: s("caravana"), passageiro: pessoa ?? undefined }}
        />
      )}
    </>
  );
}
