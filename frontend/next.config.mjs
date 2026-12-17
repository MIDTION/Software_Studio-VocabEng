import { fileURLToPath } from 'node:url';

// Dependencies and shared RPC contracts live above the Next.js app.
export default {
  turbopack: { root: fileURLToPath(new URL('../', import.meta.url)) },
};
