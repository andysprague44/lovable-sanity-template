/**
 * Home Page
 * 
 * Example home page component demonstrating CMS data fetching.
 */

import React from 'react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { CMSImage } from '@/components/cms/CMSImage';

export default function HomePage() {
  const { settings, isLoading } = useSiteSettings();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl">
            {settings.logo && (
              <CMSImage 
                image={settings.logo} 
                width={200} 
                className="h-12 w-auto mb-8" 
              />
            )}
            
            <h1 className="text-5xl font-bold mb-4">
              {settings.siteName || 'Welcome'}
            </h1>
            
            {settings.tagline && (
              <p className="text-xl text-slate-300 mb-8">
                {settings.tagline}
              </p>
            )}
            
            <div className="flex gap-4">
              <a
                href="#features"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Get Started
              </a>
              <a
                href="#contact"
                className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Learn More
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Built for Success
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Easy Content Management',
                description: 'Edit your content with Sanity\'s intuitive interface. No coding required.',
                icon: '✏️',
              },
              {
                title: 'Preview Before Publishing',
                description: 'See exactly how your changes will look before going live.',
                icon: '👀',
              },
              {
                title: 'Lightning Fast',
                description: 'Built on modern technology for incredible performance.',
                icon: '⚡',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-slate-50 rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="py-20 bg-blue-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Start managing your content today with our powerful CMS integration.
          </p>
          
          {settings.contactInfo?.email && (
            <a
              href={`mailto:${settings.contactInfo.email}`}
              className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Contact Us
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
            </div>
            
            {settings.socialLinks && settings.socialLinks.length > 0 && (
              <div className="flex gap-4">
                {settings.socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors capitalize"
                  >
                    {link.platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

