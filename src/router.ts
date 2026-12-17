export type Route =
  | { name: 'home' }
  | { name: 'day'; dayId: string; blockId: string | null }
  | { name: 'present' }
  | { name: 'edit' }
  | { name: 'notfound' };

export const href = {
  home: '#/',
  day: (dayId: string, blockId?: string): string =>
    `#/day/${encodeURIComponent(dayId)}${blockId ? `/${encodeURIComponent(blockId)}` : ''}`,
  present: '#/present',
  edit: '#/edit',
};

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [head, a, b] = parts;
  if (!head) return { name: 'home' };
  if (head === 'day' && a) return { name: 'day', dayId: a, blockId: b ?? null };
  if (head === 'present' && !a) return { name: 'present' };
  if (head === 'edit' && !a) return { name: 'edit' };
  return { name: 'notfound' };
}

export function startRouter(onRoute: (route: Route, prev: Route | null) => void): void {
  let prev: Route | null = null;
  const run = (): void => {
    const route = parseHash(location.hash);
    onRoute(route, prev);
    prev = route;
  };
  window.addEventListener('hashchange', run);
  run();
}
