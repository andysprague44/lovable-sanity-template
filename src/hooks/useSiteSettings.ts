/**
 * Site Settings Hook
 * 
 * React hook for fetching global site settings from the CMS.
 * 
 * @example
 * import { useSiteSettings } from '@/hooks/useSiteSettings';
 * 
 * function Header() {
 *   const { settings, navigation, isLoading } = useSiteSettings();
 *   
 *   if (isLoading) return <div>Loading...</div>;
 *   
 *   return (
 *     <header>
 *       <img src={settings.logo?.asset.url} alt={settings.siteName} />
 *       <nav>
 *         {navigation.mainMenu.map(item => (
 *           <a key={item._key} href={item.url}>{item.label}</a>
 *         ))}
 *       </nav>
 *     </header>
 *   );
 * }
 */

import { useCMSData } from './useCMSData';
import { 
  fetchSiteSettings, 
  SiteSettings, 
  Navigation, 
  SiteSettingsData 
} from '@/services/siteSettingsApiService';

// ===========================================
// Default Values
// ===========================================

const defaultSettings: SiteSettings = {
  _id: '',
  siteName: '',
  tagline: '',
};

const defaultNavigation: Navigation = {
  _id: '',
  mainMenu: [],
  footerMenu: [],
};

// ===========================================
// Hook
// ===========================================

/**
 * Fetch site settings and navigation
 */
export function useSiteSettings() {
  const result = useCMSData<SiteSettingsData>(
    ['site-settings'],
    fetchSiteSettings,
    { settings: {}, navigation: { mainMenu: [], footerMenu: [] } }
  );

  return {
    settings: (result.data.settings as SiteSettings) || defaultSettings,
    navigation: (result.data.navigation as Navigation) || defaultNavigation,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}

