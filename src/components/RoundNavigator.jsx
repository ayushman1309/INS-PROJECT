import { motion } from 'framer-motion';

export default function RoundNavigator({ rounds, currentRound, steps, currentStepIndex, onJumpToRound }) {
  // Calculate which step each round starts at
  const roundStartIndices = {};
  steps.forEach((step, index) => {
    if (!(step.round in roundStartIndices)) {
      roundStartIndices[step.round] = index;
    }
  });

  return (
    <motion.div
      className="glass-panel p-4 rounded-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <h3 className="text-xs font-mono text-gray-400 tracking-widest uppercase mb-3">
        ⟨ Round Progression ⟩
      </h3>

      <div className="flex items-center gap-1 overflow-x-auto pb-2 scrollbar-hide">
        {[...Array(11)].map((_, round) => {
          const isActive = round === currentRound;
          const isPast = round < currentRound;
          const isFuture = round > currentRound;

          return (
            <div key={round} className="flex items-center">
              <motion.button
                onClick={() => onJumpToRound(round)}
                className={`relative w-9 h-9 rounded-lg font-mono text-xs font-bold flex items-center justify-center
                           transition-all duration-300 border shrink-0 ${
                  isActive
                    ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan shadow-neon-cyan'
                    : isPast
                    ? 'bg-neon-green/10 border-neon-green/30 text-neon-green/70'
                    : 'bg-dark-800/80 border-gray-700/30 text-gray-600'
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {round}
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-lg border border-neon-cyan"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
              </motion.button>

              {/* Connector line */}
              {round < 10 && (
                <div className={`w-2 h-0.5 shrink-0 transition-colors duration-300 ${
                  isPast ? 'bg-neon-green/30' : 'bg-gray-800'
                }`} />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex justify-between text-[10px] font-mono text-gray-600">
        <span>Initial</span>
        <span className="text-neon-cyan">Round {currentRound}</span>
        <span>Final</span>
      </div>
    </motion.div>
  );
}
