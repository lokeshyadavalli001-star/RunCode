import type { Metadata } from 'next';
import { LanguageLandingPage } from '@/components/seo/LanguageLandingPage';
import { getLanguageConfig } from '@/lib/languages';
import { absoluteUrl } from '@/lib/seo/config';

const config = getLanguageConfig('javascript')!;

export const metadata: Metadata = {
  title: config.metaTitle,
  description: config.metaDescription,
  alternates: { canonical: absoluteUrl(`/${config.slug}`) },
  openGraph: { title: config.metaTitle, description: config.metaDescription, url: absoluteUrl(`/${config.slug}`) },
};

export default function Page() {
  return <LanguageLandingPage config={config} />;
}
