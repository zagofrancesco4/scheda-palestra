// Validates public/data/scheda.json with the same validator the app uses (src/lib/validate.ts).
// Runs in CI before build: a malformed file fails the deploy and the live site keeps the previous version.
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';

const file = new URL('../public/data/scheda.json', import.meta.url);
const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});
let code = 0;
try {
  const { validateScheda, SchedaError } = await server.ssrLoadModule('/src/lib/validate.ts');
  let json;
  try {
    json = JSON.parse(await readFile(file, 'utf8'));
  } catch (e) {
    throw new SchedaError([`JSON malformato: ${e.message}`]);
  }
  const data = validateScheda(json);
  const ex = data.giorni.reduce((n, g) => n + g.blocchi.length, 0);
  console.log(`✓ scheda.json valida — ${data.giorni.length} giorni, ${ex} esercizi`);
} catch (e) {
  code = 1;
  console.error('✗ scheda.json NON valida');
  for (const issue of e.issues ?? [String(e)]) console.error(`  - ${issue}`);
} finally {
  await server.close();
}
process.exit(code);
