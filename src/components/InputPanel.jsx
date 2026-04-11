import { useState } from 'react';
import { motion } from 'framer-motion';
import { stringToBytes, byteToHex } from '../logic/aes.js';

export default function InputPanel({ onEncrypt, onReset, isEncrypted }) {
  const [plaintext, setPlaintext] = useState('Hello AES World!');
  const [key, setKey] = useState('MySecretKey12345');
  const [disableMixColumns, setDisableMixColumns] = useState(false);
  const [inputMode, setInputMode] = useState('text'); // 'text' or 'hex'

  const handleEncrypt = () => {
    if (plaintext.trim() && key.trim()) {
      onEncrypt(plaintext, key, inputMode, disableMixColumns);
    }
  };

  const handleReset = () => {
    onReset();
  };

  const getHexPreview = (str) => {
    if (inputMode === 'hex') return str;
    const bytes = stringToBytes(str);
    return bytes.map(b => byteToHex(b)).join(' ');
  };

  return (
    <motion.div
      className="glass-panel p-6 rounded-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-neon-cyan font-mono text-lg font-bold tracking-wider">
          ⟨ INPUT CONSOLE ⟩
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 font-mono">MODE:</span>
          <button
            onClick={() => setInputMode(inputMode === 'text' ? 'hex' : 'text')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold transition-all duration-300 ${
              inputMode === 'text'
                ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30'
                : 'bg-neon-purple/20 text-neon-purple border border-neon-purple/30'
            }`}
          >
            {inputMode.toUpperCase()}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Plaintext Input */}
        <div>
          <label className="block text-xs text-gray-400 font-mono mb-1 tracking-wider">
            PLAINTEXT {inputMode === 'text' ? '(16 chars max)' : '(32 hex chars)'}
          </label>
          <input
            type="text"
            value={plaintext}
            onChange={(e) => setPlaintext(e.target.value)}
            maxLength={inputMode === 'text' ? 16 : 32}
            className="w-full bg-dark-800 border border-gray-700/50 rounded-lg px-4 py-3 font-mono text-sm text-green-400 
                       focus:outline-none focus:border-neon-cyan/50 focus:shadow-neon-cyan transition-all duration-300
                       placeholder-gray-600"
            placeholder={inputMode === 'text' ? 'Enter plaintext...' : 'Enter hex (e.g. 00112233...)'}
            disabled={isEncrypted}
          />
          <div className="mt-1 text-xs text-gray-600 font-mono truncate">
            HEX: {getHexPreview(plaintext)}
          </div>
        </div>

        {/* Key Input */}
        <div>
          <label className="block text-xs text-gray-400 font-mono mb-1 tracking-wider">
            KEY {inputMode === 'text' ? '(16 chars = 128 bits)' : '(32 hex chars)'}
          </label>
          <input
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            maxLength={inputMode === 'text' ? 16 : 32}
            className="w-full bg-dark-800 border border-gray-700/50 rounded-lg px-4 py-3 font-mono text-sm text-neon-amber
                       focus:outline-none focus:border-neon-amber/50 focus:shadow-neon-amber transition-all duration-300
                       placeholder-gray-600"
            placeholder={inputMode === 'text' ? 'Enter 16-char key...' : 'Enter hex key...'}
            disabled={isEncrypted}
          />
          <div className="mt-1 text-xs text-gray-600 font-mono truncate">
            HEX: {getHexPreview(key)}
          </div>
        </div>

        {/* MixColumns Toggle */}
        <div className="flex items-center justify-between py-2 px-3 bg-dark-800/50 rounded-lg border border-gray-800/50">
          <div>
            <span className="text-sm text-gray-300 font-mono">MixColumns</span>
            <span className="text-xs text-gray-500 ml-2">
              {disableMixColumns ? '(DISABLED — weaker diffusion)' : '(ENABLED)'}
            </span>
          </div>
          <button
            onClick={() => setDisableMixColumns(!disableMixColumns)}
            disabled={isEncrypted}
            className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
              disableMixColumns
                ? 'bg-red-500/30 border border-red-500/50'
                : 'bg-neon-green/30 border border-neon-green/50'
            }`}
          >
            <motion.div
              className={`absolute top-0.5 w-5 h-5 rounded-full ${
                disableMixColumns ? 'bg-red-400' : 'bg-neon-green'
              }`}
              animate={{ left: disableMixColumns ? '2px' : '22px' }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          {!isEncrypted ? (
            <motion.button
              onClick={handleEncrypt}
              className="flex-1 py-3 bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 border border-neon-cyan/40
                         rounded-lg font-mono font-bold text-neon-cyan tracking-wider text-sm
                         hover:from-neon-cyan/30 hover:to-neon-purple/30 hover:shadow-neon-cyan
                         transition-all duration-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              ▶ ENCRYPT
            </motion.button>
          ) : (
            <motion.button
              onClick={handleReset}
              className="flex-1 py-3 bg-gradient-to-r from-red-500/20 to-neon-amber/20 border border-red-500/40
                         rounded-lg font-mono font-bold text-red-400 tracking-wider text-sm
                         hover:from-red-500/30 hover:to-neon-amber/30 
                         transition-all duration-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              ✕ RESET
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
