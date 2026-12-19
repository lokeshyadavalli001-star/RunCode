'use client';

import { useEffect, useRef } from 'react';
import { ADS_CONFIG, isAdPlacementReady, type AdPlacement } from '@/lib/ads/config';

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const SIZE_CLASSES: Record<AdPlacement, string> = {
  'top-banner': 'min-h-[90px] w-full max-w-[728px]',
  'sidebar-rect': 'min-h-[250px] w-full max-w-[300px]',
  'in-content': 'min-h-[120px] w-full',
};

/**
 * Provider-agnostic, CLS-safe ad container.
 * Supports: Google AdSense, Adsterra (Banner/Native only), Carbon Ads (exclusive).
 * Disabled by default until NEXT_PUBLIC_ADS_ENABLED=true and real credentials are supplied.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ready = isAdPlacementReady(placement);

  useEffect(() => {
    if (!ready || !containerRef.current) return;
    const node = containerRef.current;

    if (ADS_CONFIG.provider === 'adsense') {
      try {
        const w = window as unknown as { adsbygoogle?: unknown[] };
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
      } catch {
        // Ignore adblock / script load errors
      }
      return;
    }

    if (ADS_CONFIG.provider === 'carbon' && ADS_CONFIG.carbon.serveUrl) {
      node.innerHTML = '';
      const script = document.createElement('script');
      script.async = true;
      script.type = 'text/javascript';
      script.id = '_carbonads_js';
      script.src = ADS_CONFIG.carbon.serveUrl;
      node.appendChild(script);
    }
  }, [ready, placement]);

  if (!ready) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto flex flex-col items-center justify-center overflow-hidden rounded-lg border border-slate-200/70 bg-slate-50/60 p-2 dark:border-slate-800/70 dark:bg-slate-900/40 ${SIZE_CLASSES[placement]} ${className}`}
    >
      <span className="mb-1 self-end text-[10px] font-medium uppercase tracking-wider text-slate-400">
        Ad
      </span>
      {ADS_CONFIG.provider === 'adsense' ? (
        <ins
          className="adsbygoogle block w-full"
          data-ad-client={ADS_CONFIG.adsense.clientId}
          data-ad-slot={ADS_CONFIG.adsense.slots[placement]}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div
          ref={containerRef}
          data-ad-provider={ADS_CONFIG.provider}
          data-ad-placement={placement}
          className="flex w-full items-center justify-center"
        />
      )}
    </aside>
  );
}
