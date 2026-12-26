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
  { id: 'jango-focus', label: 'Jango Focus', url: 'https://www.jango.com/browse_music/genre/Focus' },
  { id: 'jango-chill', label: 'Jango Chill', url: 'https://www.jango.com/browse_music/genre/Chill' },
  { id: 'jango-classical', label: 'Jango Classical', url: 'https://www.jango.com/browse_music/genre/Classical%20&%20Opera' },
  { id: 'fluxfm', label: 'FluxFM', url: 'https://www.fluxfm.de/' },
  { id: 'somafm', label: 'SomaFM', url: 'https://somafm.com' },
  { id: 'radioparadise', label: 'Radio Paradise', url: 'https://radioparadise.com' },
  { id: 'france-musique', label: 'France Musique', url: 'https://www.radiofrance.fr/francemusique' },
  { id: 'classicals', label: 'Classicals.de', url: 'https://www.classicals.de/' },
];
