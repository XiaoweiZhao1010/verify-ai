import React from 'react';
import ReactMarkdown from 'react-markdown';
import { VerificationResponse } from '../types';
import SourcesList from './SourcesList';
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, Info } from 'lucide-react';

interface ResultCardProps {
  result: VerificationResponse;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  // Helper to determine the status color based on the markdown content
  const getStatusColor = (text: string) => {
    if (text.includes('✅ TRUE')) return 'bg-green-50 border-green-200';
    if (text.includes('❌ FALSE')) return 'bg-red-50 border-red-200';
    if (text.includes('⚠️ MISLEADING')) return 'bg-yellow-50 border-yellow-200';
    return 'bg-slate-50 border-slate-200';
  };

  const getStatusIcon = (text: string) => {
      if (text.includes('✅ TRUE')) return <CheckCircle2 className="w-8 h-8 text-green-600" />;
      if (text.includes('❌ FALSE')) return <XCircle className="w-8 h-8 text-red-600" />;
      if (text.includes('⚠️ MISLEADING')) return <AlertTriangle className="w-8 h-8 text-yellow-600" />;
      if (text.includes('❓ UNVERIFIED')) return <HelpCircle className="w-8 h-8 text-orange-500" />;
      return <Info className="w-8 h-8 text-blue-600" />;
  };

  return (
    <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-500">
      <div className={`rounded-2xl border p-6 sm:p-8 shadow-sm ${getStatusColor(result.text)}`}>
        <div className="flex gap-4 items-start mb-6">
            <div className="bg-white p-2 rounded-full shadow-sm shrink-0">
                {getStatusIcon(result.text)}
            </div>
            <div className="prose prose-slate max-w-none prose-headings:m-0 prose-headings:font-bold prose-p:text-slate-700 prose-li:text-slate-700">
                {/* Custom components for ReactMarkdown to style the output specifically */}
                <ReactMarkdown
                    components={{
                        h1: ({node, ...props}) => <h2 className="text-2xl font-bold text-slate-900 mb-4" {...props} />,
                        h2: ({node, ...props}) => <h3 className="text-xl font-bold text-slate-800 mt-6 mb-3" {...props} />,
                        p: ({node, ...props}) => <p className="leading-relaxed mb-4" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-2 mb-4" {...props} />,
                        li: ({node, ...props}) => <li className="pl-1" {...props} />,
                        strong: ({node, ...props}) => <span className="font-semibold text-slate-900" {...props} />
                    }}
                >
                    {result.text}
                </ReactMarkdown>
            </div>
        </div>
        
        <SourcesList sources={result.sources} />
      </div>
    </div>
  );
};

export default ResultCard;