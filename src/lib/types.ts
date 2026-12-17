export const TIPI_GIORNO = ['palestra', 'corsa', 'cardio', 'riposo'] as const;
export const CATEGORIE = ['forza', 'composto', 'isolamento', 'cardio', 'mobilita'] as const;

export type TipoGiorno = (typeof TIPI_GIORNO)[number];
export type Categoria = (typeof CATEGORIE)[number];

export interface Blocco {
  id: string;
  nome: string;
  categoria: Categoria;
  serie: number;
  reps: string;
  avvicinamento: number;
  recupero_s: number | null;
  muscoli_primari: string[];
  muscoli_secondari: string[];
  superset_con: string | null;
  note: string;
  video: string;
  carico_kg: number | null;
  /** Optional, cardio: distance in km (used for weekly km). */
  distanza_km: number | null;
  /** Optional: fixed duration in minutes (cardio / mobility). */
  durata_min: number | null;
}

export interface Giorno {
  id: string;
  nome: string;
  titolo: string;
  tipo: TipoGiorno;
  blocchi: Blocco[];
}

export interface Scheda {
  atleta: { altezza_cm: number; peso_kg: number };
  recuperi_default_s: { forza: number; composto: number; isolamento: number };
  giorni: Giorno[];
}
