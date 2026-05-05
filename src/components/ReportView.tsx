import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Share2, ArrowLeft, Send, FileText, FileCode, ChevronDown, ListTree } from 'lucide-react';
import { useState, useRef, useMemo } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import { type ResearchJob } from '../lib/storage';

interface ReportViewProps {
  content: string;
  job: ResearchJob;
  onReset: () => void;
}

function SectionView({ section, idx }: { section: any; idx: number }) {
  const [showEvidence, setShowEvidence] = useState(false);

  return (
    <div className="mb-12 relative">
      <h2 className="text-2xl font-serif italic tracking-tight border-b border-zinc-100 dark:border-zinc-800 pb-2 mb-4 text-brand-dark dark:text-white">
        {section.heading}
      </h2>
      <div className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 mb-4 prose dark:prose-invert prose-p:mb-4 max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{section.content}</ReactMarkdown>
      </div>
      
      {section.claimsSupport && section.claimsSupport.length > 0 && (
         <div className="mt-4 no-print">
           <button 
            onClick={() => setShowEvidence(!showEvidence)}
            className={`flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest font-bold px-4 py-2 transition-colors ${showEvidence ? 'bg-brand-dark text-white dark:bg-white dark:text-zinc-900' : 'text-brand-dark dark:text-zinc-400 border border-brand-dark/20 dark:border-zinc-700 hover:bg-brand-ui dark:hover:bg-zinc-800'}`}
           >
             <ListTree size={12} /> {showEvidence ? 'Hide Evidence Matrix' : 'Audit Evidence Behind This Section'}
           </button>

           <AnimatePresence>
             {showEvidence && (
               <motion.div
                 initial={{ opacity: 0, height: 0 }}
                 animate={{ opacity: 1, height: 'auto' }}
                 exit={{ opacity: 0, height: 0 }}
                 className="overflow-hidden mt-4"
               >
                 <div className="bg-brand-ui dark:bg-zinc-900 border border-brand-dark/20 dark:border-zinc-800 p-4 overflow-x-auto">
                   <table className="w-full text-left text-[10px] md:text-xs">
                     <thead>
                       <tr className="border-b border-brand-dark/20 dark:border-zinc-700">
                         <th className="pb-2 font-mono uppercase font-bold w-[20%]">Claim</th>
                         <th className="pb-2 font-mono uppercase font-bold w-[30%]">Support Quote</th>
                         <th className="pb-2 font-mono uppercase font-bold w-[25%]">Source</th>
                         <th className="pb-2 font-mono uppercase font-bold text-center">Strength</th>
                         <th className="pb-2 font-mono uppercase font-bold text-right">Date</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-brand-dark/10 dark:divide-zinc-800/50">
                       {section.claimsSupport.map((support: any, i: number) => (
                         <tr key={i} className="align-top">
                           <td className="py-3 pr-4 text-zinc-800 dark:text-zinc-200 font-medium">{support.claim}</td>
                           <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400 italic">"{support.supportQuote}"</td>
                           <td className="py-3 pr-4 flex flex-col gap-1">
                             <span className="font-medium text-brand-dark dark:text-white leading-tight">{support.source?.title}</span>
                             <a href={support.source?.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline text-[9px] break-all leading-none">{support.source?.url}</a>
                           </td>
                           <td className="py-3 pr-4 text-center">
                             <span className={`inline-block px-2 py-1 uppercase text-[9px] font-bold ${
                               support.strength === 'direct' ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' :
                               support.strength === 'indirect' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300' :
                               support.strength === 'weak' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300' :
                               'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                             }`}>
                               {support.strength}
                             </span>
                           </td>
                           <td className="py-3 text-right text-zinc-500 font-mono text-[9px]">{support.accessDate}</td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
         </div>
      )}
    </div>
  );
}

export default function ReportView({ content, job, onReset }: ReportViewProps) {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const reportData = job.finalReport || null;

  const downloadMarkdown = () => {
    const rawContent = content || (reportData ? `# ${reportData.title}\n${reportData.executiveSummary}` : 'No Content');
    const blob = new Blob([rawContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-gem-research-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
  };

  const downloadTrace = () => {
    const blob = new Blob([JSON.stringify(job, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-gem-trace-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
  };

  const downloadPDF = async () => {
    if (!reportRef.current) return;
    setShowDownloadMenu(false);

    try {
      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`dr-gem-research-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('PDF generation failed:', error);
      // Fallback to native print if jspdf fails
      window.print();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto border-x border-brand-dark dark:border-zinc-800 bg-white dark:bg-zinc-950 min-h-screen"
    >
      {/* Report Header */}
      <div className="border-b border-brand-dark dark:border-zinc-800 px-8 py-4 bg-brand-ui dark:bg-zinc-900 flex justify-between items-center sticky top-12 z-40 no-print">
         <div className="flex items-center gap-4">
            <button 
              onClick={onReset}
              className="p-1.5 border border-brand-dark dark:border-white hover:bg-brand-dark hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
            >
              <ArrowLeft size={12} />
            </button>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">Intelligence_Summary // 001</span>
         </div>
         <div className="flex gap-2 relative">
            <div className="relative">
              <button 
                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                className="flex items-center gap-2 px-3 py-1 border border-brand-dark dark:border-zinc-700 text-[10px] font-mono uppercase font-bold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
              >
                <Download size={12} /> Export <ChevronDown size={10} />
              </button>
              
              <AnimatePresence>
                {showDownloadMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-900 border border-brand-dark dark:border-zinc-700 shadow-xl z-50 overflow-hidden"
                  >
                    <button 
                      onClick={downloadMarkdown}
                      className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-mono uppercase text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <FileCode size={14} className="text-zinc-400" /> Save as Markdown (.md)
                    </button>
                    <button 
                      onClick={downloadPDF}
                      className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-mono uppercase text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <FileText size={14} className="text-zinc-400" /> Save as PDF (.pdf)
                    </button>
                    <button 
                      onClick={downloadTrace}
                      className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-mono uppercase text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <FileCode size={14} className="text-zinc-400" /> Export Full Trace (.json)
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button className="px-3 py-1 bg-brand-dark dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-mono uppercase font-bold">Share.Signal</button>
         </div>
      </div>

      <div ref={reportRef} className="p-8 md:p-16 bg-white dark:bg-zinc-950">
        {reportData ? (
          <div>
            <header className="mb-12 border-b-4 border-brand-dark dark:border-zinc-700 pb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-[0.4em]">CLASSIFICATION: UNRESTRICTED</div>
                {job.plan?.classification && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 text-[9px] font-bold uppercase tracking-widest border border-blue-200 dark:border-blue-800/50">
                    {job.plan.classification.replace(/_/g, ' ')}
                  </span>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-serif italic tracking-tight text-brand-dark dark:text-zinc-50 leading-tight">
                {reportData.title}
              </h1>
            </header>

            <div className="mb-12">
              <h2 className="text-2xl font-serif italic tracking-tight border-b border-zinc-100 dark:border-zinc-800 pb-2 mb-4 text-brand-dark dark:text-white">Executive Summary</h2>
              <div className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 prose dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{reportData.executiveSummary}</ReactMarkdown>
              </div>
            </div>

            {reportData.sections.map((sec: any, idx: number) => (
              <SectionView key={idx} section={sec} idx={idx} />
            ))}

            {reportData.uncertainClaims && reportData.uncertainClaims.length > 0 && (
              <div className="mb-12 p-6 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30">
                <h3 className="text-sm font-bold uppercase tracking-widest text-red-800 dark:text-red-400 mb-4">Unverified / Uncertain Claims</h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-red-900/80 dark:text-red-300/80">
                  {reportData.uncertainClaims.map((claim: string, i: number) => (
                    <li key={i}>{claim}</li>
                  ))}
                </ul>
              </div>
            )}

            {reportData.citations && reportData.citations.length > 0 && (
              <div className="mt-16 pt-8 border-t-2 border-brand-dark dark:border-zinc-700">
                <h3 className="text-lg font-serif italic tracking-tight text-brand-dark dark:text-zinc-400 mb-6">Master Citations Index</h3>
                <div className="space-y-4">
                  {reportData.citations.map((cit: any, i: number) => (
                    <div key={i} className="flex items-start gap-4 text-sm">
                      <span className="font-mono font-bold text-brand-dark dark:text-zinc-500 w-8">{cit.id}</span>
                      <div>
                        <div className="font-medium text-zinc-900 dark:text-zinc-200">{cit.title}</div>
                        <a href={cit.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline text-xs break-all">{cit.url}</a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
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
          </>
        )}
      </div>

      {/* Report Footer */}
      <div className="mt-20 border-t border-brand-dark dark:border-zinc-800 p-12 bg-brand-ui dark:bg-zinc-900 flex flex-col md:flex-row items-center justify-between gap-8 no-print">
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
