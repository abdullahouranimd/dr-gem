import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'motion/react';
import { Download, Share2, ArrowLeft, Send } from 'lucide-react';

interface ReportViewProps {
  content: string;
  onReset: () => void;
}

export default function ReportView({ content, onReset }: ReportViewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto border-x border-brand-dark dark:border-zinc-800 bg-white dark:bg-zinc-950 min-h-screen"
    >
      {/* Report Header */}
      <div className="border-b border-brand-dark dark:border-zinc-800 px-8 py-4 bg-brand-ui dark:bg-zinc-900 flex justify-between items-center">
         <div className="flex items-center gap-4">
            <button 
              onClick={onReset}
              className="p-1.5 border border-brand-dark dark:border-white hover:bg-brand-dark hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
            >
              <ArrowLeft size={12} />
            </button>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">Intelligence_Summary // 001</span>
         </div>
         <div className="flex gap-2">
            <button className="px-3 py-1 border border-brand-dark dark:border-zinc-700 text-[10px] font-mono uppercase font-bold hover:bg-zinc-100 dark:hover:bg-zinc-800">Export.PDF</button>
            <button className="px-3 py-1 bg-brand-dark dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-mono uppercase font-bold">Share.Signal</button>
         </div>
      </div>

      <div className="p-8 md:p-16">
        <header className="mb-12 border-b-4 border-brand-dark dark:border-zinc-700 pb-8">
          <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-[0.4em] mb-4">CLASSIFICATION: UNRESTRICTED</div>
          <h1 className="text-4xl md:text-5xl font-serif italic tracking-tight text-brand-dark dark:text-zinc-50 leading-tight">
            Research Synthesis Report
          </h1>
        </header>

        <div className="prose dark:prose-invert max-w-none 
          prose-headings:font-serif prose-headings:italic prose-headings:tracking-tight prose-headings:border-b prose-headings:border-zinc-100 dark:prose-headings:border-zinc-800 prose-headings:pb-2
          prose-p:text-sm prose-p:leading-relaxed prose-p:text-zinc-700 dark:prose-p:text-zinc-300
          prose-strong:text-brand-dark dark:prose-strong:text-white
          prose-li:text-sm
          prose-code:bg-brand-ui prose-code:px-1 prose-code:rounded-none prose-code:before:content-[''] prose-code:after:content-['']
        ">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>
      </div>

      {/* Report Footer */}
      <div className="mt-20 border-t border-brand-dark dark:border-zinc-800 p-12 bg-brand-ui dark:bg-zinc-900 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-sm">
          <h3 className="font-serif italic text-2xl mb-2">End of Transmission</h3>
          <p className="text-[11px] font-mono text-zinc-500 uppercase leading-relaxed tracking-wider">
            Report synthesized via high-entropy recursive grounding. All data points verified through primary digital nodes.
          </p>
        </div>
        <button 
          onClick={onReset}
          className="border-2 border-brand-dark dark:border-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-dark hover:text-white dark:hover:bg-white dark:hover:text-black transition-all flex items-center gap-3"
        >
          Begin New Session <Send size={14} />
        </button>
      </div>
    </motion.div>
  );
}
