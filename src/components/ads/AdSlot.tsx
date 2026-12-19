'use client';

import { useEffect, useRef } from 'react';
import { ADS_CONFIG, isAdPlacementReady, type AdPlacement } from '@/lib/ads/config';

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const SIZE_CLASSES: Record<AdPlacement, string> = {
  'top-banner': 'min-h-[112px] w-full max-w-[748px]',
  'sidebar-rect': 'min-h-[200px] w-full max-w-[320px]',
  'in-content': 'min-h-[140px] w-full',
};

function buildAdsterraBannerHtml(key: string, scriptUrl: string, width: number, height: number): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;justify-content:center;align-items:center;}</style></head>
<body>
<script>
  atOptions = {
    'key' : '${key}',
    'format' : 'iframe',
    'height' : ${height},
    'width' : ${width},
    'params' : {}
  };
</script>
<script data-cfasync="false" src="${scriptUrl}"></script>
</body>
</html>`;
}

/**
 * Provider-agnostic, CLS-safe ad container.
 * Supports: Adsterra (728x90 Banner + Native Banner), Google AdSense, Carbon Ads (exclusive).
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

    if (ADS_CONFIG.provider === 'adsterra' && placement !== 'top-banner') {
      const { containerId, scriptUrl } = ADS_CONFIG.adsterra.nativeBanner;
      node.innerHTML = '';

      const target = document.createElement('div');
      target.id = containerId;
      node.appendChild(target);

      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('data-cfasync', 'false');
      script.src = scriptUrl;
      node.appendChild(script);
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
      ) : ADS_CONFIG.provider === 'adsterra' && placement === 'top-banner' ? (
        <div className="flex w-full justify-center overflow-x-auto">
          <iframe
            title="Advertisement"
            width={ADS_CONFIG.adsterra.banner728x90.width}
            height={ADS_CONFIG.adsterra.banner728x90.height}
            scrolling="no"
            frameBorder="0"
            srcDoc={buildAdsterraBannerHtml(
              ADS_CONFIG.adsterra.banner728x90.key,
              ADS_CONFIG.adsterra.banner728x90.scriptUrl,
              ADS_CONFIG.adsterra.banner728x90.width,
              ADS_CONFIG.adsterra.banner728x90.height,
            )}
            className="max-w-full border-0"
          />
        </div>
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
