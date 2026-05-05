/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
import Hero from './components/Hero';
import ResearchDashboard from './components/ResearchDashboard';
import ReportView from './components/ReportView';
import { ResearchAgent, type ResearchProgress } from './services/researchService';
import { Shield, Sparkles, History, Trash2, Play } from 'lucide-react';
import { getJobs, deleteJob, type ResearchJob, saveJob } from './lib/storage';

export default function App() {
  const [activeJob, setActiveJob] = useState<ResearchJob | null>(null);
  const [sessions, setSessions] = useState<ResearchJob[]>([]);

  const loadJobs = async () => {
    const jobs = await getJobs();
    setSessions(jobs);
  };

  useEffect(() => {
    loadJobs();
  }, [activeJob?.status]); // Refresh when research finishes or starts

  const onUpdate = useCallback((job: ResearchJob) => {
    setActiveJob({ ...job });
  }, []);

  const handleSearch = async (query: string) => {
    const newJob: ResearchJob = {
      id: crypto.randomUUID(),
      query,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'idle',
      progress: { status: 'idle', message: 'Initializing...', steps: [] }
    };
    await saveJob(newJob);
    setActiveJob(newJob);
    
    const agent = new ResearchAgent(newJob, onUpdate);
    await agent.resume();
  };

  const handleReset = () => {
    setActiveJob(null);
  };

  const handleLoadSession = (session: ResearchJob) => {
    setActiveJob(session);
  };

  const handleResumeJob = async (e: React.MouseEvent, job: ResearchJob) => {
    e.stopPropagation();
    setActiveJob(job);
    const agent = new ResearchAgent(job, onUpdate);
    await agent.resume();
  };

  const handleDeleteSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteJob(id);
    if (activeJob?.id === id) setActiveJob(null);
    loadJobs();
  };

  const progress = activeJob?.progress || { status: 'idle', message: '', steps: [] };
  const finalReport = activeJob?.markdown || null;
  const finalReportJson = activeJob?.finalReport ? JSON.stringify(activeJob.finalReport) : null;

  return (
    <div className="min-h-screen bg-brand-bg dark:bg-zinc-950 flex flex-col font-sans selection:bg-brand-dark selection:text-white">
      {/* High Density Header */}
      <nav className="h-12 border-b border-brand-dark dark:border-zinc-800 bg-brand-ui dark:bg-zinc-900 sticky top-0 z-50 flex items-center px-4 no-print">
        <div className="flex items-center gap-4 w-full">
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={handleReset}
          >
            <div className="w-4 h-4 bg-brand-dark dark:bg-zinc-100" />
            <span className="font-bold tracking-tighter text-sm italic uppercase">Dr-Gem // Deep Research</span>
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
        {/* Sidebar with History */}
        <aside className="hidden lg:flex w-72 border-r border-brand-dark dark:border-zinc-800 flex-col bg-brand-bg dark:bg-zinc-950 no-print">
           <div className="p-4 border-b border-brand-dark/10 dark:border-zinc-800/50">
             <button 
              onClick={handleReset}
              className="w-full border border-brand-dark dark:border-zinc-700 py-2 text-[10px] uppercase font-bold tracking-widest hover:bg-brand-dark hover:text-white dark:hover:bg-zinc-800 transition-all mb-4"
             >
               + New Research
             </button>
             
             <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest mb-4 flex items-center gap-2">
               <History size={12} /> Research Archives
             </div>
             
             <div className="space-y-1 overflow-y-auto max-h-[60vh] pr-2 scrollbar-hide">
                {sessions.length === 0 && (
                  <div className="text-[10px] font-mono text-zinc-400 italic p-2 border border-dashed border-zinc-200 dark:border-zinc-800">
                    Archives empty.
                  </div>
                )}
                {sessions.map((s) => (
                  <div 
                    key={s.id} 
                    onClick={() => handleLoadSession(s)}
                    className="p-3 border border-transparent hover:border-brand-dark dark:hover:border-zinc-700 hover:bg-white dark:hover:bg-zinc-900 cursor-pointer group transition-all"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] font-bold text-brand-dark dark:text-zinc-100 truncate flex-1 uppercase tracking-tighter">
                        {s.query}
                      </span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all ml-2">
                        {s.status !== 'completed' && s.status !== 'idle' && (
                          <button 
                            onClick={(e) => handleResumeJob(e, s)}
                            className="text-zinc-400 hover:text-green-500 transition-all"
                            title="Resume job"
                          >
                            <Play size={10} />
                          </button>
                        )}
                        <button 
                          onClick={(e) => handleDeleteSession(e, s.id)}
                          className="text-zinc-400 hover:text-red-500 transition-all"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                    <div className="text-[8px] font-mono text-zinc-400 uppercase flex justify-between">
                      <span>{new Date(s.createdAt).toLocaleDateString()}</span>
                      <span className={s.status === 'completed' ? 'text-green-500' : s.status === 'error' ? 'text-red-500' : 'text-yellow-500'}>{s.status}</span>
                    </div>
                  </div>
                ))}
             </div>
           </div>
           
           <div className="mt-auto p-4 border-t border-brand-dark/10 dark:border-zinc-800/50">
             <div className="text-[9px] font-mono text-zinc-400 leading-tight">
               STORAGE_LOCAL: {sessions.length}/20 SLOTS<br/>
               ENCRYPTION: ACTIVE<br/>
               NODE: {window.location.hostname}
             </div>
           </div>
        </aside>

        <section className="flex-1 overflow-y-auto bg-white dark:bg-zinc-950">
          {progress.status === 'idle' && (
            <Hero onSearch={handleSearch} isLoading={false} />
          )}

          {(progress.status !== 'idle' && !finalReport) && (
            <ResearchDashboard activeJob={activeJob} onResumeJob={(e) => handleResumeJob(e, activeJob)} />
          )}

          {finalReport && (
            <ReportView content={finalReport} job={activeJob} onReset={handleReset} />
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
