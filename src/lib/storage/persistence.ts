import LZString from 'lz-string';
import type { SupportedLanguage } from '@/types/compiler';

const CODE_PREFIX = 'rc:code:';
const STDIN_PREFIX = 'rc:stdin:';
const THEME_KEY = 'rc:theme';

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function saveCode(language: SupportedLanguage, code: string): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(`${CODE_PREFIX}${language}`, code);
  } catch {
    // Storage quota exceeded or private browsing mode
  }
}

export function loadCode(language: SupportedLanguage): string | null {
  if (!canUseStorage()) return null;
  try {
    return window.localStorage.getItem(`${CODE_PREFIX}${language}`);
  } catch {
    return null;
  }
}

export function clearCode(language: SupportedLanguage): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(`${CODE_PREFIX}${language}`);
  } catch {
    // Ignore storage errors
  }
}

export function saveStdin(language: SupportedLanguage, stdin: string): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(`${STDIN_PREFIX}${language}`, stdin);
  } catch {
    // Ignore storage errors
  }
}

export function loadStdin(language: SupportedLanguage): string | null {
  if (!canUseStorage()) return null;
  try {
    return window.localStorage.getItem(`${STDIN_PREFIX}${language}`);
  } catch {
    return null;
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadTheme(): 'light' | 'dark' | null {
  if (!canUseStorage()) return null;
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export interface SharedPayload {
  language: SupportedLanguage;
  code: string;
  stdin?: string;
}

const MAX_SHARED_CODE_LENGTH = 65_536;

export function encodeSharedPayload(payload: SharedPayload): string {
  const json = JSON.stringify(payload);
  return LZString.compressToEncodedURIComponent(json);
}

export function decodeSharedPayload(encoded: string): SharedPayload | null {
  if (!encoded || encoded.length > 100_000) return null;
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json) as Partial<SharedPayload>;
    if (
      typeof parsed.language !== 'string' ||
      typeof parsed.code !== 'string' ||
      parsed.code.length > MAX_SHARED_CODE_LENGTH
    ) {
      return null;
    }
    return {
      language: parsed.language as SupportedLanguage,
      code: parsed.code,
      stdin: typeof parsed.stdin === 'string' ? parsed.stdin.slice(0, 32_768) : undefined,
    };
  } catch {
    return null;
  }
}
