import type { NextConfig } from "next";

const isStatic = process.env.STATIC_EXPORT === "1";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: true,
  images: { unoptimized: true },
  ...(isStatic
    ? { output: "export" as const }
    : {
        async redirects() {
          return [{ source: "/", destination: "/ar/", permanent: false }];
        },
        async headers() {
          return [{ source: "/(.*)", headers: securityHeaders }];
        },
      }),
  env: { NEXT_PUBLIC_STATIC_PREVIEW: isStatic ? "1" : "0" },
};

export default config;
