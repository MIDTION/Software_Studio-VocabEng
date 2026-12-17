import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const read = path => readFileSync(path,'utf8');
test('planning index, local links and requirements remain complete', () => {
  for (const path of ['README.md', ...readdirSync('docs').filter(x=>x.endsWith('.md')).map(x=>'docs/'+x)]) {
    for(const [,link] of read(path).matchAll(/\]\(([^)]+)\)/g)) {
      if(!link.startsWith('https://')) assert.ok(existsSync(resolve(dirname(path),link.split('#')[0])), `${path}: ${link}`);
    }
  }
  for(const prefix of ['FR','NFR','US','TC']) for(let i=1;i<=7;i++) assert.ok(read('docs/requirements.md').includes(`${prefix}-0${i}`));
});
test('developer entry points and public-only configuration are present',()=>{
  for(const path of ['api/learning.ts','backend/tests/backend.test.mjs','database/supabase/migrations','frontend/src/app/page.tsx','frontend/src/app/layout.tsx','frontend/src/features/learning/catalog.ts','frontend/src/lib/supabase/client.ts','frontend/.env.example']) assert.ok(existsSync(path),path);
  assert.doesNotMatch(read('frontend/.env.example'),/service_role|secret/i);
});
