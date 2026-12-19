import type { LanguageConfig, SupportedLanguage } from '@/types/compiler';
import { SYSTEMS_LANGUAGES } from './registry-systems';
import { SCRIPTING_LANGUAGES } from './registry-scripting';

const ORDER: SupportedLanguage[] = [
  'c',
  'cpp',
  'python',
  'java',
  'javascript',
  'typescript',
  'go',
  'rust',
  'csharp',
  'php',
  'sql',
];

const ALL_MAP = new Map<SupportedLanguage, LanguageConfig>(
  [...SYSTEMS_LANGUAGES, ...SCRIPTING_LANGUAGES].map((lang) => [lang.id, lang]),
);

export const LANGUAGES: LanguageConfig[] = ORDER.map((id) => ALL_MAP.get(id)!);

export function getLanguageConfig(id: string): LanguageConfig | undefined {
  return ALL_MAP.get(id as SupportedLanguage);
}

export function getLanguageBySlug(slug: string): LanguageConfig | undefined {
  return LANGUAGES.find((lang) => lang.slug === slug);
}

export function isSupportedLanguage(id: string): id is SupportedLanguage {
  return ALL_MAP.has(id as SupportedLanguage);
}
