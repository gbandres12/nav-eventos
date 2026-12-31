import { redirect } from "next/navigation";

/** A entrada do sistema é o login (quem já está dentro vai direto ao painel) */
export default function Inicio() {
  redirect("/login");
}
