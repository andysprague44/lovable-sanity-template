/**
 * Admin Panel Component
 * 
 * A collapsible panel for development/preview environments that allows:
 * - Switching between Sanity datasets (production/preview)
 * - Toggling draft content visibility
 * - Quick links to Sanity Studio
 * 
 * Only visible in preview/development environments.
 * 
 * @example
 * import { AdminPanel } from '@/components/admin/AdminPanel';
 * 
 * function App() {
 *   return (
 *     <>
 *       <YourApp />
 *       <AdminPanel />
 *     </>
 *   );
 * }
 */

import React, { useState } from 'react';
import { useDataset } from '@/contexts/DatasetContext';
import { Settings, ChevronDown, ChevronUp, ExternalLink, Database, Eye, EyeOff, RotateCcw } from 'lucide-react';

// ===========================================
// Types
// ===========================================

export interface AdminPanelProps {
  /** Available datasets to switch between */
  datasets?: string[];
  /** Sanity Studio URL */
  studioUrl?: string;
  /** Custom class name */
  className?: string;
}

// ===========================================
// Component
// ===========================================

export function AdminPanel({
  datasets = ['production', 'preview'],
  studioUrl,
  className = '',
}: AdminPanelProps) {
  const { dataset, setDataset, useDrafts, setUseDrafts, reset, isPreview } = useDataset();
  const [isOpen, setIsOpen] = useState(false);

  // Only render in preview environments
  if (!isPreview) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 ${className}`}
      style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
    >
      {/* Panel Content */}
      {isOpen && (
        <div 
          className="mb-2 bg-slate-900 text-white rounded-lg shadow-2xl border border-slate-700 overflow-hidden"
          style={{ width: '280px' }}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-slate-800 border-b border-slate-700">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-blue-400" />
              <span className="font-semibold text-sm">Developer Panel</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 space-y-4">
            {/* Dataset Selector */}
            <div>
              <label className="flex items-center gap-2 text-xs text-slate-400 uppercase tracking-wide mb-2">
                <Database className="w-3 h-3" />
                Dataset
              </label>
              <div className="flex gap-2">
                {datasets.map((ds) => (
                  <button
                    key={ds}
                    onClick={() => setDataset(ds)}
                    className={`
                      flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors
                      ${dataset === ds 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }
                    `}
                  >
                    {ds}
                  </button>
                ))}
              </div>
            </div>

            {/* Drafts Toggle */}
            <div>
              <label className="flex items-center gap-2 text-xs text-slate-400 uppercase tracking-wide mb-2">
                {useDrafts ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                Draft Content
              </label>
              <button
                onClick={() => setUseDrafts(!useDrafts)}
                className={`
                  w-full px-3 py-2 text-xs font-medium rounded-md transition-colors
                  flex items-center justify-between
                  ${useDrafts 
                    ? 'bg-green-600 text-white' 
                    : 'bg-slate-700 text-slate-300'
                  }
                `}
              >
                <span>{useDrafts ? 'Showing Drafts' : 'Published Only'}</span>
                <span className={`
                  w-2 h-2 rounded-full
                  ${useDrafts ? 'bg-green-300' : 'bg-slate-500'}
                `} />
              </button>
            </div>

            {/* Current State Display */}
            <div className="px-3 py-2 bg-slate-800 rounded-md">
              <div className="text-xs text-slate-400 mb-1">Current Config</div>
              <code className="text-xs text-blue-300">
                {dataset} {useDrafts ? '+ drafts' : '(published)'}
              </code>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={reset}
                className="flex-1 px-3 py-2 text-xs font-medium rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
              
              {studioUrl && (
                <a
                  href={studioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-3 py-2 text-xs font-medium rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors flex items-center justify-center gap-1"
                >
                  Studio
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-12 h-12 rounded-full shadow-lg transition-all duration-200
          flex items-center justify-center
          ${isOpen 
            ? 'bg-slate-800 text-white rotate-180' 
            : 'bg-blue-600 text-white hover:bg-blue-700'
          }
        `}
        aria-label={isOpen ? 'Close admin panel' : 'Open admin panel'}
      >
        {isOpen ? (
          <ChevronDown className="w-5 h-5" />
        ) : (
          <Settings className="w-5 h-5" />
        )}
      </button>
    </div>
  );
}

export default AdminPanel;

