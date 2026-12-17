import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { DATA_URL, loadScheda } from './lib/data';
import { volumeByMuscle } from './lib/calc';
import { todayIndex } from './lib/format';
import { href, startRouter } from './router';
import type { Route } from './router';
import type { Scheda } from './lib/types';
import { renderHome } from './views/home';
import { renderPresent } from './views/present';
import { renderEdit } from './views/edit';
import { createDayView } from './views/day';
import type { DayView } from './views/day';
import { renderError, renderNotFound } from './views/error';
import { restTimer } from './components/rest-timer';
import { initTilt } from './components/tilt';
import { registerSW } from 'virtual:pwa-register';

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

let dayView: { id: string; view: DayView } | null = null;
/** True when the open detail was pushed on top of its own day list (so "close" = history.back). */
let detailOverList = false;

function closeDetail(dayId: string): void {
  if (detailOverList) history.back();
  else location.replace(href.day(dayId));
}

function markNav(route: Route): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => {
    const on =
      a.dataset['nav'] === route.name || (a.dataset['nav'] === 'home' && route.name === 'day');
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.documentElement.dataset['route'] = route.name;
}

function render(data: Scheda, route: Route, prev: Route | null): void {
  const today = todayIndex();
  markNav(route);

  if (route.name === 'day') {
    const idx = data.giorni.findIndex((g) => g.id === route.dayId);
    if (idx >= 0) {
      const sameDay = dayView?.id === route.dayId && prev?.name === 'day';
      if (route.blockId && !(prev?.name === 'day' && prev.blockId)) {
        detailOverList =
          prev?.name === 'day' && prev.dayId === route.dayId && prev.blockId === null;
      }
      if (!sameDay || !dayView) {
        dayView?.view.destroy();
        const view = createDayView(data, idx, today, { onClose: () => closeDetail(route.dayId) });
        dayView = { id: route.dayId, view };
        root.replaceChildren(view.el);
        window.scrollTo(0, 0);
        if (prev && !route.blockId)
          view.el.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
      }
      dayView.view.select(route.blockId);
      if (!route.blockId && prev?.name === 'day' && prev.blockId && sameDay) {
        // restore focus to the card that opened the detail
        root
          .querySelector<HTMLElement>(`#b-${CSS.escape(prev.blockId)} .block__link`)
          ?.focus({ preventScroll: true });
      }
      return;
    }
  }

  dayView?.view.destroy();
  dayView = null;
  const view =
    route.name === 'home'
      ? renderHome(data, today)
      : route.name === 'present'
        ? renderPresent(data, today)
        : route.name === 'edit'
          ? renderEdit()
          : renderNotFound();
  root.replaceChildren(view);
  window.scrollTo(0, 0);
  if (prev) view.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
}

restTimer().mountIn(document.body);
initTilt();

// Service worker (prod only): app shell cache-first, scheda.json network-first. autoUpdate reloads on new deploy.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  registerSW({ immediate: true });
  // First visit: data was fetched before the SW controlled the page → fetch again through the SW
  // so the network-first cache holds a copy for offline use.
  if (!navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => void fetch(DATA_URL, { cache: 'no-cache' }).catch(() => undefined),
      { once: true },
    );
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
