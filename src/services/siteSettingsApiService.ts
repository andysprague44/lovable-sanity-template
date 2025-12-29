/**
 * Site Settings API Service
 * 
 * Service for fetching global site settings from the CMS.
 */

import { createApiService, createQueryFetcher } from './createApiService';

// ===========================================
// Types
// ===========================================

export interface SiteSettings {
  _id: string;
  siteName: string;
  tagline?: string;
  logo?: {
    asset: {
      _id: string;
      url: string;
      metadata?: {
        dimensions: {
          width: number;
          height: number;
        };
      };
    };
    alt?: string;
  };
  favicon?: {
    asset: {
      url: string;
    };
  };
  seo?: {
    defaultTitle?: string;
    titleTemplate?: string;
    defaultDescription?: string;
    defaultImage?: {
      asset: {
        url: string;
      };
    };
  };
  socialLinks?: Array<{
    platform: string;
    url: string;
  }>;
  contactInfo?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

export interface NavigationItem {
  _key: string;
  label: string;
  url: string;
  isExternal?: boolean;
  children?: NavigationItem[];
}

export interface FooterSection {
  _key: string;
  title: string;
  links: Array<{
    _key: string;
    label: string;
    url: string;
    isExternal?: boolean;
  }>;
}

export interface Navigation {
  _id: string;
  mainMenu: NavigationItem[];
  footerMenu: FooterSection[];
}

export interface SiteSettingsData {
  settings: SiteSettings | Record<string, never>;
  navigation: Navigation | { mainMenu: []; footerMenu: [] };
}

// ===========================================
// Services
// ===========================================

const defaultData: SiteSettingsData = {
  settings: {},
  navigation: { mainMenu: [], footerMenu: [] },
};

/**
 * Fetch site settings and navigation
 */
export const getSiteSettings = createApiService<SiteSettingsData>(
  'site-settings',
  defaultData
);

// ===========================================
// React Query Fetchers
// ===========================================

/**
 * React Query compatible fetcher for site settings
 */
export const fetchSiteSettings = createQueryFetcher<SiteSettingsData>('site-settings');

