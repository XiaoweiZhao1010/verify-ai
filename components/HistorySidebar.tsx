import React from 'react';
import { X, Trash2, MessageSquare, Clock, CheckCircle2, XCircle, AlertTriangle, HelpCircle, Info } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ isOpen, onClose, history, onSelect, onClear }) => {
  // Helper to determine the status icon based on the markdown content
  const getStatusIcon = (text: string) => {
    if (text.includes('✅ TRUE')) return <CheckCircle2 className="w-4 h-4 text-green-600" />;
    if (text.includes('❌ FALSE')) return <XCircle className="w-4 h-4 text-red-600" />;
    if (text.includes('⚠️ MISLEADING')) return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    if (text.includes('❓ UNVERIFIED')) return <HelpCircle className="w-4 h-4 text-orange-500" />;
    return <Info className="w-4 h-4 text-blue-600" />;
  };

  // Format timestamp to relative or short date
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - timestamp;
    
    // If less than 24 hours
    if (diff < 24 * 60 * 60 * 1000) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <>
      {/* Backdrop - High Z-index */}
      <div
        className={`fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar Panel - Higher Z-index */}
      <div
        className={`fixed inset-y-0 right-0 z-[110] w-full sm:w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-label="History"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2 text-slate-800">
            <Clock className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-lg tracking-tight">History</h2>
            <span className="text-xs font-medium bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
              {history.length}
            </span>
          </div>
          <div className="flex items-center gap-1">
             {history.length > 0 && (
                <button
                  onClick={() => {
                    if(window.confirm('Are you sure you want to clear your verification history?')) {
                      onClear();
                    }
                  }}
                  className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-full transition-colors"
                  title="Clear All History"
                  aria-label="Clear All History"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
             )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
              aria-label="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-4">
              <div className="bg-slate-50 p-4 rounded-full mb-4">
                <MessageSquare className="w-8 h-8 text-slate-300" />
              </div>
              <p className="font-medium text-slate-600">No history yet</p>
              <p className="text-sm mt-1">Verifications you make will appear here.</p>
            </div>
          ) : (
            history.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                    onSelect(item);
                    // Close sidebar on mobile when item is selected for better UX
                    if (window.innerWidth < 640) onClose();
                }}
                className="w-full text-left p-4 rounded-xl border border-slate-100 bg-white hover:border-blue-300 hover:shadow-md transition-all group relative"
              >
                <div className="flex justify-between items-start gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-50 p-1 rounded-full border border-slate-100 shrink-0">
                        {getStatusIcon(item.response.text)}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                        {formatTime(item.timestamp)}
                    </span>
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-700 line-clamp-2 group-hover:text-blue-700 transition-colors leading-relaxed">
                  {item.query}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default HistorySidebar;