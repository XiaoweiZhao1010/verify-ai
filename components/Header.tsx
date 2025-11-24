import React, { useState, useEffect } from 'react';
import { ShieldCheck, X, Search, Zap, Globe, History } from 'lucide-react';

interface HeaderProps {
  onToggleHistory: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleHistory }) => {
  const [activeModal, setActiveModal] = useState<'none' | 'about' | 'how'>('none');

  const closeModal = () => setActiveModal('none');

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (activeModal !== 'none') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [activeModal]);

  return (
    <>
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-50 bg-opacity-90 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={() => window.location.reload()}
          >
            <div className="bg-blue-600 p-1.5 rounded-lg transition-transform group-hover:scale-105">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Verify AI</h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-6">
            <nav className="hidden sm:flex gap-6 text-sm font-medium text-slate-600">
              <button 
                onClick={() => setActiveModal('about')}
                className="hover:text-blue-600 cursor-pointer transition-colors bg-transparent border-none focus:outline-none"
              >
                About
              </button>
              <button 
                onClick={() => setActiveModal('how')}
                className="hover:text-blue-600 cursor-pointer transition-colors bg-transparent border-none focus:outline-none"
              >
                How it works
              </button>
            </nav>

            <div className="w-px h-5 bg-slate-200 hidden sm:block"></div>

            <button
              onClick={onToggleHistory}
              className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors group"
              aria-label="View History"
            >
              <History className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline font-medium">History</span>
            </button>
          </div>
        </div>
      </header>

      {/* Modal Overlay */}
      {activeModal !== 'none' && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200" 
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]" 
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
              <h2 className="text-xl font-bold text-slate-900">
                {activeModal === 'about' ? 'About Verify AI' : 'Under the Hood'}
              </h2>
              <button 
                onClick={closeModal} 
                className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500 focus:outline-none"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="p-6 overflow-y-auto custom-scrollbar">
              {activeModal === 'about' ? (
                <div className="space-y-4 text-slate-600 leading-relaxed">
                  <p>
                    <strong>Verify AI</strong> is an intelligent research assistant designed to help you navigate the complex landscape of information on the internet.
                  </p>
                  <p>
                    In an era of viral rumors and digital hallucinations, knowing what is true can be difficult. Verify AI bridges the gap between generative AI and trusted reporting.
                  </p>
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-blue-900 text-sm font-medium mt-4 flex gap-3">
                    <ShieldCheck className="w-5 h-5 shrink-0 text-blue-600" />
                    <p>We verify facts by cross-referencing live web results from reliable sources using Google Search technology.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <p className="text-slate-600">
                    Verify AI combines the reasoning power of Large Language Models (LLMs) with the accuracy of Google Search. Here is the process:
                  </p>
                  
                  <div className="space-y-5">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <Search className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">1. Search Grounding</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          Unlike standard chatbots, we don't rely solely on pre-training data. We actively query Google Search for the most recent information about your claim.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                        <Zap className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">2. Gemini 2.5 Flash</h3>
                        <p className="text-sm text-slate-500 mt-1">
                           We use Google's Gemini 2.5 Flash model to synthesize search results, evaluating the credibility and consensus across multiple sources.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                        <Globe className="w-5 h-5 text-teal-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">3. Transparent Citations</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          Every verification includes direct links to the original sources used, so you can always verify the verification yourself.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
              <button 
                onClick={closeModal}
                className="px-5 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;