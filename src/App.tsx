/**
 * Main Application Component
 * 
 * Sets up providers and routing for the application.
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { DatasetProvider } from '@/contexts/DatasetContext';
import { AdminPanel } from '@/components/admin/AdminPanel';

// Pages
import HomePage from '@/pages/Home';
import PageTemplate from '@/pages/PageTemplate';
import NotFound from '@/pages/NotFound';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DatasetProvider storageKeyPrefix="lovable-sanity">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/:slug" element={<PageTemplate />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          
          {/* Developer Tools - Only visible in preview/dev */}
          <AdminPanel 
            datasets={['production', 'preview']}
            studioUrl={import.meta.env.VITE_SANITY_STUDIO_URL}
          />
          
          {/* Toast notifications */}
          <Toaster position="bottom-left" />
        </BrowserRouter>
      </DatasetProvider>
    </QueryClientProvider>
  );
}

export default App;

