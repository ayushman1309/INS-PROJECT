import { SBOX } from './sbox.js';
import { RCON, gmul } from './constants.js';

// ── Utility ──────────────────────────────────────────────────────────

/** Deep-clone a 4×4 state matrix */
function cloneState(state) {
  return state.map(row => [...row]);
}

/** Convert a 16-byte array into 4×4 column-major state matrix.
 *  AES state[row][col] = bytes[row + 4*col]  */
function bytesToState(bytes) {
  const s = Array.from({ length: 4 }, () => new Array(4).fill(0));
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      s[row][col] = bytes[row + 4 * col];
    }
  }
  return s;
}

/** Flatten state back to 16 bytes (column-major) */
function stateToBytes(state) {
  const bytes = new Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      bytes[row + 4 * col] = state[row][col];
    }
  }
  return bytes;
}

/** Find which cells changed between two states. Returns array of [row, col]. */
function diffCells(before, after) {
  const changed = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (before[r][c] !== after[r][c]) {
        changed.push([r, c]);
      }
    }
  }
  return changed;
}

// ── AES Core Operations ─────────────────────────────────────────────

/** SubBytes — substitute each byte using S-box */
export function subBytes(state) {
  const out = cloneState(state);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[r][c] = SBOX[state[r][c]];
    }
  }
  return out;
}

/** ShiftRows — cyclically shift row i left by i positions */
export function shiftRows(state) {
  const out = cloneState(state);
  for (let r = 1; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[r][c] = state[r][(c + r) % 4];
    }
  }
  return out;
}

/** MixColumns — matrix multiply each column in GF(2^8) */
export function mixColumns(state) {
  const out = cloneState(state);
  for (let c = 0; c < 4; c++) {
    const s0 = state[0][c], s1 = state[1][c], s2 = state[2][c], s3 = state[3][c];
    out[0][c] = gmul(2, s0) ^ gmul(3, s1) ^ s2 ^ s3;
    out[1][c] = s0 ^ gmul(2, s1) ^ gmul(3, s2) ^ s3;
    out[2][c] = s0 ^ s1 ^ gmul(2, s2) ^ gmul(3, s3);
    out[3][c] = gmul(3, s0) ^ s1 ^ s2 ^ gmul(2, s3);
  }
  return out;
}

/** AddRoundKey — XOR state with round key */
export function addRoundKey(state, roundKey) {
  const out = cloneState(state);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[r][c] = state[r][c] ^ roundKey[r][c];
    }
  }
  return out;
}

// ── Key Expansion ────────────────────────────────────────────────────

/** Expand 16-byte key into 11 round keys (each a 4×4 matrix) */
export function keyExpansion(keyBytes) {
  // W is an array of 44 words (each word = 4 bytes)
  const W = [];

  // First 4 words come directly from the key
  for (let i = 0; i < 4; i++) {
    W[i] = [keyBytes[4*i], keyBytes[4*i+1], keyBytes[4*i+2], keyBytes[4*i+3]];
  }

  // Generate remaining 40 words
  for (let i = 4; i < 44; i++) {
    let temp = [...W[i - 1]];
    if (i % 4 === 0) {
      // RotWord
      temp = [temp[1], temp[2], temp[3], temp[0]];
      // SubWord
      temp = temp.map(b => SBOX[b]);
      // XOR with Rcon
      temp[0] ^= RCON[(i / 4) - 1];
    }
    W[i] = W[i - 4].map((b, j) => b ^ temp[j]);
  }

  // Convert 44 words into 11 round keys (4×4 state matrices, column-major)
  const roundKeys = [];
  for (let round = 0; round < 11; round++) {
    const key = Array.from({ length: 4 }, () => new Array(4).fill(0));
    for (let col = 0; col < 4; col++) {
      const word = W[round * 4 + col];
      for (let row = 0; row < 4; row++) {
        key[row][col] = word[row];
      }
    }
    roundKeys.push(key);
  }

  return roundKeys;
}

// ── Step-by-Step Encryption Engine ───────────────────────────────────

/**
 * Run AES-128 encryption and capture every intermediate step.
 * 
 * @param {number[]} plaintextBytes - 16 bytes of plaintext
 * @param {number[]} keyBytes - 16 bytes of key
 * @param {object} options - { disableMixColumns: boolean }
 * @returns {{ steps: Array, roundKeys: Array, ciphertext: number[] }}
 */
export function aesEncryptSteps(plaintextBytes, keyBytes, options = {}) {
  const { disableMixColumns = false } = options;
  const roundKeys = keyExpansion(keyBytes);
  const steps = [];

  let state = bytesToState(plaintextBytes);

  // Record initial state
  steps.push({
    round: 0,
    stepName: 'Initial State',
    description: 'The plaintext is arranged into a 4×4 byte matrix (column-major order).',
    why: 'AES operates on a 4×4 state matrix. This is the starting point of encryption.',
    stateBefore: cloneState(state),
    stateAfter: cloneState(state),
    changedCells: [],
    roundKey: null,
  });

  // Round 0: AddRoundKey only
  const beforeARK0 = cloneState(state);
  state = addRoundKey(state, roundKeys[0]);
  steps.push({
    round: 0,
    stepName: 'AddRoundKey',
    description: 'XOR each byte of state with the corresponding byte of Round Key 0.',
    why: 'This initial key mixing ensures the ciphertext depends on the key from the very first step.',
    stateBefore: beforeARK0,
    stateAfter: cloneState(state),
    changedCells: diffCells(beforeARK0, state),
    roundKey: cloneState(roundKeys[0]),
  });

  // Rounds 1-9 (full rounds)
  for (let round = 1; round <= 9; round++) {
    // SubBytes
    const beforeSB = cloneState(state);
    state = subBytes(state);
    steps.push({
      round,
      stepName: 'SubBytes',
      description: `Each byte is substituted using the S-Box lookup table (non-linear transformation).`,
      why: 'SubBytes provides confusion — it breaks the linear relationship between plaintext and ciphertext.',
      stateBefore: beforeSB,
      stateAfter: cloneState(state),
      changedCells: diffCells(beforeSB, state),
      roundKey: null,
    });

    // ShiftRows
    const beforeSR = cloneState(state);
    state = shiftRows(state);
    steps.push({
      round,
      stepName: 'ShiftRows',
      description: `Row i is cyclically shifted left by i positions (row 0 unchanged, row 1 by 1, etc).`,
      why: 'ShiftRows provides diffusion — it spreads bytes across columns so MixColumns can mix them.',
      stateBefore: beforeSR,
      stateAfter: cloneState(state),
      changedCells: diffCells(beforeSR, state),
      roundKey: null,
    });

    // MixColumns
    if (!disableMixColumns) {
      const beforeMC = cloneState(state);
      state = mixColumns(state);
      steps.push({
        round,
        stepName: 'MixColumns',
        description: `Each column is multiplied by a fixed polynomial matrix in GF(2⁸).`,
        why: 'MixColumns provides diffusion — a single byte change affects all 4 bytes in that column.',
        stateBefore: beforeMC,
        stateAfter: cloneState(state),
        changedCells: diffCells(beforeMC, state),
        roundKey: null,
      });
    } else {
      steps.push({
        round,
        stepName: 'MixColumns (SKIPPED)',
        description: `MixColumns is disabled. In normal AES, each column would be mixed using GF(2⁸) math.`,
        why: '⚠️ Without MixColumns, diffusion is weaker — changes spread slower across the state.',
        stateBefore: cloneState(state),
        stateAfter: cloneState(state),
        changedCells: [],
        roundKey: null,
      });
    }

    // AddRoundKey
    const beforeARK = cloneState(state);
    state = addRoundKey(state, roundKeys[round]);
    steps.push({
      round,
      stepName: 'AddRoundKey',
      description: `XOR each byte of state with Round Key ${round}.`,
      why: 'Each round key is derived from the original key, tying every round to the secret key.',
      stateBefore: beforeARK,
      stateAfter: cloneState(state),
      changedCells: diffCells(beforeARK, state),
      roundKey: cloneState(roundKeys[round]),
    });
  }

  // Round 10 (final round — no MixColumns)
  const beforeSB10 = cloneState(state);
  state = subBytes(state);
  steps.push({
    round: 10,
    stepName: 'SubBytes',
    description: 'Final round S-Box substitution.',
    why: 'One last non-linear substitution to maximize confusion in the final ciphertext.',
    stateBefore: beforeSB10,
    stateAfter: cloneState(state),
    changedCells: diffCells(beforeSB10, state),
    roundKey: null,
  });

  const beforeSR10 = cloneState(state);
  state = shiftRows(state);
  steps.push({
    round: 10,
    stepName: 'ShiftRows',
    description: 'Final round row shift.',
    why: 'Ensures the last round still spreads bytes for the final key mixing.',
    stateBefore: beforeSR10,
    stateAfter: cloneState(state),
    changedCells: diffCells(beforeSR10, state),
    roundKey: null,
  });

  const beforeARK10 = cloneState(state);
  state = addRoundKey(state, roundKeys[10]);
  steps.push({
    round: 10,
    stepName: 'AddRoundKey',
    description: 'Final XOR with Round Key 10 produces the ciphertext.',
    why: 'The last key addition ensures the attacker cannot simply reverse the final SubBytes+ShiftRows.',
    stateBefore: beforeARK10,
    stateAfter: cloneState(state),
    changedCells: diffCells(beforeARK10, state),
    roundKey: cloneState(roundKeys[10]),
  });

  return {
    steps,
    roundKeys,
    ciphertext: stateToBytes(state),
  };
}

// ── Helpers for UI ──────────────────────────────────────────────────

/** Convert a string to a 16-byte array (pad with zeros or truncate) */
export function stringToBytes(str) {
  const bytes = new Array(16).fill(0);
  for (let i = 0; i < Math.min(str.length, 16); i++) {
    bytes[i] = str.charCodeAt(i) & 0xff;
  }
  return bytes;
}

/** Convert hex string to byte array */
export function hexToBytes(hex) {
  const clean = hex.replace(/\s/g, '');
  const bytes = new Array(16).fill(0);
  for (let i = 0; i < Math.min(clean.length / 2, 16); i++) {
    bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
  }
  return bytes;
}

/** Convert byte array to hex string */
export function bytesToHex(bytes) {
  return bytes.map(b => b.toString(16).padStart(2, '0')).join('');
}

/** Format a single byte as 2-digit hex */
export function byteToHex(byte) {
  return (byte & 0xff).toString(16).padStart(2, '0').toUpperCase();
}
