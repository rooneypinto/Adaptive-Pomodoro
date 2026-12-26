import { describe, expect, it } from 'vitest';
import { isAudioFile, nextIndex } from '../musicPlayer';

describe('musicPlayer helpers', () => {
  it('accepts audio by MIME type or extension', () => {
    expect(isAudioFile({ type: 'audio/mpeg', name: 'a' })).toBe(true);
    expect(isAudioFile({ type: '', name: 'Aria.FLAC' })).toBe(true);
    expect(isAudioFile({ type: 'image/png', name: 'cover.png' })).toBe(false);
  });

  it('loops through the playlist', () => {
    expect(nextIndex(0, 3)).toBe(1);
    expect(nextIndex(2, 3)).toBe(0);
    expect(nextIndex(-1, 3)).toBe(0);
    expect(nextIndex(0, 0)).toBe(-1);
  });
});
