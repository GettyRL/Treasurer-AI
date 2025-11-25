import React, { useState } from 'react';
import { runFinancialScenario } from '../services/geminiService';
import { ScenarioResult } from '../types';

const ScenarioPlanner: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ScenarioResult | null>(null);

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setResult(null);

    // Mock context of the current portfolio
    const context = `
      Current Portfolio:
      - Total Liquidity: $21.45M USD
      - USD Cash: $2.5M (Checking, 0%)
      - USD MMF: $15M (4.8%)
      - EUR Cash: €4.5M (Checking, 0.1%)
      - Major outflows expected in 14 days: $5M USD for vendor payments.
    `;

    try {
      const scenarioData = await runFinancialScenario(query, context);
      setResult(scenarioData);
    } catch (error) {
      console.error(error);
      alert("Simulation failed. Please check API Key configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-mono font-bold text-white mb-2">SCENARIO SIMULATOR</h2>
        <p className="text-gray-400 font-mono text-sm">Use AI + Real-time Market Data (Google Search) to stress test your liquidity.</p>
      </div>

      <form onSubmit={handleSimulate} className="mb-8 relative">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. What happens if the Euro drops 10% against USD?"
            className="w-full bg-terminal-panel border border-terminal-border rounded-lg p-6 pr-32 text-white font-mono placeholder-gray-600 focus:outline-none focus:border-neon-purple transition-all shadow-lg"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-3 top-3 bottom-3 bg-neon-purple text-white font-bold font-mono px-6 rounded hover:bg-neon-purple/80 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'RUNNING...' : 'SIMULATE'}
          </button>
        </div>
      </form>

      {isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center p-12 border border-dashed border-gray-700 rounded-lg">
          <div className="w-12 h-12 border-4 border-neon-purple border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-neon-purple font-mono animate-pulse">GATHERING MARKET DATA...</p>
        </div>
      )}

      {result && (
        <div className="flex-1 space-y-6 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-2 bg-terminal-panel border border-terminal-border rounded-xl p-6">
              <h3 className="text-neon-cyan font-bold font-mono mb-4 text-sm tracking-wider">EXECUTIVE SUMMARY</h3>
              <p className="text-gray-300 leading-relaxed font-sans">{result.summary}</p>
            </div>
            <div className="bg-terminal-panel border border-terminal-border rounded-xl p-6 flex flex-col items-center justify-center text-center">
              <h3 className="text-gray-400 font-bold font-mono mb-2 text-xs tracking-wider">IMPACT SCORE</h3>
              <div className={`text-5xl font-mono font-bold mb-2 ${result.impactScore > 70 ? 'text-red-500' : result.impactScore > 40 ? 'text-yellow-400' : 'text-neon-green'}`}>
                {result.impactScore}
              </div>
              <p className="text-xs text-gray-500 font-mono">/ 100 RISK INDEX</p>
            </div>
          </div>

          <div className="bg-terminal-panel border border-terminal-border rounded-xl p-6">
            <h3 className="text-neon-green font-bold font-mono mb-4 text-sm tracking-wider">STRATEGIC RECOMMENDATIONS</h3>
            <ul className="space-y-3">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-300">
                  <span className="text-neon-green font-mono">{`> `}</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          {result.groundingUrls && result.groundingUrls.length > 0 && (
            <div className="mt-4 p-4 border-t border-terminal-border">
              <p className="text-xs text-gray-500 font-mono mb-2">SOURCES (SEARCH GROUNDING):</p>
              <div className="flex flex-wrap gap-2">
                {result.groundingUrls.map((url, idx) => (
                  <a key={idx} href={url} target="_blank" rel="noreferrer" className="text-xs text-neon-purple hover:underline truncate max-w-[200px]">
                    {new URL(url).hostname}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScenarioPlanner;