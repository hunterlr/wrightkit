export interface AdsConfig {
  enabled: boolean;
  mode: "none" | "reserved";
}

export interface AdsConfigMap {
  top: AdsConfig;
  sidebar: AdsConfig;
  inContent: AdsConfig;
  bottom: AdsConfig;
}

export const adsConfig: AdsConfigMap = {
  top: { enabled: false, mode: "none" },
  sidebar: { enabled: false, mode: "none" },
  inContent: { enabled: false, mode: "none" },
  bottom: { enabled: false, mode: "none" },
};

// True only when at least one slot is switched on. Used by the locale layouts
// so that the AdSense script is not fetched on a site that serves no ads.
export const hasEnabledAds = Object.values(adsConfig).some((slot) => slot.enabled);

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || "";
