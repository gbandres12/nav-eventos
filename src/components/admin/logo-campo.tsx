"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

const TAMANHO_MAX = 600_000;

/** Reduz e converte para PNG no navegador: serve para foto de celular, JPG, WebP ou PNG com fundo transparente */
async function paraPng(arquivo: File): Promise<string> {
  const bitmap = await createImageBitmap(arquivo).catch(() => null);
  if (!bitmap) throw new Error("Não consegui abrir esta imagem. Use JPG ou PNG.");
  for (const lado of [600, 400, 240]) {
    const escala = Math.min(1, lado / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * escala));
    canvas.height = Math.max(1, Math.round(bitmap.height * escala));
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/png");
    if (url.length < TAMANHO_MAX) return url;
  }
  throw new Error("Imagem muito pesada. Tente uma versão menor.");
}

/** Campo de logo: manda no formulário (nome "logo") vazio = não mudou, "remover", ou a imagem já reduzida */
export function LogoCampo({ atual }: { atual?: string }) {
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const mostrar = valor === "remover" ? undefined : valor || atual;
  return (
    <div>
      <span className="label">Logo</span>
      <input type="hidden" name="logo" value={valor} />
      <div className="flex items-center gap-4">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-white p-1.5 text-slate-400">
          {mostrar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mostrar} alt="Logo escolhida" className="max-h-full max-w-full object-contain" />
          ) : (
            <ImagePlus size={24} />
          )}
        </span>
        <div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost" onClick={() => input.current?.click()}>{mostrar ? "Trocar logo" : "Escolher logo"}</button>
            {mostrar && (
              <button type="button" className="btn-ghost" aria-label="Remover logo" onClick={() => setValor(atual ? "remover" : "")}><Trash2 size={16} /></button>
            )}
          </div>
          <p className={`mt-1.5 text-xs ${erro ? "font-medium text-red-700" : "text-slate-500"}`}>{erro || "Aparece no painel, no bilhete e no recibo."}</p>
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label="Arquivo da logo"
        className="sr-only"
        onChange={async (e) => {
          const arquivo = e.target.files?.[0];
          e.target.value = "";
          if (!arquivo) return;
          setErro("");
          try {
            setValor(await paraPng(arquivo));
          } catch (x) {
            setErro((x as Error).message);
          }
        }}
      />
    </div>
  );
}
