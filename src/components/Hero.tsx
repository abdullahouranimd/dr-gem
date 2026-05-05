import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { useState } from 'react';

interface HeroProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export default function Hero({ onSearch, isLoading }: HeroProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-12 h-12 border-2 border-brand-dark dark:border-zinc-100 flex items-center justify-center">
            <div className="w-3 h-3 bg-brand-dark dark:bg-zinc-100" />
          </div>
        </div>
        <h1 className="text-4xl md:text-6xl font-serif italic tracking-tighter mb-2 text-brand-dark dark:text-zinc-50">
          Intelligence Protocol
        </h1>
        <p className="text-zinc-500 font-mono text-[9px] tracking-[0.2em] uppercase">
          Autonomous Research Session Entry
        </p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSubmit}
        className="w-full max-w-xl"
      >
        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none opacity-40">
            <Search size={14} />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="DEFINE RESEARCH PARAMETERS..."
            disabled={isLoading}
            className="w-full bg-transparent border-2 border-brand-dark dark:border-zinc-700 px-12 py-4 text-xs font-mono uppercase tracking-widest focus:outline-none focus:bg-brand-ui/50 dark:focus:bg-zinc-900 transition-all disabled:opacity-50 placeholder:text-zinc-300"
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="absolute right-2 top-2 bottom-2 px-4 bg-brand-dark dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] uppercase font-bold tracking-widest hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
          >
            {isLoading ? 'INIT...' : 'Initiate'}
          </button>
        </div>
      </motion.form>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-12 w-full max-w-sm grid grid-cols-1 gap-2"
      >
        <div className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest mb-2 text-center">Suggested Vectors</div>
        {['Biological mechanisms of aging', 'Sustainable fusion energy timeline', 'Impact of open source AI models'].map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => setQuery(suggestion)}
            className="text-[10px] font-mono border border-brand-dark/10 dark:border-zinc-800 py-2 px-4 text-zinc-500 hover:bg-brand-ui dark:hover:bg-zinc-900 transition-all text-left flex justify-between group"
          >
            <span>{suggestion}</span>
            <span className="opacity-0 group-hover:opacity-100 text-brand-dark">→</span>
          </button>
        ))}
      </motion.div>
    </div>
  );
}
