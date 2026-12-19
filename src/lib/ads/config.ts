export type AdProvider = 'none' | 'adsense' | 'adsterra' | 'carbon';
export type AdPlacement = 'top-banner' | 'sidebar-rect' | 'in-content';

export const ADS_CONFIG = {
  enabled: process.env.NEXT_PUBLIC_ADS_ENABLED === 'true',
  provider: (process.env.NEXT_PUBLIC_AD_PROVIDER || 'none') as AdProvider,
  adsense: {
    clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '',
    slots: {
      'top-banner': process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || '',
      'sidebar-rect': process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || '',
      'in-content': process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || '',
    },
  },
  adsterra: {
    keys: {
      'top-banner': process.env.NEXT_PUBLIC_ADSTERRA_BANNER_TOP_KEY || '',
      'sidebar-rect': process.env.NEXT_PUBLIC_ADSTERRA_BANNER_SIDEBAR_KEY || '',
      'in-content': process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_KEY || '',
    },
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
    return Boolean(ADS_CONFIG.adsterra.keys[placement]);
  }
  if (ADS_CONFIG.provider === 'carbon') {
    return placement === 'sidebar-rect' && Boolean(ADS_CONFIG.carbon.serveUrl);
  }
  return false;
}
