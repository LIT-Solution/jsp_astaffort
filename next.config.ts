import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La Content-Security-Policy est posée dans middleware.ts (nonce dynamique
  // par requête) car Next.js a besoin d'autoriser ses propres scripts inline
  // d'hydratation — ce qu'un header statique "script-src 'self'" bloque.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
