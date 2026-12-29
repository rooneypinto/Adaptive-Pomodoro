export interface ExternalMusicLink {
  id: string;
  label: string;
  url: string;
}

/**
 * Official sites opened in a new tab. Nothing is embedded, proxied or redistributed.
 * Each broadcaster keeps its own terms; this app is not affiliated with them.
 */
export const EXTERNAL_RADIO_LINKS: ExternalMusicLink[] = [
  { id: 'jango', label: 'Jango', url: 'https://www.jango.com/' },
  { id: 'fluxfm', label: 'FluxFM', url: 'https://www.fluxfm.de/' },
  { id: 'somafm', label: 'SomaFM', url: 'https://somafm.com' },
  { id: 'radioparadise', label: 'Radio Paradise', url: 'https://radioparadise.com' },
  { id: 'france-musique', label: 'France Musique', url: 'https://www.radiofrance.fr/francemusique' },
  { id: 'classicals', label: 'Classicals.de', url: 'https://www.classicals.de/' },
  { id: 'rthk-radio4', label: 'RTHK Radio 4 (香港第四台)', url: 'https://www.rthk.hk/radio/radio4' },
];
