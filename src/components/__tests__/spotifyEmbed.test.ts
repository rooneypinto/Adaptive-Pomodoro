import { describe, expect, it } from 'vitest';
import { parseSpotifyEmbedUrl } from '../SpotifyEmbedPanel';

describe('parseSpotifyEmbedUrl', () => {
  it('converts standard open.spotify.com playlist, album, and track URLs to embed URLs', () => {
    expect(
      parseSpotifyEmbedUrl(
        'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ?si=abc123',
      ),
    ).toBe(
      'https://open.spotify.com/embed/playlist/37i9dQZF1DWZeKCadgRdKQ?utm_source=generator&theme=0',
    );

    expect(
      parseSpotifyEmbedUrl(
        'https://open.spotify.com/intl-pt/track/4cOdK2wGLETKBW3PvgPWqT',
      ),
    ).toBe(
      'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?utm_source=generator&theme=0',
    );
  });

  it('rejects non-Spotify domains and malformed inputs for security', () => {
    expect(parseSpotifyEmbedUrl('https://evil.example.com/playlist/123')).toBeNull();
    expect(parseSpotifyEmbedUrl('javascript:alert(1)')).toBeNull();
    expect(parseSpotifyEmbedUrl('not a url')).toBeNull();
  });
});
