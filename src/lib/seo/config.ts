export const SITE_CONFIG = {
  name: 'RunCode',
  tagline: 'Fast, Free Online Compiler & Interactive Code Visualizer',
  description:
    'Write, run, and visualize code online in 11 programming languages — C, C++, Python, Java, JavaScript, TypeScript, Go, Rust, C#, PHP, and SQL — straight from your browser with no installation or sign-up.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://runcode.example').replace(/\/$/, ''),
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || '',
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '',
};

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_CONFIG.url}${normalized}`;
}
