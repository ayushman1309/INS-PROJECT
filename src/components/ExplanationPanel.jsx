import { motion, AnimatePresence } from 'framer-motion';

const explanations = {
  'Initial State': {
    icon: '📋',
    color: 'text-neon-cyan',
    borderColor: 'border-neon-cyan/30',
  },
  'AddRoundKey': {
    icon: '🔑',
    color: 'text-neon-amber',
    borderColor: 'border-neon-amber/30',
  },
  'SubBytes': {
    icon: '🔀',
    color: 'text-neon-purple',
    borderColor: 'border-neon-purple/30',
  },
  'ShiftRows': {
    icon: '↔️',
    color: 'text-neon-green',
    borderColor: 'border-neon-green/30',
  },
  'MixColumns': {
    icon: '⚗️',
    color: 'text-neon-cyan',
    borderColor: 'border-neon-cyan/30',
  },
  'MixColumns (SKIPPED)': {
    icon: '⚠️',
    color: 'text-red-400',
    borderColor: 'border-red-400/30',
  },
};

export default function ExplanationPanel({ step }) {
  if (!step) return null;

  const meta = explanations[step.stepName] || explanations['Initial State'];

  return (
    <motion.div
      className="glass-panel p-5 rounded-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <h3 className="text-xs font-mono text-gray-400 tracking-widest uppercase mb-3">
        ⟨ Operation Details ⟩
      </h3>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${step.round}-${step.stepName}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* Operation name */}
          <div className={`flex items-center gap-2 mb-3 ${meta.color}`}>
            <span className="text-xl">{meta.icon}</span>
            <span className="font-mono font-bold text-lg tracking-wide">
              {step.stepName}
            </span>
            <span className="text-xs text-gray-500 font-mono ml-auto">
              Round {step.round}
            </span>
          </div>

          {/* What */}
          <div className={`border-l-2 ${meta.borderColor} pl-3 mb-3`}>
            <div className="text-[10px] font-mono text-gray-500 tracking-wider mb-1">WHAT</div>
            <p className="text-sm text-gray-300 font-mono leading-relaxed">
              {step.description}
            </p>
          </div>

          {/* Why */}
          <div className={`border-l-2 ${meta.borderColor} pl-3`}>
            <div className="text-[10px] font-mono text-gray-500 tracking-wider mb-1">WHY IT MATTERS</div>
            <p className="text-sm text-gray-400 font-mono leading-relaxed italic">
              {step.why}
            </p>
          </div>

          {/* Changed cells count */}
          {step.changedCells && step.changedCells.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-800/50">
              <span className="text-[10px] font-mono text-gray-600">
                {step.changedCells.length} of 16 bytes modified
              </span>
              <div className="w-full h-1 bg-dark-800 rounded-full mt-1 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${
                    step.stepName === 'SubBytes' ? 'bg-neon-purple' :
                    step.stepName === 'ShiftRows' ? 'bg-neon-green' :
                    step.stepName === 'MixColumns' ? 'bg-neon-cyan' :
                    'bg-neon-amber'
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(step.changedCells.length / 16) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
