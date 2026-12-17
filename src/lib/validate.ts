import { CATEGORIE, TIPI_GIORNO } from './types';
import type { Blocco, Categoria, Giorno, Scheda, TipoGiorno } from './types';
import { MUSCLES, isMuscleId } from './muscles';

export class SchedaError extends Error {
  constructor(public readonly issues: string[]) {
    super(`scheda.json non valida (${issues.length} errori)`);
    this.name = 'SchedaError';
  }
}

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const show = (v: unknown): string => {
  const s = JSON.stringify(v);
  return s === undefined ? 'undefined' : s.length > 40 ? s.slice(0, 40) + '…' : s;
};

/**
 * Validates untrusted JSON against the scheda schema.
 * Collects every problem with its JSON path instead of failing on the first one.
 */
export function validateScheda(raw: unknown): Scheda {
  const issues: string[] = [];
  const fail = (path: string, expected: string, got: unknown): void => {
    issues.push(`${path}: atteso ${expected}, trovato ${show(got)}`);
  };

  const str = (o: Obj, k: string, path: string, allowEmpty = false): string => {
    const v = o[k];
    if (typeof v !== 'string' || (!allowEmpty && v.trim() === '')) {
      fail(`${path}.${k}`, allowEmpty ? 'stringa' : 'stringa non vuota', v);
      return '';
    }
    return v;
  };
  const int = (o: Obj, k: string, path: string, min = 0): number => {
    const v = o[k];
    if (typeof v !== 'number' || !Number.isInteger(v) || v < min) {
      fail(`${path}.${k}`, `intero ≥ ${min}`, v);
      return 0;
    }
    return v;
  };
  const optNum = (o: Obj, k: string, path: string): number | null => {
    const v = o[k];
    if (v === undefined || v === null) return null;
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      fail(`${path}.${k}`, 'numero ≥ 0 o null', v);
      return null;
    }
    return v;
  };
  const muscles = (o: Obj, k: string, path: string): string[] => {
    const v = o[k];
    if (!Array.isArray(v)) {
      fail(`${path}.${k}`, 'array di muscoli', v);
      return [];
    }
    return v.filter((m, i): m is string => {
      if (typeof m === 'string' && isMuscleId(m)) return true;
      fail(`${path}.${k}[${i}]`, `uno tra ${Object.keys(MUSCLES).join(', ')}`, m);
      return false;
    });
  };

  if (!isObj(raw)) throw new SchedaError(['radice: atteso oggetto JSON']);

  const atletaRaw = raw['atleta'];
  const atleta = { altezza_cm: 0, peso_kg: 0 };
  if (isObj(atletaRaw)) {
    atleta.altezza_cm = optNum(atletaRaw, 'altezza_cm', 'atleta') ?? 0;
    atleta.peso_kg = optNum(atletaRaw, 'peso_kg', 'atleta') ?? 0;
  } else fail('atleta', 'oggetto', atletaRaw);

  const recRaw = raw['recuperi_default_s'];
  const recuperi = { forza: 180, composto: 90, isolamento: 60 };
  if (isObj(recRaw)) {
    recuperi.forza = int(recRaw, 'forza', 'recuperi_default_s');
    recuperi.composto = int(recRaw, 'composto', 'recuperi_default_s');
    recuperi.isolamento = int(recRaw, 'isolamento', 'recuperi_default_s');
  } else fail('recuperi_default_s', 'oggetto', recRaw);

  const giorniRaw = raw['giorni'];
  const giorni: Giorno[] = [];
  if (!Array.isArray(giorniRaw)) fail('giorni', 'array di 7 giorni (LUN→DOM)', giorniRaw);
  else if (giorniRaw.length !== 7)
    issues.push(`giorni: attesi 7 giorni (LUN→DOM), trovati ${giorniRaw.length}`);
  const dayIds = new Set<string>();

  (Array.isArray(giorniRaw) ? giorniRaw : []).forEach((g, gi) => {
    const gp = `giorni[${gi}]`;
    if (!isObj(g)) return fail(gp, 'oggetto', g);
    const id = str(g, 'id', gp);
    if (id && dayIds.has(id)) issues.push(`${gp}.id: "${id}" duplicato`);
    dayIds.add(id);
    const tipo = g['tipo'];
    if (!TIPI_GIORNO.includes(tipo as TipoGiorno)) fail(`${gp}.tipo`, TIPI_GIORNO.join('|'), tipo);

    const blocchiRaw = g['blocchi'];
    const blocchi: Blocco[] = [];
    if (!Array.isArray(blocchiRaw)) fail(`${gp}.blocchi`, 'array', blocchiRaw);
    const blockIds = new Set<string>();

    (Array.isArray(blocchiRaw) ? blocchiRaw : []).forEach((b, bi) => {
      const bp = `${gp}.blocchi[${bi}]`;
      if (!isObj(b)) return fail(bp, 'oggetto', b);
      const bid = str(b, 'id', bp);
      if (bid && blockIds.has(bid)) issues.push(`${bp}.id: "${bid}" duplicato nel giorno`);
      blockIds.add(bid);
      const cat = b['categoria'];
      if (!CATEGORIE.includes(cat as Categoria)) fail(`${bp}.categoria`, CATEGORIE.join('|'), cat);
      const ss = b['superset_con'];
      if (ss !== null && ss !== undefined && typeof ss !== 'string')
        fail(`${bp}.superset_con`, 'id esercizio o null', ss);
      const video = b['video'] ?? '';
      if (typeof video !== 'string' || (video !== '' && !/^https:\/\//.test(video))) {
        fail(`${bp}.video`, 'URL https o ""', video);
      }
      const rec = b['recupero_s'];
      if (
        rec !== null &&
        rec !== undefined &&
        (typeof rec !== 'number' || !Number.isInteger(rec) || rec < 0)
      ) {
        fail(`${bp}.recupero_s`, 'intero ≥ 0 o null', rec);
      }
      blocchi.push({
        id: bid,
        nome: str(b, 'nome', bp),
        categoria: cat as Categoria,
        serie: int(b, 'serie', bp, 1),
        reps: typeof b['reps'] === 'number' ? String(b['reps']) : str(b, 'reps', bp),
        avvicinamento: b['avvicinamento'] === undefined ? 0 : int(b, 'avvicinamento', bp),
        recupero_s: typeof rec === 'number' ? rec : null,
        muscoli_primari: muscles(b, 'muscoli_primari', bp),
        muscoli_secondari: muscles(b, 'muscoli_secondari', bp),
        superset_con: typeof ss === 'string' && ss !== '' ? ss : null,
        note: typeof b['note'] === 'string' ? b['note'] : '',
        video: typeof video === 'string' ? video : '',
        carico_kg: optNum(b, 'carico_kg', bp),
        distanza_km: optNum(b, 'distanza_km', bp),
        durata_min: optNum(b, 'durata_min', bp),
      });
    });

    blocchi.forEach((b, bi) => {
      if (b.superset_con !== null && !blockIds.has(b.superset_con)) {
        issues.push(
          `${gp}.blocchi[${bi}].superset_con: "${b.superset_con}" non esiste in ${id || gp}`,
        );
      }
    });

    giorni.push({
      id,
      nome: str(g, 'nome', gp),
      titolo: str(g, 'titolo', gp),
      tipo: tipo as TipoGiorno,
      blocchi,
    });
  });

  if (issues.length) throw new SchedaError(issues);
  return { atleta, recuperi_default_s: recuperi, giorni };
}
