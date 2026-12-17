import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { loadScheda } from './lib/data';
import { volumeByMuscle } from './lib/calc';
import { todayIndex } from './lib/format';
import { startRouter } from './router';
import type { Route } from './router';
import type { Scheda } from './lib/types';
import { renderHome } from './views/home';
import { renderDay } from './views/day';
import { renderError, renderNotFound } from './views/error';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('#app missing');
const root: HTMLElement = app;

function logVolume(data: Scheda): void {
  const table = (days: Scheda['giorni']): Record<string, { primary: number; secondary: number }> =>
    Object.fromEntries(volumeByMuscle(days));
  for (const g of data.giorni) {
    console.groupCollapsed(`[volume] ${g.nome} — ${g.titolo}`);
    console.table(table([g]));
    console.groupEnd();
  }
  console.info('[volume] WEEK');
  console.table(table(data.giorni));
}

function render(data: Scheda, route: Route, prev: Route | null): void {
  const today = todayIndex();
  let view: HTMLElement;
  switch (route.name) {
    case 'home':
      view = renderHome(data, today);
      break;
    case 'day': {
      const idx = data.giorni.findIndex((g) => g.id === route.dayId);
      view = idx >= 0 ? renderDay(data, idx, today) : renderNotFound();
      break;
    }
    default:
      view = renderNotFound();
  }
  root.replaceChildren(view);
  const sameDay = prev?.name === 'day' && route.name === 'day' && prev.dayId === route.dayId;
  if (!sameDay) {
    window.scrollTo(0, 0);
    if (prev) view.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }
}

loadScheda()
  .then((data) => {
    if (import.meta.env.DEV) logVolume(data);
    startRouter((route, prev) => render(data, route, prev));
  })
  .catch((err: unknown) => {
    console.error(err);
    root.replaceChildren(renderError(err));
  });
