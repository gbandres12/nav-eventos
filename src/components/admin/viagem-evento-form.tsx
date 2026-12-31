"use client";

import { useState } from "react";
import { MoveLeft, MoveRight } from "lucide-react";
import { ActionForm, Campo } from "./action-form";
import { criarViagensEventoAction } from "@/lib/admin-actions";

const UFS = ["AM", "PA", "AC", "AL", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"];
const CIDADES = ["Manaus", "Parintins", "Itacoatiara", "Maués", "Coari", "Tefé", "Manacapuru", "Barreirinha", "Nhamundá", "Juruti", "Óbidos", "Santarém", "Alter do Chão"];

function Lugar({ k, titulo }: { k: "origem" | "destino"; titulo: string }) {
  return (
    <fieldset className="rounded-xl border border-slate-200 p-4">
      <legend className="px-1 text-sm font-bold">{titulo}</legend>
      <div className="grid grid-cols-[1fr_84px] gap-3">
        <Campo label="Cidade"><input name={`${k}Cidade`} required minLength={2} list="cidades" autoComplete="off" className="input" /></Campo>
        <Campo label="UF"><select name={`${k}Uf`} className="input px-2">{UFS.map((u) => <option key={u}>{u}</option>)}</select></Campo>
        <Campo label="Local de embarque" className="col-span-2"><input name={`${k}Local`} placeholder="Ex.: Porto do Ceasa" className="input" /></Campo>
      </div>
    </fieldset>
  );
}

function Trecho({ k, titulo, icone, ligado, trocar, min }: { k: "ida" | "volta"; titulo: string; icone: React.ReactNode; ligado: boolean; trocar: (v: boolean) => void; min: string }) {
  return (
    <div className={`rounded-xl border p-4 ${ligado ? "border-rio-300 bg-rio-50/50" : "border-slate-200"}`}>
      <label className="flex cursor-pointer items-center gap-3 font-bold">
        <input type="checkbox" name={`tem-${k}`} checked={ligado} onChange={(e) => trocar(e.target.checked)} className="h-4 w-4 accent-rio-700" />
        {icone} {titulo}
      </label>
      {ligado && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Campo label="Data"><input name={`${k}-dia`} type="date" required min={min} className="input" /></Campo>
          <Campo label="Hora da saída"><input name={`${k}-hora`} type="time" required className="input" /></Campo>
          <Campo label="Preço (R$)"><input name={`${k}-valor`} required inputMode="decimal" placeholder="0,00" className="input" /></Campo>
        </div>
      )}
    </div>
  );
}

export function ViagemEventoForm({ lanchas, hoje }: { lanchas: { id: string; nome: string; poltronas: string }[]; hoje: string }) {
  const [ida, setIda] = useState(true);
  const [volta, setVolta] = useState(true);
  return (
    <div className="card max-w-4xl p-6">
      <ActionForm action={criarViagensEventoAction} submit={ida && volta ? "Criar ida e volta" : ida ? "Criar ida" : "Criar volta"} manterValores>
        <datalist id="cidades">{CIDADES.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
          <Campo label="Lancha">
            <select name="embarcacaoId" required className="input">{lanchas.map((l) => <option key={l.id} value={l.id}>{l.nome} · {l.poltronas}</option>)}</select>
          </Campo>
          <Campo label="Duração (horas)"><input name="duracao" required inputMode="decimal" placeholder="Ex.: 8 ou 1,5" className="input" /></Campo>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Lugar k="origem" titulo="De onde sai" />
          <Lugar k="destino" titulo="Para onde vai" />
        </div>
        <div className="mt-5 space-y-3">
          <Trecho k="ida" titulo="Ida" icone={<MoveRight size={18} />} ligado={ida} trocar={setIda} min={hoje} />
          <Trecho k="volta" titulo="Volta" icone={<MoveLeft size={18} />} ligado={volta} trocar={setVolta} min={hoje} />
        </div>
        {!ida && !volta && <p className="mt-3 text-sm font-medium text-amber-800">Marque a ida, a volta ou as duas.</p>}
      </ActionForm>
    </div>
  );
}
