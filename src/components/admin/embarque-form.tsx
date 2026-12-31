"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { CircleCheck, CircleX, Loader2, ScanLine } from "lucide-react";
import { validarBilhete, type EmbarqueState } from "@/lib/actions";
import { LeitorCamera } from "./leitor-camera";

/** No porto o sinal cai: em vez de derrubar a tela, avisa que não deu para confirmar */
async function validar(anterior: EmbarqueState, form: FormData): Promise<EmbarqueState> {
  const token = String(form.get("token") ?? "").trim();
  if (form.get("camera") && !/^QR-/i.test(token)) return { ok: false, mensagem: "Este QR Code não é de um bilhete" };
  try {
    return await validarBilhete(anterior, form);
  } catch {
    return { ok: false, mensagem: "Sem conexão: não foi possível confirmar. Verifique a internet e leia o bilhete de novo." };
  }
}

/** Um bipe agudo para liberado, dois graves para recusado, e vibração no Android */
function avisar(som: AudioContext | null, ok: boolean) {
  navigator.vibrate?.(ok ? 120 : [200, 100, 200]);
  if (!som) return;
  for (const inicio of ok ? [0] : [0, 0.25]) {
    const o = som.createOscillator();
    const g = som.createGain();
    o.frequency.value = ok ? 1200 : 280;
    g.gain.value = 0.2;
    o.connect(g).connect(som.destination);
    o.start(som.currentTime + inicio);
    o.stop(som.currentTime + inicio + 0.16);
  }
}

export function EmbarqueForm() {
  const [state, action, pending] = useActionState<EmbarqueState, FormData>(validar, undefined);
  const [camera, setCamera] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const som = useRef<AudioContext | null>(null);
  const comCamera = useRef(false);

  useEffect(() => {
    if (ref.current) ref.current.value = "";
    if (state && comCamera.current) avisar(som.current, state.ok);
    // Com a câmera aberta, focar o campo abriria o teclado do celular por cima da imagem
    if (!comCamera.current) ref.current?.focus();
  }, [state]);
  useEffect(() => () => void som.current?.close(), []);

  function mudarCamera(ligar: boolean) {
    comCamera.current = ligar;
    // O som só é permitido pelo navegador quando nasce de um toque
    if (ligar && !som.current && typeof AudioContext !== "undefined") som.current = new AudioContext();
    setCamera(ligar);
  }
  function ler(codigo: string) {
    const form = new FormData();
    form.set("token", codigo);
    form.set("camera", "1");
    startTransition(() => action(form));
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="card p-4 sm:p-6">
        <LeitorCamera ligada={camera} mudar={mudarCamera} pausado={pending} aoLer={ler} />
      </div>

      {(state || (camera && pending)) && (
        <div role="status" aria-live="assertive" className={`flex items-start gap-4 rounded-2xl p-5 text-white sm:p-6 ${pending ? "bg-slate-600" : state?.ok ? "bg-emerald-700" : "bg-red-600"}`}>
          {pending ? <Loader2 size={40} className="shrink-0 animate-spin" /> : state?.ok ? <CircleCheck size={40} className="shrink-0" /> : <CircleX size={40} className="shrink-0" />}
          <div className="min-w-0">
            <p className="text-2xl font-extrabold">{pending ? "Conferindo..." : state?.mensagem}</p>
            {!pending && state?.passageiro && (
              <p className="mt-1 text-lg">
                {state.passageiro} · {state.assento === "Livre" ? "Assento livre" : state.assento === "Colo" ? "Criança de colo" : <>Poltrona <b>{state.assento}</b></>}
              </p>
            )}
            {!pending && state?.viagem && <p className="text-sm opacity-90">Viagem {state.viagem}</p>}
          </div>
        </div>
      )}

      <form action={action} className="card p-4 sm:p-6">
        <label className="label" htmlFor="token">Ou digite o código do bilhete</label>
        <div className="flex gap-2">
          <input ref={ref} id="token" name="token" autoComplete="off" className="input font-mono uppercase" placeholder="QR-XXXXXXXXXXXX" />
          <button className="btn-primary shrink-0" disabled={pending}>
            {pending ? <Loader2 size={16} className="animate-spin" /> : <ScanLine size={16} />} Validar
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">O código fica embaixo do QR Code. Leitor USB ou Bluetooth também funciona aqui.</p>
      </form>
    </div>
  );
}
