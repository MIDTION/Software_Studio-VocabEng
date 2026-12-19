import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';

// Launch Next directly so teardown owns the actual server, including on Windows.
export default async function setup() {
  return startPreview('frontend');
}

export async function startPreview(directory) {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const url = 'http://127.0.0.1:3197/';
  const server = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', directory, '-H', '127.0.0.1', '-p', '3197',
  ], { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'] });
  const stop = async () => {
    if (server.exitCode !== null || server.signalCode !== null) return;
    const closed = once(server, 'exit');
    server.kill();
    await closed;
  };
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Preview startup timed out')), 30000);
      const done = () => clearTimeout(timeout);
      server.once('error', error => { done(); reject(error); });
      server.once('exit', () => { done(); reject(new Error('Preview exited before startup')); });
      server.stdout.on('data', chunk => {
        if (chunk.toString().includes('Ready')) { done(); resolve(); }
      });
    });
    process.env.LOGIN_URL = url;
    process.env.MAP_URL = url + 'playground';
    process.env.PLAYGROUND_URL = url + 'playground/components';
    return stop;
  } catch (error) {
    await stop();
    throw error;
  }
}
