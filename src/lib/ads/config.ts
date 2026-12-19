export type AdProvider = 'none' | 'adsense' | 'adsterra' | 'carbon';
export type AdPlacement = 'top-banner' | 'sidebar-rect' | 'in-content';

export const ADS_CONFIG = {
  // Enabled for approved Adsterra deployment. Set NEXT_PUBLIC_ADS_ENABLED=false in env to disable all ads instantly.
  enabled: process.env.NEXT_PUBLIC_ADS_ENABLED !== 'false',
  provider: (process.env.NEXT_PUBLIC_AD_PROVIDER || 'adsterra') as AdProvider,
  adsense: {
    clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '',
    slots: {
      'top-banner': process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || '',
      'sidebar-rect': process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || '',
      'in-content': process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || '',
    },
  },
  adsterra: {
    banner728x90: {
      key: process.env.NEXT_PUBLIC_ADSTERRA_BANNER_TOP_KEY || 'b801ab31486c12f34c014fd25d90b87e',
      scriptUrl:
        process.env.NEXT_PUBLIC_ADSTERRA_BANNER_TOP_SRC ||
        'https://bauval.org/22/b801ab31486c12f34c014fd25d90b87e',
      width: 728,
      height: 90,
    },
    nativeBanner: {
      containerId:
        process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_CONTAINER ||
        'container-6dc8726f11a7280c4c6d3926ac2a7fa4',
      scriptUrl:
        process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_SRC ||
        'https://bauval.org/21/6dc8726f11a7280c4c6d3926ac2a7fa4',
    },
    popunderScriptUrl:
      process.env.NEXT_PUBLIC_ADSTERRA_POPUNDER_SRC ||
      'https://abscloud.org/1/e88c22357843ccf5969e865c42556127',
    socialBarScriptUrl:
      process.env.NEXT_PUBLIC_ADSTERRA_SOCIALBAR_SRC ||
      'https://bauval.org/14/d439cea22b260d3f203731d8a4aa81fd',
  },
  carbon: {
    serveUrl: process.env.NEXT_PUBLIC_CARBON_SERVE_URL || '',
  },
};

export function isAdPlacementReady(placement: AdPlacement): boolean {
  if (!ADS_CONFIG.enabled || ADS_CONFIG.provider === 'none') return false;
  if (ADS_CONFIG.provider === 'adsense') {
    return Boolean(ADS_CONFIG.adsense.clientId && ADS_CONFIG.adsense.slots[placement]);
  }
  if (ADS_CONFIG.provider === 'adsterra') {
    if (placement === 'top-banner') {
      return Boolean(ADS_CONFIG.adsterra.banner728x90.key && ADS_CONFIG.adsterra.banner728x90.scriptUrl);
    }
    if (placement === 'in-content') {
      return Boolean(
        ADS_CONFIG.adsterra.nativeBanner.containerId &&
          ADS_CONFIG.adsterra.nativeBanner.scriptUrl,
      );
    }
    // Use native banner gracefully in sidebar slot if no 300x250 unit is provided
    return Boolean(
      ADS_CONFIG.adsterra.nativeBanner.containerId &&
        ADS_CONFIG.adsterra.nativeBanner.scriptUrl,
    );
  }
  if (ADS_CONFIG.provider === 'carbon') {
    return placement === 'sidebar-rect' && Boolean(ADS_CONFIG.carbon.serveUrl);
  }
  return false;
}
