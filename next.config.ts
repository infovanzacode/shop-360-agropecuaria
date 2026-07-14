import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    // Asegura que el binario nativo de libsql viaje al build standalone
    "*": ["./node_modules/@libsql/**"],
  },
};

export default nextConfig;
