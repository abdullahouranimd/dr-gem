import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Circle, Loader2, Search, Zap, BookOpen } from 'lucide-react';
import { type ResearchProgress } from '../services/researchService';
import { cn } from '../lib/utils';

interface ResearchDashboardProps {
  progress: ResearchProgress;
}

export default function ResearchDashboard({ progress }: ResearchDashboardProps) {
  const getIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="text-zinc-900 dark:text-zinc-100" size={14} />;
      case 'running': return <Loader2 className="text-zinc-400 animate-spin" size={14} />;
      case 'failed': return <Circle className="text-red-500" size={14} />;
      default: return <Circle className="text-zinc-200" size={14} />;
    }
  };

  return (
    <div className="grid grid-cols-12 h-[calc(100vh-80px)]">
      {/* Status Sidebar */}
      <div className="col-span-3 border-r border-brand-dark dark:border-zinc-800 flex flex-col bg-brand-bg dark:bg-zinc-950 overflow-hidden">
        <div className="p-4 border-b border-brand-dark dark:border-zinc-800 bg-brand-ui dark:bg-zinc-900">
          <h2 className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-4 flex items-center gap-2">
            <Zap size={12} /> Pipeline Execution
          </h2>
          
          <div className="space-y-4">
            <StatusItem 
              label="PLANNING" 
              active={progress.status === 'planning'} 
              completed={['searching', 'synthesizing', 'completed'].includes(progress.status)}
            />
            <StatusItem 
              label="GROUNDING" 
              active={progress.status === 'searching'} 
              completed={['synthesizing', 'completed'].includes(progress.status)}
            />
            <StatusItem 
              label="SYNTHESIS" 
              active={progress.status === 'synthesizing'} 
              completed={progress.status === 'completed'}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <h2 className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-6 flex items-center gap-2">
            <BookOpen size={12} /> Objectives
          </h2>
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {progress.steps.map((step) => (
                <motion.div
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key={step.id}
                  className={cn(
                    "p-3 border border-brand-dark/10 dark:border-zinc-800 text-[10px] font-mono leading-tight flex items-start gap-3 transition-colors",
                    step.status === 'running' ? "bg-brand-ui dark:bg-zinc-900 border-brand-dark" : "bg-white dark:bg-zinc-950"
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    {getIcon(step.status)}
                  </div>
                  <span className={cn(
                    "transition-colors uppercase",
                    step.status === 'running' ? "text-brand-dark dark:text-zinc-100 font-bold" : "text-zinc-500"
                  )}>
                    {step.label}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main Console Area */}
      <div className="col-span-9 flex flex-col bg-white dark:bg-zinc-950 overflow-hidden">
        <div className="h-10 border-b border-brand-dark dark:border-zinc-800 flex items-center justify-between px-6 bg-brand-ui dark:bg-zinc-900">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-brand-dark dark:text-zinc-100 uppercase tracking-tighter">Research_Console.exe</span>
          </div>
          <div className="text-[9px] font-mono text-zinc-400 uppercase tracking-tighter">
            Live Stream // Packets: {progress.steps.length * 12}
          </div>
        </div>

        <div className="flex-1 p-8 font-mono text-[11px] leading-relaxed space-y-4 overflow-y-auto bg-[url('https://www.transparenttextures.com/patterns/notebook.png')] opacity-80">
             <div className="flex items-start gap-4">
               <span className="text-zinc-400 shrink-0 select-none">[{new Date().toLocaleTimeString()}] SYS:</span>
               <p className="text-zinc-700 dark:text-zinc-300 uppercase tracking-tighter">{progress.message}</p>
             </div>
             
             {progress.status === 'searching' && (
               <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 border border-brand-dark dark:border-zinc-800 p-8 flex flex-col items-center justify-center bg-brand-ui/20 dark:bg-zinc-900/20"
               >
                 <Search className="mb-4 text-brand-dark dark:text-zinc-100" size={24} />
                 <p className="text-[10px] uppercase font-bold tracking-[0.3em]">Deep Web Grounding Active</p>
                 <div className="mt-4 w-48 h-0.5 bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden">
                    <motion.div 
                      className="absolute inset-0 bg-brand-dark dark:bg-zinc-100"
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    />
                 </div>
               </motion.div>
             )}

             {progress.status === 'synthesizing' && (
               <div className="space-y-2 py-4">
                 <div className="h-2 w-3/4 bg-brand-dark/5 dark:bg-zinc-800 rounded-full animate-pulse" />
                 <div className="h-2 w-full bg-brand-dark/5 dark:bg-zinc-800 rounded-full animate-pulse" />
                 <div className="h-2 w-5/6 bg-brand-dark/5 dark:bg-zinc-800 rounded-full animate-pulse" />
                 <div className="h-8 w-24 border border-brand-dark/20 mt-4 flex items-center justify-center text-[8px] animate-pulse">COMPILING...</div>
               </div>
             )}
          </div>
          
          <div className="h-6 bg-brand-dark dark:bg-zinc-900 text-white text-[8px] font-mono flex items-center px-4 justify-between uppercase tracking-widest">
            <span>Kernel: ARM64</span>
            <span>Entropy Level: High</span>
            <span>Thread_Pool: 0x24F</span>
          </div>
      </div>
    </div>
  );
}

function StatusItem({ label, active, completed }: { label: string, active: boolean, completed: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn(
        "w-1 h-6 rounded-none transition-all duration-500",
        completed ? "bg-emerald-500" : active ? "bg-brand-dark dark:bg-zinc-100" : "bg-zinc-200 dark:border-zinc-800"
      )} />
      <span className={cn(
        "text-[10px] font-mono tracking-widest transition-colors",
        completed ? "text-emerald-600" : active ? "text-brand-dark dark:text-zinc-100 font-bold underline underline-offset-4" : "text-zinc-400"
      )}>
        {label}
      </span>
    </div>
  );
}
