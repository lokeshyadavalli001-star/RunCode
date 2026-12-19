import Script from 'next/script';
import { ADS_CONFIG } from '@/lib/ads/config';

/**
 * Loads approved Adsterra global formats (Popunder & Social Bar) asynchronously
 * so they never block page rendering or code editor interaction.
 */
export function AdsterraGlobalScripts() {
  if (!ADS_CONFIG.enabled || ADS_CONFIG.provider !== 'adsterra') {
    return null;
  }

  return (
    <>
      {ADS_CONFIG.adsterra.popunderScriptUrl && (
        <Script
          id="adsterra-popunder"
          src={ADS_CONFIG.adsterra.popunderScriptUrl}
          strategy="afterInteractive"
          data-cfasync="false"
        />
      )}
      {ADS_CONFIG.adsterra.socialBarScriptUrl && (
        <Script
          id="adsterra-socialbar"
          src={ADS_CONFIG.adsterra.socialBarScriptUrl}
          strategy="afterInteractive"
          data-cfasync="false"
        />
      )}
    </>
  );
}
