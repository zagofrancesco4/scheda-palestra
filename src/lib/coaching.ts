/** 3 technical cues + 2 common errors per exercise, keyed by block id. Coach-style, terse. */
export interface Coaching {
  cues: [string, string, string];
  errors: [string, string];
}

const RUN: Coaching = {
  cues: ['Z2: devi riuscire a parlare.', 'Cadenza alta, passo corto.', 'Appoggio sotto il bacino.'],
  errors: ['Partire troppo forte.', 'Uscire dalla Z2 in salita.'],
};
const WARM_UP: Coaching = {
  cues: [
    'Dal generale allo specifico.',
    'Anche, caviglie, toracica.',
    'Chiudi con le serie di avvicinamento.',
  ],
  errors: ['Stretching statico lungo prima del carico.', 'Saltarlo.'],
};

const COACHING: Record<string, Coaching> = {
  'warm-up-lun': WARM_UP,
  'warm-up-mar': WARM_UP,
  'run-mar': RUN,
  'run-dom': RUN,
  'front-squat': {
    cues: [
      'Gomiti alti. Bilanciere sui deltoidi.',
      'Busto dritto, petto su.',
      'Ginocchia fuori e avanti.',
    ],
    errors: ['Gomiti che cadono: il bilanciere scivola.', 'Talloni che si alzano in buca.'],
  },
  rdl: {
    cues: [
      'Anca indietro, non giù.',
      'Bilanciere attaccato alle gambe.',
      'Schiena neutra, dorsali tirati.',
    ],
    errors: ['Schiena che si arrotonda.', 'Ginocchia troppo piegate: diventa uno squat.'],
  },
  'leg-extension': {
    cues: [
      'Schiena incollata allo schienale.',
      'Su esplosivo, 1 secondo in alto.',
      'Giù in 2 secondi.',
    ],
    errors: ['Slancio con il busto.', 'ROM corto in basso.'],
  },
  abductor: {
    cues: [
      'Bacino incollato, busto fermo.',
      'Apri in 1, chiudi in 2.',
      'Pausa in apertura massima.',
    ],
    errors: ['Pacco pesi che sbatte.', 'Busto che oscilla per spingere.'],
  },
  'military-press': {
    cues: ['Glutei e addome chiusi.', 'Testa indietro, poi passa sotto.', 'Lockout sopra la nuca.'],
    errors: ['Iperestensione lombare.', 'Bilanciere che si allontana dal viso.'],
  },
  'lateral-raise': {
    cues: ['Guidano i gomiti.', 'Su fino alla spalla, non oltre.', 'Discesa lenta.'],
    errors: ['Scrollare con i trapezi.', 'Slancio con il busto.'],
  },
  'reverse-pec-deck': {
    cues: ['Petto incollato al pad.', 'Braccia lunghe, apri largo.', 'Scapole ferme.'],
    errors: ['Chiudere le scapole: lavorano i romboidi.', 'Gomiti che piegano a fine rep.'],
  },
  'weighted-pull-up': {
    cues: ['Parti da appeso, scapole giù.', 'Gomiti verso le tasche.', 'Mento sopra la sbarra.'],
    errors: ['Mezze ripetizioni senza estensione.', 'Kipping, gambe che spingono.'],
  },
  'barbell-row': {
    cues: ['Busto fermo, 30–45°.', 'Tira al basso ventre.', 'Gomiti indietro, non larghi.'],
    errors: ['Busto che si alza a ogni rep.', 'Strappo con la lombare.'],
  },
  'single-arm-machine-row': {
    cues: ['Petto sul pad.', "Gomito stretto, tira all'anca.", 'Allunga avanti in fondo.'],
    errors: ['Ruotare il busto.', 'Tirare col bicipite.'],
  },
  pushdown: {
    cues: [
      'Gomiti incollati ai fianchi.',
      'Estendi tutto, stringi in basso.',
      'Risali fino a 90°.',
    ],
    errors: ['Gomiti che vanno avanti.', 'Spingere col peso del corpo.'],
  },
  'overhead-extension': {
    cues: [
      "Gomito bloccato con l'altra mano.",
      'Scendi profondo dietro la testa.',
      'Estendi senza muovere il gomito.',
    ],
    errors: ['Gomito che si apre.', 'Schiena inarcata.'],
  },
  dips: {
    cues: ['Busto verticale.', 'Giù fino a 90° al gomito.', 'Blocca in alto, spalle basse.'],
    errors: ['Spalle alle orecchie.', 'Rimbalzo in basso.'],
  },
  'back-squat': {
    cues: [
      'Bilanciere sui trapezi, gomiti sotto.',
      'Respira, blocca, scendi.',
      'Spingi il pavimento, ginocchia fuori.',
    ],
    errors: ['Ginocchia che cedono dentro.', 'Anca che sale prima del petto.'],
  },
  'kb-step-down': {
    cues: [
      'Giù finché il tallone tocca terra.',
      'Ginocchio avanti sulla punta.',
      'Discesa in 3 secondi.',
    ],
    errors: ['Bacino che cade dal lato libero.', 'Spingere con la gamba a terra.'],
  },
  'reverse-nordic': {
    cues: [
      'Linea dritta ginocchia–spalle.',
      'Anca estesa, glutei chiusi.',
      'Scendi solo fin dove controlli.',
    ],
    errors: ["Piegarsi all'anca.", 'Crollare in basso.'],
  },
  pliometria: {
    cues: [
      'Contatto breve e rigido.',
      'Atterra morbido, ginocchia fuori.',
      'Qualità prima del volume.',
    ],
    errors: ['Atterrare sui talloni.', 'Ginocchia che cedono dentro.'],
  },
  'kb-halo': {
    cues: [
      'Addome chiuso, costole giù.',
      'Cerchio stretto intorno alla testa.',
      'Inverti senso a ogni serie.',
    ],
    errors: ['Inarcare la schiena.', 'Cerchio largo, gomiti aperti.'],
  },
  'bike-gio': {
    cues: ['Z2: respiro dal naso.', 'Cadenza 85–95 rpm.', 'Ginocchio quasi esteso in basso.'],
    errors: ['Rapporto duro a bassa cadenza.', 'Spalle tese, gomiti bloccati.'],
  },
  'bench-press': {
    cues: [
      'Scapole indietro e giù.',
      'Bilanciere al basso sterno.',
      'Piedi a terra, spingi con le gambe.',
    ],
    errors: ['Gomiti a 90° dal busto.', 'Rimbalzo sul petto.'],
  },
  'incline-db-press': {
    cues: ['Panca a 30°, non di più.', 'Manubri sopra le spalle.', 'Giù ampio, stira in basso.'],
    errors: ['Glutei che si staccano.', 'Manubri che sbattono in alto.'],
  },
  'pec-fly': {
    cues: [
      'Gomiti morbidi e fissi.',
      'Abbraccia, chiudi davanti al petto.',
      'Apri fino allo stiramento.',
    ],
    errors: ['Trasformarla in una distensione.', 'Spalle che vanno avanti.'],
  },
  'chest-press': {
    cues: [
      'Scapole incollate allo schienale.',
      'Spingi in linea col petto.',
      'Non bloccare i gomiti.',
    ],
    errors: ['Spalle che si staccano.', 'Seduta troppo bassa.'],
  },
  'hammer-curl': {
    cues: ['Presa neutra, pollice su.', 'Gomito fermo al fianco.', 'Discesa completa.'],
    errors: ['Slancio con il busto.', 'Gomito che va avanti.'],
  },
  'ez-preacher-curl': {
    cues: ['Ascelle sul pad.', "Giù fino quasi all'estensione.", 'Gomiti incollati.'],
    errors: ['Mollare in basso.', 'Polsi che si piegano.'],
  },
  'reverse-curl': {
    cues: ['Presa prona, polsi dritti.', 'Gomiti fermi.', 'Su e giù lenti.'],
    errors: ['Polsi che cedono.', 'Carico troppo pesante.'],
  },
};

export const coachingFor = (blockId: string): Coaching | null => COACHING[blockId] ?? null;
