import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { PLATAFORMA } from "@/lib/plataforma";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: PLATAFORMA, template: `%s · ${PLATAFORMA}` },
  description: "Passagens de lancha para eventos: vendas, poltronas, bilhetes e despesas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
