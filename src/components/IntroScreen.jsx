import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const bootLines = [
  '> Initializing AES Cipher Engine...',
  '> Loading S-Box tables...',
  '> Generating key schedule...',
  '> Configuring Galois Field arithmetic...',
  '> Preparing state matrix...',
  '> Mounting visualization pipeline...',
  '> System ready.',
  '',
  '  █████╗ ███████╗███████╗',
  '  ██╔══██╗██╔════╝██╔════╝',
  '  ███████║█████╗  ███████╗',
  '  ██╔══██║██╔══╝  ╚════██║',
  '  ██║  ██║███████╗███████║',
  '  ╚═╝  ╚═╝╚══════╝╚══════╝',
  '',
  '  [ CIPHER ENGINE v1.0 ]',
  '  [ 128-BIT ENCRYPTION ]',
  '',
  '> Press anywhere to enter...',
];

export default function IntroScreen({ onComplete }) {
  const [visibleLines, setVisibleLines] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (visibleLines < bootLines.length) {
      const timer = setTimeout(() => {
        setVisibleLines(prev => prev + 1);
      }, visibleLines < 7 ? 150 : 60);
      return () => clearTimeout(timer);
    } else {
      setReady(true);
    }
  }, [visibleLines]);

  const handleSkip = () => {
    if (visibleLines > 3 || ready) {
      onComplete();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 bg-dark-900 flex items-center justify-center cursor-pointer"
        onClick={handleSkip}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-2xl w-full px-8">
          <div className="font-mono text-sm leading-relaxed">
            {bootLines.slice(0, visibleLines).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className={`${
                  line.startsWith('>')
                    ? 'text-neon-green'
                    : line.includes('█') || line.includes('╗') || line.includes('╚') || line.includes('║') || line.includes('═')
                    ? 'text-neon-cyan'
                    : line.includes('[')
                    ? 'text-neon-purple'
                    : 'text-gray-500'
                }`}
              >
                {line || '\u00A0'}
              </motion.div>
            ))}

            {visibleLines < bootLines.length && (
              <motion.span
                className="inline-block w-2 h-4 bg-neon-green ml-1"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            )}
          </div>

          {ready && (
            <motion.div
              className="mt-8 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="text-neon-cyan text-xs tracking-widest uppercase">
                Click anywhere to continue
              </span>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
