import { h } from '../components/dom';
import { sectionHead, stat, statRow } from '../components/ui';
import { dayStats } from '../components/day-stats';
import { weekStrip } from '../components/week-strip';
import { volumeChart } from '../components/volume-chart';
import { cardioTotals, volumeByMuscle } from '../lib/calc';
import { isoWeek } from '../lib/format';
import { href } from '../router';
import type { Giorno, Scheda } from '../lib/types';

function todayCard(data: Scheda, day: Giorno, today: number): HTMLElement {
  const isOff = day.tipo === 'riposo' || day.blocchi.length === 0;
  const next = isOff
    ? data.giorni
        .map((_, k) => data.giorni[(today + k) % 7])
        .find((g) => g && g.tipo !== 'riposo' && g.blocchi.length)
    : undefined;
  const target = next ?? day;
  return h(
    'section',
    { class: 'today', 'aria-labelledby': 'today-title' },
    h(
      'p',
      { class: 'eyebrow' },
      h('span', { class: 'eyebrow__dot', 'aria-hidden': 'true' }),
      `TODAY · ${day.nome} · W${isoWeek()}`,
    ),
    h('h1', { class: 'display', id: 'today-title', tabindex: '-1' }, day.titolo),
    isOff ? null : dayStats(day, data),
    h(
      'a',
      { class: 'btn btn--accent', href: href.day(target.id) },
      isOff ? `NEXT · ${target.nome} ${target.titolo}` : 'OPEN SESSION',
      h('span', { 'aria-hidden': 'true' }, '→'),
    ),
  );
}

function runCard(data: Scheda): HTMLElement {
  const t = cardioTotals(data.giorni);
  const runs = data.giorni.flatMap((g) =>
    g.blocchi
      .filter((b) => b.categoria === 'cardio' && b.distanza_km !== null)
      .map((b) => `${g.nome} ${b.distanza_km}`),
  );
  return h(
    'section',
    { class: 'run', 'aria-labelledby': 'run-title' },
    sectionHead('RUN / WEEK', runs.join(' · ')),
    h('p', { class: 'run__km', id: 'run-title' }, t.runKm, h('small', null, 'KM')),
    statRow(
      stat('CARDIO', `~${Math.round(t.cardioMin)}'`),
      stat(
        'SESSIONS',
        data.giorni.filter((g) => g.blocchi.some((b) => b.categoria === 'cardio')).length,
      ),
      stat('ZONE', 'Z2'),
    ),
  );
}

export function renderHome(data: Scheda, today: number): HTMLElement {
  const day = data.giorni[today] ?? data.giorni[0];
  if (!day) return h('p', null, 'Nessun giorno.');
  return h(
    'div',
    { class: 'view view--home' },
    weekStrip(data, today),
    h(
      'div',
      { class: 'home-grid' },
      h('div', { class: 'home-grid__main' }, todayCard(data, day, today), runCard(data)),
      h(
        'section',
        { class: 'home-grid__side', 'aria-labelledby': 'vol-title' },
        h('div', { id: 'vol-title' }, sectionHead('VOLUME', 'WORKING SETS')),
        volumeChart(volumeByMuscle(data.giorni)),
      ),
    ),
    h(
      'footer',
      { class: 'foot' },
      h('span', null, `${data.atleta.altezza_cm} CM · ${data.atleta.peso_kg} KG`),
    ),
  );
}
