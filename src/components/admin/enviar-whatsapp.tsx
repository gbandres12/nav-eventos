"use client";

import { MessageCircle } from "lucide-react";
import { onlyDigits } from "@/lib/format";

/** Abre o WhatsApp do cliente já com o link do PDF. Quem envia é a pessoa, no aplicativo dela. */
export function EnviarWhatsApp({ codigo, telefone, evento, pago }: { codigo: string; telefone: string; evento: string; pago: boolean }) {
  return (
    <button
      type="button"
      className="btn-ghost"
      onClick={() => {
        const n = onlyDigits(telefone);
        const link = `${window.location.origin}/recibo/${codigo}`;
        const texto = `${evento}: ${pago ? "seu recibo e seus bilhetes estão aqui" : "sua reserva está aqui"}: ${link}`;
        window.open(`https://wa.me/${n.length === 10 || n.length === 11 ? `55${n}` : n}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
      }}
    >
      <MessageCircle size={16} /> Enviar por WhatsApp
    </button>
  );
}
