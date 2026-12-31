"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Loader2, Plus, Trash2, TriangleAlert, Wand2 } from "lucide-react";
import { QR } from "@/components/qr";
import { SeatMap } from "@/components/seat-map";
import type { Caravana, Inscrito, Pacote, ViagemVenda } from "@/lib/data/eventos";
import { buscarInscritosAction, venderEventoAction } from "@/lib/eventos-actions";
import { date, money, time, weekday } from "@/lib/format";
import { brCodePix, type RecebedorPix } from "@/lib/pix";
import type { MetodoPagamento, TipoPassageiro } from "@/lib/types";
import { Campo } from "./action-form";

const TIPOS: [TipoPassageiro, string][] = [["INTEIRA", "Inteira"], ["CRIANCA", "Criança"], ["IDOSO", "Idoso"], ["ESTUDANTE", "Estudante"], ["PCD", "PCD"], ["COLO", "Criança de colo"]];
const METODOS: [MetodoPagamento, string][] = [["PIX", "PIX"], ["DINHEIRO", "Dinheiro"], ["CARTAO_CREDITO", "Crédito"], ["CARTAO_DEBITO", "Débito"]];

type Pax = { key: number; nome: string; documento: string; telefone: string; nascimento: string; tipo: TipoPassageiro; assentos: Record<string, string> };
const vazio = (key: number, p?: Inscrito): Pax => ({ key, nome: p?.nome ?? "", documento: p?.documento ?? "", telefone: p?.telefone ?? "", nascimento: p?.nascimento ?? "", tipo: "INTEIRA", assentos: {} });
const reais = (v: number) => Math.round(v * 100) / 100;
const valorDigitado = (v: string) => Math.max(0, Number(v.includes(",") ? v.replace(/\./g, "").replace(",", ".") : v) || 0);

type Props = {
  viagens: ViagemVenda[];
  pacotes: Pacote[];
  caravanas: Caravana[];
  descontos: Record<TipoPassageiro, number>;
  isentosTaxa: Record<TipoPassageiro, boolean>;
  pix: RecebedorPix | null;
  inicial: { viagemId: string; caravanaId: string; passageiro?: Inscrito };
};

export function VendaEvento({ viagens, pacotes, caravanas, descontos, isentosTaxa, pix, inicial }: Props) {
  const router = useRouter();
  const [idaId, setIdaId] = useState(() => viagens.find((v) => v.id === inicial.viagemId && !v.idaId)?.id ?? "");
  const [voltaId, setVoltaId] = useState(() => viagens.find((v) => v.id === inicial.viagemId && v.idaId)?.id ?? "");
  const [pacoteId, setPacoteId] = useState("");
  const [caravanaId, setCaravanaId] = useState(() => (caravanas.some((c) => c.id === inicial.caravanaId) ? inicial.caravanaId : ""));
  const [pax, setPax] = useState<Pax[]>(() => [vazio(1, inicial.passageiro)]);
  const seq = useRef(2);
  const [ativo, setAtivo] = useState(1); // quem recebe a próxima poltrona clicada
  const [aba, setAba] = useState("");
  const [outroPagador, setOutroPagador] = useState(false);
  const [comprador, setComprador] = useState({ nome: "", documento: "", telefone: "", email: "" });
  const [metodo, setMetodo] = useState<MetodoPagamento>("PIX");
  const [pago, setPago] = useState(true);
  const [desconto, setDesconto] = useState("");
  const [erro, setErro] = useState("");
  const [pending, start] = useTransition();

  const idas = viagens.filter((v) => !v.idaId);
  const voltas = viagens.filter((v) => v.idaId);
  const escolhidas = [idaId, voltaId].map((id) => viagens.find((v) => v.id === id)).filter((v): v is ViagemVenda => !!v);
  const pacote = pacotes.find((p) => p.id === pacoteId);
  const caravana = caravanas.find((c) => c.id === caravanaId);
  const grupoPaga = caravana?.pagamento === "GRUPO" && !outroPagador;
  const comMapa = escolhidas.filter((v) => !v.assentoLivre && v.assentos.length);
  const mapa = comMapa.find((v) => v.id === aba) ?? comMapa[0];
  const codigos = useMemo(() => new Map(viagens.flatMap((v) => v.assentos.map((a) => [a.id, a.codigo]))), [viagens]);

  const valorDe = (p: Pax) =>
    pacote
      ? reais(pacote.valor * (1 - descontos[p.tipo]))
      : escolhidas.reduce((s, v) => s + reais(v.preco * (1 - descontos[p.tipo])) + (isentosTaxa[p.tipo] ? 0 : v.taxa) + (v.acrescimos[p.assentos[v.id]] ?? 0), 0);
  const subtotal = pax.reduce((s, p) => s + valorDe(p), 0);
  const abatido = Math.min(valorDigitado(desconto), subtotal);
  const total = reais(subtotal - abatido);

  const editar = (key: number, campos: Partial<Pax>) => setPax((l) => l.map((p) => (p.key === key ? { ...p, ...campos } : p)));

  function escolherIda(id: string) {
    setIdaId(id);
    setErro("");
    // A volta criada junto com esta ida já vem marcada
    if (id && !voltaId) setVoltaId(viagens.find((v) => v.idaId === id)?.id ?? "");
  }

  function incluir() {
    const p = vazio(seq.current++);
    setPax((l) => [...l, p]);
    setAtivo(p.key);
  }

  /** Clique no mapa: dá a poltrona a quem está selecionado e passa para o próximo sem poltrona */
  function clicar(assentoId: string) {
    if (!mapa) return;
    const dono = pax.find((p) => p.assentos[mapa.id] === assentoId);
    if (dono) {
      const { [mapa.id]: _tirada, ...resto } = dono.assentos;
      void _tirada;
      editar(dono.key, { assentos: resto });
      return setAtivo(dono.key);
    }
    const alvo = pax.find((p) => p.key === ativo && p.tipo !== "COLO") ?? pax.find((p) => p.tipo !== "COLO");
    if (!alvo) return;
    editar(alvo.key, { assentos: { ...alvo.assentos, [mapa.id]: assentoId } });
    const i = pax.indexOf(alvo);
    const proximo = [...pax.slice(i + 1), ...pax.slice(0, i)].find((p) => p.tipo !== "COLO" && !p.assentos[mapa.id]);
    if (proximo) setAtivo(proximo.key);
  }

  /** Preenche quem falta com as primeiras poltronas livres, em ordem, para o grupo ficar junto */
  function automatico() {
    if (!mapa) return;
    const usados = new Set([...mapa.ocupados, ...pax.map((p) => p.assentos[mapa.id]).filter(Boolean)]);
    const livres = [...mapa.assentos].filter((a) => !usados.has(a.id) && !mapa.acrescimos[a.id]).sort((a, b) => a.fileira - b.fileira || a.coluna - b.coluna);
    setPax((l) => l.map((p) => (p.tipo === "COLO" || p.assentos[mapa.id] || !livres.length ? p : { ...p, assentos: { ...p.assentos, [mapa.id]: livres.shift()!.id } })));
  }

  function vender() {
    setErro("");
    if (!escolhidas.length) return setErro("Escolha a viagem de ida, a de volta ou as duas.");
    if (pacote && pacote.trechos !== escolhidas.length) return setErro(pacote.trechos === 2 ? "Este pacote inclui ida e volta: escolha as duas viagens." : "Este pacote vale para um trecho só.");
    const incompleto = pax.findIndex((p) => p.nome.trim().length < 2 || p.documento.trim().length < 3);
    if (incompleto >= 0) return setErro(`Preencha o nome e o documento do passageiro ${incompleto + 1}.`);
    const quem = outroPagador
      ? comprador
      : grupoPaga && caravana
        ? { nome: caravana.responsavelNome, documento: caravana.responsavelDocumento, telefone: caravana.responsavelTelefone, email: "" }
        : { nome: pax[0].nome, documento: pax[0].documento, telefone: pax[0].telefone, email: "" };
    if (quem.nome.trim().length < 2) return setErro("Informe o nome de quem está pagando.");
    start(async () => {
      const r = await venderEventoAction({
        viagens: escolhidas.map((v) => v.id),
        pacoteId: pacote?.id,
        caravanaId: caravana?.id,
        comprador: quem,
        metodo,
        pago,
        desconto: abatido,
        passageiros: pax.map(({ nome, documento, telefone, nascimento, tipo, assentos }) => ({
          nome: nome.trim(), documento: documento.trim(), telefone: telefone.trim(), nascimento, tipo, assentos: escolhidas.map((v) => assentos[v.id] ?? null),
        })),
      });
      if (r?.erro) {
        setErro(r.erro);
        router.refresh(); // outra pessoa pode ter vendido a poltrona: atualiza o mapa
      }
    });
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold">1. Viagem</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Opcoes titulo="Ida" lista={idas} valor={idaId} escolher={escolherIda} />
            <Opcoes titulo="Volta" lista={voltas} valor={voltaId} escolher={(id) => { setVoltaId(id); setErro(""); }} />
          </div>
          {(pacotes.length > 0 || caravanas.length > 0) && (
            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
              {pacotes.length > 0 && (
                <Campo label="Pacote" dica={pacote?.descricao || "Preço fechado por pessoa"}>
                  <select value={pacoteId} onChange={(e) => setPacoteId(e.target.value)} className="input" aria-label="Pacote">
                    <option value="">Sem pacote, preço das passagens</option>
                    {pacotes.map((p) => <option key={p.id} value={p.id}>{p.nome} · {money(p.valor)} por pessoa</option>)}
                  </select>
                </Campo>
              )}
              {caravanas.length > 0 && (
                <Campo label="Caravana" dica={caravana ? (caravana.pagamento === "GRUPO" ? `${caravana.responsavelNome} paga por todos` : "Cada um paga o seu: faça um pedido por pessoa ou família") : undefined}>
                  <select value={caravanaId} onChange={(e) => setCaravanaId(e.target.value)} className="input" aria-label="Caravana">
                    <option value="">Não é caravana</option>
                    {caravanas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </Campo>
              )}
            </div>
          )}
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold">2. Passageiros</h2>
          <ul className="space-y-4">
            {pax.map((p, i) => (
              <li key={p.key} className="rounded-xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold">Passageiro {i + 1}</span>
                  {pax.length > 1 && (
                    <button type="button" onClick={() => setPax((l) => l.filter((x) => x.key !== p.key))} aria-label={`Remover passageiro ${i + 1}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-700"><Trash2 size={16} /></button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                  <div className="sm:col-span-2 lg:col-span-3"><NomeComBusca indice={i + 1} valor={p.nome} mudar={(nome) => editar(p.key, { nome })} usar={(x) => editar(p.key, { nome: x.nome, documento: x.documento, telefone: x.telefone, nascimento: x.nascimento })} /></div>
                  <Campo label="CPF ou RG" className="lg:col-span-3"><input value={p.documento} onChange={(e) => editar(p.key, { documento: e.target.value })} className="input" autoComplete="off" aria-label={`Documento do passageiro ${i + 1}`} /></Campo>
                  <Campo label="Telefone" className="lg:col-span-2"><input value={p.telefone} onChange={(e) => editar(p.key, { telefone: e.target.value })} type="tel" className="input" autoComplete="off" /></Campo>
                  <Campo label="Nascimento" className="lg:col-span-2"><input value={p.nascimento} onChange={(e) => editar(p.key, { nascimento: e.target.value })} type="date" className="input" /></Campo>
                  <Campo label="Tipo" className="lg:col-span-2">
                    <select value={p.tipo} onChange={(e) => editar(p.key, { tipo: e.target.value as TipoPassageiro, ...(e.target.value === "COLO" ? { assentos: {} } : {}) })} className="input" aria-label={`Tipo do passageiro ${i + 1}`}>
                      {TIPOS.map(([v, l]) => <option key={v} value={v}>{l}{descontos[v] >= 1 ? " (grátis)" : descontos[v] > 0 ? ` (-${Math.round(descontos[v] * 100)}%)` : ""}</option>)}
                    </select>
                  </Campo>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" onClick={incluir} className="btn-ghost mt-4"><Plus size={16} /> Adicionar passageiro</button>
        </section>

        {mapa && (
          <section className="card p-5">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <h2 className="mr-auto text-lg font-bold">3. Poltronas</h2>
              {comMapa.length > 1 && (
                <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
                  {comMapa.map((v) => (
                    <button key={v.id} type="button" aria-pressed={v.id === mapa.id} onClick={() => setAba(v.id)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${v.id === mapa.id ? "bg-white text-rio-800 shadow" : "text-slate-500"}`}>{v.id === idaId ? "Ida" : "Volta"}</button>
                  ))}
                </div>
              )}
              <button type="button" onClick={automatico} className="btn-ghost"><Wand2 size={16} /> Escolher por mim</button>
            </div>
            <p className="mb-3 text-sm text-slate-500">Toque no passageiro e depois na poltrona. Quem ficar sem poltrona recebe a primeira livre.</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {pax.filter((p) => p.tipo !== "COLO").map((p) => (
                <button key={p.key} type="button" aria-pressed={p.key === ativo} onClick={() => setAtivo(p.key)} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${p.key === ativo ? "border-rio-600 bg-rio-50 font-semibold text-rio-900" : "border-slate-200 bg-white text-slate-600"}`}>
                  {p.nome.trim().split(" ")[0] || `Passageiro ${pax.indexOf(p) + 1}`}
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.assentos[mapa.id] ? "bg-rubro-500 text-white" : "bg-slate-100 text-slate-500"}`}>{codigos.get(p.assentos[mapa.id]) ?? "sem poltrona"}</span>
                </button>
              ))}
            </div>
            <SeatMap assentos={mapa.assentos} colunas={mapa.colunas} ocupados={mapa.ocupados} selecionados={pax.map((p) => p.assentos[mapa.id]).filter(Boolean)} onToggle={clicar} />
          </section>
        )}

        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold">{mapa ? 4 : 3}. Pagamento</h2>
          <p className="text-sm">
            Recibo em nome de <strong>{outroPagador ? comprador.nome || "…" : grupoPaga ? caravana!.responsavelNome : pax[0].nome || "Passageiro 1"}</strong>
            <button type="button" onClick={() => setOutroPagador(!outroPagador)} className="ml-3 font-semibold text-rio-700 hover:underline">{outroPagador ? "Desfazer" : "Outra pessoa paga"}</button>
          </p>
          {outroPagador && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {([["nome", "Nome de quem paga"], ["documento", "CPF ou CNPJ"], ["telefone", "Telefone"], ["email", "E-mail (opcional)"]] as const).map(([k, l]) => (
                <Campo key={k} label={l}><input value={comprador[k]} onChange={(e) => setComprador({ ...comprador, [k]: e.target.value })} className="input" aria-label={l} /></Campo>
              ))}
            </div>
          )}
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <fieldset>
              <legend className="label">Situação</legend>
              <div className="grid gap-2">
                {([[true, "Já pagou", "Emite os bilhetes agora"], [false, "Vai pagar depois", "Guarda as poltronas; os bilhetes saem quando você receber"]] as const).map(([v, t, desc]) => (
                  <label key={t} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${pago === v ? "border-rio-600 bg-rio-50" : "border-slate-200"}`}>
                    <input type="radio" name="pago" checked={pago === v} onChange={() => setPago(v)} className="mt-0.5 h-4 w-4 accent-rio-700" />
                    <span><span className="block text-sm font-semibold">{t}</span><span className="block text-xs text-slate-500">{desc}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="space-y-4">
              {pago && (
                <fieldset>
                  <legend className="label">Forma de pagamento</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {METODOS.map(([v, l]) => <button key={v} type="button" aria-pressed={metodo === v} onClick={() => setMetodo(v)} className={metodo === v ? "btn-primary" : "btn-ghost"}>{l}</button>)}
                  </div>
                </fieldset>
              )}
              <Campo label="Desconto (R$)"><input value={desconto} onChange={(e) => setDesconto(e.target.value)} inputMode="decimal" placeholder="0,00" className="input" aria-label="Desconto" /></Campo>
            </div>
          </div>
        </section>
      </div>

      <aside className="card p-5 xl:sticky xl:top-6">
        <h2 className="mb-3 font-bold">Resumo</h2>
        {escolhidas.length === 0 && <p className="text-sm text-slate-500">Escolha a viagem para ver o valor.</p>}
        <ul className="space-y-2 text-sm">
          {escolhidas.map((v) => (
            <li key={v.id}>
              <p className="font-semibold">{v.id === idaId ? "Ida" : "Volta"}: {v.nome}</p>
              <p className="text-slate-500">{weekday(v.partida)} {date(v.partida)} às {time(v.partida)} · {v.lancha}</p>
            </li>
          ))}
        </ul>
        {escolhidas.length > 0 && (
          <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
            {pax.map((p, i) => (
              <div key={p.key} className="flex justify-between gap-3"><dt className="truncate text-slate-600">{p.nome || `Passageiro ${i + 1}`}</dt><dd className="tabular-nums">{money(valorDe(p))}</dd></div>
            ))}
            {abatido > 0 && <div className="flex justify-between text-emerald-700"><dt>Desconto</dt><dd className="tabular-nums">−{money(abatido)}</dd></div>}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-lg font-bold"><dt>Total</dt><dd className="tabular-nums">{money(total)}</dd></div>
          </dl>
        )}
        {pago && metodo === "PIX" && total > 0 && pix && (
          <div className="mt-4 rounded-xl bg-slate-50 p-4 text-center">
            <div className="mx-auto w-fit bg-white p-2"><QR value={brCodePix(pix, { valor: total, txid: "EVENTO" })} size={150} /></div>
            <p className="mt-2 text-xs text-slate-600">Só confirme depois de ver o PIX no banco.</p>
          </div>
        )}
        {erro && <p role="alert" className="mt-4 flex gap-2 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700"><TriangleAlert size={16} className="mt-0.5 shrink-0" /> {erro}</p>}
        <button type="button" onClick={vender} disabled={pending || !escolhidas.length} className="btn-primary mt-4 w-full py-3.5 text-base">
          {pending && <Loader2 size={18} className="animate-spin" />}
          {pago ? "Confirmar venda" : "Reservar"}
        </button>
      </aside>
    </div>
  );
}

function Opcoes({ titulo, lista, valor, escolher }: { titulo: string; lista: ViagemVenda[]; valor: string; escolher: (id: string) => void }) {
  return (
    <fieldset>
      <legend className="label">{titulo}</legend>
      <div className="space-y-2">
        {lista.length === 0 && <p className="text-sm text-slate-500">Nenhuma viagem de {titulo.toLowerCase()} à venda.</p>}
        {lista.map((v) => {
          const sel = v.id === valor;
          const cheia = v.livres <= 0;
          return (
            <button key={v.id} type="button" disabled={cheia} aria-pressed={sel} onClick={() => escolher(sel ? "" : v.id)} className={`w-full rounded-xl border p-3 text-left transition disabled:opacity-50 ${sel ? "border-rio-600 bg-rio-50 ring-1 ring-rio-600" : "border-slate-200 hover:border-rio-300"}`}>
              <span className="flex items-baseline justify-between gap-2"><span className="text-sm font-bold">{v.nome}</span><span className="text-sm font-bold tabular-nums">{money(v.preco + v.taxa)}</span></span>
              <span className="mt-0.5 block text-xs text-slate-600">{weekday(v.partida)} {date(v.partida)} às {time(v.partida)}</span>
              <span className="block text-xs text-slate-500">{v.lancha} · {cheia ? "lotada" : `${v.livres} ${v.livres === 1 ? "lugar livre" : "lugares livres"}`}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Nome com sugestões de quem já está inscrito no evento */
function NomeComBusca({ indice, valor, mudar, usar }: { indice: number; valor: string; mudar: (v: string) => void; usar: (x: Inscrito) => void }) {
  const [busca, setBusca] = useState("");
  const [lista, setLista] = useState<Inscrito[]>([]);
  useEffect(() => {
    if (busca.trim().length < 3) return;
    let vale = true;
    const t = setTimeout(async () => {
      const r = await buscarInscritosAction(busca);
      if (vale) setLista(r);
    }, 350);
    return () => {
      vale = false;
      clearTimeout(t);
    };
  }, [busca]);
  const mostrar = busca.trim().length >= 3 ? lista : [];
  return (
    <div className="relative">
      <label className="label" htmlFor={`nome-${indice}`}>Nome completo</label>
      <input id={`nome-${indice}`} value={valor} onChange={(e) => { mudar(e.target.value); setBusca(e.target.value); }} onBlur={() => setTimeout(() => setBusca(""), 200)} className="input" autoComplete="off" placeholder="Digite para buscar um inscrito" />
      {mostrar.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {mostrar.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => { usar(x); setBusca(""); }} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-rio-50"><strong>{x.nome}</strong> <span className="text-slate-500">· {x.documento}</span></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
