import { fileURLToPath } from 'node:url';

// Dependencies and shared RPC contracts live above the Next.js app.
export default {
  ...(process.env.NEXT_PUBLIC_SUPABASE_URL === 'https://phase-one.supabase.test' &&
    process.env.NEXT_PUBLIC_TRAIL_SYNC === 'true' ? {distDir:'out/trail-test'} : {}),
  turbopack: { root: fileURLToPath(new URL('../', import.meta.url)) },
};
