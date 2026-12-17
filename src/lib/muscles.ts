/** Canonical muscle ids. Must match `<path id>` in src/svg/anatomy.ts. */
export const MUSCLES = {
  pettorali: 'PETTORALI',
  deltoidi_anteriori: 'DELT. ANT.',
  deltoidi_laterali: 'DELT. LAT.',
  deltoidi_posteriori: 'DELT. POST.',
  bicipiti: 'BICIPITI',
  tricipiti: 'TRICIPITI',
  avambracci: 'AVAMBRACCI',
  trapezi: 'TRAPEZI',
  dorsali: 'DORSALI',
  romboidi: 'ROMBOIDI',
  lombari: 'LOMBARI',
  core: 'CORE',
  glutei: 'GLUTEI',
  quadricipiti: 'QUADRICIPITI',
  femorali: 'FEMORALI',
  adduttori: 'ADDUTTORI',
  abduttori: 'ABDUTTORI',
  polpacci: 'POLPACCI',
} as const;

export type MuscleId = keyof typeof MUSCLES;

export const isMuscleId = (v: string): v is MuscleId => Object.hasOwn(MUSCLES, v);

export const muscleLabel = (id: string): string =>
  isMuscleId(id) ? MUSCLES[id] : id.toUpperCase();
