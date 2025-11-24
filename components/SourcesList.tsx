import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { GroundingSource } from '../types';

interface SourcesListProps {
  sources: GroundingSource[];
}

const SourcesList: React.FC<SourcesListProps> = ({ sources }) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-slate-200 animate-in fade-in duration-700 slide-in-from-bottom-4">
      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
        <Globe className="w-4 h-4" />
        Verified Sources
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {sources.map((source, index) => (
          <a
            key={`${source.uri}-${index}`}
            href={source.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start p-3 rounded-lg border border-slate-200 bg-white hover:border-blue-300 hover:shadow-md transition-all duration-200"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-blue-600 group-hover:text-blue-700 truncate">
                {source.title || new URL(source.uri).hostname}
              </p>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                {source.uri}
              </p>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-500 ml-2 flex-shrink-0 mt-0.5" />
          </a>
        ))}
      </div>
    </div>
  );
};

export default SourcesList;