import type { Scheda } from './types';
import { SchedaError, validateScheda } from './validate';

export const DATA_URL = `${import.meta.env.BASE_URL}data/scheda.json`;

export async function loadScheda(): Promise<Scheda> {
  let res: Response;
  try {
    res = await fetch(DATA_URL, { cache: 'no-cache' });
  } catch {
    throw new SchedaError(['Rete non disponibile e nessuna copia in cache.']);
  }
  if (!res.ok) throw new SchedaError([`${DATA_URL}: HTTP ${res.status}`]);
  let json: unknown;
  try {
    json = await res.json();
  } catch (e) {
    throw new SchedaError([`JSON malformato: ${e instanceof Error ? e.message : String(e)}`]);
  }
  return validateScheda(json);
}
