import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { byteToHex } from '../logic/aes.js';

/**
 * 4×4 byte matrix grid with animated transitions and tooltips.
 */
export default function MatrixGrid({ state, changedCells = [], label, stepName, colorScheme = 'cyan' }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  if (!state) return null;

  const colorMap = {
    cyan: {
      border: 'border-neon-cyan/30',
      glow: 'shadow-neon-cyan',
      text: 'text-neon-cyan',
      bg: 'bg-neon-cyan/5',
      changed: 'bg-neon-cyan/20 border-neon-cyan shadow-neon-cyan',
    },
    green: {
      border: 'border-neon-green/30',
      glow: 'shadow-neon-green',
      text: 'text-neon-green',
      bg: 'bg-neon-green/5',
      changed: 'bg-neon-green/20 border-neon-green shadow-neon-green',
    },
    purple: {
      border: 'border-neon-purple/30',
      glow: 'shadow-neon-purple',
      text: 'text-neon-purple',
      bg: 'bg-neon-purple/5',
      changed: 'bg-neon-purple/20 border-neon-purple shadow-neon-purple',
    },
    amber: {
      border: 'border-neon-amber/30',
      glow: 'shadow-neon-amber',
      text: 'text-neon-amber',
      bg: 'bg-neon-amber/5',
      changed: 'bg-neon-amber/20 border-neon-amber shadow-neon-amber',
    },
  };

  const colors = colorMap[colorScheme] || colorMap.cyan;

  const stepColors = {
    'SubBytes': 'purple',
    'ShiftRows': 'green',
    'MixColumns': 'cyan',
    'MixColumns (SKIPPED)': 'cyan',
    'AddRoundKey': 'amber',
    'Initial State': 'cyan',
  };
  const activeColors = colorMap[stepColors[stepName] || colorScheme] || colors;

  const isChanged = (r, c) => {
    return changedCells.some(([cr, cc]) => cr === r && cc === c);
  };

  return (
    <div className="flex flex-col items-center">
      {label && (
        <div className={`text-xs font-mono ${activeColors.text} mb-2 tracking-widest uppercase opacity-70`}>
          {label}
        </div>
      )}
      <div className={`grid grid-cols-4 gap-1 p-3 rounded-xl border ${activeColors.border} ${activeColors.bg} backdrop-blur-sm`}>
        <AnimatePresence mode="popLayout">
          {state.map((row, r) =>
            row.map((byte, c) => {
              const changed = isChanged(r, c);
              const cellKey = `${r}-${c}`;
              return (
                <motion.div
                  key={cellKey}
                  className={`relative w-14 h-14 flex items-center justify-center rounded-lg border font-mono text-sm font-bold cursor-pointer
                    transition-colors duration-200
                    ${changed
                      ? activeColors.changed
                      : 'border-gray-700/40 bg-dark-800/80 hover:border-gray-500/60'
                    }`}
                  onMouseEnter={() => setHoveredCell({ r, c, byte })}
                  onMouseLeave={() => setHoveredCell(null)}
                  initial={false}
                  animate={
                    changed
                      ? {
                          scale: [1, 1.15, 1],
                          transition: { duration: 0.4, ease: 'easeOut' },
                        }
                      : { scale: 1 }
                  }
                >
                  <motion.span
                    key={byte}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={changed ? activeColors.text : 'text-gray-300'}
                  >
                    {byteToHex(byte)}
                  </motion.span>

                  {/* Row/Col labels */}
                  {r === 0 && (
                    <span className="absolute -top-5 text-[10px] text-gray-600 font-mono">
                      c{c}
                    </span>
                  )}
                  {c === 0 && (
                    <span className="absolute -left-6 text-[10px] text-gray-600 font-mono">
                      r{r}
                    </span>
                  )}

                  {/* Tooltip */}
                  <AnimatePresence>
                    {hoveredCell && hoveredCell.r === r && hoveredCell.c === c && (
                      <motion.div
                        initial={{ opacity: 0, y: 5, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        className="absolute -top-20 left-1/2 -translate-x-1/2 z-50 
                                   bg-dark-700 border border-gray-600/50 rounded-lg px-3 py-2 
                                   shadow-xl shadow-black/50 min-w-[120px]"
                      >
                        <div className="text-[10px] font-mono space-y-0.5">
                          <div className="text-neon-cyan">HEX: 0x{byteToHex(byte)}</div>
                          <div className="text-neon-green">DEC: {byte}</div>
                          <div className="text-neon-purple">BIN: {byte.toString(2).padStart(8, '0')}</div>
                          <div className="text-gray-500">POS: [{r},{c}]</div>
                        </div>
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45
                                        w-2 h-2 bg-dark-700 border-r border-b border-gray-600/50" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
