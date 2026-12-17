import { h } from '../components/dom';
import type { Child } from '../components/dom';
import { sectionHead } from '../components/ui';
import { MUSCLES } from '../lib/muscles';
import { DATA_PATH, repoUrls } from '../lib/repo';

const ext = (href: string, label: string, accent = false): HTMLElement =>
  h(
    'a',
    {
      class: `btn${accent ? ' btn--accent' : ''}`,
      href,
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    label,
    h('span', { 'aria-hidden': 'true' }, '↗'),
  );

const steps = (items: Child[]): HTMLElement =>
  h(
    'ol',
    { class: 'steps' },
    items.map((c, i) =>
      h(
        'li',
        null,
        h('span', { class: 'steps__n', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
        h('p', null, c),
      ),
    ),
  );

const k = (t: string): HTMLElement => h('kbd', null, t);
const code = (t: string): HTMLElement => h('code', null, t);

const FIELDS: [string, string, string][] = [
  ['serie', 'intero ≥ 1, serie di lavoro', '6'],
  ['reps', 'testo', '"3" · "10-12"'],
  ['avvicinamento', 'intero, serie di avvicinamento', '3'],
  ['recupero_s', 'secondi, o null = default categoria', '120 · null'],
  ['categoria', 'forza | composto | isolamento | cardio | mobilita', '"forza"'],
  ['superset_con', 'id dell’esercizio abbinato, o null', '"pliometria"'],
  ['carico_kg', 'numero o null', '100'],
  ['video', 'URL https o vuoto', '"https://…"'],
  ['distanza_km', 'solo cardio, opzionale', '5'],
  ['durata_min', 'cardio / mobilità, opzionale', '60'],
];

const EXAMPLE = `{
  "id": "front-squat",
  "nome": "Front Squat",
  "categoria": "forza",
  "serie": 6, "reps": "3", "avvicinamento": 3,
  "recupero_s": null,
  "muscoli_primari": ["quadricipiti"],
  "muscoli_secondari": ["glutei", "core"],
  "superset_con": null,
  "note": "", "video": "", "carico_kg": null
}`;

export function renderEdit(): HTMLElement {
  return h(
    'div',
    { class: 'view view--edit' },
    h('p', { class: 'eyebrow' }, 'DATA · ', code(DATA_PATH)),
    h('h1', { class: 'display', tabindex: '-1' }, 'EDIT'),
    h(
      'p',
      { class: 'lead' },
      'Unica fonte dei dati. Si modifica su GitHub: solo chi ha accesso in scrittura al repo può farlo.',
    ),
    h(
      'div',
      { class: 'edit-ctas' },
      ext(repoUrls.edit(), 'EDIT IN BROWSER', true),
      ext(repoUrls.file(), 'OPEN FILE'),
    ),

    h(
      'section',
      { class: 'edit-sec', 'aria-labelledby': 'm1' },
      h('div', { id: 'm1' }, sectionHead('A · GITHUB APP', 'iOS / ANDROID')),
      steps([
        [
          'Installa ',
          h('strong', null, 'GitHub'),
          ' da App Store o Play Store e accedi con l’account proprietario del repo.',
        ],
        [
          'Apri il file: tocca ',
          k('OPEN FILE'),
          ' qui sopra (si apre nell’app), oppure ',
          k('Profile'),
          ' → ',
          k('Repositories'),
          ' → ',
          code('scheda-palestra'),
          ' → ',
          k('Browse code'),
          ' → ',
          code('public'),
          ' → ',
          code('data'),
          ' → ',
          code('scheda.json'),
          '.',
        ],
        ['Tocca il menu ', k('⋯'), ' in alto a destra → ', k('Edit file'), ' (icona matita).'],
        ['Modifica i valori. Non toccare virgolette, virgole e parentesi intorno.'],
        [
          'Tocca ',
          k('Commit'),
          ', scrivi un messaggio corto (es. ',
          code('LUN front squat 5×3'),
          ') e conferma sul branch ',
          code('main'),
          '.',
        ],
      ]),
      h(
        'p',
        { class: 'hint' },
        'Se nella tua versione dell’app non compare Edit file, usa il metodo B dal browser del telefono: stesso risultato.',
      ),
    ),

    h(
      'section',
      { class: 'edit-sec', 'aria-labelledby': 'm2' },
      h('div', { id: 'm2' }, sectionHead('B · BROWSER', 'GITHUB.COM')),
      steps([
        [
          'Tocca ',
          k('EDIT IN BROWSER'),
          ' qui sopra e accedi se richiesto. In alternativa apri il repo su github.com e naviga fino a ',
          code(DATA_PATH),
          '.',
        ],
        [
          'Se hai aperto il file in lettura, tocca l’icona matita ',
          k('✎'),
          ' (Edit this file). Su telefono può stare nel menu ',
          k('⋯'),
          '.',
        ],
        ['Modifica i valori.'],
        [
          'Tocca ',
          k('Commit changes…'),
          ', lascia ',
          k('Commit directly to the main branch'),
          ' e conferma con ',
          k('Commit changes'),
          '.',
        ],
      ]),
    ),

    h(
      'section',
      { class: 'edit-sec', 'aria-labelledby': 'm3' },
      h('div', { id: 'm3' }, sectionHead('AFTER COMMIT')),
      h(
        'ul',
        { class: 'facts' },
        h(
          'li',
          null,
          h('strong', null, '1–2 MIN. '),
          'GitHub Actions valida il file, fa la build e pubblica il sito. Spunta verde nella tab ',
          h(
            'a',
            { href: repoUrls.actions(), target: '_blank', rel: 'noopener noreferrer' },
            'Actions ↗',
          ),
          '.',
        ),
        h(
          'li',
          null,
          h('strong', null, 'JSON SBAGLIATO. '),
          'Il job fallisce (X rossa), il sito resta alla versione precedente. Il log dello step ',
          code('validate'),
          ' indica il campo esatto.',
        ),
        h(
          'li',
          null,
          h('strong', null, 'APP. '),
          'La PWA carica i dati nuovi alla riapertura: chiudila dal multitasking e riaprila. Offline usa l’ultima copia scaricata.',
        ),
      ),
    ),

    h(
      'section',
      { class: 'edit-sec', 'aria-labelledby': 'm4' },
      h('div', { id: 'm4' }, sectionHead('FIELDS', 'ESERCIZIO')),
      h(
        'table',
        { class: 'fields' },
        h(
          'thead',
          null,
          h(
            'tr',
            null,
            h('th', { scope: 'col' }, 'CAMPO'),
            h('th', { scope: 'col' }, 'VALORE'),
            h('th', { scope: 'col' }, 'ES.'),
          ),
        ),
        h(
          'tbody',
          null,
          FIELDS.map(([f, d, e]) =>
            h(
              'tr',
              null,
              h('th', { scope: 'row' }, code(f)),
              h('td', null, d),
              h('td', null, code(e)),
            ),
          ),
        ),
      ),
      h(
        'p',
        { class: 'hint' },
        'Muscoli ammessi: ',
        Object.keys(MUSCLES).map((m, i) => [i ? ', ' : '', code(m)]),
      ),
      h(
        'pre',
        { class: 'example', tabindex: '0', 'aria-label': 'Esempio di esercizio' },
        h('code', null, EXAMPLE),
      ),
    ),
  );
}
