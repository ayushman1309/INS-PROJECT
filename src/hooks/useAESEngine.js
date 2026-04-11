import { useState, useCallback, useRef, useEffect } from 'react';
import { aesEncryptSteps, stringToBytes, hexToBytes } from '../logic/aes.js';

/**
 * Custom hook that drives the AES visualization.
 * Manages step playback, speed, and exposes controls.
 */
export function useAESEngine() {
  const [steps, setSteps] = useState([]);
  const [roundKeys, setRoundKeys] = useState([]);
  const [ciphertext, setCiphertext] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1); // multiplier
  const [isEncrypted, setIsEncrypted] = useState(false);

  const intervalRef = useRef(null);

  // Start encryption with given inputs
  const encrypt = useCallback((plaintext, key, inputMode = 'text', disableMixColumns = false) => {
    const ptBytes = inputMode === 'hex' ? hexToBytes(plaintext) : stringToBytes(plaintext);
    const keyBytes = inputMode === 'hex' ? hexToBytes(key) : stringToBytes(key);

    const result = aesEncryptSteps(ptBytes, keyBytes, { disableMixColumns });
    setSteps(result.steps);
    setRoundKeys(result.roundKeys);
    setCiphertext(result.ciphertext);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setIsEncrypted(true);
  }, []);

  // Playback controls
  const play = useCallback(() => setIsPlaying(true), []);
  const pause = useCallback(() => setIsPlaying(false), []);

  const next = useCallback(() => {
    setCurrentStepIndex(prev => Math.min(prev + 1, steps.length - 1));
  }, [steps.length]);

  const prev = useCallback(() => {
    setCurrentStepIndex(prev => Math.max(prev - 1, 0));
  }, []);

  const jumpToStep = useCallback((index) => {
    setCurrentStepIndex(Math.max(0, Math.min(index, steps.length - 1)));
  }, [steps.length]);

  const jumpToRound = useCallback((round) => {
    const idx = steps.findIndex(s => s.round === round);
    if (idx !== -1) {
      setCurrentStepIndex(idx);
    }
  }, [steps]);

  const reset = useCallback(() => {
    setSteps([]);
    setRoundKeys([]);
    setCiphertext(null);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setIsEncrypted(false);
  }, []);

  // Auto-play timer
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      const interval = 1500 / speed; // base interval 1.5s
      intervalRef.current = setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, interval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, speed, steps.length]);

  const currentStep = steps[currentStepIndex] || null;
  const totalSteps = steps.length;

  // Get all unique rounds
  const rounds = [...new Set(steps.map(s => s.round))];

  return {
    // State
    steps,
    roundKeys,
    ciphertext,
    currentStep,
    currentStepIndex,
    totalSteps,
    isPlaying,
    speed,
    isEncrypted,
    rounds,
    // Actions
    encrypt,
    play,
    pause,
    next,
    prev,
    jumpToStep,
    jumpToRound,
    setSpeed,
    reset,
  };
}
