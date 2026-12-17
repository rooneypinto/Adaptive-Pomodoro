import { describe, expect, it } from 'vitest';
import {
  BREAK_MISSION_TRANSLATIONS,
} from '../breakMissionTranslations';
import { LOCALE_OPTIONS, TRANSLATIONS, type Locale } from '../translations';

const REFERENCE_LOCALE: Locale = 'en';
const LOCALES = LOCALE_OPTIONS.map((option) => option.code);
const OTHER_LOCALES = LOCALES.filter((locale) => locale !== REFERENCE_LOCALE);

/**
 * Recursively collect every leaf key path in an object, e.g. "energy.low.badge".
 * Arrays are indexed positionally. This lets us assert that every locale exposes
 * exactly the same set of translation keys as the reference locale.
 */
function collectKeyPaths(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') {
    return [prefix];
  }
  const entries = Array.isArray(value)
    ? value.map((item, index) => [String(index), item] as const)
    : Object.entries(value as Record<string, unknown>);

  return entries.flatMap(([key, child]) =>
    collectKeyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

/** Read a leaf value given a dotted key path. */
function readPath(root: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>((acc, segment) => {
      if (acc === null || typeof acc !== 'object') return undefined;
      return (acc as Record<string, unknown>)[segment];
    }, root);
}

function expectKeyParity(
  dictionaryName: string,
  reference: unknown,
  locale: Locale,
  candidate: unknown,
): void {
  const referenceKeys = collectKeyPaths(reference).sort();
  const candidateKeys = collectKeyPaths(candidate).sort();

  const missing = referenceKeys.filter((key) => !candidateKeys.includes(key));
  const extra = candidateKeys.filter((key) => !referenceKeys.includes(key));

  expect(
    missing,
    `${dictionaryName}[${locale}] is missing keys present in '${REFERENCE_LOCALE}'`,
  ).toEqual([]);
  expect(
    extra,
    `${dictionaryName}[${locale}] has keys absent from '${REFERENCE_LOCALE}'`,
  ).toEqual([]);
}

function expectNoUntranslatedBlanks(
  dictionaryName: string,
  reference: unknown,
  locale: Locale,
  candidate: unknown,
): void {
  // Flag a blank value only where the reference locale has real content.
  // Keys intentionally empty in English (e.g. optional suffixes) are allowed.
  const blank = collectKeyPaths(candidate).filter((path) => {
    const value = readPath(candidate, path);
    const referenceValue = readPath(reference, path);
    return (
      typeof value === 'string' &&
      value.trim().length === 0 &&
      typeof referenceValue === 'string' &&
      referenceValue.trim().length > 0
    );
  });
  expect(
    blank,
    `${dictionaryName}[${locale}] has blank values where '${REFERENCE_LOCALE}' has content`,
  ).toEqual([]);
}

describe('i18n translation parity', () => {
  it('declares a dictionary for every advertised locale', () => {
    for (const locale of LOCALES) {
      expect(TRANSLATIONS[locale], `TRANSLATIONS missing '${locale}'`).toBeDefined();
      expect(
        BREAK_MISSION_TRANSLATIONS[locale],
        `BREAK_MISSION_TRANSLATIONS missing '${locale}'`,
      ).toBeDefined();
    }
  });

  describe.each(OTHER_LOCALES)('locale "%s"', (locale) => {
    it('matches the English key set in TRANSLATIONS', () => {
      expectKeyParity(
        'TRANSLATIONS',
        TRANSLATIONS[REFERENCE_LOCALE],
        locale,
        TRANSLATIONS[locale],
      );
    });

    it('matches the English key set in BREAK_MISSION_TRANSLATIONS', () => {
      expectKeyParity(
        'BREAK_MISSION_TRANSLATIONS',
        BREAK_MISSION_TRANSLATIONS[REFERENCE_LOCALE],
        locale,
        BREAK_MISSION_TRANSLATIONS[locale],
      );
    });

    it('has no untranslated blank values', () => {
      expectNoUntranslatedBlanks(
        'TRANSLATIONS',
        TRANSLATIONS[REFERENCE_LOCALE],
        locale,
        TRANSLATIONS[locale],
      );
      expectNoUntranslatedBlanks(
        'BREAK_MISSION_TRANSLATIONS',
        BREAK_MISSION_TRANSLATIONS[REFERENCE_LOCALE],
        locale,
        BREAK_MISSION_TRANSLATIONS[locale],
      );
    });
  });
});
