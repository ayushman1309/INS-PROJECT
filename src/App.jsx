import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BackgroundAnimation from './components/BackgroundAnimation.jsx';
import IntroScreen from './components/IntroScreen.jsx';
import InputPanel from './components/InputPanel.jsx';
import AESVisualizer from './components/AESVisualizer.jsx';
import { useAESEngine } from './hooks/useAESEngine.js';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const engine = useAESEngine();

  return (
    <div className="min-h-screen bg-dark-900 text-gray-100 font-mono relative overflow-x-hidden">
      {/* Background */}
      <BackgroundAnimation />

      {/* Intro screen */}
      <AnimatePresence>
        {showIntro && (
          <IntroScreen onComplete={() => setShowIntro(false)} />
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <motion.header
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl md:text-4xl font-bold font-mono tracking-wider">
            <span className="text-neon-cyan">AES</span>
            <span className="text-gray-400"> CIPHER </span>
            <span className="text-neon-purple">ENGINE</span>
          </h1>
          <p className="text-xs text-gray-500 mt-2 tracking-[0.3em] uppercase">
            Interactive 128-Bit Encryption Visualizer
          </p>
          <div className="mt-3 flex items-center justify-center gap-4">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-neon-cyan/30" />
            <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-neon-cyan/30" />
          </div>
        </motion.header>

        {/* Input Panel (always visible for input, collapses after encryption) */}
        <div className={`mb-6 transition-all duration-500 ${engine.isEncrypted ? 'max-w-md mx-auto' : 'max-w-lg mx-auto'}`}>
          <InputPanel
            onEncrypt={engine.encrypt}
            onReset={engine.reset}
            isEncrypted={engine.isEncrypted}
          />
        </div>

        {/* AES Visualizer */}
        <AnimatePresence>
          {engine.isEncrypted && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.5 }}
            >
              <AESVisualizer
                steps={engine.steps}
                roundKeys={engine.roundKeys}
                ciphertext={engine.ciphertext}
                currentStep={engine.currentStep}
                currentStepIndex={engine.currentStepIndex}
                totalSteps={engine.totalSteps}
                isPlaying={engine.isPlaying}
                speed={engine.speed}
                rounds={engine.rounds}
                onPlay={engine.play}
                onPause={engine.pause}
                onNext={engine.next}
                onPrev={engine.prev}
                onSpeedChange={engine.setSpeed}
                onJumpToRound={engine.jumpToRound}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          className="mt-12 text-center pb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="text-[10px] font-mono text-gray-700 tracking-widest">
            AES-128 • FIPS 197 • RIJNDAEL CIPHER
          </div>
        </motion.footer>
      </div>
    </div>
  );
}
