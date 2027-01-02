import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Páginas dinâmicas já visitadas ficam 30 s no navegador: voltar/reabrir uma tela é instantâneo.
    // Server actions que gravam dados invalidam esse cache (revalidatePath/updateTag), então não fica dado velho após salvar.
    staleTimes: { dynamic: 30 },
  },
  // Ninguém pode embutir o sistema em outro site, e a câmera só abre nas nossas páginas
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  images: {
    // Fotos dos festivais, no bucket público "festivais" do Supabase Storage
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/festivais/**" }],
  },
};

export default nextConfig;
