import { motion, AnimatePresence } from 'framer-motion';
import MatrixGrid from './MatrixGrid.jsx';
import StepController from './StepController.jsx';
import ExplanationPanel from './ExplanationPanel.jsx';
import RoundNavigator from './RoundNavigator.jsx';
import KeyScheduleViewer from './KeyScheduleViewer.jsx';
import { bytesToHex } from '../logic/aes.js';

export default function AESVisualizer({
  steps,
  roundKeys,
  ciphertext,
  currentStep,
  currentStepIndex,
  totalSteps,
  isPlaying,
  speed,
  rounds,
  onPlay,
  onPause,
  onNext,
  onPrev,
  onSpeedChange,
  onJumpToRound,
}) {
  if (!currentStep) return null;

  const stepColorMap = {
    'SubBytes': 'purple',
    'ShiftRows': 'green',
    'MixColumns': 'cyan',
    'MixColumns (SKIPPED)': 'cyan',
    'AddRoundKey': 'amber',
    'Initial State': 'cyan',
  };

  const activeColor = stepColorMap[currentStep.stepName] || 'cyan';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-5"
    >
      {/* Round Navigator */}
      <RoundNavigator
        rounds={rounds}
        currentRound={currentStep.round}
        steps={steps}
        currentStepIndex={currentStepIndex}
        onJumpToRound={onJumpToRound}
      />

      {/* Main visualization area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Before State + After State */}
        <div className="lg:col-span-2 space-y-4">
          {/* Step name banner */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentStep.round}-${currentStep.stepName}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="text-center"
            >
              <span className={`inline-block px-6 py-2 rounded-full border font-mono text-sm font-bold tracking-widest
                ${activeColor === 'purple' ? 'border-neon-purple/40 bg-neon-purple/10 text-neon-purple shadow-neon-purple' :
                  activeColor === 'green' ? 'border-neon-green/40 bg-neon-green/10 text-neon-green shadow-neon-green' :
                  activeColor === 'amber' ? 'border-neon-amber/40 bg-neon-amber/10 text-neon-amber shadow-neon-amber' :
                  'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan shadow-neon-cyan'
                }`}
              >
                Round {currentStep.round} → {currentStep.stepName}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* State matrices */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            {/* Before state */}
            <MatrixGrid
              state={currentStep.stateBefore}
              changedCells={[]}
              label="Before"
              stepName={currentStep.stepName}
              colorScheme="cyan"
            />

            {/* Arrow / transformation indicator */}
            <div className="flex flex-col items-center gap-1">
              <motion.div
                className={`text-3xl ${
                  activeColor === 'purple' ? 'text-neon-purple' :
                  activeColor === 'green' ? 'text-neon-green' :
                  activeColor === 'amber' ? 'text-neon-amber' :
                  'text-neon-cyan'
                }`}
                animate={{
                  x: [0, 8, 0],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.div>
              <span className={`text-[9px] font-mono tracking-wider ${
                activeColor === 'purple' ? 'text-neon-purple/60' :
                activeColor === 'green' ? 'text-neon-green/60' :
                activeColor === 'amber' ? 'text-neon-amber/60' :
                'text-neon-cyan/60'
              }`}>
                {currentStep.stepName.toUpperCase()}
              </span>
            </div>

            {/* After state */}
            <MatrixGrid
              state={currentStep.stateAfter}
              changedCells={currentStep.changedCells}
              label="After"
              stepName={currentStep.stepName}
              colorScheme={activeColor}
            />
          </div>

          {/* Round key display (when AddRoundKey) */}
          <AnimatePresence>
            {currentStep.roundKey && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex justify-center"
              >
                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono text-neon-amber/60 tracking-wider">
                    XOR WITH ROUND KEY {currentStep.round} →
                  </span>
                  <MatrixGrid
                    state={currentStep.roundKey}
                    changedCells={[]}
                    label={`Round Key ${currentStep.round}`}
                    stepName="AddRoundKey"
                    colorScheme="amber"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Ciphertext output (at final step) */}
          <AnimatePresence>
            {currentStepIndex === totalSteps - 1 && ciphertext && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-4 rounded-xl text-center"
              >
                <div className="text-xs font-mono text-gray-400 tracking-widest mb-2">
                  ⟨ CIPHERTEXT OUTPUT ⟩
                </div>
                <div className="font-mono text-lg text-neon-green font-bold tracking-wider break-all">
                  {bytesToHex(ciphertext).toUpperCase()}
                </div>
                <div className="text-[10px] font-mono text-gray-600 mt-1">
                  {ciphertext.length * 8} bits encrypted
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right sidebar: Controls + Explanation */}
        <div className="space-y-4">
          <StepController
            isPlaying={isPlaying}
            speed={speed}
            currentStepIndex={currentStepIndex}
            totalSteps={totalSteps}
            onPlay={onPlay}
            onPause={onPause}
            onNext={onNext}
            onPrev={onPrev}
            onSpeedChange={onSpeedChange}
          />

          <ExplanationPanel step={currentStep} />

          <KeyScheduleViewer
            roundKeys={roundKeys}
            currentRound={currentStep.round}
          />
        </div>
      </div>
    </motion.div>
  );
}
