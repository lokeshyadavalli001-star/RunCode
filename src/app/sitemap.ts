import type { MetadataRoute } from 'next';
import { LANGUAGES } from '@/lib/languages';
import { SITE_CONFIG } from '@/lib/seo/config';

const VISUALIZER_ROUTES = [
  '/visualizer',
  '/visualizer/arrays',
  '/visualizer/linked-list',
  '/visualizer/stack',
  '/visualizer/queue',
  '/visualizer/trees',
  '/visualizer/sorting',
  '/visualizer/searching',
  '/visualizer/recursion',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = SITE_CONFIG.url;

  const core: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/compiler`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const compilers: MetadataRoute.Sitemap = LANGUAGES.map((lang) => ({
    url: `${base}/${lang.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const visualizers: MetadataRoute.Sitemap = VISUALIZER_ROUTES.map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: route === '/visualizer' ? 0.85 : 0.8,
  }));

  return [...core, ...compilers, ...visualizers];
}
