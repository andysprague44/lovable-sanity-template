/**
 * Site Settings API Endpoint
 * 
 * Fetches global site settings from Sanity CMS.
 * Includes site name, logo, navigation, footer, and SEO defaults.
 * 
 * @example
 * GET /api/site-settings
 */

const { createAPIHandler } = require('./cms-utils');

// GROQ Queries
const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0] {
  _id,
  siteName,
  tagline,
  logo {
    asset-> {
      _id,
      url,
      metadata {
        dimensions
      }
    },
    alt
  },
  favicon {
    asset-> {
      url
    }
  },
  seo {
    defaultTitle,
    titleTemplate,
    defaultDescription,
    defaultImage {
      asset-> {
        url
      }
    }
  },
  socialLinks[] {
    platform,
    url
  },
  contactInfo {
    email,
    phone,
    address
  }
}`;

const NAVIGATION_QUERY = `*[_type == "navigation"][0] {
  _id,
  mainMenu[] {
    _key,
    label,
    url,
    isExternal,
    children[] {
      _key,
      label,
      url,
      isExternal
    }
  },
  footerMenu[] {
    _key,
    title,
    links[] {
      _key,
      label,
      url,
      isExternal
    }
  }
}`;

module.exports = createAPIHandler(async (client) => {
  const [settings, navigation] = await Promise.all([
    client.fetch(SITE_SETTINGS_QUERY),
    client.fetch(NAVIGATION_QUERY),
  ]);
  
  return {
    settings: settings || {},
    navigation: navigation || { mainMenu: [], footerMenu: [] },
  };
});

