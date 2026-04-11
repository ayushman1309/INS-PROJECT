import { motion } from 'framer-motion';

export default function StepController({
  isPlaying,
  speed,
  currentStepIndex,
  totalSteps,
  onPlay,
  onPause,
  onNext,
  onPrev,
  onSpeedChange,
}) {
  return (
    <motion.div
      className="glass-panel p-4 rounded-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-mono text-gray-400 tracking-widest uppercase">
          Playback Controls
        </h3>
        <div className="text-xs font-mono text-neon-cyan">
          Step {currentStepIndex + 1} / {totalSteps}
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-dark-800 rounded-full mb-4 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full"
          animate={{ width: `${totalSteps > 0 ? ((currentStepIndex + 1) / totalSteps) * 100 : 0}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <motion.button
          onClick={onPrev}
          disabled={currentStepIndex === 0}
          className="w-10 h-10 rounded-lg border border-gray-700/50 bg-dark-800/80 
                     text-gray-300 font-mono text-lg flex items-center justify-center
                     hover:border-neon-cyan/50 hover:text-neon-cyan transition-all duration-200
                     disabled:opacity-30 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ⏮
        </motion.button>

        <motion.button
          onClick={isPlaying ? onPause : onPlay}
          className={`w-14 h-14 rounded-xl border font-mono text-xl flex items-center justify-center
                     transition-all duration-300 ${
                       isPlaying
                         ? 'border-neon-amber/50 bg-neon-amber/10 text-neon-amber shadow-neon-amber'
                         : 'border-neon-green/50 bg-neon-green/10 text-neon-green shadow-neon-green'
                     }`}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
        >
          {isPlaying ? '⏸' : '▶'}
        </motion.button>

        <motion.button
          onClick={onNext}
          disabled={currentStepIndex >= totalSteps - 1}
          className="w-10 h-10 rounded-lg border border-gray-700/50 bg-dark-800/80 
                     text-gray-300 font-mono text-lg flex items-center justify-center
                     hover:border-neon-cyan/50 hover:text-neon-cyan transition-all duration-200
                     disabled:opacity-30 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ⏭
        </motion.button>
      </div>

      {/* Speed control */}
      <div className="mt-4 flex items-center gap-3">
        <span className="text-[10px] font-mono text-gray-500 tracking-wider">SPEED</span>
        <input
          type="range"
          min="0.25"
          max="3"
          step="0.25"
          value={speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="flex-1 h-1 bg-dark-800 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 
                     [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full 
                     [&::-webkit-slider-thumb]:bg-neon-cyan [&::-webkit-slider-thumb]:shadow-neon-cyan"
        />
        <span className="text-xs font-mono text-neon-cyan w-8 text-right">{speed}×</span>
      </div>
    </motion.div>
  );
}
