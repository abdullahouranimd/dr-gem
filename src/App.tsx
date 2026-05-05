/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import Hero from './components/Hero';
import ResearchDashboard from './components/ResearchDashboard';
import ReportView from './components/ReportView';
import { ResearchAgent, type ResearchProgress } from './services/researchService';
import { Shield, Sparkles } from 'lucide-react';

export default function App() {
  const [progress, setProgress] = useState<ResearchProgress>({
    status: 'idle',
    message: '',
    steps: []
  });
  const [finalReport, setFinalReport] = useState<string | null>(null);

  const onUpdate = useCallback((newProgress: ResearchProgress) => {
    setProgress(newProgress);
    // When completed, the service updates the progress with the result
    if (newProgress.status === 'completed' && (newProgress as any).result) {
      setFinalReport((newProgress as any).result);
    }
  }, []);

  const handleSearch = async (query: string) => {
    setFinalReport(null);
    const agent = new ResearchAgent(onUpdate);
    await agent.performResearch(query);
  };

  const handleReset = () => {
    setProgress({ status: 'idle', message: '', steps: [] });
    setFinalReport(null);
  };

  return (
    <div className="min-h-screen bg-brand-bg dark:bg-zinc-950 flex flex-col font-sans selection:bg-brand-dark selection:text-white">
      {/* High Density Header */}
      <nav className="h-12 border-b border-brand-dark dark:border-zinc-800 bg-brand-ui dark:bg-zinc-900 sticky top-0 z-50 flex items-center px-4">
        <div className="flex items-center gap-4 w-full">
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={handleReset}
          >
            <div className="w-4 h-4 bg-brand-dark dark:bg-zinc-100" />
            <span className="font-bold tracking-tighter text-sm italic uppercase">Aletheia // Deep Research</span>
          </div>
          
          <div className="h-4 w-px bg-brand-dark/20 dark:bg-zinc-800 hidden md:block" />
          
          <div className="flex-1 hidden md:flex items-center gap-4">
            <div className="flex items-center gap-2 px-2 py-0.5 border border-brand-dark dark:border-zinc-700 rounded-full text-[9px] font-mono uppercase tracking-tighter">
              <Shield size={10} /> Secure Node
            </div>
          </div>

          <div className="text-[10px] font-mono text-brand-dark/50 dark:text-zinc-500 uppercase tracking-widest">
            SYSTEM_STATUS: OPTIMAL
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* Decorative Sidebar for High Density look */}
        <aside className="hidden lg:flex w-64 border-r border-brand-dark dark:border-zinc-800 flex-col bg-brand-bg dark:bg-zinc-950">
           <div className="p-4 border-b border-brand-dark/10 dark:border-zinc-800/50">
             <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest mb-4">Active Modules</div>
             <div className="space-y-1">
                <div className="px-3 py-1.5 bg-brand-dark text-white text-[11px] font-medium flex items-center justify-between">
                  <span>GROUNDING_V1</span>
                  <span className="text-[9px] font-mono">LIVE</span>
                </div>
                <div className="px-3 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-[11px] text-zinc-500 flex items-center justify-between cursor-default">
                  <span>SYNTHESIS_V4</span>
                  <span className="text-[9px] font-mono opacity-40">READY</span>
                </div>
             </div>
           </div>
           <div className="mt-auto p-4 text-[9px] font-mono text-zinc-400 leading-tight">
             PROTOCOL_VERSION_1.0<br/>
             ENCRYPTION_AES_256<br/>
             ENTROPY_POOL: 100%
           </div>
        </aside>

        <section className="flex-1 overflow-y-auto">
          {progress.status === 'idle' && (
            <Hero onSearch={handleSearch} isLoading={false} />
          )}

          {(progress.status !== 'idle' && !finalReport) && (
            <ResearchDashboard progress={progress} />
          )}

          {finalReport && (
            <ReportView content={finalReport} onReset={handleReset} />
          )}
        </section>
      </main>

      {/* Technical Footer */}
      <footer className="h-8 border-t border-brand-dark dark:border-zinc-800 flex items-center justify-between px-6 bg-brand-dark text-white text-[9px] font-mono">
        <div className="flex gap-6">
          <span>LATENCY: {progress.status === 'idle' ? '0.0s' : '1.4s'}</span>
          <span>AGENT: ORACLE-V3</span>
          <span className="hidden md:inline">ENCLAVE: ACTIVE</span>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${progress.status === 'error' ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`} />
          <span className="uppercase tracking-widest">Autonomous Mode Active</span>
        </div>
      </footer>
    </div>
  );
}
