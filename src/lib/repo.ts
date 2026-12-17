/** GitHub repo coordinates. Owner is read from `<owner>.github.io` in production, fallback for dev. */
const FALLBACK_OWNER = 'zagofrancesco4';
export const REPO_NAME = 'scheda-palestra';
export const DATA_PATH = 'public/data/scheda.json';

export function repoOwner(): string {
  const m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname);
  return m?.[1] ?? FALLBACK_OWNER;
}

const base = (): string => `https://github.com/${repoOwner()}/${REPO_NAME}`;
export const repoUrls = {
  repo: (): string => base(),
  file: (): string => `${base()}/blob/main/${DATA_PATH}`,
  edit: (): string => `${base()}/edit/main/${DATA_PATH}`,
  actions: (): string => `${base()}/actions`,
};
