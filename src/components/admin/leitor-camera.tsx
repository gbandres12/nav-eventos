"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Flashlight, Loader2 } from "lucide-react";

const INTERVALO = 120; // ms entre uma tentativa de leitura e outra
const LADO = 960; // a imagem é reduzida antes de procurar o QR Code: lê igual e não esquenta o celular

function motivo(e: unknown) {
  const nome = e instanceof DOMException ? e.name : "";
  if (nome === "NotAllowedError") return "O navegador não deixou usar a câmera. Libere a câmera para este site nas permissões do navegador e tente de novo.";
  if (nome === "NotFoundError" || nome === "OverconstrainedError") return "Nenhuma câmera encontrada neste aparelho.";
  if (nome === "NotReadableError") return "A câmera está sendo usada por outro aplicativo. Feche o outro e tente de novo.";
  return "Não foi possível abrir a câmera. Digite o código do bilhete.";
}

// Cópia de node_modules/zxing-wasm/dist/reader/zxing_reader.wasm: ao atualizar o pacote, copiar de novo com a versão no nome
const ARQUIVO = "/zxing-reader-3.1.9.wasm";

/** Leitor ZXing, servido pelo próprio site (por padrão ele viria de um endereço de fora). Só carrega ao abrir a câmera. */
async function carregarLeitor() {
  const { prepareZXingModule, readBarcodes } = await import("zxing-wasm/reader");
  await prepareZXingModule({ overrides: { locateFile: () => ARQUIVO }, fireImmediately: true });
  return async (imagem: ImageData) => (await readBarcodes(imagem, { formats: ["QRCode"], maxNumberOfSymbols: 1 }))[0]?.text.trim();
}

/**
 * Lê QR Code pela câmera, um atrás do outro. A imagem é analisada no próprio aparelho e não é gravada nem enviada.
 * aoLer recebe cada código uma vez: o mesmo só é lido de novo depois de sair da frente da câmera.
 */
export function LeitorCamera({ ligada, mudar, pausado, aoLer }: { ligada: boolean; mudar: (v: boolean) => void; pausado: boolean; aoLer: (codigo: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const trilha = useRef<MediaStreamTrack | null>(null);
  const atual = useRef({ pausado, aoLer, mudar });
  const [erro, setErro] = useState("");
  const [pronta, setPronta] = useState(false);
  const [luz, setLuz] = useState<boolean | null>(null); // null = aparelho sem lanterna controlável

  useEffect(() => {
    atual.current = { pausado, aoLer, mudar };
  });

  useEffect(() => {
    if (!ligada) return;
    let vivo = true;
    let timer: ReturnType<typeof setTimeout>;
    let fluxo: MediaStream | undefined;
    let tela: { release: () => Promise<void> } | undefined;
    const visto = { codigo: "", em: 0 };

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("sem câmera");
        const [lerQr, f] = await Promise.all([
          carregarLeitor(),
          navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } }),
        ]);
        fluxo = f;
        const v = video.current;
        if (!vivo || !v) return f.getTracks().forEach((t) => t.stop());
        const t = f.getVideoTracks()[0];
        trilha.current = t;
        t.addEventListener("ended", () => vivo && atual.current.mudar(false)); // o iPhone corta a câmera ao trocar de aplicativo
        if ((t.getCapabilities?.() as { torch?: boolean } | undefined)?.torch) setLuz(false);
        v.srcObject = f;
        await v.play();
        if (!vivo) return;
        setPronta(true);
        // Tela acesa durante o embarque, quando o aparelho permite
        (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<typeof tela> } }).wakeLock?.request("screen").then((w) => { if (vivo) tela = w; else w?.release(); }, () => {});

        const quadro = document.createElement("canvas");
        const ctx = quadro.getContext("2d", { willReadFrequently: true })!;
        const procurar = async () => {
          if (!vivo) return;
          if (v.readyState >= 2 && v.videoWidth) {
            const k = Math.min(1, LADO / Math.max(v.videoWidth, v.videoHeight));
            const [w, h] = [Math.round(v.videoWidth * k), Math.round(v.videoHeight * k)];
            if (quadro.width !== w || quadro.height !== h) Object.assign(quadro, { width: w, height: h });
            ctx.drawImage(v, 0, 0, w, h);
            const codigo = await lerQr(ctx.getImageData(0, 0, w, h)).catch(() => undefined);
            if (!vivo) return;
            if (codigo) {
              const novo = codigo !== visto.codigo || Date.now() - visto.em > 2500;
              if (!novo) visto.em = Date.now(); // continua na frente da câmera
              else if (!atual.current.pausado) {
                Object.assign(visto, { codigo, em: Date.now() });
                atual.current.aoLer(codigo);
              }
            }
          }
          timer = setTimeout(procurar, INTERVALO);
        };
        procurar();
      } catch (e) {
        fluxo?.getTracks().forEach((t) => t.stop());
        if (!vivo) return;
        setErro(motivo(e));
        atual.current.mudar(false);
      }
    })();

    return () => {
      vivo = false;
      clearTimeout(timer);
      fluxo?.getTracks().forEach((t) => t.stop());
      trilha.current = null;
      tela?.release().catch(() => {});
      setPronta(false);
      setLuz(null);
    };
  }, [ligada]);

  async function lanterna() {
    try {
      await trilha.current?.applyConstraints({ advanced: [{ torch: !luz } as MediaTrackConstraintSet] });
      setLuz(!luz);
    } catch {
      setLuz(null);
    }
  }

  if (!ligada)
    return (
      <div>
        <button type="button" onClick={() => { setErro(""); mudar(true); }} className="btn-primary w-full py-4 text-base"><Camera size={20} /> Ler com a câmera</button>
        {erro && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{erro}</p>}
      </div>
    );
  return (
    <div>
      <div className="relative h-[42vh] max-h-96 overflow-hidden rounded-2xl bg-black">
        <video ref={video} muted playsInline aria-label="Imagem da câmera" className="h-full w-full object-cover" />
        {pronta ? (
          <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 aspect-square h-3/5 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-4 border-white/80" />
        ) : (
          <p className="absolute inset-0 grid place-items-center text-sm text-white"><span className="flex items-center gap-2"><Loader2 size={18} className="animate-spin" /> Abrindo a câmera...</span></p>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        {luz !== null && <button type="button" aria-pressed={luz} onClick={lanterna} className="btn-ghost flex-1 py-3"><Flashlight size={18} /> {luz ? "Apagar luz" : "Acender luz"}</button>}
        <button type="button" onClick={() => mudar(false)} className="btn-ghost flex-1 py-3"><CameraOff size={18} /> Fechar câmera</button>
      </div>
    </div>
  );
}
