import { useState, useRef, useEffect } from "react";
import Header from "./components/Header";
import ResultCard from "./components/ResultCard";
import HistorySidebar from "./components/HistorySidebar";
import { verifyClaim } from "./services/geminiService";
import { VerificationResponse, VerificationStatus, HistoryItem } from "./types";
import Search from "lucide-react/dist/esm/icons/search";
import Sparkles from "lucide-react/dist/esm/icons/sparkles";
import ArrowRight from "lucide-react/dist/esm/icons/arrow-right";
import Loader2 from "lucide-react/dist/esm/icons/loader-2";

const App: React.FC = () => {
  const [status, setStatus] = useState<VerificationStatus>(
    VerificationStatus.IDLE
  );
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const savedHistory = localStorage.getItem("verify-ai-history");
    if (savedHistory) {
      try {
        return JSON.parse(savedHistory);
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
    return [];
  });
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("verify-ai-history", JSON.stringify(history));
  }, [history]);

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleVerify = async () => {
    if (!query.trim()) return;

    setStatus(VerificationStatus.VERIFYING);
    setError(null);
    setResult(null);
    setIsHistoryOpen(false);

    try {
      const response = await verifyClaim(query);
      setResult(response);
      setStatus(VerificationStatus.COMPLETED);

      // Add to history with fallback ID generation
      const newItem: HistoryItem = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `hist_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        query: query,
        timestamp: Date.now(),
        response: response,
      };
      setHistory((prev) => [newItem, ...prev]);
    } catch (err: any) {
      console.error(err);
      setError(
        "Unable to verify at this time. Please check your connection or API key and try again."
      );
      setStatus(VerificationStatus.ERROR);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleVerify();
    }
  };

  const suggestionClick = (text: string) => {
    setQuery(text);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setQuery(item.query);
    setResult(item.response);
    setStatus(VerificationStatus.COMPLETED);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 relative overflow-x-hidden">
      <Header onToggleHistory={() => setIsHistoryOpen(true)} />

      <HistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={handleSelectHistory}
        onClear={handleClearHistory}
      />

      <main className="flex-grow flex flex-col items-center px-4 pt-12 pb-20">
        <div className="w-full max-w-3xl space-y-8">
          {/* Hero Section */}
          <div
            className={`text-center space-y-4 transition-all duration-500 ${
              status !== VerificationStatus.IDLE
                ? "scale-95 opacity-80"
                : "scale-100"
            }`}
          >
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Verify <span className="text-blue-600">anything</span>.
            </h2>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">
              Instant, AI-powered fact-checking grounded in real-time Google
              Search results.
            </p>
          </div>

          {/* Input Section */}
          <div className="relative group z-10">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
            <div className="relative bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden">
              <textarea
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Paste a claim, rumor, or question here to verify..."
                className="w-full p-6 text-lg text-slate-800 placeholder-slate-400 bg-transparent border-none outline-none resize-none min-h-[120px]"
                disabled={status === VerificationStatus.VERIFYING}
              />
              <div className="bg-slate-50 px-4 py-3 flex justify-between items-center border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-medium uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-blue-500" />
                  Powered by Gemini
                </div>
                <button
                  onClick={handleVerify}
                  disabled={
                    !query.trim() || status === VerificationStatus.VERIFYING
                  }
                  className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all active:scale-95 shadow-md hover:shadow-lg"
                >
                  {status === VerificationStatus.VERIFYING ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      Verify
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Suggestions (Only show when idle) */}
          {status === VerificationStatus.IDLE && !query && (
            <div className="flex flex-wrap justify-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
              {[
                "Do carrots really improve night vision?",
                "Is the Great Wall visible from space?",
                "Did Napoleon only sleep 4 hours a night?",
              ].map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => suggestionClick(suggestion)}
                  className="px-4 py-2 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 rounded-full text-sm text-slate-600 transition-colors cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Error State */}
          {status === VerificationStatus.ERROR && error && (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 animate-in shake">
              <span className="text-xl">⚠️</span>
              {error}
            </div>
          )}

          {/* Result Section */}
          {status === VerificationStatus.COMPLETED && result && (
            <ResultCard result={result} />
          )}

          {/* Loading Skeleton */}
          {status === VerificationStatus.VERIFYING && (
            <div className="w-full bg-white rounded-2xl border border-slate-200 p-8 space-y-4 shadow-sm animate-pulse">
              <div className="h-8 bg-slate-200 rounded w-1/3 mb-6"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-full"></div>
                <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                <div className="h-4 bg-slate-200 rounded w-4/6"></div>
              </div>
              <div className="pt-8 flex gap-4">
                <div className="h-20 w-1/2 bg-slate-100 rounded-lg border border-slate-200"></div>
                <div className="h-20 w-1/2 bg-slate-100 rounded-lg border border-slate-200"></div>
              </div>
              <div className="flex justify-center pt-4">
                <span className="text-sm text-slate-400 flex items-center gap-2">
                  <Search className="w-4 h-4 animate-bounce" />
                  Searching reputable sources...
                </span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
