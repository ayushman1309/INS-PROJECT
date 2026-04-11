import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { byteToHex } from '../logic/aes.js';

export default function KeyScheduleViewer({ roundKeys, currentRound }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!roundKeys || roundKeys.length === 0) return null;

  return (
    <motion.div
      className="glass-panel rounded-xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors duration-200"
      >
        <h3 className="text-xs font-mono text-gray-400 tracking-widest uppercase">
          ⟨ Key Schedule ⟩
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-gray-600">
            {roundKeys.length} round keys
          </span>
          <motion.span
            className="text-gray-500 text-sm"
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            ▼
          </motion.span>
        </div>
      </button>

      {/* Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 max-h-[400px] overflow-y-auto scrollbar-thin">
              {roundKeys.map((key, round) => {
                const isActive = round === currentRound;
                return (
                  <motion.div
                    key={round}
                    className={`p-3 rounded-lg border transition-all duration-300 ${
                      isActive
                        ? 'border-neon-amber/50 bg-neon-amber/5 shadow-neon-amber'
                        : 'border-gray-800/50 bg-dark-800/30'
                    }`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: round * 0.03 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-mono tracking-wider ${
                        isActive ? 'text-neon-amber' : 'text-gray-500' 
                      }`}>
                        ROUND KEY {round}
                        {isActive && ' ◀ ACTIVE'}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-0.5">
                      {key.map((row, r) =>
                        row.map((byte, c) => (
                          <div
                            key={`${r}-${c}`}
                            className={`text-center py-1 font-mono text-[11px] rounded ${
                              isActive
                                ? 'text-neon-amber/90'
                                : 'text-gray-500'
                            }`}
                          >
                            {byteToHex(byte)}
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
